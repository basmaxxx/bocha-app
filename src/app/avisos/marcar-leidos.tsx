"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { useSinLeer } from "@/componentes/avisos-en-vivo";
import { marcarLeidos } from "./acciones";

/**
 * Marca todo como leído después de mostrarlo, y no al armar la página:
 * así, si el navegador la carga por adelantado, no se pierde ningún aviso.
 */
export function MarcarLeidos({ sinLeer }: { sinLeer: number }) {
  const router = useRouter();
  const ahora = useSinLeer(sinLeer);
  const vistos = useRef(sinLeer);

  useEffect(() => {
    if (sinLeer > 0) void marcarLeidos();
  }, [sinLeer]);

  // Llegó uno nuevo con la página abierta.
  useEffect(() => {
    if (ahora > vistos.current) router.refresh();
    vistos.current = ahora;
  }, [ahora, router]);

  return null;
}
