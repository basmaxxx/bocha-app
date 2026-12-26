import { Foto } from "./foto";
import estilos from "./estampa.module.css";

const COLORES = ["sambayon", "dulce-de-leche", "pistacho", "limon", "crema-del-cielo", "frutilla"];

// Trazos de un tubo de neón en un cuadro de 64: cucurucho, vasito y palito.
const DIBUJOS = [
  "M21 31h22L32 55zM19 31c-4-1-3-6 1-6 0-8 5-13 12-13s12 5 12 13c4 0 5 5 1 6M26 31l9 17M38 31l-9 17",
  "M17 32h30l-4 21H21zM19 32c-2-9 3-15 9-14 2-7 14-7 15 1 5 1 6 8 3 13M25 38l2 9M39 38l-2 9",
  "M20 42V23c0-15 24-15 24 0v19zM29 42v11c0 4 6 4 6 0V42M27 24v11M37 24v11",
];

/** Siempre el mismo número para la misma heladería: su neón no cambia entre pantallas. */
const numeroDe = (id: string) => [...id].reduce((n, l) => (n * 31 + l.charCodeAt(0)) >>> 0, 7);

type Props = {
  h: { id: string; foto?: string | null };
  className?: string;
};

/** La cara de una heladería: su foto de portada o, si nadie sacó una, un neón propio. */
export function Estampa({ h, className }: Props) {
  const n = numeroDe(h.id);
  const clase = className ? `${estilos.estampa} ${className}` : estilos.estampa;
  return h.foto ? (
    <Foto ruta={h.foto} alt="" mini className={clase} />
  ) : (
    <svg viewBox="0 0 64 64" className={clase} data-gusto={COLORES[n % COLORES.length]} aria-hidden="true">
      <path d={DIBUJOS[(n >>> 8) % DIBUJOS.length]} className={estilos.halo} />
      <path d={DIBUJOS[(n >>> 8) % DIBUJOS.length]} className={estilos.tubo} />
    </svg>
  );
}
