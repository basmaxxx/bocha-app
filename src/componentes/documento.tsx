import Link from "next/link";
import type { ReactNode } from "react";
import estilos from "./documento.module.css";

/** Textos legales. Se leen sin iniciar sesión, así que no llevan la barra. */
export function Documento({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <main className={estilos.documento}>
      <Link href="/">Volver a Bocha</Link>
      <h1>{titulo}</h1>
      <p className={estilos.borrador}>Borrador: falta completar quién es responsable de Bocha y cómo contactarlo, y que lo revise un profesional.</p>
      {children}
    </main>
  );
}
