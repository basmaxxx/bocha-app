"use client";

import "maplibre-gl/dist/maplibre-gl.css";
import type { GeoJSONSource, Map as Mapa, MapMouseEvent } from "maplibre-gl";
import Link from "next/link";
import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { FilaHeladeria } from "@/componentes/fila-heladeria";
import { abrirMapa, metrosEntre, pedirUbicacion, type Punto } from "@/lib/abrir-mapa";
import type { Heladeria } from "@/lib/heladerias";
import { comparable } from "@/lib/texto";
import estilos from "./mapa.module.css";

const MAXIMO_EN_LISTA = 40;

const aPuntos = (hs: Heladeria[]) => ({
  type: "FeatureCollection" as const,
  features: hs.map((h) => ({
    type: "Feature" as const,
    geometry: { type: "Point" as const, coordinates: [h.lng, h.lat] },
    properties: { id: h.id, nombre: h.nombre, verificada: h.verificada },
  })),
});

/** El punto más próximo al cursor o al dedo, sin pasarse del margen en píxeles. */
function puntoCerca(m: Mapa, e: MapMouseEvent, margen: number): string | null {
  if (!m.getLayer("puntos")) return null;
  const { x, y } = e.point;
  const cerca = m
    .queryRenderedFeatures([[x - margen, y - margen], [x + margen, y + margen]], { layers: ["puntos"] })
    .map((f) => {
      const [lng, lat] = (f.geometry as unknown as { coordinates: [number, number] }).coordinates;
      return { id: String(f.properties.id), d: metrosEntre({ lat, lng }, e.lngLat) };
    })
    .sort((a, b) => a.d - b.d)[0];
  return cerca?.id ?? null;
}

type Vista = { sur: number; norte: number; oeste: number; este: number };

export function MapaYLista({ heladerias }: { heladerias: Heladeria[] }) {
  const contenedor = useRef<HTMLDivElement>(null);
  const lista = useRef<HTMLDivElement>(null);
  const mapa = useRef<Mapa | null>(null);

  const [listo, setListo] = useState(false);
  const [sinMapa, setSinMapa] = useState(false);
  const [vista, setVista] = useState<Vista | null>(null);
  const [elegida, setElegida] = useState<string | null>(null);
  const [apuntada, setApuntada] = useState<string | null>(null);
  const [yo, setYo] = useState<Punto | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const [texto, setTexto] = useState("");
  const busqueda = comparable(useDeferredValue(texto).trim());

  const encontradas = useMemo(
    () =>
      busqueda
        ? heladerias.filter((h) => comparable(`${h.nombre} ${h.barrio} ${h.direccion ?? ""}`).includes(busqueda))
        : heladerias,
    [heladerias, busqueda],
  );

  // Al buscar se mira toda la ciudad; si no, solo lo que entra en el mapa.
  const enLista = useMemo(() => {
    const centro = yo ?? (vista && { lat: (vista.sur + vista.norte) / 2, lng: (vista.oeste + vista.este) / 2 });
    const zona =
      busqueda || !vista
        ? encontradas
        : encontradas.filter(
            (h) => h.lat > vista.sur && h.lat < vista.norte && h.lng > vista.oeste && h.lng < vista.este,
          );
    if (!centro) return zona;
    return zona
      .map((h) => ({ h, d: h.id === elegida ? -1 : metrosEntre(centro, h) }))
      .sort((a, b) => a.d - b.d)
      .map(({ h }) => h);
  }, [encontradas, busqueda, vista, yo, elegida]);

  useEffect(() => {
    const salida = new AbortController();
    abrirMapa(contenedor.current!, 11.2, salida.signal)
      .then((m) => {
        if (!m) return;
        mapa.current = m;
        const mirar = () => {
          const b = m.getBounds();
          setVista({ sur: b.getSouth(), norte: b.getNorth(), oeste: b.getWest(), este: b.getEast() });
        };
        m.on("moveend", mirar);
        // "style.load" y no "load": los puntos no esperan a que baje el fondo.
        m.once("style.load", () => {
          m.addSource("heladerias", { type: "geojson", data: aPuntos([]) });
          const radio = (chico: number, grande: number) =>
            ["interpolate", ["linear"], ["zoom"], 10, chico, 16, grande] as unknown as number;
          m.addLayer({
            id: "halo", type: "circle", source: "heladerias", filter: ["get", "verificada"],
            paint: { "circle-radius": radio(7, 24), "circle-color": "#ff3b1f", "circle-blur": 1, "circle-opacity": 0.65 },
          }, "nombre-calle"); // debajo de los nombres, para no taparlos
          m.addLayer({
            id: "puntos", type: "circle", source: "heladerias",
            paint: {
              "circle-radius": radio(2.5, 8),
              "circle-color": ["case", ["get", "verificada"], "#ffd9a8", "#21100f"],
              "circle-stroke-width": radio(1, 3),
              "circle-stroke-color": ["case", ["get", "verificada"], "#ff4a2a", "#cbaa9a"],
            },
          }, "nombre-calle");
          m.addLayer({
            id: "elegida", type: "circle", source: "heladerias", filter: ["==", ["get", "id"], ""],
            paint: { "circle-radius": radio(9, 15), "circle-color": "#ff4a2a", "circle-stroke-color": "#fff6e6", "circle-stroke-width": 3 },
          });
          // Al final, para que el punto señalado quede por encima de sus vecinos.
          m.addLayer({
            id: "apuntada", type: "circle", source: "heladerias", filter: ["==", ["get", "id"], ""],
            paint: { "circle-radius": radio(7, 13), "circle-color": "#a9c65c", "circle-stroke-color": "#fff6e6", "circle-stroke-width": 2 },
          });
          m.addLayer({
            id: "nombre-apuntada", type: "symbol", source: "heladerias", filter: ["==", ["get", "id"], ""],
            layout: {
              "text-field": ["get", "nombre"], "text-font": ["Noto Sans Bold"], "text-size": 16, "text-max-width": 14,
              "text-variable-anchor": ["bottom", "top", "left", "right"], "text-radial-offset": 1, "text-allow-overlap": true,
            },
            paint: { "text-color": "#fff6e6", "text-halo-color": "#140809", "text-halo-width": 3 },
          });
          mirar();
          setListo(true);
        });
        // Solo con mouse: en una pantalla táctil, el color quedaría pegado después de tocar.
        if (matchMedia("(hover: hover)").matches) {
          m.on("mousemove", (e) => {
            const id = puntoCerca(m, e, 7);
            setApuntada(id);
            m.getCanvas().style.cursor = id ? "pointer" : "";
          });
          m.on("mouseout", () => setApuntada(null));
        }
        // Los puntos son chicos para un dedo: se acepta un toque a 14 px a la redonda.
        m.on("click", (e) => {
          setElegida(puntoCerca(m, e, 14));
          lista.current?.scrollTo({ top: 0 });
        });
      })
      .catch(() => !salida.signal.aborted && setSinMapa(true));
    return () => {
      salida.abort();
      mapa.current?.remove();
      mapa.current = null;
    };
  }, []);

  useEffect(() => {
    if (!listo) return;
    const m = mapa.current!;
    m.getSource<GeoJSONSource>("heladerias")!.setData(aPuntos(encontradas));
    if (busqueda && encontradas.length) {
      const lat = encontradas.map((h) => h.lat);
      const lng = encontradas.map((h) => h.lng);
      m.fitBounds([[Math.min(...lng), Math.min(...lat)], [Math.max(...lng), Math.max(...lat)]], { padding: 40, maxZoom: 15 });
    }
  }, [listo, encontradas, busqueda]);

  useEffect(() => {
    if (listo) mapa.current!.setFilter("elegida", ["==", ["get", "id"], elegida ?? ""]);
  }, [listo, elegida]);

  useEffect(() => {
    if (!listo) return;
    for (const capa of ["apuntada", "nombre-apuntada"]) mapa.current!.setFilter(capa, ["==", ["get", "id"], apuntada ?? ""]);
  }, [listo, apuntada]);

  async function cercaMio() {
    setAviso(null);
    try {
      const punto = await pedirUbicacion();
      setYo(punto);
      setTexto("");
      mapa.current?.flyTo({ center: punto, zoom: 15 });
    } catch (e) {
      setAviso((e as Error).message);
    }
  }

  const resto = enLista.length - MAXIMO_EN_LISTA;

  return (
    <main className={estilos.principal}>
      <h1 className={estilos.oculto}>Mapa de heladerías</h1>
      <search className={estilos.busqueda}>
        <input
          id="buscar"
          type="search"
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          placeholder="Nombre, barrio o calle"
          aria-label="Buscar por nombre, barrio o calle"
          autoComplete="off"
        />
        <button className="boton-calmo" onClick={cercaMio}>Cerca mío</button>
      </search>

      <div className={estilos.marco}>
        <div ref={contenedor} className={estilos.mapa} />
        {!listo && (
          <p className={estilos.sinMapa}>
            {sinMapa ? "No pudimos mostrar el mapa. La lista funciona igual." : "Dibujando el mapa…"}
          </p>
        )}
      </div>

      <div ref={lista} className={estilos.lista}>
        <p className={estilos.cuenta} role="status">
          {aviso ?? (enLista.length === 1 ? "1 heladería" : `${enLista.length} heladerías`) + (busqueda || !vista ? "" : " en esta zona")}
        </p>
        {enLista.slice(0, MAXIMO_EN_LISTA).map((h) => (
          // Al revés también: pasar por la lista señala el punto en el mapa.
          <div key={h.id} onMouseEnter={() => setApuntada(h.id)} onMouseLeave={() => setApuntada(null)}>
            <FilaHeladeria h={h} metros={yo ? metrosEntre(yo, h) : undefined} elegida={h.id === elegida} />
          </div>
        ))}
        {resto > 0 && <p className={estilos.cuenta}>Hay {resto} más. Acercá el mapa o buscá por nombre.</p>}
        <p className={estilos.pie}>
          <Link href="/ranking">Ver las mejor puntuadas</Link>
        </p>
        <p className={estilos.pie}>
          ¿Falta alguna? <Link href="/heladeria/nueva">Cargala vos</Link>
        </p>
      </div>
    </main>
  );
}
