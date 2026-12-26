import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import type { Database } from "./database.types";
import { entorno, opcionesCookie } from "./entorno";

// Un cliente nuevo por pedido: compartirlo podría mezclar sesiones de personas distintas.
export async function crearCliente() {
  const almacen = await cookies();

  return createServerClient<Database>(entorno.SUPABASE_URL, entorno.SUPABASE_PUBLISHABLE_KEY, {
    cookieOptions: opcionesCookie,
    cookies: {
      getAll: () => almacen.getAll(),
      setAll(nuevas) {
        try {
          for (const { name, value, options } of nuevas) almacen.set(name, value, options);
        } catch {
          // Una página no puede escribir cookies mientras se dibuja.
          // No se pierde nada: proxy.ts ya renovó la sesión antes.
        }
      },
    },
  });
}
