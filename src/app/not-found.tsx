import Link from "next/link";
import estilos from "./aviso.module.css";

export default function NoEncontrada() {
  return (
    <main className={estilos.aviso}>
      <h1>Esta página no existe</h1>
      <p>Puede que el link esté mal escrito.</p>
      <Link href="/">Volver al inicio</Link>
    </main>
  );
}
