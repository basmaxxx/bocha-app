"use client";

import Link from "next/link";
import { useDeferredValue, useMemo, useState } from "react";
import { Estampa } from "@/componentes/estampa";
import { pedirUbicacion } from "@/lib/abrir-mapa";
import { metrosEntre, type Punto } from "@/lib/distancia";
import { distancia } from "@/lib/fechas";
import { comparable, lugar } from "@/lib/texto";
import estilos from "./elegir.module.css";

type Opcion = { id: string; nombre: string; barrio: string; direccion: string | null; foto?: string | null; lat: number; lng: number };
const MAXIMO = 30;
const CERCANAS = 8;

export function Elegir({ heladerias, guardadas }: { heladerias: Opcion[]; guardadas: string[] }) {
  const [texto, setTexto] = useState("");
  const [yo, setYo] = useState<Punto | null>(null);
  const [ubicando, setUbicando] = useState(false);
  const [error, setError] = useState<string>();
  const busqueda = comparable(useDeferredValue(texto).trim());

  const encontradas = useMemo(
    () => (busqueda ? heladerias.filter((h) => comparable(`${h.nombre} ${h.barrio} ${h.direccion ?? ""}`).includes(busqueda)) : []),
    [heladerias, busqueda],
  );
  // Quien reseña suele estar todavía en el lugar, o fue a una que tenía anotada.
  const cercanas = useMemo(
    () => (yo ? heladerias.map((h) => ({ h, d: metrosEntre(yo, h) })).sort((a, b) => a.d - b.d).slice(0, CERCANAS).map(({ h }) => h) : []),
    [heladerias, yo],
  );
  const pendientes = useMemo(() => heladerias.filter((h) => guardadas.includes(h.id)), [heladerias, guardadas]);

  async function cercaMio() {
    setError(undefined);
    setUbicando(true);
    try {
      setYo(await pedirUbicacion());
      setTexto("");
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setUbicando(false);
    }
  }

  const lista = (hs: Opcion[]) => (
    <ul>
      {hs.map((h) => (
        <li key={h.id}>
          <Link href={`/heladeria/${h.id}/resenar`} prefetch={false}>
            <Estampa h={h} />
            <span>
              <strong>{h.nombre}</strong>
              {[lugar(h), yo && distancia(metrosEntre(yo, h))].filter(Boolean).join(", ")}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );

  return (
    <div className={estilos.elegir}>
      <input type="search" value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Nombre, barrio o calle" aria-label="Buscar por nombre, barrio o calle" autoComplete="off" enterKeyHint="search" />
      <button type="button" className="boton-calmo" onClick={cercaMio} disabled={ubicando}>{ubicando ? "Buscando…" : "Cerca mío"}</button>
      {error && <p role="alert" className="error">{error}</p>}
      <p role="status">
        {busqueda &&
          (encontradas.length === 0
            ? "No encontramos ninguna."
            : encontradas.length > MAXIMO && `Hay ${encontradas.length}. Escribí un poco más para encontrarla.`)}
      </p>
      {busqueda ? (
        encontradas.length > 0 && lista(encontradas.slice(0, MAXIMO))
      ) : (
        <>
          {cercanas.length > 0 && <section><h2>Cerca tuyo</h2>{lista(cercanas)}</section>}
          {pendientes.length > 0 && <section><h2>De tu lista “Quiero ir”</h2>{lista(pendientes)}</section>}
        </>
      )}
      <p>¿No está? <Link href="/heladeria/nueva">Cargala vos</Link></p>
    </div>
  );
}
