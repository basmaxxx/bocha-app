"use client";

import { useRouter } from "next/navigation";
import { useOptimistic, useTransition } from "react";
import estilos from "./ranking.module.css";

export function FiltroBarrio({ barrios, elegido }: { barrios: string[]; elegido: string }) {
  const router = useRouter();
  const [cambiando, empezar] = useTransition();
  const [valor, setValor] = useOptimistic(elegido);
  return (
    <select
      aria-label="Barrio"
      className={estilos.filtro}
      data-cambiando={cambiando || undefined}
      value={valor}
      onChange={(e) => {
        const barrio = e.target.value;
        empezar(() => {
          setValor(barrio);
          router.replace(barrio ? `/ranking?${new URLSearchParams({ barrio })}` : "/ranking", { scroll: false });
        });
      }}
    >
      <option value="">Toda CABA</option>
      {barrios.map((b) => <option key={b}>{b}</option>)}
    </select>
  );
}
