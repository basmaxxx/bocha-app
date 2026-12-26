import type { Metadata } from "next";
import { Barra } from "@/componentes/barra";
import { exigirPerfil } from "@/lib/sesion";
import { FormularioCarga } from "./formulario";
import estilos from "./nueva.module.css";

export const metadata: Metadata = { title: "Cargar una heladería" };

export default async function Nueva() {
  await exigirPerfil();
  return (
    <div className={estilos.pagina}>
      <main className={estilos.contenido}>
        <h1>Cargá una heladería</h1>
        <FormularioCarga />
      </main>
      <Barra />
    </div>
  );
}
