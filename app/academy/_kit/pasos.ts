"use client";

/**
 * Cómo reacciona un gráfico al paso activo del texto. Hay UNA forma: <Scene graphic={(step) => <MiGrafico step={step} />}>
 * y, adentro de MiGrafico, uno de estos tres hooks según qué tenga que pasar:
 *
 * - Un valor que depende del paso pero el lector puede cambiar mientras está en ese paso → `useStepOverride`.
 * - Varios estados que se reinician a un "punto de partida" al entrar a cada paso → `useStepReset`.
 * - Algo con efecto lateral al cambiar de paso (arrancar una animación, un timer) → `useStepEffect`.
 *
 * Si el valor sólo depende del paso, no hace falta hook: calculalo en el render (`const zoom = step >= 2`).
 */

import { useEffect, useRef, useState } from "react";

/** Valor por defecto del paso, que el lector puede pisar; al cambiar de paso vuelve el valor por defecto. */
export function useStepOverride<T>(step: number, byDefault: T) {
  const [ov, setOv] = useState<{ step: number; v: T } | null>(null);
  const value = ov && ov.step === step ? ov.v : byDefault;
  return [value, (v: T) => setOv({ step, v })] as const;
}

/**
 * Corre `reset(step, prev)` durante el render cuando cambia el paso, para reiniciar estados con sus setters
 * (patrón "ajustar estado cuando cambia una prop" de React). Sólo setters de estado adentro; nada de efectos.
 */
export function useStepReset(step: number, reset: (step: number, prev: number) => void) {
  const [prev, setPrev] = useState(step);
  if (prev !== step) {
    setPrev(step);
    reset(step, prev);
  }
}

/**
 * Corre `fx(step, prev)` después del render cada vez que cambia el paso (y una vez al montar, con prev = -1).
 * Para animaciones con useAnimated, timers o cualquier efecto. `fx` puede cambiar entre renders sin re-disparar.
 */
export function useStepEffect(step: number, fx: (step: number, prev: number) => void) {
  const fxRef = useRef(fx);
  const prevRef = useRef(-1);
  useEffect(() => {
    fxRef.current = fx;
  });
  useEffect(() => {
    fxRef.current(step, prevRef.current);
    prevRef.current = step;
  }, [step]);
}
