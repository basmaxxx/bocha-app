import "server-only";
import { redirect } from "next/navigation";
import { cache } from "react";
import { crearCliente } from "./supabase";

// "cache" evita repetir la consulta si varias partes de una misma página la piden.
export const leerSesion = cache(async () => {
  const supabase = await crearCliente();
  // getClaims verifica la firma del token. getSession solo lo lee, y no alcanza para confiar.
  const { data } = await supabase.auth.getClaims();
  const id = data?.claims.sub;
  if (!id) return { id: null, perfil: null };

  const { data: perfil, error } = await supabase
    .from("perfiles")
    .select("id, usuario, gusto, bio, foto, suspendido_en")
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error("No se pudo leer el perfil", { cause: error });
  return { id, perfil };
});

/** Para páginas internas: devuelve el perfil o manda a donde corresponda. */
export async function exigirPerfil() {
  const { id, perfil } = await leerSesion();
  if (!id) redirect("/");
  if (!perfil) redirect("/bienvenida");
  if (perfil.suspendido_en) redirect("/suspendida");
  return perfil;
}
