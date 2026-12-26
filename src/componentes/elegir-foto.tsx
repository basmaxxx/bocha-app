"use client";

import { useEffect, useRef, useState } from "react";
import estilos from "./elegir-foto.module.css";

/** Achica la foto en el celular: sube más rápido y ya sale sin ubicación. */
async function achicar(archivo: File, lado: number) {
  const imagen = await createImageBitmap(archivo);
  const escala = Math.min(1, lado / Math.max(imagen.width, imagen.height));
  const lienzo = document.createElement("canvas");
  lienzo.width = Math.round(imagen.width * escala);
  lienzo.height = Math.round(imagen.height * escala);
  lienzo.getContext("2d")!.drawImage(imagen, 0, 0, lienzo.width, lienzo.height);
  imagen.close();
  return new Promise<Blob>((listo, fallo) =>
    lienzo.toBlob((b) => (b ? listo(b) : fallo(new Error("sin imagen"))), "image/jpeg", 0.85),
  );
}

type Props = {
  actual: string | null;
  lado: number;
  redonda?: boolean;
  /** La foto lista para subir, o null si no hay una nueva. */
  alElegir: (foto: Blob | null) => void;
};

/** Agrega al formulario "quitarFoto" si se sacó la que había. */
export function ElegirFoto({ actual, lado, redonda, alElegir }: Props) {
  const entrada = useRef<HTMLInputElement>(null);
  const [vista, setVista] = useState<string | null>(null);
  const [quitada, setQuitada] = useState(false);
  const [error, setError] = useState<string>();
  const mostrada = vista ?? (actual && !quitada ? `/foto/${actual}` : null);

  // Libera la memoria de la vista previa cuando cambia o se cierra.
  useEffect(() => () => { if (vista) URL.revokeObjectURL(vista); }, [vista]);

  async function elegir(archivo: File | undefined) {
    if (!archivo) return;
    setError(undefined);
    try {
      const foto = await achicar(archivo, lado);
      setVista(URL.createObjectURL(foto));
      alElegir(foto);
    } catch {
      setError("No pudimos abrir esa foto. Probá con una JPG o PNG.");
    }
  }

  function quitar() {
    setVista(null);
    setQuitada(true);
    alElegir(null);
    entrada.current!.value = "";
  }

  return (
    <div className={estilos.foto}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {mostrada && <img src={mostrada} alt="Tu foto" data-redonda={redonda || undefined} />}
      <div className={estilos.botones}>
        <label className="boton-calmo">
          {mostrada ? "Cambiar foto" : "Agregar foto"}
          {/* Sin "name": lo que viaja es la versión achicada, no el archivo original. */}
          <input ref={entrada} type="file" accept="image/*" onChange={(e) => elegir(e.target.files?.[0])} />
        </label>
        {mostrada && <button type="button" className="boton-calmo" onClick={quitar}>Quitar</button>}
      </div>
      {quitada && !vista && <input type="hidden" name="quitarFoto" value="si" />}
      {error && <p role="alert" className="error">{error}</p>}
    </div>
  );
}
