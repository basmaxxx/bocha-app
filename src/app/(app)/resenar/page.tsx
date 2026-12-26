import type { Metadata } from "next";
import { Marco } from "@/componentes/marco";
import { leerHeladerias, leerQuieroIr } from "@/lib/heladerias";
import { exigirPerfil } from "@/lib/sesion";
import { Elegir } from "./elegir";

export const metadata: Metadata = { title: "Reseñar" };

export default async function Resenar() {
  await exigirPerfil();
  const [heladerias, guardadas] = await Promise.all([leerHeladerias(), leerQuieroIr()]);
  return (
    <Marco>
      <h1>¿A cuál fuiste?</h1>
      <Elegir
        heladerias={heladerias.map(({ id, nombre, barrio, direccion, foto, lat, lng }) => ({ id, nombre, barrio, direccion, foto, lat, lng }))}
        guardadas={guardadas.map((h) => h.id)}
      />
    </Marco>
  );
}
