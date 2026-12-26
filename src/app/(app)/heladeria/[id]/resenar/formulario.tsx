"use client";

import { useActionState, useRef, useState } from "react";
import { guardarResena, type EstadoResena } from "@/app/(app)/resena/acciones";
import { ElegirFoto } from "@/componentes/elegir-foto";
import { Puntuar } from "@/componentes/puntuar";
import { Muestra } from "@/componentes/sabores";
import { intentar, SIN_CONEXION } from "@/lib/intentar";
import type { Sabor } from "@/lib/resenas";
import estilos from "./resenar.module.css";

const MAXIMO_SABORES = 8;

type Inicial = { puntaje: number; texto: string; foto: string | null; sabores: number[] } | null;

export function FormularioResena({ heladeria, sabores, inicial }: { heladeria: string; sabores: Sabor[]; inicial: Inicial }) {
  const foto = useRef<Blob | null>(null);
  const [estado, enviar, enviando] = useActionState(
    (previo: EstadoResena, datos: FormData) => intentar(() => guardarResena(heladeria, previo, datos), { error: SIN_CONEXION }),
    {},
  );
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
      <Puntuar puntaje={puntaje} alCambiar={setPuntaje} />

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
