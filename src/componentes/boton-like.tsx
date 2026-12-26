"use client";

import { useState, useSyncExternalStore } from "react";
import { darLike } from "@/app/(app)/resena/acciones";
import { intentar, SIN_CONEXION } from "@/lib/intentar";
import estilos from "./boton-like.module.css";

// Lo que tocaste en esta visita, por reseña. Es una sola memoria para todas las
// pantallas: un like dado en el detalle ya se ve al volver al inicio.
const tocados = new Map<string, boolean>();
const enViaje = new Set<string>();
const oyentes = new Set<() => void>();
const suscribir = (avisar: () => void) => {
  oyentes.add(avisar);
  return () => { oyentes.delete(avisar); };
};
const anotar = (resena: string, gusta: boolean | undefined) => {
  if (gusta === undefined) tocados.delete(resena);
  else tocados.set(resena, gusta);
  oyentes.forEach((avisar) => avisar());
};

/** Manda de a un pedido: si tocás varias veces seguidas, solo importa la última. */
async function sincronizar(resena: string, guardado: boolean) {
  if (enViaje.has(resena)) return;
  enViaje.add(resena);
  try {
    let confirmado = guardado;
    while (tocados.get(resena) !== undefined && tocados.get(resena) !== confirmado) {
      const nuevo = tocados.get(resena)!;
      const r = await intentar(() => darLike(resena, nuevo), { error: SIN_CONEXION });
      if (r) {
        anotar(resena, confirmado);
        return r.error;
      }
      confirmado = nuevo;
    }
  } finally {
    enViaje.delete(resena);
  }
}

/** Cambia al instante y, si el servidor lo rechaza, vuelve atrás. */
export function BotonLike({ resena, likes, meGusta }: { resena: string; likes: number; meGusta: boolean }) {
  const gusta = useSyncExternalStore(suscribir, () => tocados.get(resena), () => undefined) ?? meGusta;
  const [error, setError] = useState<string>();
  const [recien, setRecien] = useState(false); // para no animar los que ya venían
  const total = likes - Number(meGusta) + Number(gusta);

  const tocar = async () => {
    setError(undefined);
    setRecien(true);
    anotar(resena, !gusta);
    setError(await sincronizar(resena, meGusta));
  };

  return (
    <>
      <button className={estilos.like} aria-pressed={gusta} aria-label={`Me gusta: ${total}`} onClick={tocar} data-recien={recien || undefined}>
        <span className={estilos.corazon}>
          <svg width="25" height="25" viewBox="0 0 24 24" strokeWidth="2" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 20.500C5 15.500 3 12 3 8.700a4.700 4.700 0 0 1 9-2 4.700 4.700 0 0 1 9 2c0 3.300-2 6.800-9 11.800z" />
          </svg>
        </span>
        {/* Con "key" el número nuevo entra animado. */}
        <span key={total} className={estilos.total}>{total}</span>
      </button>
      {error && <span role="alert" className="error">{error}</span>}
    </>
  );
}
