import { estiloMapa } from "./estilo-mapa";

/**
 * Crea un mapa de CABA. La librería se descarga recién acá porque es pesada;
 * si en ese rato la persona se fue de la pantalla, no se crea nada.
 */
export async function abrirMapa(contenedor: HTMLElement, zoom: number, senal: AbortSignal) {
  const { Map, NavigationControl, setWorkerUrl } = await import("maplibre-gl");
  if (senal.aborted) return null;
  setWorkerUrl(new URL("maplibre-gl/dist/maplibre-gl-worker.mjs", import.meta.url).href);
  const mapa = new Map({
    container: contenedor,
    style: estiloMapa,
    center: [-58.437, -34.608],
    zoom,
    minZoom: 9.5,
    maxZoom: 18,
    maxBounds: [[-58.75, -34.8], [-58.1, -34.42]],
    dragRotate: false,
    pitchWithRotate: false,
    attributionControl: { compact: false },
    locale: {
      "Map.Title": "Mapa",
      "NavigationControl.ZoomIn": "Acercar",
      "NavigationControl.ZoomOut": "Alejar",
    },
  });
  mapa.touchZoomRotate.disableRotation();
  mapa.addControl(new NavigationControl({ showCompass: false }), "top-right");
  return mapa;
}

export type Punto = { lat: number; lng: number };

/** La ubicación se usa solo en el celular: nunca se manda al servidor. */
export function pedirUbicacion() {
  return new Promise<Punto>((listo, fallo) => {
    if (!navigator.geolocation) return fallo(new Error("Este navegador no puede dar tu ubicación."));
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const punto = { lat: coords.latitude, lng: coords.longitude };
        const enLaZona = punto.lat > -34.72 && punto.lat < -34.51 && punto.lng > -58.55 && punto.lng < -58.32;
        if (enLaZona) listo(punto);
        else fallo(new Error("Parece que estás fuera de CABA."));
      },
      (e) =>
        fallo(new Error(e.code === e.PERMISSION_DENIED
          ? "Para usarla, permití la ubicación en el navegador."
          : "No pudimos encontrar tu ubicación.")),
      { timeout: 10_000, maximumAge: 60_000 },
    );
  });
}

export function metrosEntre(a: Punto, b: Punto) {
  const x = (a.lng - b.lng) * Math.cos((a.lat * Math.PI) / 180);
  return Math.hypot(a.lat - b.lat, x) * 111_320;
}
