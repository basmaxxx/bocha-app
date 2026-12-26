import { NextResponse, type NextRequest } from "next/server";
import { entorno } from "@/lib/entorno";
import { crearCliente } from "@/lib/supabase";

// Google → Supabase → acá, con un código de un solo uso. Se canjea por la sesión
// junto con un secreto que quedó en una cookie de este navegador (PKCE):
// robar el código solo no sirve.
export async function GET(pedido: NextRequest) {
  const codigo = pedido.nextUrl.searchParams.get("code");
  if (codigo) {
    const supabase = await crearCliente();
    const { error } = await supabase.auth.exchangeCodeForSession(codigo);
    if (!error) return NextResponse.redirect(new URL("/inicio", entorno.SITE_URL));
    console.error("Falló el canje del código de login:", error.code ?? error.name);
  }
  return NextResponse.redirect(new URL("/?error=login", entorno.SITE_URL));
}
