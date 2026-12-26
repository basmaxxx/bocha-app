import type { ReactNode } from "react";
import estilos from "./marco.module.css";

/** Una pantalla común: techo opcional y contenido centrado. */
export function Marco({ techo, children }: { techo?: ReactNode; children: ReactNode }) {
  return (
    <>
      {techo}
      <main className={estilos.contenido}>{children}</main>
    </>
  );
}
