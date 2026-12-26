"use client";

import { useState, useTransition } from "react";
import { darLike } from "@/app/resena/acciones";
import estilos from "./boton-like.module.css";

/** Cambia al instante y, si el servidor lo rechaza, vuelve atrás. */
export function BotonLike({ resena, likes, meGusta }: { resena: string; likes: number; meGusta: boolean }) {
  const [gusta, setGusta] = useState(meGusta);
  const [error, setError] = useState<string>();
  const [enviando, empezar] = useTransition();
  const deOtros = likes - Number(meGusta);

  const tocar = () => {
    const nuevo = !gusta;
    setGusta(nuevo);
    setError(undefined);
    empezar(async () => {
      const r = await darLike(resena, nuevo).catch(() => ({ error: "No pudimos guardarlo." }));
      if (r) {
        setGusta(!nuevo);
        setError(r.error);
      }
    });
  };

  return (
    <>
      <button className={estilos.like} aria-pressed={gusta} aria-label={`Me gusta: ${deOtros + Number(gusta)}`} onClick={tocar} disabled={enviando}>
        <svg width="24" height="24" viewBox="0 0 24 24" strokeWidth="2" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 20.500C5 15.500 3 12 3 8.700a4.700 4.700 0 0 1 9-2 4.700 4.700 0 0 1 9 2c0 3.300-2 6.800-9 11.800z" />
        </svg>
        {deOtros + Number(gusta)}
      </button>
      {error && <span role="alert" className="error">{error}</span>}
    </>
  );
}
