"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";

function subscribeReduced(cb: () => void) {
  const m = window.matchMedia("(prefers-reduced-motion: reduce)");
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
}

/** true si el lector pidió menos movimiento en su sistema. */
export function useReducedMotion() {
  return useSyncExternalStore(
    subscribeReduced,
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );
}

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/**
 * Valor numérico (o vector) animable. `set(destino, ms)` lo lleva con una curva suave;
 * con ms = 0 o con movimiento reducido salta directo. `jump(destino)` cambia ya (para arrastres).
 * Los setters son estables.
 */
export function useAnimated(initial: number[]) {
  const [val, setVal] = useState(initial);
  const cur = useRef(initial);
  const raf = useRef(0);
  const reduce = useReducedMotion();
  const reduceRef = useRef(reduce);
  useEffect(() => {
    reduceRef.current = reduce;
  }, [reduce]);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);
  const set = useCallback((to: number[], ms = 700) => {
    cancelAnimationFrame(raf.current);
    const from = cur.current;
    if (ms <= 0 || reduceRef.current || from.length !== to.length) {
      cur.current = to;
      raf.current = requestAnimationFrame(() => setVal(to));
      return;
    }
    const t0 = performance.now();
    const tick = (now: number) => {
      const k = Math.min(1, (now - t0) / ms);
      const e = ease(k);
      const v = from.map((f, i) => f + (to[i] - f) * e);
      cur.current = v;
      setVal(v);
      if (k < 1) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  }, []);
  const jump = useCallback((to: number[]) => {
    cancelAnimationFrame(raf.current);
    cur.current = to;
    setVal(to);
  }, []);
  return [val, set, jump] as const;
}
