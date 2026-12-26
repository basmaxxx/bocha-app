"use client";

import { useState } from "react";

/** Abre el menú de compartir del teléfono; donde no existe, copia el link. */
export function Compartir({ ruta, titulo, children }: { ruta: string; titulo: string; children: string }) {
  const [aviso, setAviso] = useState<string>();

  async function compartir() {
    const url = location.origin + ruta;
    try {
      if (navigator.share) return await navigator.share({ title: titulo, url });
      await navigator.clipboard.writeText(url);
      setAviso("Link copiado");
    } catch (e) {
      // Cerrar el menú sin elegir nada también llega como error.
      if ((e as Error).name !== "AbortError") setAviso(`Copialo a mano: ${url}`);
    }
  }

  return (
    <>
      <button type="button" className="boton-calmo" onClick={compartir}>{children}</button>
      <span role="status">{aviso}</span>
    </>
  );
}
