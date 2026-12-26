"use client";

import { useActionState, useState, type ReactNode } from "react";
import type { Resultado } from "@/lib/resultado";
import estilos from "./boton-accion.module.css";

type Props = {
  accion: () => Promise<Resultado>;
  children: ReactNode;
  className?: string;
  presionado?: boolean;
  /** Si está, pregunta esto antes de hacer nada. */
  confirmar?: string;
};

/** Un botón que llama al servidor, avisa si algo falla y, si hace falta, pide confirmación. */
export function BotonAccion({ accion, children, className = "boton-calmo", presionado, confirmar }: Props) {
  const [preguntando, setPreguntando] = useState(false);
  const [estado, enviar, enviando] = useActionState(async () => {
    const r = await accion();
    setPreguntando(false);
    return r;
  }, undefined);

  return (
    <form action={enviar} className={estilos.forma}>
      {preguntando ? (
        <div role="group" aria-label={confirmar} className={estilos.pregunta}>
          <p>{confirmar}</p>
          <button className="boton" disabled={enviando}>Sí, seguir</button>
          <button type="button" className="boton-calmo" onClick={() => setPreguntando(false)} disabled={enviando}>No</button>
        </div>
      ) : (
        <button
          // Con "key" React no reusa este botón como el de confirmar: un doble clic no alcanza.
          key="abrir"
          type={confirmar ? "button" : "submit"}
          onClick={confirmar ? () => setPreguntando(true) : undefined}
          className={className}
          aria-pressed={presionado}
          disabled={enviando}
        >
          {children}
        </button>
      )}
      {estado?.error && <p role="alert" className="error">{estado.error}</p>}
    </form>
  );
}
