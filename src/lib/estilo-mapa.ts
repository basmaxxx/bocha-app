import type { StyleSpecification } from "maplibre-gl";

const CALLES = ["match", ["geometry-type"], ["LineString", "MultiLineString"], true, false];
const PRINCIPALES = ["match", ["get", "class"], ["primary", "secondary", "tertiary", "trunk"], true, false];

/** Buenos Aires de noche: la ciudad apagada, para que brillen las heladerías. */
export const estiloMapa = {
  version: 8,
  glyphs: "https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf",
  sources: { calles: { type: "vector", url: "https://tiles.openfreemap.org/planet" } },
  layers: [
    { id: "fondo", type: "background", paint: { "background-color": "#21100f" } },
    {
      id: "verde", type: "fill", source: "calles", "source-layer": "landuse",
      filter: ["==", ["get", "class"], "park"], paint: { "fill-color": "#1c2e28" },
    },
    {
      id: "arbolado", type: "fill", source: "calles", "source-layer": "park",
      paint: { "fill-color": "#1c2e28" },
    },
    { id: "agua", type: "fill", source: "calles", "source-layer": "water", paint: { "fill-color": "#152a30" } },
    {
      id: "calle", type: "line", source: "calles", "source-layer": "transportation", minzoom: 12,
      filter: ["all", CALLES, ["match", ["get", "class"], ["minor", "service"], true, false]],
      paint: { "line-color": "#3a2220", "line-width": ["interpolate", ["exponential", 1.5], ["zoom"], 12, 0.5, 18, 12] },
    },
    {
      id: "avenida", type: "line", source: "calles", "source-layer": "transportation",
      filter: ["all", CALLES, PRINCIPALES],
      paint: { "line-color": "#573330", "line-width": ["interpolate", ["exponential", 1.5], ["zoom"], 10, 0.8, 18, 18] },
    },
    {
      id: "autopista", type: "line", source: "calles", "source-layer": "transportation",
      filter: ["all", CALLES, ["==", ["get", "class"], "motorway"]],
      paint: { "line-color": "#6d4540", "line-width": ["interpolate", ["exponential", 1.5], ["zoom"], 10, 1.2, 18, 20] },
    },
    {
      id: "nombre-calle", type: "symbol", source: "calles", "source-layer": "transportation_name", minzoom: 14,
      layout: { "symbol-placement": "line", "text-field": ["get", "name"], "text-font": ["Noto Sans Regular"], "text-size": 12 },
      paint: { "text-color": "#cbaa9a", "text-halo-color": "#21100f", "text-halo-width": 1.5 },
    },
    {
      id: "nombre-barrio", type: "symbol", source: "calles", "source-layer": "place", maxzoom: 15,
      filter: ["match", ["get", "class"], ["suburb", "quarter"], true, false],
      layout: { "text-field": ["get", "name"], "text-font": ["Noto Sans Regular"], "text-size": 13, "text-padding": 12 },
      paint: { "text-color": "#d9c0ae", "text-halo-color": "#21100f", "text-halo-width": 1.5 },
    },
  ],
} as unknown as StyleSpecification;
