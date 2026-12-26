"use client";

import { useParams } from "next/navigation";
import { EsqueletoFicha } from "@/componentes/esqueleto";
import { Frente } from "@/componentes/frente";
import { recordada } from "@/lib/recorrido";

/** Con lo que ya sabía la lista se dibuja el frente de verdad, en el mismo toque. */
export default function CargandoFicha() {
  const h = recordada(String(useParams().id));
  return <EsqueletoFicha frente={h && <Frente h={h} />} />;
}
