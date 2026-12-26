"use client";

import { useEffect, useRef, useState } from "react";
import type { FotoDeGoogle } from "@/lib/google";
import type { HeladeriaBreve } from "@/lib/recorrido";
import { Frente } from "./frente";
import estilos from "./frente-de-google.module.css";

/** El frente con la foto del local en Google Maps. Sus reglas piden nombrar a Google y a quien la sacó. */
export function FrenteDeGoogle({ h, foto }: { h: HeladeriaBreve; foto: FotoDeGoogle }) {
  const imagen = useRef<HTMLImageElement>(null);
  const [falta, setFalta] = useState(false);

  // Pudo fallar antes de que React llegara a escuchar "onError".
  useEffect(() => {
    if (imagen.current?.complete && !imagen.current.naturalWidth) setFalta(true);
  }, []);

  // Se llegó al tope del mes o Google no contestó: queda el cartel.
  if (falta) return <Frente h={h} />;

  return (
    <Frente
      h={h}
      imagen={
        // eslint-disable-next-line @next/next/no-img-element
        <img
          ref={imagen}
          src={`/foto-local/${h.id}?${new URLSearchParams({ foto: foto.nombre })}`}
          alt={`Foto de ${h.nombre}`}
          onError={() => setFalta(true)}
        />
      }
      credito={
        <p className={estilos.credito}>
          <span translate="no" className={estilos.marca}>Google Maps</span>
          {foto.autor && (
            <a href={foto.autor.perfil} target="_blank" rel="noreferrer">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {foto.autor.cara && <img src={foto.autor.cara} alt="" />}
              Foto de {foto.autor.nombre}
            </a>
          )}
          {foto.original && <a href={foto.original} target="_blank" rel="noreferrer">Ver original</a>}
        </p>
      }
    />
  );
}
