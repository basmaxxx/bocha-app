import type { ReactNode } from "react";
import estilos from "./vacio.module.css";

/** Cuando no hay nada que mostrar: qué va acá y cómo empezar. */
export function Vacio({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <section className={estilos.vacio}>
      <svg width="96" height="96" viewBox="0 0 64 64" aria-hidden="true">
        <path d="M21 31h22L32 55zM19 31c-4-1-3-6 1-6 0-8 5-13 12-13s12 5 12 13c4 0 5 5 1 6M26 31l9 17M38 31l-9 17" />
      </svg>
      <h2>{titulo}</h2>
      {children}
    </section>
  );
}
