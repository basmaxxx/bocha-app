import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { salir } from "@/app/acciones";
import { leerSesion } from "@/lib/sesion";
import estilos from "../aviso.module.css";

export const metadata: Metadata = { title: "Cuenta suspendida" };

export default async function Suspendida() {
  const { perfil } = await leerSesion();
  if (!perfil?.suspendido_en) redirect("/");
  return (
    <main className={estilos.aviso}>
      <h1>Tu cuenta está suspendida</h1>
      <p>Moderación la suspendió por no cumplir los términos de uso.</p>
      <form action={salir}>
        <button className="boton">Cerrar sesión</button>
      </form>
    </main>
  );
}
