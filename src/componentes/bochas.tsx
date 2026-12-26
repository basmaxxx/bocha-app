import { conComa } from "@/lib/fechas";
import estilos from "./bochas.module.css";

const FORMA = "13c0-6.500 4-11 9-11s9 4.500 9 11c1.500.5 1.800 3 0 3.800-1.200.6-2.400 0-3-.6-.6 1.800-3.400 2-4.200.3-.9 1.600-3.600 1.400-4.200-.4-1 1-2.800 1.200-3.900.4-1.800 1-4.400-2.500-2.700-3.500z";
export const BOCHA = `M3 ${FORMA}`;
const BOCHAS = [0, 1, 2, 3, 4].map((i) => `M${3 + 24 * i} ${FORMA}`).join("");

/** El puntaje: cinco bochas que se encienden de a media. */
export function Bochas({ puntaje, grande, muda }: { puntaje: number; grande?: boolean; muda?: boolean }) {
  return (
    <svg
      viewBox="0 0 120 20"
      className={grande ? `${estilos.bochas} ${estilos.grandes}` : estilos.bochas}
      {...(muda ? { "aria-hidden": true } : { role: "img", "aria-label": `${conComa(puntaje)} de 5 bochas` })}
    >
      <path d={BOCHAS} className={estilos.apagadas} />
      <svg width={puntaje * 24} height="20">
        <path d={BOCHAS} className={estilos.encendidas} />
      </svg>
    </svg>
  );
}
