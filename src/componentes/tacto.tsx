"use client";

import { useEffect } from "react";

/** Safari en iPhone solo aplica ":active" al tocar si la página escucha los toques. */
export function Tacto() {
  useEffect(() => {
    const nada = () => {};
    document.addEventListener("touchstart", nada, { passive: true });
    return () => document.removeEventListener("touchstart", nada);
  }, []);
  return null;
}
