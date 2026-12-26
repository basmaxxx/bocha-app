import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { z } from "zod";
import { Barra } from "@/componentes/barra";
import { BotonAccion } from "@/componentes/boton-accion";
import { CartelHeladeria } from "@/componentes/cartel-heladeria";
import { Reportar } from "@/componentes/reportar";
import { Muestra } from "@/componentes/sabores";
import { ListaResenas } from "@/componentes/tarjeta-resena";
import { contar, promedio } from "@/lib/fechas";
import { leerFicha } from "@/lib/heladerias";
import { fechaValida, leerMiResena, leerResenas } from "@/lib/resenas";
import { exigirPerfil } from "@/lib/sesion";
import { cambiarFavorita, confirmar, guardarQuieroIr } from "../acciones";
import estilos from "./ficha.module.css";

const buscar = cache(async (id: string) => {
  const perfil = await exigirPerfil();
  if (!z.uuid().safeParse(id).success) notFound();
  return (await leerFicha(id, perfil.id)) ?? notFound();
});

export async function generateMetadata({ params }: PageProps<"/heladeria/[id]">): Promise<Metadata> {
  const h = await buscar((await params).id);
  return { title: `${h.nombre}, ${h.barrio}` };
}

export default async function Ficha({ params, searchParams }: PageProps<"/heladeria/[id]">) {
  const yo = await exigirPerfil();
  const h = await buscar((await params).id);
  const antes = fechaValida((await searchParams).antes);
  const [mia, { resenas, siguiente }] = await Promise.all([leerMiResena(h.id, yo.id), leerResenas({ heladeria: h.id, antes })]);
  const faltan = 3 - h.confirmaciones;

  return (
    <div className={estilos.pagina}>
      <main>
        <div className={estilos.frente}>
          <h1>
            <CartelHeladeria nombre={h.nombre} barrio={h.barrio} verificada={h.verificada} />
          </h1>
          <Link href="/mapa" aria-label="Volver al mapa" className={estilos.volver}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M14 5l-7 7 7 7" />
            </svg>
          </Link>
        </div>

        <div className={estilos.contenido}>
          <p className={estilos.direccion}>
            {h.direccion ? `${h.direccion}, ${h.barrio}` : h.barrio}
            <a href={`https://www.openstreetmap.org/?mlat=${h.lat}&mlon=${h.lng}#map=18/${h.lat}/${h.lng}`} target="_blank" rel="noreferrer">
              Ver ubicación
            </a>
          </p>

          {h.puntaje && (
            <section aria-label="Puntaje" className={estilos.puntaje}>
              <p>
                <strong>{promedio(h.puntaje.promedio!)}</strong>
                {contar(h.puntaje.cantidad, "reseña", "reseñas")}
              </p>
              <Histograma valores={h.puntaje.histograma!} />
            </section>
          )}

          <div className={estilos.acciones}>
            <Link href={`/heladeria/${h.id}/resenar`} className="boton">{mia ? "Editar mi reseña" : "Reseñar"}</Link>
            <BotonAccion accion={guardarQuieroIr.bind(null, h.id, !h.guardada)} presionado={h.guardada}>
              {h.guardada ? "En tu lista" : "Quiero ir"}
            </BotonAccion>
            <BotonAccion accion={cambiarFavorita.bind(null, h.id, !h.favorita)} presionado={h.favorita}>
              {h.favorita ? "Es una de tus favoritas" : "Sumar a mis favoritas"}
            </BotonAccion>
          </div>

          {!h.verificada && (
            <section className={estilos.verificar}>
              <h2>¿Existe y está bien ubicada?</h2>
              <p>
                {faltan === 1 ? "Falta 1 confirmación" : `Faltan ${faltan} confirmaciones`} para encender el cartel de verificada.
              </p>
              {h.esMia ? (
                <p>La cargaste vos, así que la tienen que confirmar otras personas.</p>
              ) : h.yaConfirme ? (
                <p>Ya la confirmaste. ¡Gracias!</p>
              ) : (
                <BotonAccion accion={confirmar.bind(null, h.id)}>Sí, la conozco</BotonAccion>
              )}
            </section>
          )}

          {h.sabores.length > 0 && (
            <section className={estilos.gustos}>
              <h2>Los gustos más probados</h2>
              <ul>
                {h.sabores.map((s) => (
                  <li key={s.sabor_id}>
                    <Muestra color={s.color} />
                    {s.nombre}
                    <span aria-hidden="true" />
                    <strong>{s.veces}</strong>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section className={estilos.resenas}>
            <h2>Reseñas</h2>
            {resenas.length === 0 && <p>{antes ? "No hay reseñas anteriores." : "Todavía no hay reseñas de esta heladería."}</p>}
            <ListaResenas resenas={resenas} siguiente={siguiente} base={`/heladeria/${h.id}`} sin="heladeria" />
          </section>
          <footer className={estilos.fuente}>
            {h.importada && <p>Datos de colaboradores de OpenStreetMap.</p>}
            <Reportar tipo="heladeria" id={h.id} />
          </footer>
        </div>
      </main>
      <Barra />
    </div>
  );
}

function Histograma({ valores }: { valores: number[] }) {
  const maximo = Math.max(...valores);
  return (
    <figure className={estilos.histograma}>
      <svg viewBox="0 0 200 76" preserveAspectRatio="none" role="img" aria-label={`Cantidad de reseñas por puntaje, de media bocha a cinco: ${valores.join(", ")}`}>
        {valores.map((v, i) => {
          const alto = Math.max(3, (v / maximo) * 76);
          return <rect key={i} x={i * 20 + 1.5} y={76 - alto} width="17" height={alto} rx="2" data-fuerte={v > maximo * 0.6 || undefined} />;
        })}
      </svg>
      <figcaption><span>½ bocha</span><span>5 bochas</span></figcaption>
    </figure>
  );
}
