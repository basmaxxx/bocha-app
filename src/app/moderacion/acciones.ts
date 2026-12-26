"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { TIPOS } from "@/lib/reportes";
import { explicar, type Resultado } from "@/lib/resultado";
import { exigirPerfil } from "@/lib/sesion";
import { crearCliente } from "@/lib/supabase";

// Ninguna acción pregunta si quien llama modera: lo exige cada función de la base.

export async function moderar(tipo: string, id: string, ocultar: boolean): Promise<Resultado> {
  await exigirPerfil();
  const supabase = await crearCliente();
  const { error } = await supabase.rpc("moderar", { que: z.enum(TIPOS).parse(tipo), cual: z.uuid().parse(id), ocultar });
  if (error?.code === "42501" && tipo === "perfil") return { error: "No se puede suspender a quien modera." };
  if (error) return { error: explicar(error) };
  refresh();
}

export async function descartar(tipo: string, id: string): Promise<Resultado> {
  await exigirPerfil();
  const supabase = await crearCliente();
  const { error } = await supabase.rpc("descartar_reportes", { que: z.enum(TIPOS).parse(tipo), cual: z.uuid().parse(id) });
  if (error) return { error: explicar(error) };
  refresh();
}

export type EstadoFusion = { error?: string; correcta?: { id: string; nombre: string; lugar: string } };

/** En dos pasos: primero muestra con cuál se va a juntar, después lo hace. */
export async function fusionar(repetida: string, previo: EstadoFusion, datos: FormData): Promise<EstadoFusion> {
  await exigirPerfil();
  const supabase = await crearCliente();

  if (datos.get("paso") === "confirmar" && previo.correcta) {
    const { error } = await supabase.rpc("fusionar_heladerias", { repetida: z.uuid().parse(repetida), correcta: z.uuid().parse(previo.correcta.id) });
    if (error) return { error: explicar(error) };
    redirect(`/heladeria/${previo.correcta.id}`);
  }

  const id = String(datos.get("link") ?? "").match(/[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}/i)?.[0].toLowerCase();
  if (!id) return { error: "Pegá el link de la ficha correcta." };
  if (id === repetida) return { error: "Ese link es de la misma heladería." };
  const { data, error } = await supabase.from("heladerias").select("id, nombre, direccion, barrio").eq("id", id).maybeSingle();
  if (error) return { error: explicar(error) };
  if (!data) return { error: "No encontramos esa heladería." };
  return { correcta: { id: data.id, nombre: data.nombre, lugar: [data.direccion, data.barrio].filter(Boolean).join(", ") } };
}
