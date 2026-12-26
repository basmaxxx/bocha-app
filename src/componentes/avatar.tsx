import { Foto } from "./foto";
import estilos from "./avatar.module.css";

type Props = { usuario: string | null; gusto: string | null; foto: string | null; grande?: boolean };

export function Avatar({ usuario, gusto, foto, grande }: Props) {
  const clase = grande ? `${estilos.avatar} ${estilos.grande}` : estilos.avatar;
  if (foto) return <Foto ruta={foto} alt="" mini className={clase} />;
  return (
    <span className={clase} data-gusto={gusto ?? undefined} aria-hidden="true">
      {usuario?.[0].toUpperCase() ?? "?"}
    </span>
  );
}
