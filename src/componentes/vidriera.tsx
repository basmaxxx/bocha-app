import Link from "next/link";
import { Foto } from "./foto";
import estilos from "./vidriera.module.css";

const GUSTOS = [["#F2B632", "#C07A3E"], ["#7CC5EA", "#FF8FA6"], ["#A9C65C", "#FFF1DC"], ["#FFE45C", "#FF8FA6"]];

/** Una heladería favorita, como un cucurucho en la ventana de un local. */
export function Vidriera({ h, variante }: { h: { id: string; nombre: string; barrio: string; foto?: string }; variante: number }) {
  const [abajo, arriba] = GUSTOS[variante % GUSTOS.length];
  return (
    <Link href={`/heladeria/${h.id}`} className={estilos.vidriera}>
      <span className={estilos.ventana}>
        {h.foto && <Foto ruta={h.foto} alt="" />}
        <svg viewBox="0 0 171 136" aria-hidden="true">
        <path d="M3 0h165a3 3 0 0 1 3 3v130a3 3 0 0 1-3 3H3a3 3 0 0 1-3-3V3a3 3 0 0 1 3-3zM9 9v118h153V9z" fill="#7A1916" fillRule="evenodd" />
        {!h.foto && <>
        <rect x="9" y="9" width="153" height="118" fill="#140A0B" />
        <path d="M9 30h153M9 44h153M9 58h153M9 72h153M9 86h153M9 100h153" stroke="#2B1716" strokeWidth="3" />
        <path d="M68 76h36l-18 48z" fill="#D9964A" />
        <path d="M74 90l22 14M70 78l22 32M98 90l-20 14" stroke="#9A5F26" strokeWidth="2" />
        <path d="M90 76h14l-18 48z" fill="#100708" opacity=".25" />
        <path d="M66 54c0-16 9-26 20-26s20 10 20 26z" fill={arriba} />
        <path d="M62 76c-1-18 10-28 24-28s25 10 24 28c3 3 1 7-3 6-3 3-8 3-10 0-3 4-9 4-11 0-3 3-8 3-11 0-3 3-8 2-10 0-4 1-6-3-3-6z" fill={abajo} />
        <path d="M69 70c0-9 4-15 11-17-4 5-5 10-5 17z" fill="#FFF1DC" opacity=".55" />
        </>}
        <rect x="15" y="15" width="141" height="106" fill="none" stroke="#FF3B1F" strokeWidth="11" opacity=".22" />
        <rect x="15" y="15" width="141" height="106" fill="none" stroke="#FF6A48" strokeWidth="3.5" />
        <rect x="15" y="15" width="141" height="106" fill="none" stroke="#FFD9A8" />
        </svg>
      </span>
      <strong>{h.nombre}</strong>
      <span>{h.barrio}</span>
    </Link>
  );
}
