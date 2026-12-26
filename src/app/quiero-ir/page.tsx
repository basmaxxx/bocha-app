import type { Metadata } from "next";
import Link from "next/link";
import { Barra } from "@/componentes/barra";
import { FilaHeladeria } from "@/componentes/fila-heladeria";
import { leerQuieroIr } from "@/lib/heladerias";
import { exigirPerfil } from "@/lib/sesion";
import estilos from "./quiero-ir.module.css";

export const metadata: Metadata = { title: "Quiero ir" };

export default async function QuieroIr() {
  await exigirPerfil();
  const guardadas = await leerQuieroIr();
  return (
    <div className={estilos.pagina}>
      <main>
        <h1>Quiero ir</h1>
        {guardadas.map((h) => <FilaHeladeria key={h.id} h={h} />)}
        {guardadas.length === 0 && (
          <p>
            Tu lista está vacía. Abrí una heladería en el <Link href="/mapa">mapa</Link> y tocá “Quiero ir”. Solo vos ves esta lista.
          </p>
        )}
      </main>
      <Barra activa="quiero-ir" />
    </div>
  );
}
