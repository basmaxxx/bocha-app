"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { entorno } from "@/lib/entorno";
import { esquemaPerfil } from "@/lib/perfil";
import { crearCliente } from "@/lib/supabase";

export async function entrarConGoogle() {
  const supabase = await crearCliente();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: new URL("/auth/callback", entorno.SITE_URL).href,
      queryParams: { prompt: "select_account" },
    },
  });
  redirect(error ? "/?error=login" : data.url);
}

export async function salir() {
  const supabase = await crearCliente();
  await supabase.auth.signOut({ scope: "local" });
  redirect("/");
}

export type EstadoPerfil = {
  errores?: { usuario?: string[]; gusto?: string[]; confirmo16?: string[] };
  general?: string;
  valores?: { usuario: string; gusto: string; confirmo16: boolean };
};

export async function crearPerfil(_previo: EstadoPerfil, datos: FormData): Promise<EstadoPerfil> {
  const valores = {
    usuario: String(datos.get("usuario") ?? "").slice(0, 60),
    gusto: String(datos.get("gusto") ?? ""),
    confirmo16: datos.get("confirmo16") === "si",
  };
  const validado = esquemaPerfil.safeParse(Object.fromEntries(datos));
  if (!validado.success) return { valores, errores: z.flattenError(validado.error).fieldErrors };

  const supabase = await crearCliente();
  const { data } = await supabase.auth.getClaims();
  if (!data) redirect("/");

  const { error } = await supabase.from("perfiles").insert({
    id: data.claims.sub,
    usuario: validado.data.usuario,
    gusto: validado.data.gusto,
    confirmo_16: true,
  });

  // 23505: valor repetido. Si lo repetido es la clave primaria, ya tenía perfil.
  if (error?.code === "23505" && !error.message.includes("perfiles_pkey"))
    return { valores, errores: { usuario: ["Ese usuario ya está en uso. Probá con otro."] } };
  // 23514: no pasó una regla de la tabla. A esta altura solo puede ser un nombre reservado.
  if (error?.code === "23514")
    return { valores, errores: { usuario: ["Ese usuario está reservado. Probá con otro."] } };
  if (error && error.code !== "23505") {
    console.error("No se pudo crear el perfil:", error.code);
    return { valores, general: "No pudimos crear tu perfil. Probá de nuevo en un rato." };
  }
  redirect("/inicio");
}
