import estilos from "./mapa.module.css";

export default function CargandoMapa() {
  return (
    <div className={estilos.principal}>
      <div className={estilos.marco}><p role="status" className={estilos.sinMapa}>Dibujando el mapa…</p></div>
    </div>
  );
}
