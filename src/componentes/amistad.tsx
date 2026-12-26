import { aceptarAmistad, pedirAmistad, quitarAmistad } from "@/app/perfil/acciones";
import { BotonAccion } from "./boton-accion";
import estilos from "./amistad.module.css";

/** Los botones que corresponden según cómo está la relación. */
export function Amistad({ id, usuario, relacion }: { id: string; usuario: string; relacion: string }) {
  switch (relacion) {
    case "yo":
      return null;
    case "amigo":
      return <BotonAccion accion={quitarAmistad.bind(null, id)} confirmar={`¿Dejar de ser amigos con @${usuario}?`}>Son amigos</BotonAccion>;
    case "enviada":
      return <BotonAccion accion={quitarAmistad.bind(null, id)}>Cancelar pedido</BotonAccion>;
    case "recibida":
      return (
        <div className={estilos.pedido}>
          <BotonAccion accion={aceptarAmistad.bind(null, id)} className="boton">Aceptar</BotonAccion>
          <BotonAccion accion={quitarAmistad.bind(null, id)}>Rechazar</BotonAccion>
        </div>
      );
    default:
      return <BotonAccion accion={pedirAmistad.bind(null, id)} className="boton">Pedir amistad</BotonAccion>;
  }
}
