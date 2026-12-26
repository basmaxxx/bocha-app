/** Lo que devuelve una acción simple: nada si salió bien, o un mensaje para mostrar. */
export type Resultado = { error: string } | undefined;

type ErrorDeBase = { code?: string; message?: string };

export function explicar(error: ErrorDeBase): string {
  // BC429: el límite por hora que pone la base.
  if (error.code === "BC429") return "Hiciste muchas acciones seguidas. Probá de nuevo en una hora.";
  console.error("Falló una acción:", error.code, error.message);
  return "No pudimos guardarlo. Probá de nuevo en un rato.";
}
