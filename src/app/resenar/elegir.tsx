"use client";

import Link from "next/link";
import { useDeferredValue, useMemo, useState } from "react";
import { comparable } from "@/lib/texto";
import estilos from "./elegir.module.css";

type Opcion = { id: string; nombre: string; barrio: string; direccion: string | null };
const MAXIMO = 30;

export function Elegir({ heladerias }: { heladerias: Opcion[] }) {
  const [texto, setTexto] = useState("");
  const busqueda = comparable(useDeferredValue(texto).trim());
  const encontradas = useMemo(
    () => (busqueda ? heladerias.filter((h) => comparable(`${h.nombre} ${h.barrio} ${h.direccion ?? ""}`).includes(busqueda)) : []),
    [heladerias, busqueda],
  );

  return (
    <div className={estilos.elegir}>
      <input type="search" value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Nombre, barrio o calle" aria-label="Buscar por nombre, barrio o calle" autoComplete="off" />
      <p role="status">
        {!busqueda
          ? "Escribí para buscarla."
          : encontradas.length === 0
            ? "No encontramos ninguna."
            : encontradas.length > MAXIMO && `Hay ${encontradas.length}. Escribí un poco más para encontrarla.`}
      </p>
      <ul>
        {encontradas.slice(0, MAXIMO).map((h) => (
          <li key={h.id}>
            <Link href={`/heladeria/${h.id}/resenar`}>
              <strong>{h.nombre}</strong>
              {[h.direccion, h.barrio].filter(Boolean).join(", ")}
            </Link>
          </li>
        ))}
      </ul>
      <p>¿No está? <Link href="/heladeria/nueva">Cargala vos</Link></p>
    </div>
  );
}
