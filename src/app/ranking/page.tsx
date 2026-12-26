import type { Metadata } from "next";
import Link from "next/link";
import { FilaHeladeria } from "@/componentes/fila-heladeria";
import { Marco } from "@/componentes/marco";
import { leerRanking } from "@/lib/heladerias";
import { exigirPerfil } from "@/lib/sesion";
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
    <Marco activa="mapa">
      <h1>Las mejor puntuadas</h1>
      {todas.length === 0 ? (
        <p>Todavía no hay reseñas. <Link href="/resenar" className={estilos.link}>Escribí la primera</Link></p>
      ) : (
        <>
          <form action="/ranking" className={estilos.filtro}>
            <select name="barrio" defaultValue={elegido ?? ""} aria-label="Barrio" key={elegido}>
              <option value="">Toda CABA</option>
              {barrios.map((b) => <option key={b}>{b}</option>)}
            </select>
            <button className="boton-calmo">Ver</button>
          </form>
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
