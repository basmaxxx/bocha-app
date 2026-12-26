import "server-only";
import sharp from "sharp";
import { crearCliente } from "./supabase";

export const RUTA_FOTO = /^[0-9a-f-]{36}\/[0-9a-f-]{36}\.webp$/;

/**
 * Vuelve a dibujar la imagen antes de guardarla. Con eso se van los datos ocultos
 * (como la ubicación del celular) y cualquier archivo que no sea una foto de verdad.
 */
export async function subirFoto(archivo: File, yo: string, lado: number) {
  let imagen: Buffer;
  try {
    imagen = await sharp(await archivo.arrayBuffer(), { limitInputPixels: 40_000_000 })
      .rotate() // aplica la orientación, que también es un dato oculto
      .resize(lado, lado, { fit: "inside", withoutEnlargement: true })
      .webp({ quality: 78 })
      .toBuffer();
  } catch {
    return { error: "No pudimos leer esa foto. Probá con otra." };
  }
  const ruta = `${yo}/${crypto.randomUUID()}.webp`;
  const supabase = await crearCliente();
  const { error } = await supabase.storage.from("fotos").upload(ruta, imagen, { contentType: "image/webp" });
  if (error) {
    console.error("No se pudo subir la foto:", error.message);
    return { error: "No pudimos subir la foto. Probá de nuevo en un rato." };
  }
  return { ruta };
}

/** Cuadrada y liviana. Alcanza para mostrarla nítida a 90 px en un celular. */
export const achicarFoto = async (foto: Blob) =>
  sharp(await foto.arrayBuffer()).resize(270, 270, { fit: "cover" }).webp({ quality: 72 }).toBuffer();

export async function borrarFoto(ruta: string | null | undefined) {
  if (!ruta) return;
  const supabase = await crearCliente();
  const { error } = await supabase.storage.from("fotos").remove([ruta]);
  // Queda huérfana, pero nadie puede verla: ninguna reseña ni perfil la nombra.
  if (error) console.error("No se pudo borrar una foto:", error.message);
}

export async function borrarTodasMisFotos(yo: string) {
  const supabase = await crearCliente();
  for (;;) {
    const { data, error } = await supabase.storage.from("fotos").list(yo, { limit: 100 });
    if (error) throw new Error("No se pudieron leer las fotos", { cause: error });
    if (data.length === 0) return;
    const borradas = await supabase.storage.from("fotos").remove(data.map((f) => `${yo}/${f.name}`));
    if (borradas.error || borradas.data.length === 0)
      throw new Error("No se pudieron borrar las fotos", { cause: borradas.error });
  }
}
