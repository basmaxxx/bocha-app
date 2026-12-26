import type { Metadata, Viewport } from "next";
import { Asap, Oleo_Script, Sansita, Tilt_Neon } from "next/font/google";
import { connection } from "next/server";
import { Tacto } from "@/componentes/tacto";
import "./global.css";

const texto = Asap({ subsets: ["latin"], variable: "--fuente-texto" });
const pintada = Sansita({ subsets: ["latin"], weight: "800", variable: "--fuente-pintada" });
const cursiva = Oleo_Script({ subsets: ["latin"], weight: "700", variable: "--fuente-cursiva" });
const neon = Tilt_Neon({ subsets: ["latin"], variable: "--fuente-neon" });

export const metadata: Metadata = {
  title: { default: "Bocha", template: "%s | Bocha" },
  description: "Reseñá las heladerías de Buenos Aires con tus amigos.",
};

export const viewport: Viewport = {
  themeColor: "#1a0d0e",
  colorScheme: "dark",
  viewportFit: "cover", // hasta los bordes del teléfono; cada pantalla deja libre la muesca
};

export default async function Raiz({ children }: LayoutProps<"/">) {
  // Arma cada página al pedirla: una generada de antemano no lleva el nonce de la
  // visita y el navegador le bloquea los scripts.
  await connection();
  return (
    <html
      lang="es-AR"
      className={`${texto.variable} ${pintada.variable} ${cursiva.variable} ${neon.variable}`}
    >
      <body>
        <Tacto />
        {children}
      </body>
    </html>
  );
}
