import type { Metadata } from "next";
import { Marco } from "@/componentes/marco";
import { leerHeladerias } from "@/lib/heladerias";
import { exigirPerfil } from "@/lib/sesion";
import { Elegir } from "./elegir";

export const metadata: Metadata = { title: "Reseñar" };

export default async function Resenar() {
  await exigirPerfil();
  const heladerias = await leerHeladerias();
  return (
    <Marco activa="resenar">
      <h1>¿A cuál fuiste?</h1>
      <Elegir heladerias={heladerias.map(({ id, nombre, barrio, direccion }) => ({ id, nombre, barrio, direccion }))} />
    </Marco>
  );
}
