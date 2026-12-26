"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { borrarFoto, borrarTodasMisFotos, subirFoto } from "@/lib/fotos";
import { esquemaPerfil } from "@/lib/perfil";
import { explicar } from "@/lib/resultado";
import { exigirPerfil } from "@/lib/sesion";
import { crearCliente } from "@/lib/supabase";

export type EstadoAjustes = { errores?: { usuario?: string[] }; general?: string };

const esquema = esquemaPerfil.pick({ usuario: true, gusto: true }).extend({
  bio: z.string().trim().transform((t) => t.replace(/\s+/g, " ")).pipe(z.string().max(160, "Usá 160 caracteres como máximo.")),
});

export async function guardarPerfil(_previo: EstadoAjustes, datos: FormData): Promise<EstadoAjustes> {
  const perfil = await exigirPerfil();
  const validado = esquema.safeParse(Object.fromEntries(datos));
  if (!validado.success) {
    const errores = z.flattenError(validado.error).fieldErrors;
    return { errores, general: errores.bio?.[0] ?? errores.gusto?.[0] };
  }

  const archivo = datos.get("foto");
  let foto = datos.get("quitarFoto") ? null : perfil.foto;
  if (archivo instanceof File && archivo.size > 0) {
    const subida = await subirFoto(archivo, perfil.id, 512);
    if (subida.error !== undefined) return { general: subida.error };
    foto = subida.ruta;
  }

  const supabase = await crearCliente();
  const { error } = await supabase.from("perfiles").update({ ...validado.data, foto }).eq("id", perfil.id);
  if (error) {
    if (foto !== perfil.foto) await borrarFoto(foto);
    if (error.code === "23505") return { errores: { usuario: ["Ese usuario ya está en uso. Probá con otro."] } };
    if (error.code === "23514") return { errores: { usuario: ["Ese usuario está reservado. Probá con otro."] } };
    return { general: explicar(error) };
  }
  if (perfil.foto !== foto) await borrarFoto(perfil.foto);
  redirect(`/perfil/${validado.data.usuario}`);
}

export async function borrarCuenta(_previo: { error?: string }, datos: FormData): Promise<{ error?: string }> {
  const perfil = await exigirPerfil();
  const escrito = String(datos.get("confirmacion") ?? "").trim().toLowerCase().replace(/^@/, "");
  if (escrito !== perfil.usuario) return { error: `Escribí ${perfil.usuario} para confirmar.` };

  const supabase = await crearCliente();
  try {
    // Primero las fotos: después de borrar la cuenta ya no habría permiso.
    await borrarTodasMisFotos(perfil.id);
  } catch (e) {
    console.error(e);
    return { error: "No pudimos borrar tus fotos, así que tu cuenta sigue activa. Probá de nuevo en un rato." };
  }
  const { error } = await supabase.rpc("borrar_mi_cuenta", { borrar_textos: datos.get("borrarTextos") === "si" });
  if (error) return { error: explicar(error) };
  await supabase.auth.signOut({ scope: "local" });
  redirect("/?cuenta=borrada");
}
