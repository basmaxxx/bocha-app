import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { leerSesion } from "@/lib/sesion";
import { salir } from "../acciones";
import estilos from "./bienvenida.module.css";
import { Formulario } from "./formulario";

export const metadata: Metadata = { title: "Elegí tu usuario" };

export default async function Bienvenida() {
  const { id, perfil } = await leerSesion();
  if (!id) redirect("/");
  if (perfil) redirect("/inicio");

  return (
    <main className={estilos.pagina}>
      <h1>¿Cómo te van a encontrar?</h1>
      <Formulario />
      <form action={salir}>
        <button className="boton-calmo">Salir de esta cuenta</button>
      </form>
    </main>
  );
}
