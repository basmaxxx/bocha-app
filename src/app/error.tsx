"use client";

import estilos from "./aviso.module.css";

export default function ErrorDePagina() {
  return (
    <main className={estilos.aviso}>
      <h1>No pudimos cargar esta página</h1>
      <p>Tus datos están a salvo. Probá de nuevo en un rato.</p>
      <button className="boton" onClick={() => window.location.reload()}>
        Reintentar
      </button>
    </main>
  );
}
