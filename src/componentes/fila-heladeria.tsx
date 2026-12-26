import { contar, distancia, promedio } from "@/lib/fechas";
import type { Heladeria } from "@/lib/heladerias";
import { lugar } from "@/lib/texto";
import { EnlaceHeladeria } from "./enlace-heladeria";
import estilos from "./fila-heladeria.module.css";

export function FilaHeladeria({ h, metros, elegida }: { h: Heladeria; metros?: number; elegida?: boolean }) {
  return (
    <EnlaceHeladeria h={h} className={estilos.fila} elegida={elegida} prefetch={false}>
      <span className={estilos.datos}>
        <strong>{h.nombre}</strong>
        <span>{[lugar(h), metros !== undefined && distancia(metros)].filter(Boolean).join(", ")}</span>
        {!h.verificada && <span>Sin verificar</span>}
      </span>
      {h.promedio !== undefined && (
        <span className={estilos.puntaje}>
          <strong>{promedio(h.promedio)}</strong>
          {contar(h.resenas!, "reseña", "reseñas")}
        </span>
      )}
    </EnlaceHeladeria>
  );
}
