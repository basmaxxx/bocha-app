import { achicarFoto, RUTA_FOTO } from "@/lib/fotos";
import { crearCliente } from "@/lib/supabase";

// Las fotos no tienen dirección pública. La base decide si quien pide puede verla.
export async function GET(pedido: Request, { params }: RouteContext<"/foto/[...ruta]">) {
  const ruta = (await params).ruta.join("/");
  if (!RUTA_FOTO.test(ruta)) return new Response(null, { status: 404 });
  const supabase = await crearCliente();
  const { data } = await supabase.storage.from("fotos").download(ruta);
  if (!data) return new Response(null, { status: 404 });
  const mini = new URL(pedido.url).searchParams.has("mini");
  return new Response(mini ? new Uint8Array(await achicarFoto(data)) : data, {
    headers: { "Content-Type": "image/webp", "Cache-Control": "private, max-age=86400" },
  });
}
