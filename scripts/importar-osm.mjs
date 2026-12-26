// Trae barrios y heladerías de CABA desde OpenStreetMap y los guarda como migraciones.
// Uso: node scripts/importar-osm.mjs
// Datos © colaboradores de OpenStreetMap, licencia ODbL.
import { writeFileSync } from "node:fs";

const AREA = 'area["ISO3166-2"="AR-C"]["admin_level"="4"]->.a;';

async function consultar(consulta) {
  const r = await fetch("https://overpass-api.de/api/interpreter", {
    method: "POST",
    headers: { "User-Agent": "osm-import-script" },
    body: new URLSearchParams({ data: `[out:json][timeout:50];${AREA}${consulta}` }),
  });
  if (!r.ok) throw new Error(`OpenStreetMap respondió ${r.status}. Probá de nuevo en unos minutos.`);
  return (await r.json()).elements;
}

const sql = (v) => (v == null ? "null" : `'${String(v).replaceAll("'", "''")}'`);
const redondear = (n) => Math.round(n * 1e5) / 1e5; // cerca de un metro

// El borde de un barrio viene en tramos sueltos y en cualquier orden:
// se unen por los extremos hasta cerrar cada anillo.
function cerrarAnillos(tramos) {
  const clave = ([x, y]) => `${x},${y}`;
  const libres = tramos.map((t) => t.geometry.map((p) => [redondear(p.lon), redondear(p.lat)]));
  const anillos = [];
  while (libres.length) {
    const anillo = libres.pop();
    while (clave(anillo[0]) !== clave(anillo.at(-1))) {
      const fin = clave(anillo.at(-1));
      const i = libres.findIndex((t) => clave(t[0]) === fin || clave(t.at(-1)) === fin);
      if (i < 0) throw new Error("Un barrio tiene el borde abierto");
      const [t] = libres.splice(i, 1);
      if (clave(t[0]) !== fin) t.reverse();
      anillo.push(...t.slice(1));
    }
    anillos.push(anillo);
  }
  return anillos;
}

const metros = (a, b) =>
  Math.hypot((a.lat - b.lat) * 111_320, (a.lng - b.lng) * 111_320 * Math.cos((a.lat * Math.PI) / 180));

const [barrios, lugares] = await Promise.all([
  consultar('rel["boundary"="administrative"]["admin_level"="9"](area.a);out geom;'),
  consultar('(nwr["amenity"="ice_cream"](area.a);nwr["shop"="ice_cream"](area.a););out center tags;'),
]);
if (barrios.length !== 48) throw new Error(`Se esperaban 48 barrios y llegaron ${barrios.length}`);

const filasBarrios = barrios
  .map((b) => {
    const de = (rol) => cerrarAnillos(b.members.filter((m) => m.type === "way" && m.role === rol));
    if (de("inner").length) throw new Error(`${b.tags.name} tiene un hueco y el script no lo contempla`);
    const geo = { type: "MultiPolygon", coordinates: de("outer").map((anillo) => [anillo]) };
    return { nombre: b.tags.name, geo };
  })
  .sort((a, b) => a.nombre.localeCompare(b.nombre, "es"))
  .map(({ nombre, geo }) => `  (${sql(nombre)}, extensions.st_geomfromgeojson('${JSON.stringify(geo)}'))`);

const heladerias = [];
const descartadas = { sinNombre: 0, repetidas: 0 };
for (const l of lugares.sort((a, b) => a.id - b.id)) {
  const nombre = (l.tags.name ?? l.tags.brand)?.trim().replace(/\s+/g, " ");
  if (!nombre || nombre.length < 2 || nombre.length > 40 || /^helader[ií]a$/i.test(nombre)) {
    descartadas.sinNombre++;
    continue;
  }
  const { "addr:street": calle, "addr:housenumber": altura } = l.tags;
  const h = {
    osm: `${l.type}/${l.id}`,
    nombre,
    direccion: calle && altura ? `${calle} ${altura}`.trim() : null,
    lat: l.lat ?? l.center.lat,
    lng: l.lon ?? l.center.lon,
  };
  // Un mismo local puede figurar como punto y como edificio.
  if (heladerias.some((o) => o.nombre.toLowerCase() === nombre.toLowerCase() && metros(o, h) < 40)) {
    descartadas.repetidas++;
    continue;
  }
  heladerias.push(h);
}

const aviso = "-- Generado por scripts/importar-osm.mjs. No editar a mano.\n-- Datos © colaboradores de OpenStreetMap (ODbL).\n\n";
writeFileSync(
  "supabase/migrations/20261226000002_barrios.sql",
  `${aviso}insert into public.barrios (nombre, limite) values\n${filasBarrios.join(",\n")};\n\n` +
    "alter table public.heladerias add constraint heladerias_barrio foreign key (barrio) references public.barrios (nombre);\n" +
    "create index heladerias_barrio on public.heladerias (barrio);\n",
);
writeFileSync(
  "supabase/migrations/20261226000003_heladerias_osm.sql",
  `${aviso}-- Empiezan verificadas. Las que caen fuera de los límites de CABA se saltean.\n` +
    "insert into public.heladerias (osm_id, nombre, direccion, barrio, lat, lng, creada_por, verificada_en)\n" +
    "select v.osm_id, v.nombre, v.direccion, '', v.lat, v.lng, null, now()\nfrom (values\n" +
    heladerias
      .map((h) => `  (${sql(h.osm)}, ${sql(h.nombre)}, ${sql(h.direccion)}::text, ${h.lat}::float8, ${h.lng}::float8)`)
      .join(",\n") +
    "\n) as v (osm_id, nombre, direccion, lat, lng)\n" +
    "where privado.barrio_de(v.lat, v.lng) is not null\non conflict (osm_id) do nothing;\n",
);
console.log(`${barrios.length} barrios, ${heladerias.length} heladerías, ${heladerias.filter((h) => h.direccion).length} con dirección. Descartadas:`, descartadas);
