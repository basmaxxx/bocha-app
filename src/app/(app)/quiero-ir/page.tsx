import type { Metadata } from "next";
import Link from "next/link";
import { FilaHeladeria } from "@/componentes/fila-heladeria";
import { Marco } from "@/componentes/marco";
import { Vacio } from "@/componentes/vacio";
import { leerQuieroIr } from "@/lib/heladerias";
import { exigirPerfil } from "@/lib/sesion";
import estilos from "./quiero-ir.module.css";

export const metadata: Metadata = { title: "Quiero ir" };

export default async function QuieroIr() {
  await exigirPerfil();
  const guardadas = await leerQuieroIr();
  return (
    <Marco>
      <header>
        <h1>Quiero ir</h1>
        <p className={estilos.nota}>Solo vos ves esta lista.</p>
      </header>
      {guardadas.length ? (
        <div className={estilos.panel}>{guardadas.map((h) => <FilaHeladeria key={h.id} h={h} />)}</div>
      ) : (
        <Vacio titulo="Tu lista está vacía">
          <p>Abrí una heladería y tocá “Quiero ir” para guardarla acá.</p>
          <Link href="/mapa" className="boton">Buscar en el mapa</Link>
        </Vacio>
      )}
    </Marco>
  );
}
