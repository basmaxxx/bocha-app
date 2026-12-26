import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { Amistad } from "@/componentes/amistad";
import { Avatar } from "@/componentes/avatar";
import { Compartir } from "@/componentes/compartir";
import { Marco } from "@/componentes/marco";
import { buscarPersonas, leerAmistades, type Persona } from "@/lib/personas";
import { exigirPerfil } from "@/lib/sesion";
import estilos from "./amigos.module.css";

export const metadata: Metadata = { title: "Amigos" };

export default async function Amigos({ searchParams }: PageProps<"/amigos">) {
  const yo = await exigirPerfil();
  const { buscar } = await searchParams;
  const texto = typeof buscar === "string" ? buscar.slice(0, 40) : "";
  const [{ amigos, recibidos, enviados }, encontradas] = await Promise.all([
    leerAmistades(yo.id),
    texto ? buscarPersonas(texto, yo.id) : [],
  ]);
  const relacion = new Map([
    ...amigos.map((p) => [p.id, "amigo"] as const),
    ...recibidos.map((p) => [p.id, "recibida"] as const),
    ...enviados.map((p) => [p.id, "enviada"] as const),
  ]);
  const lista = (personas: Persona[]) => (
    <ul className={estilos.lista}>
      {personas.map((p) => (
        <li key={p.id}>
          <Link href={`/perfil/${p.usuario}`}>
            <Avatar {...p} />@{p.usuario}
          </Link>
          <Amistad id={p.id} usuario={p.usuario} relacion={relacion.get(p.id) ?? "nada"} />
        </li>
      ))}
    </ul>
  );

  return (
    <Marco>
      <h1>Amigos</h1>
      <search>
        <Form action="/amigos" replace scroll={false} className={estilos.busqueda}>
          <input type="search" name="buscar" defaultValue={texto} placeholder="Usuario" aria-label="Buscar por usuario" autoComplete="off" autoCapitalize="none" minLength={2} maxLength={21} required />
          <button className="boton-calmo">Buscar</button>
        </Form>
        <p className={estilos.ayuda}>Escribí cómo empieza su usuario, sin espacios.</p>
      </search>

      {texto && (
        <section>
          <h2>Resultados</h2>
          {encontradas.length ? lista(encontradas) : <p>No encontramos a nadie que empiece con “{texto}”.</p>}
        </section>
      )}
      {recibidos.length > 0 && <section><h2>Quieren ser tus amigos</h2>{lista(recibidos)}</section>}
      <section>
        <h2>Tus amigos</h2>
        {amigos.length ? lista(amigos) : <p>Todavía no sumaste a nadie. Buscá por usuario, o pasale tu perfil a alguien.</p>}
      </section>
      <div className={estilos.compartir}>
        <Compartir ruta={`/perfil/${yo.usuario}`} titulo={`@${yo.usuario} en Bocha`}>Compartir mi perfil</Compartir>
      </div>
      {enviados.length > 0 && <section><h2>Pedidos que mandaste</h2>{lista(enviados)}</section>}
    </Marco>
  );
}
