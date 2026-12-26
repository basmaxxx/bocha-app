"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { borrarFoto, subirFoto } from "@/lib/fotos";
import { MOTIVOS, TIPOS, type TipoReporte } from "@/lib/reportes";
import { leerMiResena } from "@/lib/resenas";
import { explicar, type Resultado } from "@/lib/resultado";
import { exigirPerfil } from "@/lib/sesion";
import { crearCliente } from "@/lib/supabase";

export type EstadoResena = { error?: string };

const esquema = z.object({
  puntaje: z.coerce.number("Elegí cuántas bochas le das.").min(0.5, "Elegí cuántas bochas le das.").max(5).multipleOf(0.5),
  texto: z.string().trim().max(1000, "Usá 1000 caracteres como máximo."),
  sabores: z.array(z.coerce.number().int().positive()).max(8, "Elegí hasta 8 sabores."),
});

export async function guardarResena(heladeria: string, _previo: EstadoResena, datos: FormData): Promise<EstadoResena> {
  const perfil = await exigirPerfil();
  const heladeria_id = z.uuid().parse(heladeria);
  const validado = esquema.safeParse({
    puntaje: datos.get("puntaje") ?? 0,
    // El navegador manda los saltos de línea como dos caracteres; así cuenta igual que el contador.
    texto: String(datos.get("texto") ?? "").replace(/\r\n/g, "\n"),
    sabores: datos.getAll("sabores"),
  });
  if (!validado.success) return { error: validado.error.issues[0].message };

  const anterior = await leerMiResena(heladeria_id, perfil.id);
  const archivo = datos.get("foto");
  let foto = datos.get("quitarFoto") ? null : (anterior?.foto ?? null);
  if (archivo instanceof File && archivo.size > 0) {
    const subida = await subirFoto(archivo, perfil.id, 1600);
    if (subida.error !== undefined) return { error: subida.error };
    foto = subida.ruta;
  }

  const supabase = await crearCliente();
  const { data: id, error } = await supabase.rpc("guardar_resena", {
    heladeria: heladeria_id,
    nota: validado.data.puntaje,
    comentario: validado.data.texto,
    ruta_foto: foto as string, // la función acepta null; los tipos generados no lo saben
    gustos: validado.data.sabores,
  });
  if (error) {
    if (foto !== anterior?.foto) await borrarFoto(foto);
    return { error: explicar(error) };
  }
  if (anterior?.foto && anterior.foto !== foto) await borrarFoto(anterior.foto);
  redirect(`/resena/${id}`);
}

export async function borrarResena(id: string): Promise<Resultado> {
  const perfil = await exigirPerfil();
  const supabase = await crearCliente();
  const { data, error } = await supabase
    .from("resenas")
    .delete()
    .match({ id: z.uuid().parse(id), autor_id: perfil.id })
    .select("foto, heladeria_id")
    .maybeSingle();
  if (error) return { error: explicar(error) };
  await borrarFoto(data?.foto);
  redirect(data ? `/heladeria/${data.heladeria_id}` : "/inicio");
}

export async function darLike(resena: string, gusta: boolean): Promise<Resultado> {
  const perfil = await exigirPerfil();
  const resena_id = z.uuid().parse(resena);
  const supabase = await crearCliente();
  const { error } = gusta
    ? await supabase.from("likes").insert({ resena_id })
    : await supabase.from("likes").delete().match({ resena_id, usuario_id: perfil.id });
  // 23505: ya estaba, por ejemplo desde otra pestaña.
  if (error && error.code !== "23505") return { error: explicar(error) };
}

export type EstadoComentario = { error?: string; texto?: string; enviados: number };

export async function comentar(resena: string, previo: EstadoComentario, datos: FormData): Promise<EstadoComentario> {
  await exigirPerfil();
  const resena_id = z.uuid().parse(resena);
  const texto = String(datos.get("texto") ?? "").replace(/\r\n/g, "\n").trim();
  if (!texto) return { ...previo, texto, error: "Escribí algo antes de enviar." };
  if (texto.length > 500) return { ...previo, texto, error: "Usá 500 caracteres como máximo." };
  const supabase = await crearCliente();
  const { error } = await supabase.from("comentarios").insert({ resena_id, texto });
  if (error) return { ...previo, texto, error: explicar(error) };
  refresh();
  return { enviados: previo.enviados + 1 };
}

export async function borrarComentario(id: string): Promise<Resultado> {
  const perfil = await exigirPerfil();
  const supabase = await crearCliente();
  const { error } = await supabase.from("comentarios").delete().match({ id: z.uuid().parse(id), autor_id: perfil.id });
  if (error) return { error: explicar(error) };
  refresh();
}

export type EstadoReporte = { error?: string; listo?: boolean };

export async function reportar(tipo: TipoReporte, id: string, _previo: EstadoReporte, datos: FormData): Promise<EstadoReporte> {
  await exigirPerfil();
  const validado = z
    .object({ tipo: z.enum(TIPOS), objeto_id: z.uuid(), motivo: z.enum(Object.keys(MOTIVOS)), detalle: z.string().trim().max(500) })
    .safeParse({ tipo, objeto_id: id, motivo: datos.get("motivo"), detalle: String(datos.get("detalle") ?? "") });
  if (!validado.success) return { error: "Revisá el reporte y probá de nuevo." };
  const supabase = await crearCliente();
  const { error } = await supabase.from("reportes").insert(validado.data);
  // 23505: ya lo había reportado. Para la persona es lo mismo.
  if (error && error.code !== "23505") return { error: explicar(error) };
  return { listo: true };
}
