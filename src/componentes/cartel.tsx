import estilos from "./cartel.module.css";

const LETRAS = { x: 198, y: 143, textAnchor: "middle", className: estilos.neon } as const;

/** El cartel de Bocha: cápsula de esmalte, bandas cromadas y nombre en neón. */
export function Cartel() {
  return (
    <svg
      viewBox="0 0 390 226"
      role="img"
      aria-label="Bocha, heladerías de Buenos Aires"
      className={estilos.cartel}
    >
      <defs>
        <radialGradient id="brillo-cartel">
          <stop offset="0" stopColor="#FF5A38" stopOpacity=".7" />
          <stop offset="1" stopColor="#FF5A38" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="195" cy="126" rx="230" ry="110" fill="url(#brillo-cartel)" />
      <path d="M64-400V80M326-400V80" stroke="#2A1514" strokeWidth="5" />
      <path d="M63-400V80M325-400V80" stroke="#A98C7C" strokeWidth="2" />

      <path
        d="M104 80V66a12 12 0 0 1 12-12a12 12 0 0 1 12-12a12 12 0 0 1 12-12h110a12 12 0 0 1 12 12a12 12 0 0 1 12 12a12 12 0 0 1 12 12v14z"
        fill="#24100F"
        stroke="#E0AE45"
        strokeWidth="2"
      />
      <text x="195" y="63" textAnchor="middle" fontSize="23" fill="#E0AE45" className={estilos.pintada}>
        Heladerías de
      </text>
      <path
        d="M84 162h222v8a12 12 0 0 1-12 12a12 12 0 0 1-12 12a12 12 0 0 1-12 12H120a12 12 0 0 1-12-12a12 12 0 0 1-12-12a12 12 0 0 1-12-12z"
        fill="#24100F"
      />
      <text x="195" y="195" textAnchor="middle" fontSize="27" fill="#FF5A44" className={estilos.cursiva}>
        Buenos Aires
      </text>

      <rect x="18" y="76" width="354" height="88" rx="32" fill="#100708" />
      <path
        d="M36 84h318M36 156h318M19 107h20M19 120h20M19 133h20M351 107h20M351 120h20M351 133h20"
        stroke="#C9BFB8"
        strokeWidth="3"
      />

      {/* De atrás para adelante: chapa, dos halos y el tubo encendido */}
      <g strokeLinejoin="round" fill="none">
        <text {...LETRAS} transform="translate(5 4)" stroke="#8E1A12" strokeWidth="11">BOCHA</text>
        <text {...LETRAS} stroke="#FF3B1F" strokeWidth="16" opacity=".16">BOCHA</text>
        <text {...LETRAS} stroke="#FF3B1F" strokeWidth="9" opacity=".28">BOCHA</text>
        <text {...LETRAS} fill="#FFD9A8" stroke="#FF4A2A" strokeWidth="3.5" paintOrder="stroke">BOCHA</text>
      </g>
    </svg>
  );
}
