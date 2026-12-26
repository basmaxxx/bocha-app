// Aparte del mapa: el servidor también la usa, y no puede cargar la librería que dibuja.

export type Punto = { lat: number; lng: number };

export function metrosEntre(a: Punto, b: Punto) {
  const x = (a.lng - b.lng) * Math.cos((a.lat * Math.PI) / 180);
  return Math.hypot(a.lat - b.lat, x) * 111_320;
}
