import type { Metadata } from "next";
import Link from "next/link";
import { salir } from "@/app/acciones";
import { desbloquear } from "@/app/perfil/acciones";
import { BotonAccion } from "@/componentes/boton-accion";
import { Marco } from "@/componentes/marco";
import { exigirPerfil } from "@/lib/sesion";
import { crearCliente } from "@/lib/supabase";
import estilos from "./ajustes.module.css";
import { BorrarCuenta, EditarPerfil } from "./formularios";

export const metadata: Metadata = { title: "Editar perfil" };

export default async function Ajustes() {
  const perfil = await exigirPerfil();
  const supabase = await crearCliente();
  const [bloqueados, moderador] = await Promise.all([supabase.rpc("mis_bloqueados"), supabase.rpc("soy_moderador")]);
  if (bloqueados.error) throw new Error("No se pudieron leer los bloqueos", { cause: bloqueados.error });

  return (
    <Marco activa="perfil">
      <h1>Editar perfil</h1>
      <EditarPerfil perfil={{ usuario: perfil.usuario, bio: perfil.bio, gusto: perfil.gusto, foto: perfil.foto }} />

      <section id="bloqueos" className={estilos.seccion}>
        <h2>Personas bloqueadas</h2>
        {bloqueados.data.length === 0 && <p>No bloqueaste a nadie.</p>}
        {bloqueados.data.map((b) => (
          <div key={b.id} className={estilos.bloqueada}>
            <strong>@{b.usuario}</strong>
            <BotonAccion accion={desbloquear.bind(null, b.id)}>Desbloquear</BotonAccion>
          </div>
        ))}
      </section>

      <section className={estilos.seccion}>
        <h2>Tu cuenta</h2>
        {moderador.data && <Link href="/moderacion" className="boton-calmo">Panel de moderación</Link>}
        <form action={salir}>
          <button className="boton-calmo">Cerrar sesión</button>
        </form>
        <BorrarCuenta usuario={perfil.usuario} />
        <p className={estilos.legales}>
          <Link href="/terminos">Términos de uso</Link> <Link href="/privacidad">Privacidad</Link>
        </p>
      </section>
    </Marco>
  );
}
