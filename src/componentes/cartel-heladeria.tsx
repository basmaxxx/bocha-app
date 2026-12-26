import type { ReactNode } from "react";
import estilos from "./cartel-heladeria.module.css";

// Ancho aproximado de cada letra en la tipografía del cartel, relativo a su tamaño.
const anchoLetra = (l: string) =>
  /[mwMW&]/.test(l) ? 0.84 : /[A-ZÁÉÍÓÚÑ0-9]/.test(l) ? 0.68 : /[iljtfr.,'’ ]/.test(l) ? 0.36 : 0.53;
const ancho = (t: string) => [...t].reduce((s, l) => s + anchoLetra(l), 0);

/** Prueba con uno, dos y tres renglones y se queda con el que permite la letra más grande. */
function acomodar(nombre: string) {
  // Una palabra larguísima se corta: si no, achicaría el cartel entero.
  const palabras = nombre.split(" ").flatMap((p) => (p.length > 17 ? [`${p.slice(0, Math.ceil(p.length / 2))}-`, p.slice(Math.ceil(p.length / 2))] : [p]));
  const opciones: string[][] = [[palabras.join(" ")]];
  for (let i = 1; i < palabras.length; i++) {
    opciones.push([palabras.slice(0, i).join(" "), palabras.slice(i).join(" ")]);
    for (let j = i + 1; j < palabras.length; j++)
      opciones.push([palabras.slice(0, i), palabras.slice(i, j), palabras.slice(j)].map((p) => p.join(" ")));
  }
  return opciones
    .map((renglones) => ({
      renglones,
      tamano: Math.min([88, 78, 56][renglones.length - 1], 300 / Math.max(...renglones.map(ancho))),
    }))
    .reduce((mejor, o) => (o.tamano > mejor.tamano + 1 ? o : mejor));
}

const FLECHA = "M62 222L292 190Q344 184 344 222V238";
const TABLERO = "M72 232h222v34h-12v14h-12v12H96v-12H84v-14H72z";

/** El nombre en tubo de neón: dos halos, chapa y luz. */
function Neon({ letras, tamano }: { letras: ReactNode; tamano: number }) {
  return (
    <g textAnchor="middle" fontSize={tamano} strokeLinejoin="round" className={estilos.nombre}>
      <text fill="none" stroke="#FF3B1F" strokeWidth="16" opacity=".16">{letras}</text>
      <text fill="none" stroke="#FF3B1F" strokeWidth="10" opacity=".28">{letras}</text>
      <text fill="#8E1512" stroke="#FF6A48" strokeWidth="6" paintOrder="stroke">{letras}</text>
      <text fill="#8E1512" stroke="#FFD9A8" strokeWidth="2" paintOrder="stroke">{letras}</text>
    </g>
  );
}

/** Solo las letras, para apoyarlas sobre una foto. */
export function NombreDeNeon({ nombre }: { nombre: string }) {
  const { renglones, tamano } = acomodar(nombre);
  const paso = tamano * 0.94;
  const alto = paso * renglones.length + tamano * 0.5;
  return (
    <svg viewBox={`20 0 350 ${alto}`} role="img" aria-label={nombre} className={estilos.letras}>
      <Neon
        tamano={tamano}
        letras={renglones.map((r, i) => <tspan key={i} x="195" y={tamano * 0.98 + i * paso}>{r}</tspan>)}
      />
    </svg>
  );
}

export function CartelHeladeria({ nombre, barrio, verificada }: { nombre: string; barrio: string; verificada: boolean }) {
  const { renglones, tamano } = acomodar(nombre);
  const letras = renglones.map((r, i) => (
    <tspan key={i} x="195" y={108 + (i - (renglones.length - 1) / 2) * tamano * 0.94 + tamano * 0.3}>
      {r}
    </tspan>
  ));

  return (
    <div className={estilos.calle}>
      <svg
        viewBox="0 0 390 364"
        role="img"
        aria-label={`${nombre}, ${barrio}, ${verificada ? "verificada" : "sin verificar"}`}
        className={estilos.cartel}
      >
        <defs>
          <radialGradient id="luz-cartel">
            <stop offset="0" stopColor="#FF5A38" stopOpacity=".5" />
            <stop offset="1" stopColor="#FF5A38" stopOpacity="0" />
          </radialGradient>
          <pattern id="reja" width="11" height="11" patternUnits="userSpaceOnUse">
            <path d="M0 0H11M0 0V11" stroke="#1A0D0E" strokeWidth="2" />
          </pattern>
        </defs>
        <ellipse cx="200" cy="160" rx="220" ry="170" fill="url(#luz-cartel)" />
        <rect x="84" y="30" width="242" height="160" fill="url(#reja)" />
        <rect x="184" y="210" width="22" height="160" fill="#8C7C74" />
        <rect x="196" y="210" width="10" height="160" fill="#5C4E49" />

        <g fill="none">
          <path d={FLECHA} stroke="#FF3B1F" strokeWidth="44" opacity=".18" />
          <path d="M310 236h68l-34 42z" fill="#8E1512" stroke="#FF6A48" strokeWidth="4" strokeLinejoin="round" />
          <path d={FLECHA} stroke="#FF6A48" strokeWidth="32" />
          <path d={FLECHA} stroke="#8E1512" strokeWidth="25" />
          <path d={FLECHA} stroke="#FFE8BE" strokeWidth="7" strokeLinecap="round" strokeDasharray="0 16.5" />
        </g>

        <g transform="rotate(-6 195 120)">
          <Neon letras={letras} tamano={tamano} />
        </g>

        <path d={TABLERO} fill="none" stroke="#FF3B1F" strokeWidth="12" opacity=".25" />
        <path d={TABLERO} fill="#1C2D28" stroke="#FF6A48" strokeWidth="3" strokeLinejoin="round" />
        <text x="183" y="268" textAnchor="middle" fontSize={barrio.length > 14 ? 20 : 27} fill="#F7E9D2" className={estilos.barrio}>
          {barrio}
        </text>

        {verificada && <rect x="116" y="304" width="158" height="38" rx="5" fill="none" stroke="#FF3B1F" strokeWidth="12" opacity=".25" />}
        <rect x="116" y="304" width="158" height="38" rx="5" fill={verificada ? "#5A0E0D" : "#241514"} stroke={verificada ? "#FF6A48" : "#6B4A44"} strokeWidth="3" />
        <text x="195" y="330" textAnchor="middle" fontSize={verificada ? 22 : 17} letterSpacing="1" fill={verificada ? "#FFE3C2" : "#B5968A"} className={estilos.tubo}>
          {verificada ? "VERIFICADA" : "SIN VERIFICAR"}
        </text>
      </svg>
      <div className={estilos.local} />
    </div>
  );
}
