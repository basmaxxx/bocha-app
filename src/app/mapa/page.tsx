import type { Metadata } from "next";
import { Barra } from "@/componentes/barra";
import { leerHeladerias } from "@/lib/heladerias";
import { exigirPerfil } from "@/lib/sesion";
import estilos from "./mapa.module.css";
import { MapaYLista } from "./mapa-y-lista";

export const metadata: Metadata = { title: "Mapa" };

export default async function Mapa() {
  await exigirPerfil();
  return (
    <div className={estilos.pagina}>
      <MapaYLista heladerias={await leerHeladerias()} />
      <Barra activa="mapa" />
    </div>
  );
}
