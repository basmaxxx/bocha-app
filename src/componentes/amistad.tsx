import { aceptarAmistad, pedirAmistad, quitarAmistad } from "@/app/(app)/perfil/acciones";
import estilos from "./amistad.module.css";
import { BotonAccion } from "./boton-accion";

/** Los botones que corresponden según cómo está la relación. */
export function Amistad({ id, usuario, relacion }: { id: string; usuario: string; relacion: string }) {
  switch (relacion) {
    case "yo":
      return null;
    case "amigo":
      return (
        <BotonAccion
          accion={quitarAmistad.bind(null, id)}
          etiqueta={`Dejar de ser amigos con @${usuario}`}
          confirmar={{ titulo: `¿Dejar de ser amigos con @${usuario}?`, detalle: "Sus reseñas dejan de aparecer en tu pestaña Amigos.", verbo: "Dejar de ser amigos" }}
        >
          Amigos ✓
        </BotonAccion>
      );
    case "enviada":
      return <BotonAccion accion={quitarAmistad.bind(null, id)} etiqueta={`Cancelar el pedido a @${usuario}`}>Cancelar pedido</BotonAccion>;
    case "recibida":
      return (
        <div className={estilos.pedido}>
          <BotonAccion accion={aceptarAmistad.bind(null, id)} className="boton" etiqueta={`Aceptar a @${usuario}`}>Aceptar</BotonAccion>
          <BotonAccion accion={quitarAmistad.bind(null, id)} etiqueta={`Rechazar a @${usuario}`}>Rechazar</BotonAccion>
        </div>
      );
    default:
      return <BotonAccion accion={pedirAmistad.bind(null, id)} className="boton" etiqueta={`Pedir amistad a @${usuario}`}>Pedir amistad</BotonAccion>;
  }
}
