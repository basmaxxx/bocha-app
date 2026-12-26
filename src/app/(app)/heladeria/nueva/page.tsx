import type { Metadata } from "next";
import { Marco } from "@/componentes/marco";
import { exigirPerfil } from "@/lib/sesion";
import { FormularioCarga } from "./formulario";

export const metadata: Metadata = { title: "Cargar una heladería" };

export default async function Nueva() {
  await exigirPerfil();
  return (
    <Marco>
      <h1>Cargá una heladería</h1>
      <FormularioCarga />
    </Marco>
  );
}
