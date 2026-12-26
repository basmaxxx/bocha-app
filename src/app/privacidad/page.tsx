import type { Metadata } from "next";
import { Documento } from "@/componentes/documento";

export const metadata: Metadata = { title: "Privacidad" };

export default function Privacidad() {
  return (
    <Documento titulo="Privacidad">
      <h2>Qué guardamos</h2>
      <ul>
        <li>De Google, al entrar: tu email, tu nombre y la dirección de tu foto. Los usamos solo para reconocer tu cuenta y no se muestran a nadie.</li>
        <li>Lo que cargás: tu usuario, foto, descripción, reseñas, fotos, comentarios, likes, amistades, listas, reportes y bloqueos.</li>
        <li>Cuántas acciones hiciste en la última hora, para frenar abusos.</li>
      </ul>

      <h2>Quién ve qué</h2>
      <ul>
        <li>Cualquiera con cuenta en Bocha ve tu usuario, foto, descripción, reseñas, comentarios, likes, favoritas y cuántos amigos tenés.</li>
        <li>Solo vos ves tu lista “Quiero ir”, tus avisos y a quién bloqueaste.</li>
        <li>Moderación ve los reportes y lo que se reportó.</li>
      </ul>

      <h2>Tu ubicación</h2>
      <p>Si tocás “Cerca mío” o “Estoy ahí”, el navegador te pide permiso. Usamos la ubicación en tu dispositivo para centrar el mapa. Con “Estoy ahí”, el punto que marques se guarda como la ubicación de la heladería.</p>
      <p>A las fotos que subís les sacamos los datos ocultos, como dónde se tomaron.</p>

      <h2>Otros servicios</h2>
      <ul>
        <li>Google, para iniciar sesión.</li>
        <li>Google Maps, para mostrar la foto de un local cuando nadie de Bocha subió una. La pide nuestro servidor: Google no recibe tu dirección IP ni tu cuenta. Si tocás un link a Google Maps, ahí sí entrás a su sitio.</li>
        <li>Supabase, donde están la base de datos y las fotos.</li>
        <li>OpenFreeMap, que dibuja el fondo del mapa. Tu navegador se conecta directo, así que ese servicio recibe tu dirección IP y la zona que mirás.</li>
      </ul>
      <p>No vendemos tus datos ni usamos publicidad o herramientas de seguimiento. Las cookies son solo para mantener tu sesión.</p>

      <h2>Borrar tu cuenta</h2>
      <p>Podés hacerlo desde “Editar perfil”. Se borran tu perfil, fotos, amistades, likes y listas. Elegís si también se borran tus reseñas y comentarios o si quedan sin tu nombre. Pueden quedar copias de seguridad por un tiempo limitado.</p>

      <h2>Tus derechos</h2>
      <p>Podés pedir acceder a tus datos, corregirlos o borrarlos, según la Ley 25.326. La autoridad de control es la Agencia de Acceso a la Información Pública.</p>
    </Documento>
  );
}
