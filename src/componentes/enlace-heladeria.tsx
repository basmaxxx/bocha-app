"use client";

import Link from "next/link";
import { useState, ViewTransition, type ReactNode } from "react";
import { recordar, type HeladeriaBreve } from "@/lib/recorrido";
import { Estampa } from "./estampa";

type Props = {
  h: HeladeriaBreve;
  className?: string;
  elegida?: boolean;
  claseEstampa?: string;
  /** En listas largas no conviene pedir cada ficha por adelantado. */
  prefetch?: false;
  tabIndex?: number;
  children: ReactNode;
};

/** Un link a una ficha. Al tocarlo, su estampa viaja y crece hasta ser la portada. */
export function EnlaceHeladeria({ h, className, elegida, claseEstampa, prefetch, tabIndex, children }: Props) {
  // Solo la que tocaste lleva nombre: la misma heladería puede estar dos veces en el
  // feed, y dos elementos con el mismo nombre anulan la animación.
  const [tocada, setTocada] = useState(false);
  return (
    <Link
      href={`/heladeria/${h.id}`}
      className={className}
      data-elegida={elegida || undefined}
      prefetch={prefetch}
      tabIndex={tabIndex}
      onClick={() => {
        recordar(h);
        setTocada(true);
      }}
    >
      <ViewTransition name={tocada ? `heladeria-${h.id}` : undefined} share="viaje" default="none">
        <Estampa h={h} className={claseEstampa} />
      </ViewTransition>
      {children}
    </Link>
  );
}
