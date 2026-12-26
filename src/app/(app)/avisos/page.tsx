import type { Metadata } from "next";
import Link from "next/link";
import { Avatar } from "@/componentes/avatar";
import { Marco } from "@/componentes/marco";
import { Vacio } from "@/componentes/vacio";
import { contarSinLeer, leerAvisos } from "@/lib/avisos";
import { hace } from "@/lib/fechas";
import { exigirPerfil } from "@/lib/sesion";
import estilos from "./avisos.module.css";
import { MarcarLeidos } from "./marcar-leidos";

export const metadata: Metadata = { title: "Avisos" };

type Aviso = Awaited<ReturnType<typeof leerAvisos>>[number];

function contenido(a: Aviso): { texto: string; href: string } {
  const quien = `@${a.usuario}`;
  const resena = `/resena/${a.resena_id}`;
  switch (a.tipo) {
    case "like": return { texto: `A ${quien} le gustó tu reseña de ${a.heladeria}.`, href: resena };
    case "comentario": return { texto: `${quien} comentó tu reseña de ${a.heladeria}.`, href: `${resena}#c-${a.comentario_id}` };
    case "respuesta": return { texto: `${quien} también comentó la reseña de ${a.heladeria}.`, href: `${resena}#c-${a.comentario_id}` };
    case "pedido": return { texto: `${quien} quiere ser tu amigo o amiga.`, href: "/amigos" };
    case "amistad": return { texto: `${quien} aceptó tu pedido de amistad.`, href: `/perfil/${a.usuario}` };
    case "verificada": return { texto: `¡Se encendió el cartel! ${a.heladeria}, que cargaste vos, ya está verificada.`, href: `/heladeria/${a.heladeria_id}` };
    default: return { texto: `Moderación ocultó ${a.comentario_id ? "un comentario tuyo" : "tu reseña"} de ${a.heladeria}.`, href: resena };
  }
}

export default async function Avisos() {
  await exigirPerfil();
  const [avisos, sinLeer] = await Promise.all([leerAvisos(), contarSinLeer()]);
  return (
    <Marco>
      <h1>Avisos</h1>
      <MarcarLeidos sinLeer={sinLeer} />
      {avisos.length === 0 && (
        <Vacio titulo="Todavía no hay avisos">
          <p>Acá te enterás de likes, comentarios y pedidos de amistad.</p>
        </Vacio>
      )}
      <ul className={estilos.lista}>
        {avisos.map((a) => {
          const { texto, href } = contenido(a);
          return (
            <li key={a.id} data-nuevo={!a.leido || undefined}>
              <Link href={href}>
                {a.usuario ? (
                  <Avatar usuario={a.usuario} gusto={a.gusto} foto={a.foto} />
                ) : (
                  <Avatar usuario="bocha" gusto="frutilla" foto={null} />
                )}
                <span>
                  {!a.leido && <span className="oculto">Nuevo: </span>}
                  {texto} <time dateTime={a.creado_en}>{hace(a.creado_en)}</time>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </Marco>
  );
}
