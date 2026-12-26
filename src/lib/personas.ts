import "server-only";
import { leerPortadas } from "./heladerias";
import { crearCliente } from "./supabase";

const PERSONA = "id, usuario, gusto, foto";
export type Persona = { id: string; usuario: string; gusto: string; foto: string | null };

export async function leerPersona(usuario: string) {
  const supabase = await crearCliente();
  const { data, error } = await supabase.from("perfiles_completos").select("*").eq("usuario", usuario).maybeSingle();
  if (error) throw new Error("No se pudo leer el perfil", { cause: error });
  return data;
}

export async function leerFavoritas(usuarioId: string) {
  const supabase = await crearCliente();
  const { data, error } = await supabase
    .from("favoritas")
    .select("posicion, heladerias (id, nombre, barrio)")
    .eq("usuario_id", usuarioId)
    .order("posicion");
  if (error) throw new Error("No se pudieron leer las favoritas", { cause: error });
  // Una heladería oculta por moderación llega vacía.
  const favoritas = data.flatMap((f) => (f.heladerias ? [f.heladerias] : []));
  const portadas = await leerPortadas(favoritas.map((h) => h.id));
  return favoritas.map((h) => ({ ...h, foto: portadas.get(h.id) }));
}

/** Amigos y pedidos pendientes. Las reglas de la base solo devuelven los propios. */
export async function leerAmistades(yo: string) {
  const supabase = await crearCliente();
  const { data, error } = await supabase
    .from("amistades")
    .select(
      `solicitante_id, aceptada, solicitante:perfiles!amistades_solicitante_id_fkey (${PERSONA}), destinatario:perfiles!amistades_destinatario_id_fkey (${PERSONA})`,
    )
    .order("creada_en", { ascending: false });
  if (error) throw new Error("No se pudieron leer tus amigos", { cause: error });
  const amigos: Persona[] = [];
  const recibidos: Persona[] = [];
  const enviados: Persona[] = [];
  for (const { solicitante_id, aceptada, solicitante, destinatario } of data) {
    const mia = solicitante_id === yo;
    const otra = mia ? destinatario : solicitante;
    if (otra) (aceptada ? amigos : mia ? enviados : recibidos).push(otra);
  }
  amigos.sort((a, b) => a.usuario.localeCompare(b.usuario));
  return { amigos, recibidos, enviados };
}

export async function buscarPersonas(texto: string, yo: string): Promise<Persona[]> {
  const limpio = texto.trim().toLowerCase().replace(/^@/, "");
  // Solo los caracteres de un usuario: así nada de lo escrito funciona como comodín.
  if (!/^[a-z0-9._]{2,20}$/.test(limpio)) return [];
  const supabase = await crearCliente();
  const { data, error } = await supabase
    .from("perfiles")
    .select(PERSONA)
    .like("usuario", `${limpio.replace(/_/g, "\\_")}%`)
    .neq("id", yo)
    .order("usuario")
    .limit(20);
  if (error) throw new Error("No se pudo buscar", { cause: error });
  return data;
}
