"use client";

import { useActionState } from "react";
import { GUSTOS } from "@/lib/perfil";
import { crearPerfil } from "../acciones";
import estilos from "./bienvenida.module.css";

export function Formulario() {
  const [estado, accion, enviando] = useActionState(crearPerfil, {});
  const { errores, valores } = estado;

  return (
    <form action={accion} className={estilos.formulario}>
      <div className={estilos.campo}>
        <label htmlFor="usuario">Tu usuario</label>
        <div className={estilos.entrada}>
          <span aria-hidden="true">@</span>
          <input
            id="usuario"
            name="usuario"
            defaultValue={valores?.usuario}
            required
            maxLength={21}
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            aria-invalid={!!errores?.usuario}
            aria-describedby="ayuda-usuario"
          />
        </div>
        <p id="ayuda-usuario" role={errores?.usuario ? "alert" : undefined} className={errores?.usuario ? "error" : estilos.ayuda}>
          {errores?.usuario?.[0] ?? "De 3 a 20 letras, números, puntos o guiones bajos."}
        </p>
      </div>

      <fieldset className={estilos.gustos}>
        <legend>Tu gusto, para el color de tu perfil</legend>
        {GUSTOS.map((g) => (
          <label key={g.id} data-gusto={g.id}>
            <input
              type="radio"
              name="gusto"
              value={g.id}
              defaultChecked={(valores?.gusto || GUSTOS[0].id) === g.id}
            />
            <svg width="44" height="40" viewBox="0 0 24 20" aria-hidden="true">
              <path d="M3 13c0-6.500 4-11 9-11s9 4.500 9 11c1.500.5 1.800 3 0 3.800-1.200.6-2.400 0-3-.6-.6 1.800-3.400 2-4.200.3-.9 1.600-3.600 1.400-4.200-.4-1 1-2.800 1.200-3.900.4-1.800 1-4.400-2.500-2.700-3.500z" fill="currentColor" />
            </svg>
            {g.nombre}
          </label>
        ))}
      </fieldset>

      <div className={estilos.campo}>
        <label className={estilos.edad}>
          <input type="checkbox" name="confirmo16" value="si" required defaultChecked={valores?.confirmo16} />
          Tengo 16 años o más
        </label>
        {errores?.confirmo16 && <p role="alert" className="error">{errores.confirmo16[0]}</p>}
      </div>

      {(estado.general || errores?.gusto) && (
        <p role="alert" className="error">{estado.general ?? errores?.gusto?.[0]}</p>
      )}
      <button className="boton" disabled={enviando}>
        {enviando ? "Creando…" : "Crear mi perfil"}
      </button>
    </form>
  );
}
