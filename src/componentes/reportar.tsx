"use client";

import { useActionState, useId, useState } from "react";
import { reportar } from "@/app/(app)/resena/acciones";
import { intentar, SIN_CONEXION } from "@/lib/intentar";
import { MOTIVOS, type TipoReporte } from "@/lib/reportes";
import { BotonCerrar, Hoja } from "./hoja";
import estilos from "./reportar.module.css";

export function Reportar({ tipo, id }: { tipo: TipoReporte; id: string }) {
  const [abierta, setAbierta] = useState(false);
  return (
    <>
      <button type="button" className="enlace" onClick={() => setAbierta(true)}>Reportar</button>
      {abierta && (
        <Hoja titulo="¿Qué pasa?" alCerrar={() => setAbierta(false)}>
          <Formulario tipo={tipo} id={id} />
        </Hoja>
      )}
    </>
  );
}

function Formulario({ tipo, id }: { tipo: TipoReporte; id: string }) {
  const [estado, enviar, enviando] = useActionState(
    (previo: { error?: string; listo?: boolean }, datos: FormData) =>
      intentar(() => reportar(tipo, id, previo, datos), { error: SIN_CONEXION }),
    {},
  );
  const base = useId();

  if (estado.listo)
    return (
      <div className={estilos.formulario}>
        <p role="status">Gracias. Lo va a revisar moderación.</p>
        <BotonCerrar className="boton">Listo</BotonCerrar>
      </div>
    );

  return (
    <form action={enviar} className={estilos.formulario}>
      <fieldset>
        <legend className="oculto">Motivo</legend>
        {Object.entries(MOTIVOS)
          .filter(([, m]) => m.para.includes(tipo))
          .map(([valor, m], i) => (
            <label key={valor}>
              {m.nombre}
              <input type="radio" name="motivo" value={valor} required defaultChecked={i === 0} />
            </label>
          ))}
      </fieldset>
      <label htmlFor={`${base}-detalle`}>Contanos más, si querés</label>
      <textarea id={`${base}-detalle`} name="detalle" maxLength={500} rows={3} />
      {estado.error && <p role="alert" className="error">{estado.error}</p>}
      <button className="boton" disabled={enviando}>{enviando ? "Enviando…" : "Enviar reporte"}</button>
      <BotonCerrar className="boton-calmo">Cancelar</BotonCerrar>
    </form>
  );
}
