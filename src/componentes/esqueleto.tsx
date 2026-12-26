import type { ReactNode } from "react";
import estilos from "./esqueleto.module.css";
import marco from "./marco.module.css";

const Cargando = () => <p role="status" className="oculto">Cargando…</p>;
const Barrita = ({ tipo }: { tipo?: "titulo" | "corta" | "circulo" | "cuadro" | "boton" }) => <span className={estilos.hueso} data-tipo={tipo} />;

const Tarjeta = () => (
  <div className={estilos.tarjeta}>
    <div className={estilos.fila}><Barrita tipo="circulo" /><Barrita tipo="corta" /></div>
    <div className={estilos.fila}><Barrita tipo="cuadro" /><div><Barrita tipo="titulo" /><Barrita tipo="corta" /></div></div>
    <Barrita /><Barrita tipo="corta" />
  </div>
);

/** La silueta de lo que viene. Reserva el lugar, así al llegar nada salta. */
export const EsqueletoTarjetas = () => <div className={estilos.lista} aria-hidden="true"><Tarjeta /><Tarjeta /><Tarjeta /></div>;

export function EsqueletoFicha({ frente }: { frente?: ReactNode }) {
  return (
    <>
      <Cargando />
      {frente ?? <div className={estilos.frente} aria-hidden="true" />}
      <div className={marco.contenido} aria-hidden="true">
        <Barrita tipo="corta" />
        <div className={estilos.fila}><Barrita tipo="cuadro" /><div><Barrita /><Barrita tipo="corta" /></div></div>
        <Barrita tipo="boton" />
        <Tarjeta />
      </div>
    </>
  );
}

/** Para las pantallas con título y lista. */
export function EsqueletoLista() {
  return (
    <div className={marco.contenido}>
      <Cargando />
      <Barrita tipo="titulo" />
      <div className={estilos.lista} aria-hidden="true">
        {[1, 2, 3, 4, 5, 6].map((n) => (
          <div key={n} className={estilos.fila}><Barrita tipo="cuadro" /><div><Barrita tipo="titulo" /><Barrita tipo="corta" /></div></div>
        ))}
      </div>
    </div>
  );
}
