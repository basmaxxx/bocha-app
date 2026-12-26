"use client";

import { useActionState } from "react";
import { comentar } from "../acciones";
import estilos from "./resena.module.css";

export function FormularioComentario({ resena }: { resena: string }) {
  const [estado, enviar, enviando] = useActionState(comentar.bind(null, resena), { enviados: 0 });
  return (
    <form action={enviar} className={estilos.formulario}>
      <label htmlFor="texto">Sumá tu comentario</label>
      {/* Con cada envío exitoso cambia "key" y el campo vuelve vacío. */}
      <textarea key={estado.enviados} id="texto" name="texto" rows={3} maxLength={500} required defaultValue={estado.texto} />
      {estado.error && <p role="alert" className="error">{estado.error}</p>}
      <button className="boton" disabled={enviando}>{enviando ? "Enviando…" : "Comentar"}</button>
    </form>
  );
}
