import "server-only";
import { crearCliente } from "./supabase";

export type Heladeria = {
  id: string;
  nombre: string;
  barrio: string;
  direccion: string | null;
  lat: number;
  lng: number;
  verificada: boolean;
  promedio?: number;
  resenas?: number;
};

const COLUMNAS = "id, nombre, barrio, direccion, lat, lng, verificada_en";
const POR_PAGINA = 1000; // la API nunca devuelve más de mil filas juntas

type Fila = Omit<Heladeria, "verificada"> & { verificada_en: string | null };
const aHeladeria = ({ verificada_en, ...h }: Fila): Heladeria => ({ ...h, verificada: verificada_en !== null });

/** Todas. Son pocas para una sola ciudad: el mapa filtra en el celular, sin esperar al servidor. */
export async function leerHeladerias() {
  const [filas, puntajes] = await Promise.all([leerFilas(), leerPuntajes()]);
  return filas.map((h) => {
    const p = puntajes.get(h.id);
    return p ? { ...h, promedio: p.promedio, resenas: p.cantidad } : h;
  });
}

/** Las mejores primero, según el puntaje que compensa a las que tienen pocas reseñas. */
export async function leerRanking() {
  const [filas, puntajes] = await Promise.all([leerFilas(), leerPuntajes()]);
  return filas
    .flatMap((h) => {
      const p = puntajes.get(h.id);
      return p ? [{ ...h, promedio: p.promedio, resenas: p.cantidad, ajustado: p.ajustado }] : [];
    })
    .sort((a, b) => b.ajustado - a.ajustado || b.resenas - a.resenas);
}

async function leerPuntajes() {
  const supabase = await crearCliente();
  const todos = new Map<string, { promedio: number; cantidad: number; ajustado: number }>();
  for (let desde = 0; ; desde += POR_PAGINA) {
    const { data, error } = await supabase
      .from("puntajes")
      .select("heladeria_id, promedio, cantidad, ajustado")
      .order("heladeria_id")
      .range(desde, desde + POR_PAGINA - 1);
    if (error) throw new Error("No se pudieron leer los puntajes", { cause: error });
    for (const { heladeria_id, promedio, cantidad, ajustado } of data)
      todos.set(heladeria_id, { promedio: promedio!, cantidad: cantidad!, ajustado: ajustado! });
    if (data.length < POR_PAGINA) return todos;
  }
}

async function leerFilas() {
  const supabase = await crearCliente();
  const todas: Heladeria[] = [];
  for (let desde = 0; ; desde += POR_PAGINA) {
    const { data, error } = await supabase
      .from("heladerias")
      .select(COLUMNAS)
      .order("nombre")
      .order("id")
      .range(desde, desde + POR_PAGINA - 1);
    if (error) throw new Error("No se pudieron leer las heladerías", { cause: error });
    todas.push(...data.map(aHeladeria));
    if (data.length < POR_PAGINA) return todas;
  }
}

export async function leerFicha(id: string, usuarioId: string) {
  const supabase = await crearCliente();
  const [heladeria, confirmaciones, guardada, favorita, puntaje, sabores] = await Promise.all([
    supabase.from("heladerias").select(`${COLUMNAS}, creada_por, osm_id`).eq("id", id).maybeSingle(),
    supabase.from("confirmaciones").select("usuario_id").eq("heladeria_id", id),
    supabase.from("quiero_ir").select("heladeria_id").eq("heladeria_id", id).maybeSingle(),
    supabase.from("favoritas").select("posicion").match({ heladeria_id: id, usuario_id: usuarioId }).maybeSingle(),
    supabase.from("puntajes").select("cantidad, promedio, histograma").eq("heladeria_id", id).maybeSingle(),
    supabase.from("sabores_por_heladeria").select("sabor_id, nombre, color, veces").eq("heladeria_id", id)
      .order("veces", { ascending: false }).order("nombre").limit(5),
  ]);
  const error = [heladeria, confirmaciones, guardada, favorita, puntaje, sabores].find((r) => r.error)?.error;
  if (error) throw new Error("No se pudo leer la heladería", { cause: error });
  if (!heladeria.data) return null;

  const { creada_por, osm_id, ...fila } = heladeria.data;
  return {
    ...aHeladeria(fila),
    importada: osm_id !== null,
    esMia: creada_por === usuarioId,
    confirmaciones: confirmaciones.data!.length,
    yaConfirme: confirmaciones.data!.some((c) => c.usuario_id === usuarioId),
    guardada: guardada.data !== null,
    favorita: favorita.data !== null,
    puntaje: puntaje.data,
    sabores: sabores.data!,
  };
}

export async function leerQuieroIr() {
  const supabase = await crearCliente();
  const { data, error } = await supabase
    .from("quiero_ir")
    .select(`heladerias (${COLUMNAS})`)
    .order("creado_en", { ascending: false });
  if (error) throw new Error("No se pudo leer tu lista", { cause: error });
  return data.map((f) => aHeladeria(f.heladerias));
}
