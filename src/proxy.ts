import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { entorno, opcionesCookie } from "@/lib/entorno";

const esDesarrollo = process.env.NODE_ENV === "development";

// Lista de lo que el navegador tiene permitido cargar. Un script inyectado
// no conoce el nonce de este pedido, así que no se ejecuta.
function politicaDeContenido(nonce: string) {
  const supabase = new URL(entorno.SUPABASE_URL).origin;
  return [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${esDesarrollo ? " 'unsafe-eval'" : ""}`,
    `style-src 'self' ${esDesarrollo ? "'unsafe-inline'" : `'nonce-${nonce}'`}`,
    "img-src 'self' data: blob:",
    "font-src 'self'",
    // El mapa: calles y letras vienen de OpenFreeMap, y se dibuja en un proceso aparte.
    `connect-src 'self' https://tiles.openfreemap.org${esDesarrollo ? " ws:" : ""}`,
    "worker-src 'self' blob:",
    "object-src 'none'",
    "base-uri 'self'",
    `form-action 'self' ${supabase} https://accounts.google.com`,
    "frame-ancestors 'none'",
  ].join("; ");
}

// Corre antes de cada página: renueva la sesión vencida y pone la política.
// No decide permisos: eso lo hacen cada página y, sobre todo, la base.
export async function proxy(pedido: NextRequest) {
  const csp = politicaDeContenido(btoa(crypto.randomUUID()));

  const continuar = () => {
    const cabeceras = new Headers(pedido.headers);
    cabeceras.set("Content-Security-Policy", csp);
    const r = NextResponse.next({ request: { headers: cabeceras } });
    r.headers.set("Content-Security-Policy", csp);
    return r;
  };

  let respuesta = continuar();

  const supabase = createServerClient(entorno.SUPABASE_URL, entorno.SUPABASE_PUBLISHABLE_KEY, {
    cookieOptions: opcionesCookie,
    cookies: {
      getAll: () => pedido.cookies.getAll(),
      setAll(nuevas, cabeceras) {
        // Al pedido, para que la página vea la sesión nueva; a la respuesta, para el navegador.
        for (const { name, value } of nuevas) pedido.cookies.set(name, value);
        respuesta = continuar();
        for (const { name, value, options } of nuevas) respuesta.cookies.set(name, value, options);
        // Evita que un caché intermedio le sirva la sesión de una persona a otra.
        for (const [clave, valor] of Object.entries(cabeceras)) respuesta.headers.set(clave, valor);
      },
    },
  });
  await supabase.auth.getClaims();

  return respuesta;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|icon.svg).*)"],
};
