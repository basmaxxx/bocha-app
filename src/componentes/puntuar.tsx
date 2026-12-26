"use client";

import { useRef, type PointerEvent } from "react";
import { conComa } from "@/lib/fechas";
import { BOCHA } from "./bochas";
import estilos from "./puntuar.module.css";

const NOTAS = [0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5];

/**
 * Las bochas se eligen tocando o deslizando el dedo. Debajo siguen siendo diez
 * botones de opción: con el teclado y con un lector de pantalla se usan como siempre.
 */
export function Puntuar({ puntaje, alCambiar }: { puntaje: number; alCambiar: (n: number) => void }) {
  const antes = useRef<number | null>(null);

  function segun(e: PointerEvent<HTMLDivElement>) {
    const { left, width } = e.currentTarget.getBoundingClientRect();
    const nota = Math.ceil(((e.clientX - left) / width) * 10) / 2;
    const nueva = Math.min(5, Math.max(0.5, nota));
    if (nueva !== puntaje) alCambiar(nueva);
  }

  return (
    <fieldset className={estilos.puntaje}>
      <legend>¿Cuántas bochas le das?</legend>
      <div
        className={estilos.bochas}
        onPointerDown={(e) => {
          if (e.button !== 0) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          antes.current = puntaje;
          segun(e);
        }}
        onPointerMove={(e) => { if (antes.current !== null) segun(e); }}
        onPointerUp={() => { antes.current = null; }}
        // El dedo iba para abajo: quería desplazar la página, no puntuar.
        onPointerCancel={() => {
          if (antes.current !== null) alCambiar(antes.current);
          antes.current = null;
        }}
      >
        {[1, 2, 3, 4, 5].map((n) => (
          <svg key={n} viewBox="0 0 24 20" aria-hidden="true" data-carga={puntaje >= n ? "entera" : puntaje >= n - 0.5 ? "media" : undefined}>
            <path d={BOCHA} className={estilos.apagada} />
            {/* Un <svg> adentro recorta: así se enciende solo la mitad. */}
            <svg width={puntaje >= n ? 24 : puntaje >= n - 0.5 ? 12 : 0} height="20">
              <path d={BOCHA} className={estilos.encendida} />
            </svg>
          </svg>
        ))}
        {NOTAS.map((n) => (
          <label key={n} className="oculto">
            <input type="radio" name="puntaje" value={n} required checked={puntaje === n} onChange={() => alCambiar(n)} />
            {conComa(n)} de 5
          </label>
        ))}
      </div>
      <output data-puesto={puntaje || undefined}>{puntaje ? conComa(puntaje) : "Tocá o deslizá"}</output>
    </fieldset>
  );
}
