import { z } from "zod";

// Si falta una variable, la app corta acá con un mensaje claro
// en lugar de fallar más tarde en medio de un pedido.
export const entorno = z
  .object({
    SITE_URL: z.url(),
    SUPABASE_URL: z.url(),
    SUPABASE_PUBLISHABLE_KEY: z
      .string()
      .startsWith("sb_publishable_", "Tiene que ser la clave pública, nunca la secreta"),
    // Opcional: sin ella no hay fotos de Google y queda el cartel de cada heladería.
    GOOGLE_MAPS_API_KEY: z.string().min(20, "Parece incompleta").optional(),
  })
  .parse({
    GOOGLE_MAPS_API_KEY: process.env.GOOGLE_MAPS_API_KEY || undefined,
    SITE_URL: process.env.SITE_URL,
    SUPABASE_URL: process.env.SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY: process.env.SUPABASE_PUBLISHABLE_KEY,
  });

// El navegador nunca habla directo con Supabase, así que la sesión puede ir en
// cookies httpOnly: aunque alguien lograra inyectar un script, no podría leerla.
export const opcionesCookie = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/",
} as const;
