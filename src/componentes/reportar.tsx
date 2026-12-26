"use client";

import { useActionState, useId } from "react";
import { reportar } from "@/app/resena/acciones";
import { MOTIVOS, type TipoReporte } from "@/lib/reportes";
import estilos from "./reportar.module.css";

export function Reportar({ tipo, id }: { tipo: TipoReporte; id: string }) {
  const [estado, enviar, enviando] = useActionState(reportar.bind(null, tipo, id), {});
  const base = useId();
  if (estado.listo) return <p role="status" className={estilos.gracias}>Gracias. Lo va a revisar moderación.</p>;

  return (
    <details className={estilos.reportar}>
      <summary>Reportar</summary>
      <form action={enviar}>
        <fieldset>
          <legend>¿Qué pasa?</legend>
          {Object.entries(MOTIVOS)
            .filter(([, m]) => m.para.includes(tipo))
            .map(([valor, m], i) => (
              <label key={valor}>
                <input type="radio" name="motivo" value={valor} required defaultChecked={i === 0} />
                {m.nombre}
              </label>
            ))}
        </fieldset>
        <label htmlFor={`${base}-detalle`}>Contanos más, si querés</label>
        <textarea id={`${base}-detalle`} name="detalle" maxLength={500} rows={3} />
        {estado.error && <p role="alert" className="error">{estado.error}</p>}
        <button className="boton-calmo" disabled={enviando}>{enviando ? "Enviando…" : "Enviar reporte"}</button>
      </form>
    </details>
  );
}
