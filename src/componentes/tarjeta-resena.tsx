import Link from "next/link";
import { hace } from "@/lib/fechas";
import type { Resena } from "@/lib/resenas";
import { Avatar } from "./avatar";
import { Bochas } from "./bochas";
import { BotonLike } from "./boton-like";
import { Foto } from "./foto";
import { Sabores } from "./sabores";
import estilos from "./tarjeta-resena.module.css";

/**
 * "sin" evita repetir lo que la página ya dice: en una ficha sobra
 * la heladería, y en un perfil, la persona.
 */
export function TarjetaResena({ r, sin }: { r: Resena; sin?: "heladeria" | "autor" }) {
  return (
    <article className={estilos.tarjeta}>
      {sin !== "autor" && (
        <p className={estilos.persona}>
          <Avatar usuario={r.usuario} gusto={r.gusto} foto={r.foto_autor} />
          {r.usuario ? <Link href={`/perfil/${r.usuario}`}>@{r.usuario}</Link> : <strong>Usuario eliminado</strong>}
          <Fecha r={r} />
        </p>
      )}
      {sin !== "heladeria" && (
        <h2 className={estilos.lugar}>
          <Link href={`/heladeria/${r.heladeria_id}`}>{r.heladeria}</Link>
        </h2>
      )}
      <p className={estilos.nota}>
        <Bochas puntaje={r.puntaje} />
        {sin !== "heladeria" && <span>{r.verificada ? r.barrio : `${r.barrio}, sin verificar`}</span>}
        {sin === "autor" && <Fecha r={r} />}
      </p>
      {r.oculta && <p className="error">Moderación ocultó esta reseña. Solo la ves vos.</p>}
      {r.foto && <Foto ruta={r.foto} alt={`Foto de ${r.usuario ? `@${r.usuario}` : "la reseña"} en ${r.heladeria}`} className={estilos.foto} />}
      {r.texto && <p className={estilos.texto}>{r.texto}</p>}
      <Sabores sabores={r.sabores} />
      <div className={estilos.acciones}>
        <BotonLike resena={r.id} likes={r.likes ?? 0} meGusta={r.me_gusta ?? false} />
        <Link href={`/resena/${r.id}`} aria-label={`Comentarios: ${r.comentarios}`}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true">
            <path d="M4 5h16v11h-9l-5 4v-4H4z" />
          </svg>
          {r.comentarios}
        </Link>
      </div>
    </article>
  );
}

function Fecha({ r }: { r: Resena }) {
  return (
    <span className={estilos.fecha}>
      <time dateTime={r.creada_en}>{hace(r.creada_en)}</time>
      {r.editada_en && ", editada"}
    </span>
  );
}

export function ListaResenas({ resenas, siguiente, base, sin }: {
  resenas: Resena[];
  siguiente: string | null;
  /** Dirección de esta lista, para armar el link a las anteriores. */
  base: string;
  sin?: "heladeria" | "autor";
}) {
  return (
    <div>
      {resenas.map((r) => <TarjetaResena key={r.id} r={r} sin={sin} />)}
      {siguiente && (
        <Link href={`${base}${base.includes("?") ? "&" : "?"}antes=${encodeURIComponent(siguiente)}`} className={estilos.mas}>
          Ver anteriores
        </Link>
      )}
    </div>
  );
}
