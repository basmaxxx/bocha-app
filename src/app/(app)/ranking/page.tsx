import type { Metadata } from "next";
import Link from "next/link";
import { FilaHeladeria } from "@/componentes/fila-heladeria";
import { Marco } from "@/componentes/marco";
import { Vacio } from "@/componentes/vacio";
import { leerRanking } from "@/lib/heladerias";
import { exigirPerfil } from "@/lib/sesion";
import { FiltroBarrio } from "./filtro";
import estilos from "./ranking.module.css";

export const metadata: Metadata = { title: "Las mejor puntuadas" };

export default async function Ranking({ searchParams }: PageProps<"/ranking">) {
  await exigirPerfil();
  const { barrio } = await searchParams;
  const todas = await leerRanking();
  const barrios = [...new Set(todas.map((h) => h.barrio))].sort((a, b) => a.localeCompare(b, "es"));
  const elegido = barrios.find((b) => b === barrio);
  const lista = (elegido ? todas.filter((h) => h.barrio === elegido) : todas).slice(0, 50);

  return (
    <Marco>
      <h1>Las mejor puntuadas</h1>
      {todas.length === 0 ? (
        <Vacio titulo="Todavía no hay reseñas">
          <p>El ranking se arma con lo que puntúa la gente.</p>
          <Link href="/resenar" className="boton">Escribir la primera</Link>
        </Vacio>
      ) : (
        <>
          <FiltroBarrio barrios={barrios} elegido={elegido ?? ""} />
          <ol className={estilos.lista}>
            {lista.map((h) => <li key={h.id}><FilaHeladeria h={h} /></li>)}
          </ol>
          <details className={estilos.nota}>
            <summary>¿Cómo se ordena?</summary>
            <p>Por el promedio, pero con un ajuste: una sola reseña de 5 bochas no le gana a ochenta de 4,6. Cada heladería arranca cerca del promedio de la ciudad y se despega a medida que suma reseñas.</p>
          </details>
        </>
      )}
    </Marco>
  );
}
