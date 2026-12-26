import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { z } from "zod";
import { Marco } from "@/componentes/marco";
import { Volver } from "@/componentes/volver";
import { leerFicha } from "@/lib/heladerias";
import { leerMiResena, leerSabores } from "@/lib/resenas";
import { exigirPerfil } from "@/lib/sesion";
import { FormularioResena } from "./formulario";

export const metadata: Metadata = { title: "Reseñar" };

export default async function Resenar({ params }: PageProps<"/heladeria/[id]/resenar">) {
  const perfil = await exigirPerfil();
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();
  const [h, mia, sabores] = await Promise.all([leerFicha(id, perfil.id), leerMiResena(id, perfil.id), leerSabores()]);
  if (!h) notFound();

  return (
    <Marco>
      <header>
        <Volver si={`/heladeria/${h.id}`} nombre="Volver" />
        <h1>{h.nombre}</h1>
        <p>{mia ? "Editá tu reseña. Tenés una por heladería." : h.barrio}</p>
      </header>
      <FormularioResena
        heladeria={h.id}
        sabores={sabores}
        inicial={mia && { puntaje: mia.puntaje, texto: mia.texto, foto: mia.foto, sabores: mia.sabores.map((s) => s.id) }}
      />
    </Marco>
  );
}
