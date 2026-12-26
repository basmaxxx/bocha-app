/** Sin acentos ni mayúsculas, para comparar lo que se busca con lo que hay. */
export const comparable = (t: string) => t.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

/** Muchas vinieron de OpenStreetMap sin calle: se dice, porque es lo que distingue a dos sucursales. */
export const lugar = (h: { direccion: string | null; barrio: string }) =>
  h.direccion ? `${h.direccion}, ${h.barrio}` : `${h.barrio}, sin dirección`;

const GENERICAS = new Set(["heladeria", "heladerias", "helado", "helados", "helada", "gelato", "gelateria", "gelati", "artesanal", "artesanales", "cafe", "cafeteria", "kiosco", "del", "los", "las", "the", "and", "san", "santa"]);
const palabras = (t: string) => comparable(t).replace(/['’.]/g, "").split(/[^a-z0-9]+/).filter(Boolean);

/** Si dos carteles nombran al mismo local: "Heladería Cadore" y "Cadore Gelato", sí. */
export function mismoNombre(a: string, b: string) {
  if (palabras(a).join("") === palabras(b).join("")) return true;
  const propias = (t: string) => palabras(t).filter((p) => p.length > 2 && !GENERICAS.has(p));
  const [x, y] = [propias(a), propias(b)];
  // Un nombre hecho solo de palabras comunes tiene que coincidir entero.
  if (!x.length || !y.length) return false;
  const [corto, largo] = x.length <= y.length ? [x, y] : [y, x];
  return corto.every((p) => largo.includes(p)) || x.join("") === y.join("");
}
