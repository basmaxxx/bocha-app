"use client";

import { useSyncExternalStore } from "react";

// Una sola conexión por pestaña, aunque varios lugares muestren el contador.
let sinLeer: number | null = null; // null: el servidor todavía no mandó nada
let fuente: EventSource | null = null;
const oyentes = new Set<() => void>();

function conectar() {
  if (fuente || document.hidden) return;
  fuente = new EventSource("/avisos/flujo");
  fuente.onmessage = (e) => {
    sinLeer = Number(e.data);
    oyentes.forEach((avisar) => avisar());
  };
}

function cortar() {
  fuente?.close();
  fuente = null;
}

// Con la pestaña oculta no hace falta: al volver se conecta y cuenta de nuevo.
const alCambiarVisibilidad = () => (document.hidden ? cortar() : conectar());

function suscribir(avisar: () => void) {
  if (oyentes.size === 0) {
    document.addEventListener("visibilitychange", alCambiarVisibilidad);
    conectar();
  }
  oyentes.add(avisar);
  return () => {
    oyentes.delete(avisar);
    if (oyentes.size === 0) {
      document.removeEventListener("visibilitychange", alCambiarVisibilidad);
      cortar();
      sinLeer = null;
    }
  };
}

/** Cuántos avisos hay sin leer. Empieza con lo que contó la página y sigue en vivo. */
export const useSinLeer = (inicial: number) =>
  useSyncExternalStore(suscribir, () => sinLeer, () => null) ?? inicial;
