import Link from "next/link";
import { contar, promedio } from "@/lib/fechas";
import type { Heladeria } from "@/lib/heladerias";
import estilos from "./fila-heladeria.module.css";

export function FilaHeladeria({ h, metros, elegida }: { h: Heladeria; metros?: number; elegida?: boolean }) {
  const distancia =
    metros === undefined ? null : metros < 950 ? `a ${Math.max(10, Math.round(metros / 10) * 10)} m` : `a ${(metros / 1000).toFixed(1).replace(".", ",")} km`;
  return (
    <Link href={`/heladeria/${h.id}`} className={estilos.fila} data-elegida={elegida || undefined}>
      <strong>{h.nombre}</strong>
      <span>{[h.direccion, h.barrio, distancia].filter(Boolean).join(", ")}</span>
      {!h.verificada && <span>Sin verificar</span>}
      {h.promedio !== undefined && (
        <span className={estilos.puntaje}>
          <strong>{promedio(h.promedio)}</strong>
          {contar(h.resenas!, "reseña", "reseñas")}
        </span>
      )}
    </Link>
  );
}
