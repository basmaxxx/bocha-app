import type { ReactNode } from "react";
import { Barra } from "./barra";
import estilos from "./marco.module.css";

/** La estructura que comparten las pantallas: contenido centrado y barra abajo. */
export function Marco({ activa, techo, children }: { activa?: string; techo?: ReactNode; children: ReactNode }) {
  return (
    <div className={estilos.pagina}>
      <div>
        {techo}
        <main className={estilos.contenido}>{children}</main>
      </div>
      <Barra activa={activa} />
    </div>
  );
}
