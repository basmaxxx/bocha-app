"use client";

import Link from "next/link";
import { useSinLeer } from "./avisos-en-vivo";
import estilos from "./campana.module.css";

export function Campana({ sinLeer }: { sinLeer: number }) {
  const n = useSinLeer(sinLeer);
  return (
    <Link href="/avisos" className={estilos.campana} aria-label={n ? `Avisos, ${n} sin leer` : "Avisos"}>
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M6 10a6 6 0 0 1 12 0c0 5 2 6 2 7H4c0-1 2-2 2-7z" />
        <path d="M10 20.500h4" />
      </svg>
      {n > 0 && <span className={estilos.numero}>{n > 99 ? "99+" : n}</span>}
    </Link>
  );
}

/** El mismo número, para apoyar sobre un ícono de la barra. */
export function Globito({ sinLeer }: { sinLeer: number }) {
  const n = useSinLeer(sinLeer);
  if (n === 0) return null;
  return <span className={estilos.numero}><span className="oculto">Avisos sin leer: </span>{n > 99 ? "99+" : n}</span>;
}
