import { z } from "zod";
import { bajarFotoDeGoogle, esDelLocal, hayGoogle } from "@/lib/google";
import { leerSesion } from "@/lib/sesion";
import { crearCliente } from "@/lib/supabase";

const nada = (status: number) => new Response(null, { status, headers: { "Cache-Control": "no-store" } });

// La foto de Google pasa por acá para que la clave no salga del servidor y Google no vea
// quién mira. No se guarda en ningún lado.
export async function GET(pedido: Request, { params }: RouteContext<"/foto-local/[id]">) {
  const { id } = await params;
  const foto = new URL(pedido.url).searchParams.get("foto") ?? "";
  if (!hayGoogle() || !z.uuid().safeParse(id).success) return nada(404);
  const { perfil } = await leerSesion();
  if (!perfil || perfil.suspendido_en) return nada(404);

  const supabase = await crearCliente();
  const { data: local } = await supabase.from("heladerias").select("id, nombre, barrio, lat, lng").eq("id", id).maybeSingle();
  try {
    if (!local || !(await esDelLocal(foto, local))) return nada(404);
    const permiso = await supabase.rpc("gastar_foto_de_google");
    if (permiso.error) throw new Error(permiso.error.message);
    if (!permiso.data) return nada(429);

    const r = await bajarFotoDeGoogle(foto);
    const tipo = r.headers.get("content-type") ?? "";
    if (!r.ok || !/^image\/(jpeg|png|webp)$/.test(tipo)) return nada(502);
    // Cuánto puede recordarla el navegador lo dice Google. Solo el navegador: ningún caché intermedio.
    const cache = (r.headers.get("cache-control") ?? "no-store").replace("public", "private");
    return new Response(r.body, { headers: { "Content-Type": tipo, "Cache-Control": cache } });
  } catch (e) {
    console.error("No se pudo traer la foto de Google:", (e as Error).message);
    return nada(502);
  }
}
