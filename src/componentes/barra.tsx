import Link from "next/link";
import { contarSinLeer } from "@/lib/avisos";
import estilos from "./barra.module.css";
import { Globito } from "./campana";

const DESTINOS = [
  { id: "inicio", href: "/inicio", nombre: "Inicio", icono: <path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z" /> },
  {
    id: "mapa", href: "/mapa", nombre: "Mapa",
    icono: <><path d="M12 21c-5-6-7-8.5-7-11.5a7 7 0 0 1 14 0c0 3-2 5.5-7 11.5z" /><circle cx="12" cy="9.5" r="2.5" /></>,
  },
  { id: "resenar", href: "/resenar", nombre: "Reseñar", icono: <path d="M12 4v16M4 12h16" /> },
  { id: "quiero-ir", href: "/quiero-ir", nombre: "Quiero ir", icono: <path d="M6 4h12v16l-6-4.5L6 20z" /> },
  { id: "perfil", href: "/perfil", nombre: "Perfil", icono: <><circle cx="12" cy="8" r="4" /><path d="M4 20.500c1-4.500 4-6 8-6s7 1.500 8 6" /></> },
];

export async function Barra({ activa }: { activa?: string }) {
  const sinLeer = await contarSinLeer();
  return (
    <nav aria-label="Principal" className={estilos.barra}>
      {DESTINOS.map((d) => (
        <Link key={d.id} href={d.href} aria-current={d.id === activa ? "page" : undefined} data-destacado={d.id === "resenar" || undefined}>
          <span className={estilos.icono}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              {d.icono}
            </svg>
            {d.id === "inicio" && activa !== "inicio" && <Globito sinLeer={sinLeer} />}
          </span>
          {d.nombre}
        </Link>
      ))}
    </nav>
  );
}
