"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { explicar, type Resultado } from "@/lib/resultado";
import { exigirPerfil } from "@/lib/sesion";
import { crearCliente } from "@/lib/supabase";

export async function guardarQuieroIr(id: string, guardar: boolean): Promise<Resultado> {
  const perfil = await exigirPerfil();
  const heladeria_id = z.uuid().parse(id);
  const supabase = await crearCliente();
  const { error } = guardar
    ? await supabase.from("quiero_ir").insert({ heladeria_id })
    : await supabase.from("quiero_ir").delete().match({ heladeria_id, usuario_id: perfil.id });
  // 23505: ya estaba guardada, por ejemplo por un doble toque.
  if (error && error.code !== "23505") return { error: explicar(error) };
  refresh();
}

export async function cambiarFavorita(id: string, sumar: boolean): Promise<Resultado> {
  const perfil = await exigirPerfil();
  const heladeria_id = z.uuid().parse(id);
  const supabase = await crearCliente();
  if (!sumar) {
    const { error } = await supabase.from("favoritas").delete().match({ heladeria_id, usuario_id: perfil.id });
    if (error) return { error: explicar(error) };
    refresh();
    return;
  }
  const { data, error: errorLectura } = await supabase.from("favoritas").select("posicion").eq("usuario_id", perfil.id);
  if (errorLectura) return { error: explicar(errorLectura) };
  const libre = [1, 2, 3, 4].find((p) => !data.some((f) => f.posicion === p));
  if (!libre) return { error: "Ya tenés cuatro favoritas. Para sumar esta, sacá otra desde su ficha." };
  const { error } = await supabase.from("favoritas").insert({ posicion: libre, heladeria_id });
  if (error && error.code !== "23505") return { error: explicar(error) };
  refresh();
}

export async function confirmar(id: string): Promise<Resultado> {
  await exigirPerfil();
  const heladeria_id = z.uuid().parse(id);
  const supabase = await crearCliente();
  const { error } = await supabase.from("confirmaciones").insert({ heladeria_id });
  if (error && error.code !== "23505") return { error: explicar(error) };
  refresh();
}

const unRenglon = z.string().trim().transform((t) => t.replace(/\s+/g, " "));
const coordenada = z.string().min(1, "Falta marcar el lugar: acercá más el mapa.").pipe(z.coerce.number());

const esquema = z.object({
  nombre: unRenglon.pipe(z.string().min(2, "Escribí el nombre.").max(40, "Usá 40 caracteres como máximo.")),
  direccion: unRenglon.pipe(z.string().min(3, "Escribí la calle y la altura.").max(120, "Usá 120 caracteres como máximo.")),
  lat: coordenada,
  lng: coordenada,
});

export type EstadoCarga = {
  errores?: { nombre?: string[]; direccion?: string[]; lat?: string[] };
  general?: string;
  parecidas?: { id: string; nombre: string; detalle: string }[];
  valores?: { nombre: string; direccion: string; lat: string };
};

export async function cargarHeladeria(_previo: EstadoCarga, datos: FormData): Promise<EstadoCarga> {
  await exigirPerfil();
  const valores = {
    nombre: String(datos.get("nombre") ?? "").slice(0, 200),
    direccion: String(datos.get("direccion") ?? "").slice(0, 300),
    lat: String(datos.get("lat") ?? ""),
  };
  const validado = esquema.safeParse(Object.fromEntries(datos));
  if (!validado.success) return { valores, errores: z.flattenError(validado.error).fieldErrors };
  const { nombre, direccion, lat, lng } = validado.data;

  const supabase = await crearCliente();
  const { data: cercanas, error: errorBusqueda } = await supabase.rpc("heladerias_parecidas", { nombre, lat, lng });
  if (errorBusqueda) {
    console.error("Falló la búsqueda de parecidas:", errorBusqueda.code);
    return { valores, general: "No pudimos revisar si ya estaba cargada. Probá de nuevo." };
  }
  // El botón "No, es otra" manda las que la persona ya vio. Si después cambió
  // el nombre o el lugar y aparece una nueva, se vuelve a preguntar.
  const vistas = new Set(String(datos.get("vistas") ?? "").split(","));
  if (cercanas.some((c) => !vistas.has(c.id)))
    return {
      valores,
      parecidas: cercanas.map((c) => ({
        id: c.id,
        nombre: c.nombre_existente,
        detalle: `${c.direccion ?? c.barrio}, a ${c.metros} m del punto que marcaste`,
      })),
    };

  const { data, error } = await supabase.from("heladerias").insert({ nombre, direccion, lat, lng }).select("id").single();
  // BC001: el punto no cae en ningún barrio. 23514: ni siquiera cerca de la ciudad.
  if (error?.code === "BC001" || error?.code === "23514")
    return { valores, errores: { lat: ["Ese punto está fuera de CABA."] } };
  if (error) return { valores, general: explicar(error) };
  redirect(`/heladeria/${data.id}`);
}
