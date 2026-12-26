const ZONA = "America/Argentina/Buenos_Aires";

/** "hace 2 h", "ayer", "21 dic" */
export function hace(fecha: string, ahora = Date.now()) {
  const minutos = Math.floor((ahora - Date.parse(fecha)) / 60_000);
  if (minutos < 1) return "recién";
  if (minutos < 60) return `hace ${minutos} min`;
  if (minutos < 24 * 60) return `hace ${Math.floor(minutos / 60)} h`;
  if (minutos < 48 * 60) return "ayer";
  const anio = (t: number) => new Date(t).toLocaleDateString("es-AR", { year: "numeric", timeZone: ZONA });
  return new Date(fecha).toLocaleDateString("es-AR", {
    day: "numeric",
    month: "short",
    year: anio(Date.parse(fecha)) === anio(ahora) ? undefined : "numeric",
    timeZone: ZONA,
  });
}

export const conComa = (n: number) => String(n).replace(".", ",");
/** Para promedios: siempre un decimal, "4,0". */
export const promedio = (n: number) => n.toFixed(1).replace(".", ",");
export const contar = (n: number, uno: string, varios: string) => `${n} ${n === 1 ? uno : varios}`;

/** Metros en palabras: "a 120 m", "a 1,3 km". */
export const distancia = (metros: number) =>
  metros < 950 ? `a ${Math.max(10, Math.round(metros / 10) * 10)} m` : `a ${(metros / 1000).toFixed(1).replace(".", ",")} km`;
