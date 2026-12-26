"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { explicar, type Resultado } from "@/lib/resultado";
import { exigirPerfil } from "@/lib/sesion";
import { crearCliente } from "@/lib/supabase";

export async function pedirAmistad(id: string): Promise<Resultado> {
  await exigirPerfil();
  const supabase = await crearCliente();
  const { error } = await supabase.from("amistades").insert({ destinatario_id: z.uuid().parse(id) });
  // 23505: la otra persona lo pidió recién. Al actualizar aparece para aceptar.
  if (error && error.code !== "23505") return { error: explicar(error) };
  refresh();
}

export async function aceptarAmistad(id: string): Promise<Resultado> {
  const perfil = await exigirPerfil();
  const supabase = await crearCliente();
  const { error } = await supabase
    .from("amistades")
    .update({ aceptada: true })
    .match({ solicitante_id: z.uuid().parse(id), destinatario_id: perfil.id });
  if (error) return { error: explicar(error) };
  refresh();
}

/** Sirve para rechazar, cancelar y terminar: en los tres casos la arista desaparece. */
export async function quitarAmistad(id: string): Promise<Resultado> {
  const { id: yo } = await exigirPerfil();
  const otra = z.uuid().parse(id);
  const supabase = await crearCliente();
  const { error } = await supabase
    .from("amistades")
    .delete()
    .or(`and(solicitante_id.eq.${yo},destinatario_id.eq.${otra}),and(solicitante_id.eq.${otra},destinatario_id.eq.${yo})`);
  if (error) return { error: explicar(error) };
  refresh();
}

export async function bloquear(id: string): Promise<Resultado> {
  await exigirPerfil();
  const supabase = await crearCliente();
  const { error } = await supabase.from("bloqueos").insert({ bloqueado_id: z.uuid().parse(id) });
  if (error && error.code !== "23505") return { error: explicar(error) };
  redirect("/ajustes#bloqueos");
}

export async function desbloquear(id: string): Promise<Resultado> {
  const perfil = await exigirPerfil();
  const supabase = await crearCliente();
  const { error } = await supabase.from("bloqueos").delete().match({ bloqueador_id: perfil.id, bloqueado_id: z.uuid().parse(id) });
  if (error) return { error: explicar(error) };
  refresh();
}
