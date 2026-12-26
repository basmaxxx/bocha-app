"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { anotarPantalla } from "@/lib/recorrido";
import estilos from "./barra.module.css";
import { Globito } from "./campana";

const DESTINOS = [
  { href: "/inicio", nombre: "Inicio", tambien: ["/avisos"], icono: <path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z" /> },
  {
    href: "/mapa", nombre: "Mapa", tambien: ["/ranking"],
    icono: <><path d="M12 21c-5-6-7-8.500-7-11.500a7 7 0 0 1 14 0c0 3-2 5.500-7 11.500z" /><circle cx="12" cy="9.500" r="2.500" /></>,
  },
  { href: "/resenar", nombre: "Reseñar", tambien: [], icono: <path d="M12 4v16M4 12h16" /> },
  { href: "/quiero-ir", nombre: "Quiero ir", tambien: [], icono: <path d="M6 4h12v16l-6-4.500L6 20z" /> },
  {
    href: "/perfil", nombre: "Perfil", tambien: ["/amigos", "/ajustes", "/moderacion"],
    icono: <><circle cx="12" cy="8" r="4" /><path d="M4 20.500c1-4.500 4-6 8-6s7 1.500 8 6" /></>,
  },
];

export function Barra({ usuario, sinLeer }: { usuario: string; sinLeer: number }) {
  const ruta = usePathname();
  useEffect(() => anotarPantalla(ruta), [ruta]);

  return (
    <nav aria-label="Principal" className={estilos.barra}>
      {DESTINOS.map(({ href: base, nombre, tambien, icono }) => {
        const href = base === "/perfil" ? `/perfil/${usuario}` : base;
        const activa = ruta === href || tambien.includes(ruta);
        return (
          <Link
            key={base}
            href={href}
            aria-current={activa ? "page" : undefined}
            data-destacado={base === "/resenar" || undefined}
            // Tocar la pestaña en la que ya estás sube hasta arriba, como en el teléfono.
            onClick={(e) => {
              if (ruta !== href || window.scrollY < 10) return;
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
            }}
          >
            <span className={estilos.icono}>
              <svg width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                {icono}
              </svg>
              {base === "/inicio" && ruta !== "/inicio" && <Globito sinLeer={sinLeer} />}
            </span>
            {nombre}
          </Link>
        );
      })}
    </nav>
  );
}
