"use server";

import { exigirPerfil } from "@/lib/sesion";
import { crearCliente } from "@/lib/supabase";

export async function marcarLeidos() {
  const perfil = await exigirPerfil();
  const supabase = await crearCliente();
  const { error } = await supabase
    .from("avisos")
    .update({ leido_en: new Date().toISOString() })
    .eq("para_id", perfil.id)
    .is("leido_en", null);
  if (error) console.error("No se pudieron marcar los avisos:", error.code);
}
