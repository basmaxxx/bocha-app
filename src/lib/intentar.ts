import { unstable_rethrow } from "next/navigation";

/**
 * Llama a una acción del servidor sin que un corte de conexión tire la pantalla abajo.
 * Sin esto, el error reemplaza la página y se pierde lo que la persona había escrito.
 */
export async function intentar<T>(accion: () => Promise<T>, siFalla: T): Promise<T> {
  try {
    return await accion();
  } catch (e) {
    unstable_rethrow(e); // un "redirect" también viaja como error: ese tiene que seguir
    return siFalla;
  }
}

export const SIN_CONEXION = "No pudimos conectarnos. Revisá tu internet y probá de nuevo.";
