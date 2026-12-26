import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/database.types";
import { entorno } from "@/lib/entorno";
import { crearCliente } from "@/lib/supabase";

export const maxDuration = 300;
const DURACION = 280_000; // menos que el máximo; al cortarse, el navegador vuelve a conectar solo
const LATIDO = 25_000;

/**
 * Avisos al instante. El navegador escucha acá y este servidor escucha a la base:
 * así la sesión nunca sale de la cookie que los scripts no pueden leer.
 */
export async function GET(pedido: Request) {
  const sesion = await crearCliente();
  const { data } = await sesion.auth.getClaims(); // verifica la firma
  const token = (await sesion.auth.getSession()).data.session?.access_token;
  if (!data || !token) return new Response(null, { status: 401 });

  const yo = data.claims.sub;
  const supabase = createClient<Database>(entorno.SUPABASE_URL, entorno.SUPABASE_PUBLISHABLE_KEY, {
    accessToken: async () => token,
  });
  // Antes de suscribir: si no, se conecta como anónimo y la base no lo deja escuchar.
  await supabase.realtime.setAuth(token);
  const texto = new TextEncoder();
  let cerrar = () => {};

  const flujo = new ReadableStream<Uint8Array>({
    start(control) {
      let abierto = true;
      const mandar = (linea: string) => {
        if (abierto) control.enqueue(texto.encode(linea));
      };
      const contar = async () => {
        const { count, error } = await supabase
          .from("avisos_completos")
          .select("id", { count: "exact", head: true })
          .eq("leido", false);
        if (!error) mandar(`data: ${count ?? 0}\n\n`);
      };
      const latido = setInterval(() => mandar(": sigo acá\n\n"), LATIDO);
      const fin = setTimeout(() => cerrar(), DURACION);
      cerrar = () => {
        if (!abierto) return;
        abierto = false;
        clearInterval(latido);
        clearTimeout(fin);
        void supabase.removeAllChannels();
        try {
          control.close();
        } catch {
          // El navegador ya había cortado.
        }
      };
      pedido.signal.addEventListener("abort", cerrar);

      mandar("retry: 3000\n\n");
      supabase
        .channel(`avisos-${yo}`)
        .on("postgres_changes", { event: "*", schema: "public", table: "avisos", filter: `para_id=eq.${yo}` }, contar)
        // La base confirma o rechaza la suscripción por acá; sin esto, un rechazo pasa inadvertido.
        // Al quedar escuchando cuenta una vez, por si llegó algo entre la página y la conexión.
        .on("system", {}, (m) => {
          if (m.status === "ok") void contar();
          else console.error("Los avisos en vivo no andan:", m.message);
        })
        .subscribe();
    },
    cancel: () => cerrar(),
  });

  return new Response(flujo, {
    headers: { "Content-Type": "text/event-stream", "Cache-Control": "no-store", "X-Accel-Buffering": "no" },
  });
}
