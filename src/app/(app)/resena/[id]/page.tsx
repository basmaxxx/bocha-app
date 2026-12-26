import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { z } from "zod";
import { Avatar } from "@/componentes/avatar";
import { BotonAccion } from "@/componentes/boton-accion";
import { Marco } from "@/componentes/marco";
import { Reportar } from "@/componentes/reportar";
import { TarjetaResena } from "@/componentes/tarjeta-resena";
import { Volver } from "@/componentes/volver";
import { hace } from "@/lib/fechas";
import { leerPortadas } from "@/lib/heladerias";
import { leerComentarios, leerResena } from "@/lib/resenas";
import { exigirPerfil } from "@/lib/sesion";
import { borrarComentario, borrarResena } from "../acciones";
import { FormularioComentario } from "./formulario";
import estilos from "./resena.module.css";

const buscar = cache(async (id: string) => {
  await exigirPerfil();
  if (!z.uuid().safeParse(id).success) notFound();
  return (await leerResena(id)) ?? notFound();
});

export async function generateMetadata({ params }: PageProps<"/resena/[id]">): Promise<Metadata> {
  const r = await buscar((await params).id);
  return { title: `${r.heladeria}, por ${r.usuario ? `@${r.usuario}` : "usuario eliminado"}` };
}

export default async function PaginaResena({ params }: PageProps<"/resena/[id]">) {
  const yo = await exigirPerfil();
  const r = await buscar((await params).id);
  const [comentarios, portadas] = await Promise.all([leerComentarios(r.id), leerPortadas([r.heladeria_id])]);
  const esMia = r.autor_id === yo.id;

  return (
    <Marco>
      <header className={estilos.arriba}>
        <Volver si={`/heladeria/${r.heladeria_id}`} nombre="Volver" />
        <h1>Reseña<span className="oculto"> de {r.heladeria}</span></h1>
      </header>
      <TarjetaResena r={r} portada={portadas.get(r.heladeria_id)} />

      {esMia ? (
        <div className={estilos.mias}>
          <Link href={`/heladeria/${r.heladeria_id}/resenar`} className="boton-calmo">Editar</Link>
          <BotonAccion accion={borrarResena.bind(null, r.id)} confirmar={{ titulo: "¿Borrar tu reseña?", detalle: "También se borran sus likes y comentarios. No se puede deshacer.", verbo: "Borrar reseña" }}>
            Borrar
          </BotonAccion>
        </div>
      ) : (
        <Reportar tipo="resena" id={r.id} />
      )}

      <section className={estilos.comentarios}>
        <h2>Comentarios</h2>
        {comentarios.length === 0 && <p>Todavía no hay comentarios.</p>}
        {comentarios.map((c) => (
          <article key={c.id} id={`c-${c.id}`} className={estilos.comentario}>
            <Avatar usuario={c.perfiles?.usuario ?? null} gusto={c.perfiles?.gusto ?? null} foto={c.perfiles?.foto ?? null} />
            <div>
              <p className={estilos.autor}>
                {c.perfiles ? <Link href={`/perfil/${c.perfiles.usuario}`}>@{c.perfiles.usuario}</Link> : <strong>Usuario eliminado</strong>}
                <time dateTime={c.creado_en}>{hace(c.creado_en)}</time>
              </p>
              {c.oculto_en && <p className="error">Moderación ocultó este comentario.</p>}
              <p className={estilos.texto}>{c.texto}</p>
              {c.autor_id === yo.id ? (
                <BotonAccion accion={borrarComentario.bind(null, c.id)} className="enlace" confirmar={{ titulo: "¿Borrar tu comentario?", verbo: "Borrar comentario" }}>Borrar</BotonAccion>
              ) : (
                <Reportar tipo="comentario" id={c.id} />
              )}
            </div>
          </article>
        ))}
        <FormularioComentario resena={r.id} />
      </section>
    </Marco>
  );
}
