"use client";

import "maplibre-gl/dist/maplibre-gl.css";
import type { Map as Mapa } from "maplibre-gl";
import Link from "next/link";
import { useActionState, useEffect, useRef, useState } from "react";
import { abrirMapa, pedirUbicacion } from "@/lib/abrir-mapa";
import type { Punto } from "@/lib/distancia";
import { intentar, SIN_CONEXION } from "@/lib/intentar";
import { cargarHeladeria, type EstadoCarga } from "../acciones";
import estilos from "./nueva.module.css";

// Más lejos que esto, un píxel son varios metros y la marca puede errar de cuadra.
const ZOOM_PRECISO = 15.5;

export function FormularioCarga() {
  const [estado, accion, enviando] = useActionState(
    (previo: EstadoCarga, datos: FormData): Promise<EstadoCarga> =>
      intentar(() => cargarHeladeria(previo, datos), {
        ...previo,
        valores: Object.fromEntries(datos) as EstadoCarga["valores"],
        general: SIN_CONEXION,
      }),
    {},
  );
  const { errores, valores, parecidas } = estado;
  const contenedor = useRef<HTMLDivElement>(null);
  const mapa = useRef<Mapa | null>(null);
  const [punto, setPunto] = useState<Punto | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);

  useEffect(() => {
    const salida = new AbortController();
    abrirMapa(contenedor.current!, { zoom: 12, dosDedos: true }, salida.signal)
      .then((m) => {
        if (!m) return;
        mapa.current = m;
        m.on("moveend", () => {
          const { lat, lng } = m.getCenter();
          setPunto(m.getZoom() >= ZOOM_PRECISO ? { lat, lng } : null);
        });
      })
      .catch(() => !salida.signal.aborted && setAviso("No pudimos mostrar el mapa, y hace falta para marcar el lugar."));
    return () => {
      salida.abort();
      mapa.current?.remove();
      mapa.current = null;
    };
  }, []);

  async function usarUbicacion() {
    setAviso(null);
    try {
      mapa.current?.flyTo({ center: await pedirUbicacion(), zoom: 17 });
    } catch (e) {
      setAviso((e as Error).message);
    }
  }

  // El error vale para el punto que se envió: si después movió el mapa, ya no aplica.
  const lat = String(punto?.lat ?? "");
  const errorPunto = aviso ?? (lat === valores?.lat ? errores?.lat?.[0] : undefined);

  return (
    <form action={accion} className={estilos.formulario}>
      <div className={estilos.campo}>
        <label htmlFor="nombre">Nombre</label>
        <input id="nombre" name="nombre" defaultValue={valores?.nombre} required maxLength={40} autoComplete="off" aria-invalid={!!errores?.nombre} aria-describedby="error-nombre" />
        <p id="error-nombre" role="alert" className="error">{errores?.nombre?.[0]}</p>
      </div>
      <div className={estilos.campo}>
        <label htmlFor="direccion">Dirección</label>
        <input id="direccion" name="direccion" defaultValue={valores?.direccion} required maxLength={120} autoComplete="off" placeholder="Calle y altura" aria-invalid={!!errores?.direccion} aria-describedby="error-direccion" />
        <p id="error-direccion" role="alert" className="error">{errores?.direccion?.[0]}</p>
      </div>

      <div className={estilos.campo}>
        <div className={estilos.titulo}>
          <h2>Marcá dónde queda</h2>
          <button type="button" className="boton-calmo" onClick={usarUbicacion}>Estoy ahí</button>
        </div>
        <p>{punto && !errorPunto ? "Listo. Podés seguir ajustando la punta sobre el local." : "Acercá el mapa hasta que la punta quede sobre el local."}</p>
        <p role="alert" className="error">{errorPunto}</p>
        <div className={estilos.marco}>
          <div ref={contenedor} className={estilos.mapa} />
          {!punto && (
            <button type="button" className={`boton-calmo ${estilos.acercar}`} onClick={() => mapa.current?.easeTo({ zoom: Math.min(17, mapa.current.getZoom() + 2) })}>
              Acercar más
            </button>
          )}
          <svg className={estilos.marca} width="44" height="56" viewBox="0 0 44 56" aria-hidden="true">
            <path d="M22 54C8 36 3 29 3 20a19 19 0 0 1 38 0c0 9-5 16-19 34z" fill="#C4231A" stroke="#FFE3C2" strokeWidth="3" />
            <circle cx="22" cy="20" r="7" fill="#FFE3C2" />
          </svg>
        </div>
        <input type="hidden" name="lat" value={lat} />
        <input type="hidden" name="lng" value={punto?.lng ?? ""} />
      </div>

      {parecidas && (
        <section className={estilos.parecidas} role="alert">
          <h2>¿Es alguna de estas?</h2>
          <ul>
            {parecidas.map((p) => (
              <li key={p.id}>
                <Link href={`/heladeria/${p.id}`}>{p.nombre}</Link>
                <span>{p.detalle}</span>
              </li>
            ))}
          </ul>
          <input type="hidden" name="vistas" value={parecidas.map((p) => p.id).join(",")} />
        </section>
      )}
      {estado.general && <p role="alert" className="error">{estado.general}</p>}
      <button className="boton" disabled={enviando}>
        {enviando ? "Cargando…" : parecidas ? "No, es otra: cargarla" : "Cargar heladería"}
      </button>
    </form>
  );
}
