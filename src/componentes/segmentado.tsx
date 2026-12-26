"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useOptimistic, useTransition } from "react";
import estilos from "./segmentado.module.css";

type Opcion = { id: string; nombre: string; href: string };

/** Dos o más vistas de lo mismo. La pastilla se mueve al tocar, sin esperar al servidor. */
export function Segmentado({ nombre, opciones, actual }: { nombre: string; opciones: Opcion[]; actual: string }) {
  const router = useRouter();
  const [cambiando, empezar] = useTransition();
  const [elegida, setElegida] = useOptimistic(actual);

  return (
    <nav aria-label={nombre} className={estilos.segmentado} data-lugar={opciones.findIndex((o) => o.id === elegida)} data-cambiando={cambiando || undefined}>
      {opciones.map((o) => (
        <Link
          key={o.id}
          href={o.href}
          replace
          scroll={false}
          aria-current={o.id === elegida ? "page" : undefined}
          onClick={(e) => {
            if (e.metaKey || e.ctrlKey || e.shiftKey) return;
            e.preventDefault();
            empezar(() => {
              setElegida(o.id);
              // "replace": cambiar de pestaña no suma pasos al botón de volver.
              router.replace(o.href, { scroll: false });
            });
          }}
        >
          {o.nombre}
        </Link>
      ))}
    </nav>
  );
}
