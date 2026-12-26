import type { Metadata } from "next";
import { leerHeladerias } from "@/lib/heladerias";
import { exigirPerfil } from "@/lib/sesion";
import { MapaYLista } from "./mapa-y-lista";

export const metadata: Metadata = { title: "Mapa" };

export default async function Mapa() {
  await exigirPerfil();
  return <MapaYLista heladerias={await leerHeladerias()} />;
}
