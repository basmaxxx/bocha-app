import "server-only";
import { unstable_cache } from "next/cache";
import { metrosEntre } from "./distancia";
import { entorno } from "./entorno";
import { mismoNombre } from "./texto";

// Fotos de locales con Places API (New).
// - Las reglas de Google no dejan guardar la foto ni su dirección, solo el identificador
//   del lugar. Por eso cada vez se piden de nuevo.
// - Tampoco dejan mostrarla junto a un mapa que no sea suyo: va en la ficha, nunca en el mapa.
// - La clave no sale del servidor.

const PLACES = "https://places.googleapis.com/v1";
const LEJOS = 150; // metros: más allá, es otro local

type Local = { id: string; nombre: string; barrio: string; lat: number; lng: number };
export type FotoDeGoogle = {
  /** Vence: no se guarda. */
  nombre: string;
  autor: { nombre: string; perfil?: string; cara?: string } | null;
  original?: string;
};

export const hayGoogle = () => entorno.GOOGLE_MAPS_API_KEY !== undefined;

async function pedir(ruta: string, campos: string | null, cuerpo?: unknown) {
  const r = await fetch(`${PLACES}/${ruta}`, {
    method: cuerpo ? "POST" : "GET",
    headers: {
      "X-Goog-Api-Key": entorno.GOOGLE_MAPS_API_KEY!,
      ...(campos && { "X-Goog-FieldMask": campos }),
      ...(cuerpo ? { "Content-Type": "application/json" } : {}),
    },
    body: cuerpo ? JSON.stringify(cuerpo) : undefined,
    signal: AbortSignal.timeout(5000),
  });
  if (!r.ok) throw new Error(`Google respondió ${r.status} a ${ruta.split("/")[0]}`);
  return r.json();
}

/**
 * El identificador de Google para este local, o null si no hay uno que coincida.
 * Buscar cuesta, así que se recuerda un mes: es lo único que las reglas dejan guardar.
 */
const buscarLocal = unstable_cache(
  async ({ nombre, barrio, lat, lng }: Omit<Local, "id">): Promise<string | null> => {
    const { places = [] } = await pedir("places:searchText", "places.id,places.displayName,places.location", {
      textQuery: `Heladería ${nombre}, ${barrio}`,
      languageCode: "es",
      pageSize: 5,
      locationBias: { circle: { center: { latitude: lat, longitude: lng }, radius: LEJOS } },
    });
    type Lugar = { id: string; displayName?: { text: string }; location?: { latitude: number; longitude: number } };
    // Google siempre devuelve algo. Mostrar la foto del local de al lado sería peor que no mostrar ninguna.
    const cerca = (places as Lugar[]).find(
      (p) =>
        p.location &&
        metrosEntre({ lat, lng }, { lat: p.location.latitude, lng: p.location.longitude }) < LEJOS &&
        mismoNombre(nombre, p.displayName?.text ?? ""),
    );
    return cerca?.id ?? null;
  },
  ["local-de-google"],
  { revalidate: 30 * 24 * 60 * 60 },
);

const idDe = ({ nombre, barrio, lat, lng }: Local) => buscarLocal({ nombre, barrio, lat, lng });

/** Solo links a Google: lo que llega de afuera no se pone en la página sin mirar. */
function linkDeGoogle(url: unknown) {
  if (typeof url !== "string") return;
  const u = URL.parse(url.startsWith("//") ? `https:${url}` : url);
  return u?.protocol === "https:" && /(^|\.)google\.com$/.test(u.hostname) ? u.href : undefined;
}

/** La cara de quien la sacó, adentro de la página: así tu navegador no le avisa a Google qué mirás. */
async function leerCara(url: unknown) {
  if (typeof url !== "string") return;
  const u = URL.parse(url.startsWith("//") ? `https:${url}` : url);
  if (u?.protocol !== "https:" || !u.hostname.endsWith(".googleusercontent.com")) return;
  try {
    const r = await fetch(u, { signal: AbortSignal.timeout(1500), cache: "no-store" });
    const tipo = r.headers.get("content-type") ?? "";
    const datos = Buffer.from(await r.arrayBuffer());
    if (r.ok && /^image\/(png|jpeg|webp)$/.test(tipo) && datos.length < 40_000) return `data:${tipo};base64,${datos.toString("base64")}`;
  } catch {
    // Sin cara queda el nombre, que es lo importante.
  }
}

/** Los datos de la foto principal del local y de quien la sacó. No tiene costo. */
export async function leerFotoDeGoogle(local: Local): Promise<FotoDeGoogle | null> {
  if (!hayGoogle()) return null;
  try {
    const id = await idDe(local);
    if (!id) return null;
    const foto = (await pedir(`places/${encodeURIComponent(id)}`, "photos")).photos?.[0];
    if (!foto) return null;
    const autor = foto.authorAttributions?.[0];
    return {
      nombre: foto.name,
      autor: autor?.displayName ? { nombre: autor.displayName, perfil: linkDeGoogle(autor.uri), cara: await leerCara(autor.photoUri) } : null,
      original: linkDeGoogle(foto.googleMapsUri),
    };
  } catch (e) {
    // La ficha funciona igual, con su cartel.
    console.error("No se pudo leer la foto de Google:", (e as Error).message);
    return null;
  }
}

/** La imagen. Esto es lo que se cobra: antes de llamarla hay que pasar por el tope. */
export async function bajarFotoDeGoogle(nombre: string) {
  const { photoUri } = await pedir(`${nombre}/media?maxWidthPx=1200&skipHttpRedirect=true`, null);
  return fetch(photoUri, { signal: AbortSignal.timeout(8000), cache: "no-store" });
}

/** Que la foto pedida sea de este local: si no, la ruta serviría para bajar cualquiera. */
export async function esDelLocal(nombre: string, local: Local) {
  const partes = /^places\/([\w-]+)\/photos\/[\w-]+$/.exec(nombre);
  return partes !== null && partes[1] === (await idDe(local));
}
