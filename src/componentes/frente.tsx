import { ViewTransition, type ReactNode } from "react";
import type { HeladeriaBreve } from "@/lib/recorrido";
import { CartelHeladeria, NombreDeNeon } from "./cartel-heladeria";
import { Foto } from "./foto";
import estilos from "./frente.module.css";
import { Volver } from "./volver";

type Props = {
  h: HeladeriaBreve;
  /** Una foto que no es de Bocha, con su crédito. */
  imagen?: ReactNode;
  credito?: ReactNode;
};

/**
 * El frente de una heladería: su foto con el nombre en neón o, si todavía no hay
 * ninguna, el cartel completo. Lo usan la ficha y su pantalla de carga: por eso, al
 * llegar los datos, no se nota el cambio.
 */
export function Frente({ h, imagen, credito }: Props) {
  const cara = imagen ?? (h.foto && (
    <>
      {/* La chica ya está en el teléfono si venís de una lista: se ve mientras baja la otra. */}
      <Foto ruta={h.foto} alt="" mini primera />
      <Foto ruta={h.foto} alt="" primera />
    </>
  ));
  return (
    <header className={estilos.frente} data-foto={cara ? "" : undefined}>
      <ViewTransition name={`heladeria-${h.id}`} share="viaje" default="none">
        {cara ? (
          <div className={estilos.foto}>{cara}</div>
        ) : (
          <div>
            <CartelHeladeria nombre={h.nombre} barrio={h.barrio} verificada={h.verificada} />
          </div>
        )}
      </ViewTransition>
      {cara ? (
        <div className={estilos.pie}>
          <h1><NombreDeNeon nombre={h.nombre} /></h1>
          <p className={estilos.placas}>
            <span>{h.barrio}</span>
            <span data-prendida={h.verificada || undefined}>{h.verificada ? "Verificada" : "Sin verificar"}</span>
          </p>
        </div>
      ) : (
        <h1 className="oculto">{h.nombre}</h1>
      )}
      {cara && credito}
      <div className={estilos.volver}><Volver si="/mapa" nombre="Volver" /></div>
    </header>
  );
}
