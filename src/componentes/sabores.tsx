import type { Sabor } from "@/lib/resenas";
import estilos from "./sabores.module.css";

export function Muestra({ color }: { color: string }) {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" className={estilos.muestra}>
      {/* El borde claro separa al chocolate amargo del fondo oscuro. */}
      <circle cx="8" cy="8" r="7.25" fill={color} stroke="#F7E9D2" strokeOpacity=".55" strokeWidth="1.5" />
    </svg>
  );
}

export function Sabores({ sabores }: { sabores: Sabor[] }) {
  if (sabores.length === 0) return null;
  return (
    <ul className={estilos.lista} aria-label="Sabores">
      {sabores.map((s) => (
        <li key={s.id}>
          <Muestra color={s.color} />
          {s.nombre}
        </li>
      ))}
    </ul>
  );
}
