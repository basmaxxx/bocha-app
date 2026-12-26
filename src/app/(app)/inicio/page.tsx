import type { Metadata } from "next";
import Link from "next/link";
import { Campana } from "@/componentes/campana";
import { Cartel } from "@/componentes/cartel";
import { Marco } from "@/componentes/marco";
import { Segmentado } from "@/componentes/segmentado";
import { ListaResenas } from "@/componentes/tarjeta-resena";
import { Vacio } from "@/componentes/vacio";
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
      <Segmentado
        nombre="Qué reseñas ver"
        actual={deAmigos ? "amigos" : "caba"}
        opciones={[
          { id: "amigos", nombre: "Amigos", href: "/inicio?ver=amigos" },
          { id: "caba", nombre: "Toda CABA", href: "/inicio?ver=caba" },
        ]}
      />

      <ListaResenas resenas={resenas} siguiente={siguiente} base={`/inicio?ver=${deAmigos ? "amigos" : "caba"}`} />

      {resenas.length === 0 &&
        (antes ? (
          <p>No hay reseñas anteriores.</p>
        ) : deAmigos ? (
          <Vacio titulo={amigos.length ? "Tus amigos todavía no reseñaron" : "Todavía no sumaste amigos"}>
            <p>Acá aparece lo que reseñan. Mientras tanto, podés mirar toda CABA.</p>
            <Link href="/amigos" className="boton">Buscar amigos</Link>
          </Vacio>
        ) : (
          <Vacio titulo="Todavía no hay reseñas">
            <p>Alguien tiene que ser el primero.</p>
            <Link href="/resenar" className="boton">Reseñar una heladería</Link>
          </Vacio>
        ))}
    </Marco>
  );
}
