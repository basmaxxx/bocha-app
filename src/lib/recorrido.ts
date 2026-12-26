// Memoria de esta visita. Vive en la pestaña: no se guarda ni se manda a ningún lado.

let actual: string | null = null;
let hayAnterior = false;

export function anotarPantalla(ruta: string) {
  if (actual !== null && actual !== ruta) hayAnterior = true;
  actual = ruta;
}

/** Si se llegó navegando dentro de Bocha. Si no, "volver" saldría del sitio. */
export const puedeVolver = () => hayAnterior;

export type HeladeriaBreve = { id: string; nombre: string; barrio: string; verificada: boolean; foto?: string | null };

let tocada: HeladeriaBreve | null = null;

/** Al tocar una heladería se anota lo que ya sabemos, para dibujar su frente sin esperar al servidor. */
export const recordar = (h: HeladeriaBreve) => { tocada = h; };
export const recordada = (id: string) => (tocada?.id === id ? tocada : null);
