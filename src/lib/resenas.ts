import "server-only";
import { z } from "zod";
import type { Database } from "./database.types";
import { crearCliente } from "./supabase";

const esquemaSabores = z.array(z.object({ id: z.number(), nombre: z.string(), color: z.string() }));
export type Sabor = z.infer<typeof esquemaSabores>[number];

type Fila = Database["public"]["Views"]["resenas_completas"]["Row"];
export type Resena = Omit<Fila, "sabores"> & { sabores: Sabor[] };

const POR_PAGINA = 15;

type Filtro = { deAmigos?: boolean; heladeria?: string; autor?: string; antes?: string };

/** Las más nuevas primero. "antes" es la fecha de la última que ya se mostró. */
export async function leerResenas({ deAmigos, heladeria, autor, antes }: Filtro) {
  const supabase = await crearCliente();
  let consulta = supabase
    .from("resenas_completas")
    .select("*")
    .order("creada_en", { ascending: false })
    .limit(POR_PAGINA + 1); // una de más, para saber si hay otra página
  if (deAmigos) consulta = consulta.eq("de_amigo", true);
  if (heladeria) consulta = consulta.eq("heladeria_id", heladeria);
  if (autor) consulta = consulta.eq("autor_id", autor);
  if (antes) consulta = consulta.lt("creada_en", antes);
  const { data, error } = await consulta;
  if (error) throw new Error("No se pudieron leer las reseñas", { cause: error });
  const resenas = data.slice(0, POR_PAGINA).map(aResena);
  return { resenas, siguiente: data.length > POR_PAGINA ? resenas.at(-1)!.creada_en : null };
}

const aResena = (f: Fila): Resena => ({ ...f, sabores: esquemaSabores.parse(f.sabores) });

export async function leerResena(id: string) {
  const supabase = await crearCliente();
  const { data, error } = await supabase.from("resenas_completas").select("*").eq("id", id).maybeSingle();
  if (error) throw new Error("No se pudo leer la reseña", { cause: error });
  return data && aResena(data);
}

export async function leerMiResena(heladeria: string, yo: string) {
  const supabase = await crearCliente();
  const { data, error } = await supabase
    .from("resenas_completas")
    .select("*")
    .match({ heladeria_id: heladeria, autor_id: yo })
    .maybeSingle();
  if (error) throw new Error("No se pudo leer tu reseña", { cause: error });
  return data && aResena(data);
}

export async function leerComentarios(resena: string) {
  const supabase = await crearCliente();
  const { data, error } = await supabase
    .from("comentarios")
    .select("id, autor_id, texto, creado_en, oculto_en, perfiles (usuario, gusto, foto)")
    .eq("resena_id", resena)
    .order("creado_en")
    .limit(300);
  if (error) throw new Error("No se pudieron leer los comentarios", { cause: error });
  return data;
}

export async function leerSabores(): Promise<Sabor[]> {
  const supabase = await crearCliente();
  const { data, error } = await supabase.from("sabores").select("id, nombre, color").order("nombre");
  if (error) throw new Error("No se pudieron leer los sabores", { cause: error });
  return data;
}

/** La fecha de "?antes=" viene de la dirección, así que puede ser cualquier cosa. */
export const fechaValida = (v: unknown) => {
  const r = z.iso.datetime({ offset: true }).safeParse(v);
  return r.success ? r.data : undefined;
};
