import { Barra } from "@/componentes/barra";
import { contarSinLeer } from "@/lib/avisos";
import { leerSesion } from "@/lib/sesion";
import estilos from "./app.module.css";

/**
 * Lo que comparten las pantallas internas. Al navegar no se vuelve a armar: la barra
 * queda quieta y la conexión de los avisos no se corta. Por eso no decide permisos:
 * cada página llama a "exigirPerfil".
 */
export default async function Interna({ children }: LayoutProps<"/">) {
  const { perfil } = await leerSesion();
  return (
    <div className={estilos.pagina}>
      <div className={estilos.pantalla}>{children}</div>
      {perfil && !perfil.suspendido_en && <Barra usuario={perfil.usuario} sinLeer={await contarSinLeer()} />}
    </div>
  );
}
