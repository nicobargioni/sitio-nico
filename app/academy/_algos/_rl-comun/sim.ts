"use client";

/**
 * Cómo conectar un Agente (mutable, rápido) con React: el agente vive en un ref y el render lee sólo una
 * "foto" inmutable que se actualiza con `sync()` después de cada paso o tanda de episodios.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import type { Agente, Transicion } from "./mundos";

export type Foto = {
  Q: Float64Array;
  hist: number[];
  exitos: number[];
  episodios: number;
  caidas: number;
  robot: number;
  rastro: number[];
  eps: number;
  ultima: Transicion | null;
};

export function foto(a: Agente, ultima: Transicion | null = null): Foto {
  return {
    Q: a.Q.slice(),
    hist: a.hist.slice(),
    exitos: a.exitos.slice(),
    episodios: a.episodios,
    caidas: a.caidas,
    robot: a.s,
    rastro: a.rastro.slice(),
    eps: a.eps,
    ultima,
  };
}

export function useSim(crear: () => Agente) {
  const [inicial] = useState(crear);
  const ref = useRef(inicial);
  const [vista, setVista] = useState<Foto>(() => foto(inicial));
  const sync = useCallback((t: Transicion | null = null) => setVista(foto(ref.current, t)), []);
  const reiniciar = useCallback((a: Agente) => {
    ref.current = a;
    setVista(foto(a));
  }, []);
  return { ref, vista, sync, reiniciar };
}

/**
 * Bucle con requestAnimationFrame mientras `on` sea true (en pantalla y encendido).
 * `cuadro()` hace el trabajo de un cuadro y devuelve false para detenerse.
 */
export function useBucle(on: boolean, cuadro: () => boolean, cadaMs = 0) {
  const fx = useRef(cuadro);
  useEffect(() => {
    fx.current = cuadro;
  });
  useEffect(() => {
    if (!on) return;
    let raf = 0;
    let last = 0;
    const tick = (now: number) => {
      if (now - last >= cadaMs) {
        last = now;
        if (!fx.current()) return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [on, cadaMs]);
}
