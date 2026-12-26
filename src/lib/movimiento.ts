/** Quien pidió menos movimiento en su sistema recibe fundidos en lugar de desplazamientos. */
export const sinMovimiento = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** La curva de las hojas de iOS: arranca rápido y frena largo. */
export const CURVA_HOJA = "cubic-bezier(0.32, 0.72, 0, 1)";
