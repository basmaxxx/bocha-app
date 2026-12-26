"use client";

import { createContext, use, useId, useLayoutEffect, useRef, type ComponentProps, type PointerEvent, type ReactNode } from "react";
import { CURVA_HOJA, sinMovimiento } from "@/lib/movimiento";
import estilos from "./hoja.module.css";

const Cerrar = createContext(() => {});

/** Un botón, dentro de una hoja, que la cierra. */
export function BotonCerrar(props: ComponentProps<"button">) {
  return <button type="button" {...props} onClick={use(Cerrar)} />;
}

type Props = {
  titulo: string;
  /** Se llama cuando la hoja ya terminó de irse. */
  alCerrar: () => void;
  children: ReactNode;
};

/**
 * Una hoja que sube desde abajo. Usa <dialog>: el navegador encierra el foco, lo
 * devuelve al cerrar y atiende Escape. Se cierra también arrastrando la manija.
 * Al abrir recibe el foco lo que tenga "data-foco".
 */
export function Hoja({ titulo, alCerrar, children }: Props) {
  const dialogo = useRef<HTMLDialogElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const yendose = useRef(false);
  const arrastre = useRef<{ y: number; antes: number; cuando: number; velocidad: number } | null>(null);
  const id = useId();

  // "Layout": al irse, <dialog> tiene que cerrarse antes de salir de la página para devolver el foco.
  useLayoutEffect(() => {
    const d = dialogo.current!;
    d.showModal();
    panel.current!.querySelector<HTMLElement>("[data-foco]")?.focus();
    panel.current!.animate(
      sinMovimiento() ? [{ opacity: 0 }, { opacity: 1 }] : [{ translate: "0 100%" }, { translate: "0 0" }],
      { duration: sinMovimiento() ? 120 : 430, easing: CURVA_HOJA },
    );
    return () => d.close();
  }, []);

  function cerrar() {
    if (yendose.current) return;
    yendose.current = true;
    dialogo.current!.dataset.yendose = "";
    const salida = panel.current!.animate(
      sinMovimiento() ? [{ opacity: 0 }] : [{ translate: "0 110%" }],
      { duration: sinMovimiento() ? 120 : 260, easing: "ease-in", fill: "forwards" },
    );
    salida.finished.then(alCerrar, alCerrar);
  }

  function mover(e: PointerEvent) {
    const a = arrastre.current;
    if (!a) return;
    const dy = e.clientY - a.y;
    const pasaron = e.timeStamp - a.cuando;
    if (pasaron > 0) a.velocidad = (e.clientY - a.antes) / pasaron;
    a.antes = e.clientY;
    a.cuando = e.timeStamp;
    // Hacia arriba se resiste, como una goma; hacia abajo sigue al dedo.
    panel.current!.style.translate = `0 ${dy < 0 ? dy / 6 : dy}px`;
  }

  function soltar(e: PointerEvent) {
    const a = arrastre.current;
    arrastre.current = null;
    if (!a) return;
    const p = panel.current!;
    if (e.type === "pointerup" && (e.clientY - a.y > p.offsetHeight * 0.3 || a.velocidad > 0.5)) return cerrar();
    const desde = p.style.translate;
    p.style.translate = "";
    p.animate([{ translate: desde }, { translate: "0 0" }], { duration: 320, easing: CURVA_HOJA });
  }

  return (
    <dialog
      ref={dialogo}
      className={estilos.hoja}
      aria-labelledby={id}
      onCancel={(e) => { e.preventDefault(); cerrar(); }}
      onClick={(e) => { if (e.target === dialogo.current) cerrar(); }}
    >
      <div ref={panel} className={estilos.panel}>
        <div
          className={estilos.manija}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            arrastre.current = { y: e.clientY, antes: e.clientY, cuando: e.timeStamp, velocidad: 0 };
          }}
          onPointerMove={mover}
          onPointerUp={soltar}
          onPointerCancel={soltar}
        >
          <h2 id={id}>{titulo}</h2>
        </div>
        <Cerrar value={cerrar}>{children}</Cerrar>
      </div>
    </dialog>
  );
}
