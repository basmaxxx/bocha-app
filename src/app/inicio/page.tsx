import type { Metadata } from "next";
import Link from "next/link";
import { Campana } from "@/componentes/campana";
import { Cartel } from "@/componentes/cartel";
import { Marco } from "@/componentes/marco";
import { ListaResenas } from "@/componentes/tarjeta-resena";
import { contarSinLeer } from "@/lib/avisos";
import { leerAmistades } from "@/lib/personas";
import { fechaValida, leerResenas } from "@/lib/resenas";
import { exigirPerfil } from "@/lib/sesion";
import estilos from "./inicio.module.css";

export const metadata: Metadata = { title: "Inicio" };

export default async function Inicio({ searchParams }: PageProps<"/inicio">) {
  const perfil = await exigirPerfil();
  const { ver, antes } = await searchParams;
  const { amigos } = await leerAmistades(perfil.id);
  // Quien recién llega no tiene amigos: que no lo reciba una página vacía.
  const deAmigos = ver === "amigos" || (ver !== "caba" && amigos.length > 0);
  const [{ resenas, siguiente }, sinLeer] = await Promise.all([
    leerResenas({ deAmigos, antes: fechaValida(antes) }),
    contarSinLeer(),
  ]);

  return (
    <Marco
      activa="inicio"
      techo={
        <header className={estilos.techo}>
          <div className={estilos.cartel}>
            <Cartel />
          </div>
          <Campana sinLeer={sinLeer} />
        </header>
      }
    >
      <h1 className="oculto">Inicio</h1>
      <nav aria-label="Qué reseñas ver" className={estilos.pestanas}>
        <Link href="/inicio?ver=amigos" aria-current={deAmigos ? "page" : undefined}>Amigos</Link>
        <Link href="/inicio?ver=caba" aria-current={deAmigos ? undefined : "page"}>Toda CABA</Link>
      </nav>

      <ListaResenas resenas={resenas} siguiente={siguiente} base={`/inicio?ver=${deAmigos ? "amigos" : "caba"}`} />

      {resenas.length === 0 &&
        (antes ? (
          <p>No hay reseñas anteriores.</p>
        ) : deAmigos ? (
          <section className={estilos.vacio}>
            <h2>{amigos.length ? "Tus amigos todavía no reseñaron" : "Todavía no sumaste amigos"}</h2>
            <p>Acá aparece lo que reseñan. Mientras tanto, podés mirar toda CABA.</p>
            <Link href="/amigos" className="boton">Buscar amigos</Link>
          </section>
        ) : (
          <section className={estilos.vacio}>
            <h2>Todavía no hay reseñas</h2>
            <p>Alguien tiene que ser el primero.</p>
            <Link href="/resenar" className="boton">Reseñar una heladería</Link>
          </section>
        ))}
    </Marco>
  );
}
