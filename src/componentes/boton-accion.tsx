"use client";

import { useActionState, useOptimistic, useState, type ReactNode } from "react";
import { intentar, SIN_CONEXION } from "@/lib/intentar";
import type { Resultado } from "@/lib/resultado";
import estilos from "./boton-accion.module.css";
import { BotonCerrar, Hoja } from "./hoja";

type Props = {
  accion: () => Promise<Resultado>;
  children: ReactNode;
  className?: string;
  /** Para los que se prenden y apagan. Cambia al tocarlo y, si el servidor lo rechaza, vuelve atrás. */
  presionado?: boolean;
  /** Lo que dice mientras está prendido. */
  prendido?: ReactNode;
  /** Si está, pregunta antes de hacer nada. */
  confirmar?: { titulo: string; detalle?: string; verbo: string };
  /** Nombre para lectores de pantalla, cuando el texto solo no alcanza. */
  etiqueta?: string;
};

/** Un botón que llama al servidor y avisa si algo falla. */
export function BotonAccion({ accion, children, className = "boton-calmo", presionado, prendido, confirmar, etiqueta }: Props) {
  const [preguntando, setPreguntando] = useState(false);
  const [puesto, setPuesto] = useOptimistic(presionado);
  const [estado, enviar, enviando] = useActionState(async () => {
    if (presionado !== undefined) setPuesto(!presionado);
    const r = await intentar(accion, { error: SIN_CONEXION });
    setPreguntando(false);
    return r;
  }, undefined);

  return (
    <form action={enviar} className={estilos.forma}>
      <button
        type={confirmar ? "button" : "submit"}
        onClick={confirmar ? () => setPreguntando(true) : undefined}
        className={className}
        aria-pressed={puesto}
        aria-label={etiqueta}
        disabled={enviando && presionado === undefined}
      >
        {puesto && prendido ? prendido : children}
      </button>
      {confirmar && preguntando && (
        <Hoja titulo={confirmar.titulo} alCerrar={() => setPreguntando(false)}>
          <div className={estilos.pregunta}>
            {confirmar.detalle && <p>{confirmar.detalle}</p>}
            <button className="boton" disabled={enviando}>{confirmar.verbo}</button>
            <BotonCerrar className="boton-calmo" disabled={enviando} data-foco="">Cancelar</BotonCerrar>
          </div>
        </Hoja>
      )}
      {estado?.error && <p role="alert" className="error">{estado.error}</p>}
    </form>
  );
}
