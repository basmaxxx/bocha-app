"use client";

import { useActionState, useRef, useState } from "react";
import { guardarResena } from "@/app/resena/acciones";
import { Bochas } from "@/componentes/bochas";
import { ElegirFoto } from "@/componentes/elegir-foto";
import { Muestra } from "@/componentes/sabores";
import { conComa } from "@/lib/fechas";
import type { Sabor } from "@/lib/resenas";
import estilos from "./resenar.module.css";

const NOTAS = [0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5];
const MAXIMO_SABORES = 8;

type Inicial = { puntaje: number; texto: string; foto: string | null; sabores: number[] } | null;

export function FormularioResena({ heladeria, sabores, inicial }: { heladeria: string; sabores: Sabor[]; inicial: Inicial }) {
  const foto = useRef<Blob | null>(null);
  const [estado, enviar, enviando] = useActionState(guardarResena.bind(null, heladeria), {});
  // Los campos los maneja React: si el servidor rechaza algo, no se pierde lo escrito.
  const [puntaje, setPuntaje] = useState(inicial?.puntaje ?? 0);
  const [texto, setTexto] = useState(inicial?.texto ?? "");
  const [elegidos, setElegidos] = useState(new Set(inicial?.sabores));

  function alternar(id: number) {
    const nuevos = new Set(elegidos);
    if (!nuevos.delete(id)) nuevos.add(id);
    setElegidos(nuevos);
  }

  return (
    <form
      action={(datos) => {
        if (foto.current) datos.set("foto", foto.current, "foto.jpg");
        enviar(datos);
      }}
      className={estilos.formulario}
    >
      <fieldset className={estilos.puntaje}>
        <legend>¿Cuántas bochas le das?</legend>
        <div className={estilos.bochas}>
          <Bochas puntaje={puntaje} grande muda />
          {NOTAS.map((n) => (
            <label key={n}>
              <input type="radio" name="puntaje" value={n} required checked={puntaje === n} onChange={() => setPuntaje(n)} />
              <span className="oculto">{conComa(n)} de 5</span>
            </label>
          ))}
        </div>
        <output>{puntaje ? conComa(puntaje) : "Tocá las bochas"}</output>
      </fieldset>

      <fieldset className={estilos.sabores}>
        <legend>¿Qué probaste?</legend>
        <p>{elegidos.size >= MAXIMO_SABORES ? "Llegaste al máximo de 8." : "Opcional, hasta 8."}</p>
        <div>
          {sabores.map((s) => (
            <label key={s.id}>
              <input
                type="checkbox"
                name="sabores"
                value={s.id}
                checked={elegidos.has(s.id)}
                disabled={!elegidos.has(s.id) && elegidos.size >= MAXIMO_SABORES}
                onChange={() => alternar(s.id)}
              />
              <Muestra color={s.color} />
              {s.nombre}
            </label>
          ))}
        </div>
      </fieldset>

      <div className={estilos.campo}>
        <label htmlFor="texto">Contá cómo estuvo</label>
        <textarea id="texto" name="texto" rows={5} maxLength={1000} value={texto} onChange={(e) => setTexto(e.target.value)} />
        {texto.length > 800 && <p>Te quedan {1000 - texto.length} caracteres.</p>}
      </div>

      <div className={estilos.campo}>
        <h2>Una foto</h2>
        <ElegirFoto actual={inicial?.foto ?? null} lado={1600} alElegir={(f) => { foto.current = f; }} />
      </div>

      {estado.error && <p role="alert" className="error">{estado.error}</p>}
      <button className="boton" disabled={enviando}>{enviando ? "Guardando…" : inicial ? "Guardar cambios" : "Publicar reseña"}</button>
      <p className={estilos.nota}>La ve cualquiera que tenga cuenta en Bocha.</p>
    </form>
  );
}
