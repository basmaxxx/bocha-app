import type { GeoJSONSource, Map as Mapa, MapMouseEvent } from "maplibre-gl";
import { metrosEntre, type Punto } from "@/lib/distancia";
import type { Heladeria } from "@/lib/heladerias";
import { sinMovimiento } from "@/lib/movimiento";

const coleccion = (puntos: { lat: number; lng: number; datos: Record<string, unknown> }[]) => ({
  type: "FeatureCollection" as const,
  features: puntos.map(({ lat, lng, datos }) => ({
    type: "Feature" as const,
    geometry: { type: "Point" as const, coordinates: [lng, lat] },
    properties: datos,
  })),
});

const aPuntos = (hs: Heladeria[]) =>
  coleccion(hs.map((h) => ({ lat: h.lat, lng: h.lng, datos: { id: h.id, verificada: h.verificada, resenada: !!h.resenas } })));

const segunZoom = (chico: number, grande: number) =>
  ["interpolate", ["linear"], ["zoom"], 10, chico, 16, grande] as unknown as number;

type Capa = "apuntada" | "elegida";
const RADIOS: Record<Capa, [number, number]> = { apuntada: [8, 14], elegida: [10, 16] };

export function agregarPuntos(m: Mapa) {
  m.addSource("heladerias", { type: "geojson", data: aPuntos([]) });
  m.addSource("yo", { type: "geojson", data: coleccion([]) });
  m.addLayer({
    id: "halo", type: "circle", source: "heladerias", filter: ["get", "verificada"],
    paint: {
      "circle-radius": segunZoom(7, 24), "circle-color": "#ff3b1f", "circle-blur": 1,
      // De lejos casi no brillan: quinientos halos juntos tapaban los nombres de los barrios.
      "circle-opacity": ["interpolate", ["linear"], ["zoom"], 11, 0.2, 15, 0.65] as unknown as number,
    },
  }, "nombre-calle");
  m.addLayer({
    id: "puntos", type: "circle", source: "heladerias",
    paint: {
      "circle-radius": segunZoom(2.5, 8),
      // Con reseñas, dorado: a simple vista se ve dónde ya hay algo para leer.
      "circle-color": ["case", ["get", "resenada"], "#ffd35c", ["get", "verificada"], "#ffd9a8", "#21100f"],
      "circle-stroke-width": segunZoom(1, 3),
      "circle-stroke-color": ["case", ["get", "verificada"], "#ff4a2a", "#cbaa9a"],
    },
  }, "nombre-calle");
  m.addLayer({
    id: "yo", type: "circle", source: "yo",
    paint: { "circle-radius": 8, "circle-color": "#7cc5ea", "circle-stroke-color": "#fff6e6", "circle-stroke-width": 3 },
  });
  // Al final, para que queden por encima de sus vecinos.
  for (const [id, color] of [["elegida", "#ff4a2a"], ["apuntada", "#a9c65c"]] as const)
    m.addLayer({
      id, type: "circle", source: "heladerias", filter: ["==", ["get", "id"], ""],
      paint: { "circle-radius": segunZoom(...RADIOS[id]), "circle-color": color, "circle-stroke-color": "#fff6e6", "circle-stroke-width": 3 },
    });
}

export const mostrarPuntos = (m: Mapa, hs: Heladeria[]) => m.getSource<GeoJSONSource>("heladerias")!.setData(aPuntos(hs));
export const mostrarYo = (m: Mapa, yo: Punto | null) =>
  m.getSource<GeoJSONSource>("yo")!.setData(coleccion(yo ? [{ ...yo, datos: {} }] : []));

const enCurso: Partial<Record<Capa, number>> = {};

/** Enciende un punto: arranca chico, se pasa un poco del tamaño y se acomoda. */
export function encender(m: Mapa, capa: Capa, id: string | null) {
  cancelAnimationFrame(enCurso[capa] ?? 0);
  m.setFilter(capa, ["==", ["get", "id"], id ?? ""]);
  const [chico, grande] = RADIOS[capa];
  const poner = (escala: number) => m.setPaintProperty(capa, "circle-radius", segunZoom(chico * escala, grande * escala));
  if (!id || sinMovimiento()) return poner(1);
  let inicio = 0;
  const paso = (ahora: number) => {
    // Si se cerró la pantalla en el medio, el mapa ya no tiene estilo.
    if (!m.getLayer(capa)) return;
    inicio ||= ahora;
    const t = (ahora - inicio) / 1000;
    if (t > 0.6) return poner(1);
    // Oscilador amortiguado, la misma fórmula de los resortes de global.css.
    poner(1 - 0.55 * Math.exp(-11 * t) * Math.cos(16 * t));
    enCurso[capa] = requestAnimationFrame(paso);
  };
  enCurso[capa] = requestAnimationFrame(paso);
}

/** El punto más próximo al cursor o al dedo, sin pasarse del margen en píxeles. */
export function puntoCerca(m: Mapa, e: MapMouseEvent, margen: number): string | null {
  if (!m.getLayer("puntos")) return null;
  const { x, y } = e.point;
  const cerca = m
    .queryRenderedFeatures([[x - margen, y - margen], [x + margen, y + margen]], { layers: ["puntos"] })
    .map((f) => {
      const [lng, lat] = (f.geometry as unknown as { coordinates: [number, number] }).coordinates;
      return { id: String(f.properties.id), d: metrosEntre({ lat, lng }, e.lngLat) };
    })
    .sort((a, b) => a.d - b.d)[0];
  return cerca?.id ?? null;
}
