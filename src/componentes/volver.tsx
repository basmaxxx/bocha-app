"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { puedeVolver } from "@/lib/recorrido";
import estilos from "./volver.module.css";

/** Vuelve a la pantalla de la que venís, tal como estaba. Si abriste un link directo, va a "si". */
export function Volver({ si, nombre }: { si: string; nombre: string }) {
  const router = useRouter();
  return (
    <Link
      href={si}
      aria-label={nombre}
      className={estilos.volver}
      onClick={(e) => {
        if (!puedeVolver() || e.metaKey || e.ctrlKey || e.shiftKey) return;
        e.preventDefault();
        router.back();
      }}
    >
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M14.500 5l-7 7 7 7" />
      </svg>
    </Link>
  );
}
