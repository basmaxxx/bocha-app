import type { Metadata } from "next";
import { Documento } from "@/componentes/documento";

export const metadata: Metadata = { title: "Términos de uso" };

export default function Terminos() {
  return (
    <Documento titulo="Términos de uso">
      <h2>Quién puede usar Bocha</h2>
      <p>Personas de 16 años o más, con una cuenta propia.</p>

      <h2>Cómo reseñar</h2>
      <ul>
        <li>Contá experiencias reales. Si trabajás en una heladería, o te pagaron o invitaron, decilo o no la reseñes.</li>
        <li>Criticá el helado y la atención, no a las personas. No publiques nombres ni fotos de empleados o clientes sin su permiso.</li>
        <li>Subí solo fotos tuyas o que tengas permiso para usar.</li>
      </ul>

      <h2>Qué no se puede</h2>
      <ul>
        <li>Acosar, amenazar, discriminar o hacerse pasar por otra persona.</li>
        <li>Publicar spam, datos privados o contenido sexual, violento o ilegal.</li>
        <li>Usar varias cuentas para inflar puntajes o verificar heladerías.</li>
        <li>Intentar saltear los límites o las medidas de seguridad.</li>
      </ul>

      <h2>Moderación</h2>
      <p>Cualquiera puede reportar un contenido. Podemos ocultarlo o suspender la cuenta si no cumple estas reglas.</p>

      <h2>Lo que publicás</h2>
      <p>Sigue siendo tuyo. Nos das permiso para guardarlo y mostrarlo dentro de Bocha mientras esté publicado.</p>

      <h2>Datos de las heladerías</h2>
      <p>Los cargan los usuarios y los colaboradores de <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>, y pueden tener errores. “Verificada” quiere decir que tres usuarios confirmaron que existe, o que vino de OpenStreetMap. No es una evaluación de calidad ni de higiene.</p>
    </Documento>
  );
}
