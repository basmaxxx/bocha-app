"use client";

import { useActionState } from "react";
import { fusionar } from "./acciones";
import estilos from "./moderacion.module.css";

export function Fusionar({ repetida, nombre }: { repetida: string; nombre: string }) {
  const [estado, enviar, enviando] = useActionState(fusionar.bind(null, repetida), {});
  const { correcta } = estado;
  return (
    <details className={estilos.fusionar}>
      <summary>Está repetida: juntarla con otra</summary>
      <form action={enviar}>
        <label>
          Link de la ficha correcta
          <input name="link" autoComplete="off" />
        </label>
        <button className="boton-calmo" disabled={enviando}>Buscar</button>
      </form>
      {correcta && (
        <form action={enviar}>
          <input type="hidden" name="paso" value="confirmar" />
          <p>
            Las reseñas de {nombre} pasan a <strong>{correcta.nombre}</strong> ({correcta.lugar}) y {nombre} se borra. No se puede deshacer.
          </p>
          <button className="boton" disabled={enviando}>Juntarlas</button>
        </form>
      )}
      {estado.error && <p role="alert" className="error">{estado.error}</p>}
    </details>
  );
}
