import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { Amistad } from "@/componentes/amistad";
import { Avatar } from "@/componentes/avatar";
import { BotonAccion } from "@/componentes/boton-accion";
import { Campana } from "@/componentes/campana";
import { Marco } from "@/componentes/marco";
import { Reportar } from "@/componentes/reportar";
import { ListaResenas } from "@/componentes/tarjeta-resena";
import { Vidriera } from "@/componentes/vidriera";
import { contarSinLeer } from "@/lib/avisos";
import { leerFavoritas, leerPersona } from "@/lib/personas";
import { fechaValida, leerResenas } from "@/lib/resenas";
import { exigirPerfil } from "@/lib/sesion";
import { bloquear } from "../acciones";
import estilos from "./perfil.module.css";

const buscar = cache(async (usuario: string) => {
  await exigirPerfil();
  return (await leerPersona(decodeURIComponent(usuario))) ?? notFound();
});

export async function generateMetadata({ params }: PageProps<"/perfil/[usuario]">): Promise<Metadata> {
  return { title: `@${(await buscar((await params).usuario)).usuario}` };
}

export default async function Perfil({ params, searchParams }: PageProps<"/perfil/[usuario]">) {
  const p = await buscar((await params).usuario);
  const antes = fechaValida((await searchParams).antes);
  const [favoritas, { resenas, siguiente }, sinLeer] = await Promise.all([
    leerFavoritas(p.id),
    leerResenas({ autor: p.id, antes }),
    contarSinLeer(),
  ]);
  const soyYo = p.relacion === "yo";

  return (
    <Marco
      techo={
        <header className={estilos.frente}>
          <div className={estilos.centro}>
            <div className={estilos.persona}>
              <Avatar usuario={p.usuario} gusto={p.gusto} foto={p.foto} grande />
              <div>
                <h1>@{p.usuario}</h1>
                {p.bio && <p>{p.bio}</p>}
              </div>
            </div>
            <dl className={estilos.datos}>
              <div><dt>{p.resenas === 1 ? "reseña" : "reseñas"}</dt><dd>{p.resenas}</dd></div>
              <div><dt>{p.amigos === 1 ? "amigo" : "amigos"}</dt><dd>{p.amigos}</dd></div>
            </dl>
            {soyYo ? (
              <div className={estilos.mios}>
                <Link href="/amigos" className="boton-calmo">Amigos</Link>
                <Link href="/ajustes" className="boton-calmo">Editar perfil</Link>
              </div>
            ) : (
              <Amistad id={p.id} usuario={p.usuario} relacion={p.relacion!} />
            )}
          </div>
          {soyYo && <Campana sinLeer={sinLeer} />}
        </header>
      }
    >
      {(favoritas.length > 0 || soyYo) && (
        <section>
          <h2>{soyYo ? "Mis cuatro favoritas" : "Sus favoritas"}</h2>
          {favoritas.length === 0 && <p>Abrí la ficha de una heladería y tocá “Favorita” para ponerla en tu vidriera.</p>}
          <div className={estilos.favoritas}>
            {favoritas.map((h, i) => <Vidriera key={h.id} h={h} variante={i} />)}
          </div>
        </section>
      )}
      <section className={estilos.resenas}>
        <h2>Reseñas</h2>
        {resenas.length === 0 && <p>{antes ? "No hay reseñas anteriores." : "Todavía no hay ninguna."}</p>}
        <ListaResenas resenas={resenas} siguiente={siguiente} base={`/perfil/${p.usuario}`} sin="autor" />
      </section>
      {!soyYo && (
        <footer>
          <Reportar tipo="perfil" id={p.id} />
          <BotonAccion
            accion={bloquear.bind(null, p.id)}
            className="enlace"
            confirmar={{ titulo: `¿Bloquear a @${p.usuario}?`, detalle: "No van a poder verse y, si son amigos, dejan de serlo. No se entera.", verbo: "Bloquear" }}
          >
            Bloquear
          </BotonAccion>
        </footer>
      )}
    </Marco>
  );
}
