import { redirect } from "next/navigation";
import { exigirPerfil } from "@/lib/sesion";

export default async function MiPerfil() {
  redirect(`/perfil/${(await exigirPerfil()).usuario}`);
}
