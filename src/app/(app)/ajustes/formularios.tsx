"use client";

import { useActionState, useRef, useState } from "react";
import { ElegirFoto } from "@/componentes/elegir-foto";
import { intentar, SIN_CONEXION } from "@/lib/intentar";
import { GUSTOS } from "@/lib/perfil";
import { borrarCuenta, guardarPerfil, type EstadoAjustes } from "./acciones";
import estilos from "./ajustes.module.css";

type Perfil = { usuario: string; bio: string; gusto: string; foto: string | null };

export function EditarPerfil({ perfil }: { perfil: Perfil }) {
  const foto = useRef<Blob | null>(null);
  const [estado, enviar, enviando] = useActionState(
    (previo: EstadoAjustes, datos: FormData): Promise<EstadoAjustes> => intentar(() => guardarPerfil(previo, datos), { general: SIN_CONEXION }),
    {},
  );
  const [usuario, setUsuario] = useState(perfil.usuario);
  const [bio, setBio] = useState(perfil.bio);
  const [gusto, setGusto] = useState(perfil.gusto);
  const { errores } = estado;

  return (
    <form
      action={(datos) => {
        if (foto.current) datos.set("foto", foto.current, "foto.jpg");
        enviar(datos);
      }}
      className={estilos.seccion}
    >
      <ElegirFoto actual={perfil.foto} lado={512} redonda alElegir={(f) => { foto.current = f; }} />
      <label>
        Usuario
        <input name="usuario" value={usuario} onChange={(e) => setUsuario(e.target.value)} required maxLength={21} autoComplete="off" autoCapitalize="none" spellCheck={false} aria-invalid={!!errores?.usuario} aria-describedby="error-usuario" />
      </label>
      <p id="error-usuario" role="alert" className="error">{errores?.usuario?.[0]}</p>
      <label>
        Sobre vos
        <textarea name="bio" value={bio} onChange={(e) => setBio(e.target.value)} rows={3} maxLength={160} />
      </label>
      <label>
        Tu gusto, para el color de tu perfil
        <select name="gusto" value={gusto} onChange={(e) => setGusto(e.target.value)}>
          {GUSTOS.map((g) => <option key={g.id} value={g.id}>{g.nombre}</option>)}
        </select>
      </label>
      {estado.general && <p role="alert" className="error">{estado.general}</p>}
      <button className="boton" disabled={enviando}>{enviando ? "Guardando…" : "Guardar"}</button>
    </form>
  );
}

export function BorrarCuenta({ usuario }: { usuario: string }) {
  const [estado, enviar, enviando] = useActionState(
    (previo: { error?: string }, datos: FormData) => intentar(() => borrarCuenta(previo, datos), { error: SIN_CONEXION }),
    {},
  );
  return (
    <details className={estilos.borrar}>
      <summary>Borrar mi cuenta</summary>
      <form action={enviar} className={estilos.seccion}>
        <p>Se borran tu perfil, tus fotos, amistades, likes y listas. No se puede deshacer.</p>
        <label className={estilos.casilla}>
          <input type="checkbox" name="borrarTextos" value="si" />
          Borrar también mis reseñas y comentarios
        </label>
        <p>Si no lo marcás, los textos quedan como “usuario eliminado”. Fijate que no digan nada que te identifique.</p>
        <label>
          Para confirmar, escribí {usuario}
          <input name="confirmacion" required autoComplete="off" autoCapitalize="none" spellCheck={false} />
        </label>
        {estado.error && <p role="alert" className="error">{estado.error}</p>}
        <button className="boton" disabled={enviando}>{enviando ? "Borrando…" : "Borrar mi cuenta"}</button>
      </form>
    </details>
  );
}
