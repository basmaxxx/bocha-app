import "server-only";
import { cache } from "react";
import { crearCliente } from "./supabase";

export async function leerAvisos() {
  const supabase = await crearCliente();
  const { data, error } = await supabase
    .from("avisos_completos")
    .select("*")
    .order("creado_en", { ascending: false })
    .limit(60);
  if (error) throw new Error("No se pudieron leer los avisos", { cause: error });
  return data;
}

export const contarSinLeer = cache(async () => {
  const supabase = await crearCliente();
  const { count, error } = await supabase
    .from("avisos_completos")
    .select("id", { count: "exact", head: true })
    .eq("leido", false);
  // Un contador que falla no tiene que voltear la página entera.
  if (error) console.error("No se pudieron contar los avisos:", error.code);
  return count ?? 0;
});
