import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BotonAccion } from "@/componentes/boton-accion";
import { Foto } from "@/componentes/foto";
import { Marco } from "@/componentes/marco";
import { contar, hace } from "@/lib/fechas";
import { MOTIVOS } from "@/lib/reportes";
import { exigirPerfil } from "@/lib/sesion";
import { crearCliente } from "@/lib/supabase";
import { descartar, moderar } from "./acciones";
import { Fusionar } from "./fusionar";
import estilos from "./moderacion.module.css";

export const metadata: Metadata = { title: "Moderación" };

const NOMBRES: Record<string, string> = { resena: "Reseña", comentario: "Comentario", perfil: "Perfil", heladeria: "Heladería" };

type Objeto = { tipo: string; objeto_id: string; texto: string; usuario: string; resena_id: string; heladeria: string };

export default async function Moderacion() {
  await exigirPerfil();
  const supabase = await crearCliente();
  // Quien no modera ni se entera de que esta página existe. Igual, la base también lo controla.
  if (!(await supabase.rpc("soy_moderador")).data) notFound();
  const [reportes, ocultos] = await Promise.all([supabase.rpc("panel_reportes"), supabase.rpc("panel_ocultos")]);
  const error = reportes.error ?? ocultos.error;
  if (error) throw new Error("No se pudo leer el panel", { cause: error });

  return (
    <Marco>
      <h1>Moderación</h1>
      <section className={estilos.seccion}>
        <h2>Reportes pendientes</h2>
        {reportes.data!.length === 0 && <p>No hay nada para revisar.</p>}
        {reportes.data!.map((r) => (
          <article key={r.tipo + r.objeto_id} className={estilos.caso}>
            <p className={estilos.meta}>
              {contar(r.cantidad, "reporte", "reportes")}, {hace(r.desde)}: {r.motivos.map((m) => MOTIVOS[m]?.nombre ?? m).join("; ")}
            </p>
            <Contenido o={r} />
            {r.foto && <Foto ruta={r.foto} alt="Foto reportada" className={estilos.foto} />}
            {r.detalles.map((d, i) => <blockquote key={i}>{d}</blockquote>)}
            <div className={estilos.acciones}>
              <BotonAccion accion={moderar.bind(null, r.tipo, r.objeto_id, true)} confirmar={
                  r.tipo === "perfil"
                    ? { titulo: "¿Suspender esta cuenta?", detalle: "Deja de ver Bocha y nadie ve lo suyo. Se puede deshacer.", verbo: "Suspender cuenta" }
                    : { titulo: "¿Ocultarlo?", detalle: "Nadie más lo va a ver. Se puede deshacer.", verbo: "Ocultar" }
                }>
                {r.tipo === "perfil" ? "Suspender cuenta" : "Ocultar"}
              </BotonAccion>
              <BotonAccion accion={descartar.bind(null, r.tipo, r.objeto_id)}>Está bien, descartar</BotonAccion>
            </div>
            {r.tipo === "heladeria" && <Fusionar repetida={r.objeto_id} nombre={r.heladeria} />}
          </article>
        ))}
      </section>

      <section className={estilos.seccion}>
        <h2>Oculto ahora</h2>
        {ocultos.data!.length === 0 && <p>No hay nada oculto.</p>}
        {ocultos.data!.map((o) => (
          <article key={o.tipo + o.objeto_id} className={estilos.caso}>
            <p className={estilos.meta}>Desde {hace(o.oculto_en)}</p>
            <Contenido o={o} />
            <BotonAccion accion={moderar.bind(null, o.tipo, o.objeto_id, false)}>
              {o.tipo === "perfil" ? "Reactivar cuenta" : "Volver a mostrar"}
            </BotonAccion>
          </article>
        ))}
      </section>
    </Marco>
  );
}

function Contenido({ o }: { o: Objeto }) {
  const href =
    o.tipo === "perfil" ? `/perfil/${o.usuario}` : o.tipo === "heladeria" ? `/heladeria/${o.objeto_id}` : `/resena/${o.resena_id}`;
  return (
    <div>
      <h3>
        <Link href={href}>
          {NOMBRES[o.tipo]} {o.heladeria && (o.tipo === "heladeria" ? o.heladeria : `de ${o.heladeria}`)}
        </Link>
        {o.usuario && ` (@${o.usuario})`}
      </h3>
      <p>{o.texto || "Sin texto."}</p>
    </div>
  );
}
