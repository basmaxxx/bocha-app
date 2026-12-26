"use client";

import "maplibre-gl/dist/maplibre-gl.css";
import type { Map as Mapa } from "maplibre-gl";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useDeferredValue, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Bochas } from "@/componentes/bochas";
import { EnlaceHeladeria } from "@/componentes/enlace-heladeria";
import { FilaHeladeria } from "@/componentes/fila-heladeria";
import { abrirMapa, pedirUbicacion } from "@/lib/abrir-mapa";
import { metrosEntre, type Punto } from "@/lib/distancia";
import { promedio } from "@/lib/fechas";
import type { Heladeria } from "@/lib/heladerias";
import { sinMovimiento } from "@/lib/movimiento";
import { recordar } from "@/lib/recorrido";
import { comparable } from "@/lib/texto";
import estilos from "./mapa.module.css";
import { agregarPuntos, encender, mostrarPuntos, mostrarYo, puntoCerca } from "./puntos";

const MAXIMO_EN_LISTA = 40;
const ASOMADA = 118; // lo que se ve de la hoja cuando está abajo de todo, en píxeles
const EN_COMPU = "(min-width: 900px)";

type Vista = { sur: number; norte: number; oeste: number; este: number };
type Tope = "asomada" | "media" | "completa";

// Cómo dejaste el mapa: al volver de una ficha sigue igual. Dura lo que dure la pestaña.
const guardado: { texto: string; elegida: string | null; yo: Punto | null; centro?: Punto; zoom?: number; hoja?: number } = {
  texto: "", elegida: null, yo: null,
};

/** Cuánto hay que desplazar la hoja para cada tope. */
const alturas = (hoja: HTMLElement) => ({
  asomada: 0,
  media: Math.round(hoja.clientHeight * 0.5) - ASOMADA,
  completa: hoja.clientHeight - ASOMADA,
});

/** Los píxeles del mapa que tapa la hoja. Subida del todo cuenta como a la mitad. */
const tapado = (hoja: HTMLElement) =>
  matchMedia(EN_COMPU).matches ? 0 : ASOMADA + Math.min(hoja.scrollTop, alturas(hoja).media);

export function MapaYLista({ heladerias }: { heladerias: Heladeria[] }) {
  const router = useRouter();
  const contenedor = useRef<HTMLDivElement>(null);
  const hoja = useRef<HTMLDivElement>(null);
  const tarjeta = useRef<HTMLDivElement>(null);
  const mapa = useRef<Mapa | null>(null);
  const mirar = useRef(() => {});
  const mostrada = useRef<string | null>(null); // de quién es la tarjeta que se ve
  const irse = useRef(0);

  const [listo, setListo] = useState(false);
  const [sinMapa, setSinMapa] = useState(false);
  const [vista, setVista] = useState<Vista | null>(null);
  const [elegida, setElegida] = useState(guardado.elegida);
  const [apuntada, setApuntada] = useState<string | null>(null);
  const [yo, setYo] = useState(guardado.yo);
  const [ubicando, setUbicando] = useState(false);
  const [aviso, setAviso] = useState<string | null>(null);
  const [texto, setTexto] = useState(guardado.texto);
  const [tope, setTope] = useState<Tope>("media");
  const busqueda = comparable(useDeferredValue(texto).trim());

  const porId = useMemo(() => new Map(heladerias.map((h) => [h.id, h])), [heladerias]);
  const encontradas = useMemo(
    () =>
      busqueda
        ? heladerias.filter((h) => comparable(`${h.nombre} ${h.barrio} ${h.direccion ?? ""}`).includes(busqueda))
        : heladerias,
    [heladerias, busqueda],
  );

  // Al buscar se mira toda la ciudad; si no, solo lo que se ve del mapa.
  const enLista = useMemo(() => {
    const centro = yo ?? (vista && { lat: (vista.sur + vista.norte) / 2, lng: (vista.oeste + vista.este) / 2 });
    const zona =
      busqueda || !vista
        ? encontradas
        : encontradas.filter(
            (h) => h.id === elegida || (h.lat > vista.sur && h.lat < vista.norte && h.lng > vista.oeste && h.lng < vista.este),
          );
    if (!centro) return zona;
    return zona
      .map((h) => ({ h, d: h.id === elegida ? -1 : metrosEntre(centro, h) }))
      .sort((a, b) => a.d - b.d)
      .map(({ h }) => h);
  }, [encontradas, busqueda, vista, yo, elegida]);

  /** Al salir del punto se espera un instante: es lo que tarda el mouse en llegar a la tarjeta. */
  const apuntar = (id: string | null) => {
    clearTimeout(irse.current);
    if (id) setApuntada(id);
    else irse.current = window.setTimeout(() => setApuntada(null), 220);
  };
  useEffect(() => () => clearTimeout(irse.current), []);

  useEffect(() => { Object.assign(guardado, { texto, elegida, yo }); }, [texto, elegida, yo]);

  // ───────────── La hoja ─────────────
  // Es un contenedor que se desplaza por encima del mapa, con topes. Así el arrastre
  // y la inercia los pone el teléfono, y no una imitación.

  function irA(t: Tope, suave = true) {
    if (matchMedia(EN_COMPU).matches) return hoja.current!.scrollTo({ top: 0 });
    hoja.current!.scrollTo({ top: alturas(hoja.current!)[t], behavior: suave && !sinMovimiento() ? "smooth" : "auto" });
  }

  useLayoutEffect(() => {
    const h = hoja.current!;
    if (!matchMedia(EN_COMPU).matches) h.scrollTop = guardado.hoja ?? alturas(h).media;
    let espera = 0;
    const alMover = () => {
      const { media, completa } = alturas(h);
      guardado.hoja = h.scrollTop;
      setTope(h.scrollTop > (media + completa) / 2 ? "completa" : h.scrollTop > media / 2 ? "media" : "asomada");
      clearTimeout(espera);
      espera = window.setTimeout(() => mirar.current(), 160); // recién cuando se queda quieta
    };
    h.addEventListener("scroll", alMover, { passive: true });
    return () => {
      clearTimeout(espera);
      h.removeEventListener("scroll", alMover);
    };
  }, []);

  // ───────────── El mapa ─────────────

  useEffect(() => {
    const salida = new AbortController();
    const compu = matchMedia(EN_COMPU).matches;
    abrirMapa(contenedor.current!, { zoom: guardado.zoom ?? 11.2, centro: guardado.centro, creditosArriba: !compu }, salida.signal)
      .then((m) => {
        if (!m) return;
        mapa.current = m;
        // Al abrir, el centro de la ciudad va en la parte que la hoja deja libre.
        if (!guardado.centro && !compu) m.panBy([0, tapado(hoja.current!) / 2 - 30], { duration: 0 });
        mirar.current = () => {
          if (!hoja.current) return; // al irse, el mapa puede avisar de un último movimiento
          const { clientWidth: ancho, clientHeight: alto } = m.getContainer();
          const a = m.unproject([0, 0]);
          const b = m.unproject([ancho, alto - tapado(hoja.current!)]);
          setVista({ sur: b.lat, norte: a.lat, oeste: a.lng, este: b.lng });
        };
        m.on("moveend", () => {
          const { lat, lng } = m.getCenter();
          Object.assign(guardado, { centro: { lat, lng }, zoom: m.getZoom() });
          mirar.current();
        });
        // "style.load" y no "load": los puntos no esperan a que baje el fondo.
        m.once("style.load", () => {
          agregarPuntos(m);
          mirar.current();
          setListo(true);
        });
        // Solo con mouse: en una pantalla táctil, el color quedaría pegado después de tocar.
        const conMouse = matchMedia("(hover: hover)").matches;
        if (conMouse) {
          m.on("mousemove", (e) => {
            const id = puntoCerca(m, e, 7);
            apuntar(id);
            m.getCanvas().style.cursor = id ? "pointer" : "";
          });
          m.on("mouseout", () => apuntar(null));
        }
        // Los puntos son chicos para un dedo: se acepta un toque a 14 px a la redonda.
        m.on("click", (e) => {
          const id = puntoCerca(m, e, conMouse ? 7 : 14);
          // Si su tarjeta ya se ve, abre la ficha. Con mouse alcanza un clic, porque aparece al
          // apuntar; con el dedo el primer toque la muestra, y así no entrás a la de al lado.
          if (id && id === mostrada.current) {
            guardado.elegida = id; // para encontrarla marcada al volver
            tarjeta.current?.querySelector("a")?.click();
            return;
          }
          setElegida(id);
          setAviso(null);
          const punto = id && porId.get(id);
          if (!punto) return;
          irA("media");
          if (!matchMedia(EN_COMPU).matches)
            m.easeTo({ center: punto, offset: [0, 40 - (ASOMADA + alturas(hoja.current!).media) / 2], duration: 420 });
        });
      })
      .catch(() => !salida.signal.aborted && setSinMapa(true));
    return () => {
      salida.abort();
      mirar.current = () => {};
      mapa.current?.remove();
      mapa.current = null;
    };
    // Se arma una sola vez: "porId" no cambia mientras la pantalla está abierta.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => { if (listo) mostrarPuntos(mapa.current!, encontradas); }, [listo, encontradas]);
  useEffect(() => { if (listo) mostrarYo(mapa.current!, yo); }, [listo, yo]);
  useEffect(() => { if (listo) encender(mapa.current!, "elegida", elegida); }, [listo, elegida]);
  useEffect(() => { if (listo) encender(mapa.current!, "apuntada", apuntada === elegida ? null : apuntada); }, [listo, apuntada, elegida]);

  // Una búsqueda nueva encuadra lo que encontró. Al volver a la pantalla, no: ya estaba encuadrada.
  const buscada = useRef(busqueda);
  useEffect(() => {
    if (!listo || buscada.current === busqueda) return;
    buscada.current = busqueda;
    if (!busqueda || !encontradas.length) return;
    const lat = encontradas.map((h) => h.lat);
    const lng = encontradas.map((h) => h.lng);
    mapa.current!.fitBounds([[Math.min(...lng), Math.min(...lat)], [Math.max(...lng), Math.max(...lat)]], {
      padding: { top: 100, left: 40, right: 40, bottom: 40 + tapado(hoja.current!) }, maxZoom: 15,
    });
  }, [listo, encontradas, busqueda]);

  // ───────────── La tarjeta sobre el punto ─────────────
  const senalada = porId.get(apuntada ?? elegida ?? "");
  useLayoutEffect(() => {
    mostrada.current = senalada?.id ?? null;
    const m = mapa.current;
    if (!listo || !m || !senalada) return;
    const seguir = () => {
      const { x, y } = m.project([senalada.lng, senalada.lat]);
      const t = tarjeta.current!;
      const medio = t.offsetWidth / 2;
      const borde = Math.min(Math.max(x, medio + 8), Math.max(medio + 8, m.getContainer().clientWidth - medio - 8));
      const abajo = y - t.offsetHeight - 22 < 8; // sin lugar arriba, va debajo del punto
      t.style.translate = `${borde - medio}px ${abajo ? y + 22 : y - t.offsetHeight - 22}px`;
    };
    seguir();
    m.on("move", seguir);
    return () => { m.off("move", seguir); };
  }, [listo, senalada]);

  async function cercaMio() {
    setAviso(null);
    setUbicando(true);
    try {
      const punto = await pedirUbicacion();
      setYo(punto);
      setTexto("");
      setElegida(null);
      irA("media");
      mapa.current?.flyTo({ center: punto, zoom: 15, offset: [0, -tapado(hoja.current!) / 2] });
    } catch (e) {
      setAviso((e as Error).message);
    } finally {
      setUbicando(false);
    }
  }

  const resto = enLista.length - MAXIMO_EN_LISTA;

  return (
    <main className={estilos.principal}>
      <h1 className="oculto">Mapa de heladerías</h1>

      <div className={estilos.marco}>
        <div ref={contenedor} className={estilos.mapa} />
        {!listo && (
          <p className={estilos.sinMapa}>
            {sinMapa ? "No pudimos mostrar el mapa. La lista funciona igual." : "Dibujando el mapa…"}
          </p>
        )}
        {listo && senalada && (
          // La misma información está en la lista: para quien no ve el mapa sería repetirla.
          <div
            ref={tarjeta}
            className={estilos.tarjeta}
            aria-hidden="true"
            onMouseEnter={() => { if (apuntada) apuntar(apuntada); }}
            onMouseLeave={() => apuntar(null)}
          >
            <EnlaceHeladeria key={senalada.id} h={senalada} tabIndex={-1} prefetch={false} claseEstampa={estilos.cara}>
              <span>
                <strong>{senalada.nombre}</strong>
                <span>{senalada.barrio}</span>
                {senalada.promedio === undefined ? (
                  <span>Sin reseñas todavía</span>
                ) : (
                  <span className={estilos.nota}><Bochas puntaje={Math.round(senalada.promedio * 2) / 2} muda />{promedio(senalada.promedio)}</span>
                )}
              </span>
            </EnlaceHeladeria>
          </div>
        )}
      </div>

      <search className={estilos.busqueda}>
        <input
          id="buscar"
          type="search"
          value={texto}
          onChange={(e) => {
            setTexto(e.target.value);
            setAviso(null);
            setElegida(null);
          }}
          onFocus={() => irA("completa")}
          onKeyDown={(e) => {
            if (e.key !== "Enter") return;
            // Con un solo resultado, Enter lo abre; si hay más, baja la hoja para verlos en el mapa.
            if (busqueda && encontradas.length === 1) {
              recordar(encontradas[0]);
              router.push(`/heladeria/${encontradas[0].id}`);
            } else {
              e.currentTarget.blur();
              irA("media");
            }
          }}
          placeholder="Nombre, barrio o calle"
          aria-label="Buscar por nombre, barrio o calle"
          autoComplete="off"
          enterKeyHint="search"
        />
        <button className="boton-calmo" onClick={cercaMio} disabled={ubicando}>{ubicando ? "Buscando…" : "Cerca mío"}</button>
      </search>

      <div ref={hoja} className={estilos.hoja}>
        <div className={estilos.hueco} aria-hidden="true"><i /><i /></div>
        <div className={estilos.panel}>
          <div className={estilos.cabecera}>
            <button
              className={estilos.manija}
              aria-expanded={tope !== "asomada"}
              onClick={() => irA(tope === "asomada" ? "media" : tope === "media" ? "completa" : "asomada")}
            >
              <span className="oculto">{tope === "completa" ? "Achicar la lista" : "Agrandar la lista"}</span>
            </button>
            {aviso && <p role="alert" className="error">{aviso}</p>}
            <p className={estilos.cuenta} role="status">
              {elegida && porId.has(elegida) && !busqueda
                ? `Elegiste ${porId.get(elegida)!.nombre}, primera en la lista`
                : (enLista.length === 1 ? "1 heladería" : `${enLista.length} heladerías`) + (busqueda || !vista ? "" : " en esta zona")}
            </p>
            <Link href="/ranking">Las mejores</Link>
          </div>
          {enLista.slice(0, MAXIMO_EN_LISTA).map((h) => (
            // Al revés también: pasar por la lista señala el punto en el mapa.
            <div key={h.id} onMouseEnter={() => setApuntada(h.id)} onMouseLeave={() => setApuntada(null)}>
              <FilaHeladeria h={h} metros={yo ? metrosEntre(yo, h) : undefined} elegida={h.id === elegida} />
            </div>
          ))}
          {resto > 0 && <p className={estilos.pie}>Hay {resto} más. Acercá el mapa o buscá por nombre.</p>}
          <p className={estilos.pie}>
            ¿Falta alguna? <Link href="/heladeria/nueva">Cargala vos</Link>
          </p>
        </div>
      </div>
    </main>
  );
}
