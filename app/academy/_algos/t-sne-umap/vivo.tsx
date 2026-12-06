"use client";

/** t-SNE en vivo: un hook que corre el optimizador por cuadros (sólo con el gráfico en pantalla) y un mapa de puntos. */

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { useReducedMotion } from "@/app/academy/_kit";
import { TSNE } from "./math";

export type Mapa = [number, number][];
export type Estado = { Y: Mapa; iter: number; kl: number | null; corriendo: boolean };

/** Resultados terminados, por clave, para no volver a correr lo mismo entre escenas. */
const CACHE = new Map<string, { Y: Mapa; kl: number }>();
export const cacheTsne = (k: string) => CACHE.get(k);

/**
 * Corre t-SNE de a pedazos con requestAnimationFrame, hasta `maxIter`. Se pausa sola si el gráfico sale de
 * pantalla (`ref` va en el contenedor). Con movimiento reducido no anima: calcula de corrido y muestra el final.
 * `clave` identifica la corrida: si cambia, arranca de nuevo.
 */
export function useCorrida({ clave, crear, maxIter = 1000, porCuadro = 6, auto = false }: { clave: string; crear: () => TSNE; maxIter?: number; porCuadro?: number; auto?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const tsne = useRef<TSNE | null>(null);
  const claveActual = useRef("");
  const corriendo = useRef(false);
  const visible = useRef(false);
  const crearRef = useRef(crear);
  const reduce = useReducedMotion();
  const reduceRef = useRef(reduce);
  const ultimoKl = useRef(-100);
  const [est, setEst] = useState<Estado>(() => {
    const c = CACHE.get(clave);
    return c ? { Y: c.Y, iter: maxIter, kl: c.kl, corriendo: false } : { Y: [], iter: 0, kl: null, corriendo: false };
  });
  useEffect(() => {
    crearRef.current = crear;
    reduceRef.current = reduce;
  });

  const preparar = useCallback(() => {
    if (!tsne.current || claveActual.current !== clave) {
      tsne.current = crearRef.current();
      claveActual.current = clave;
    }
    return tsne.current;
  }, [clave]);

  const publicar = useCallback(
    (t: TSNE, run: boolean) => {
      const fin = t.iter >= maxIter;
      let kl: number | null = null;
      if (fin || t.iter - ultimoKl.current >= 50 || t.iter < ultimoKl.current) {
        kl = t.kl();
        ultimoKl.current = t.iter;
      }
      if (fin) CACHE.set(clave, { Y: t.puntos(), kl: kl ?? 0 });
      setEst((e) => ({ Y: t.puntos(), iter: t.iter, kl: kl ?? e.kl, corriendo: run && !fin }));
    },
    [clave, maxIter],
  );

  const correr = useCallback(() => {
    const c = CACHE.get(clave);
    if (c) {
      // Otra escena ya terminó esta misma corrida: se reusa.
      corriendo.current = false;
      setEst({ Y: c.Y, iter: maxIter, kl: c.kl, corriendo: false });
      return;
    }
    const t = preparar();
    if (t.iter >= maxIter) return;
    if (reduceRef.current) {
      while (t.iter < maxIter) t.step();
      publicar(t, false);
      return;
    }
    corriendo.current = true;
    publicar(t, true);
  }, [clave, maxIter, preparar, publicar]);

  const pausar = useCallback(() => {
    corriendo.current = false;
    setEst((e) => ({ ...e, corriendo: false }));
  }, []);

  const reiniciar = useCallback(() => {
    corriendo.current = false;
    CACHE.delete(clave);
    tsne.current = crearRef.current();
    claveActual.current = clave;
    publicar(tsne.current, false);
  }, [clave, publicar]);

  // Cambio de clave: corrida nueva (o la guardada).
  useEffect(() => {
    corriendo.current = false;
    const c = CACHE.get(clave);
    if (c) {
      tsne.current = null;
      claveActual.current = "";
      requestAnimationFrame(() => setEst({ Y: c.Y, iter: maxIter, kl: c.kl, corriendo: false }));
      return;
    }
    const t = crearRef.current();
    tsne.current = t;
    claveActual.current = clave;
    requestAnimationFrame(() => {
      publicar(t, false);
      if (auto) correr();
    });
  }, [clave, auto, maxIter, publicar, correr]);

  // Bucle por cuadros, sólo con el gráfico visible. El contenedor puede aparecer después (por ejemplo, si la
  // escena muestra primero otro gráfico), así que el observador se engancha al elemento que haya en cada cuadro.
  useEffect(() => {
    let observado: HTMLDivElement | null = null;
    const io = new IntersectionObserver(([e]) => (visible.current = e.isIntersecting));
    let raf = 0;
    const loop = () => {
      raf = requestAnimationFrame(loop);
      if (ref.current !== observado) {
        if (observado) io.unobserve(observado);
        observado = ref.current;
        visible.current = false;
        if (observado) io.observe(observado);
      }
      const t = tsne.current;
      if (!corriendo.current || !visible.current || !t) return;
      const t0 = performance.now();
      let k = 0;
      while (k < porCuadro && t.iter < maxIter && performance.now() - t0 < 14) {
        t.step();
        k++;
      }
      if (t.iter >= maxIter) corriendo.current = false;
      publicar(t, corriendo.current);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, [maxIter, porCuadro, publicar]);

  return { ref, est, correr, pausar, reiniciar };
}

/** Escala que encuadra un mapa 2D con la misma proporción en los dos ejes. */
export function encuadre(Y: Mapa, w: number, h: number, m: { L: number; R: number; T: number; B: number }, robusto = true) {
  if (!Y.length) return { x: (v: number) => v, y: (v: number) => v };
  // Encuadre robusto: del percentil 1 al 99 en cada eje, así unos pocos puntos sueltos no achican todo el mapa.
  const q = (arr: number[], p: number) => arr[Math.min(arr.length - 1, Math.max(0, Math.round(p * (arr.length - 1))))];
  const xs = Y.map((p) => p[0]).sort((a, b) => a - b);
  const ys = Y.map((p) => p[1]).sort((a, b) => a - b);
  const recorte = robusto && Y.length > 60 ? 0.01 : 0;
  const x0 = q(xs, recorte);
  const x1 = q(xs, 1 - recorte);
  const y0 = q(ys, recorte);
  const y1 = q(ys, 1 - recorte);
  const pw = Math.max(1, w - m.L - m.R);
  const ph = Math.max(1, h - m.T - m.B);
  const span = Math.max(x1 - x0, y1 - y0, 1e-9) * (recorte ? 1.08 : 1);
  const u = Math.min(pw, ph) / span;
  const cx = (x0 + x1) / 2;
  const cy = (y0 + y1) / 2;
  const L = m.L;
  const T = m.T;
  // Los que quedan afuera se dibujan pegados al borde.
  const cl = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
  return { x: (v: number) => cl(L + pw / 2 + (v - cx) * u, L, L + pw), y: (v: number) => cl(T + ph / 2 - (v - cy) * u, T, T + ph) };
}

/** Contenedor para que el hook sepa si el gráfico está en pantalla. */
export function Visor({ vref, children }: { vref: React.RefObject<HTMLDivElement | null>; children: ReactNode }) {
  return (
    <div ref={vref} style={{ position: "absolute", inset: 0 }}>
      {children}
    </div>
  );
}
