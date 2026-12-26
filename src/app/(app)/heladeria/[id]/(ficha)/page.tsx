import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache, Suspense } from "react";
import { z } from "zod";
import { BotonAccion } from "@/componentes/boton-accion";
import { Frente } from "@/componentes/frente";
import { FrenteDeGoogle } from "@/componentes/frente-de-google";
import { Reportar } from "@/componentes/reportar";
import { Muestra } from "@/componentes/sabores";
import { ListaResenas } from "@/componentes/tarjeta-resena";
import { contar, promedio } from "@/lib/fechas";
import { hayGoogle, leerFotoDeGoogle } from "@/lib/google";
import { leerFicha } from "@/lib/heladerias";
import type { HeladeriaBreve } from "@/lib/recorrido";
import { fechaValida, leerMiResena, leerResenas } from "@/lib/resenas";
import { exigirPerfil } from "@/lib/sesion";
import { cambiarFavorita, confirmar, guardarQuieroIr } from "../../acciones";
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

/** Abre la búsqueda de Google Maps, donde están sus fotos y cómo llegar. Un link no necesita clave ni cuesta. */
const enGoogleMaps = (h: { nombre: string; direccion: string | null; barrio: string }) =>
  `https://www.google.com/maps/search/?${new URLSearchParams({
    api: "1",
    query: `Heladería ${h.nombre}, ${h.direccion ?? h.barrio}, Buenos Aires`,
  })}`;

export default async function Ficha({ params, searchParams }: PageProps<"/heladeria/[id]">) {
  const yo = await exigirPerfil();
  const h = await buscar((await params).id);
  const antes = fechaValida((await searchParams).antes);
  const [mia, { resenas, siguiente }] = await Promise.all([leerMiResena(h.id, yo.id), leerResenas({ heladeria: h.id, antes })]);
  const breve = { id: h.id, nombre: h.nombre, barrio: h.barrio, verificada: h.verificada, foto: h.portada?.foto };
  const faltan = 3 - h.confirmaciones;

  return (
    <main className={estilos.ficha}>
      {h.portada || !hayGoogle() ? (
        <Frente h={breve} />
      ) : (
        // La ficha no espera a Google: arranca con el cartel y, si hay foto, lo reemplaza.
        <Suspense fallback={<Frente h={breve} />}>
          <FrenteConGoogle h={h} breve={breve} />
        </Suspense>
      )}

      <div className={estilos.contenido}>
        <div className={estilos.datos}>
          <p className={estilos.direccion}>
            {h.direccion ? `${h.direccion}, ${h.barrio}` : `${h.barrio}. Sin dirección cargada.`}
            {h.portada && (
              <Link href={`/resena/${h.portada.resena_id}`}>
                Foto de {h.portada.usuario ? `@${h.portada.usuario}` : "una reseña"}
              </Link>
            )}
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
            <div>
              <BotonAccion
                accion={guardarQuieroIr.bind(null, h.id, !h.guardada)}
                presionado={h.guardada}
                className={estilos.tecla}
                prendido={<><Icono d="M6 4h12v16l-6-4.500L6 20z" />En tu lista</>}
              >
                <Icono d="M6 4h12v16l-6-4.500L6 20z" />Quiero ir
              </BotonAccion>
              <BotonAccion
                accion={cambiarFavorita.bind(null, h.id, !h.favorita)}
                presionado={h.favorita}
                className={estilos.tecla}
                prendido={<><Icono d={ESTRELLA} />Es favorita</>}
              >
                <Icono d={ESTRELLA} />Favorita
              </BotonAccion>
              <a href={enGoogleMaps(h)} target="_blank" rel="noreferrer" className={estilos.tecla}>
                <Icono d="M4 11.500L20 4l-7.500 16-2-6.500z" />Google Maps
              </a>
            </div>
          </div>

          {!h.portada && (
            <p className={estilos.sinFoto}>
              ¿Tenés una foto? {mia ? "Sumala a tu reseña" : "Reseñala con ella"} y va a ser su portada.
            </p>
          )}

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
        </div>

        <section className={estilos.resenas}>
          <h2>Reseñas</h2>
          {resenas.length === 0 && <p>{antes ? "No hay reseñas anteriores." : "Todavía no hay reseñas de esta heladería."}</p>}
          <ListaResenas resenas={resenas} siguiente={siguiente} base={`/heladeria/${h.id}`} sin="heladeria" />
          <footer className={estilos.fuente}>
            {h.importada && <p>Datos de colaboradores de OpenStreetMap.</p>}
            <Reportar tipo="heladeria" id={h.id} />
          </footer>
        </section>
      </div>
    </main>
  );
}

type Datos = NonNullable<Awaited<ReturnType<typeof leerFicha>>>;

async function FrenteConGoogle({ h, breve }: { h: Datos; breve: HeladeriaBreve }) {
  const foto = await leerFotoDeGoogle(h);
  return foto ? <FrenteDeGoogle h={breve} foto={foto} /> : <Frente h={breve} />;
}

const ESTRELLA = "M12 3.500l2.600 5.400 5.900.8-4.300 4.100 1 5.900-5.200-2.800-5.200 2.800 1-5.900L3.500 9.700l5.900-.8z";

const Icono = ({ d }: { d: string }) => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);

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
