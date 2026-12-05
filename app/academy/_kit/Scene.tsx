"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/** Debajo de este ancho la escena pasa a "gráfico sticky arriba, texto abajo" (celular y tablet vertical). Igual que estilos.ts. */
export const MOBILE_MAX = 1023;

/**
 * Escena con scroll: texto en pasos y un gráfico sticky que cambia con el paso activo.
 * Desktop y tablet horizontal: texto a la izquierda, gráfico a la derecha. Celular y tablet vertical: gráfico arriba.
 *
 * `graphic(step)` recibe el paso activo (0-based). Para reaccionar al paso, el gráfico usa los hooks de `pasos.ts`
 * (useStepOverride, useStepReset, useStepEffect). Es la única vía: no hay callback onStep.
 */
export function Scene({
  id,
  eyebrow,
  title,
  steps,
  graphic,
  tall = false,
}: {
  id: string;
  eyebrow: string;
  title: string;
  steps: ReactNode[];
  graphic: (step: number) => ReactNode;
  /** En celular y tablet vertical, gráfico más alto (para escenas 3D con controles). */
  tall?: boolean;
}) {
  const [step, setStep] = useState(0);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const items = Array.from(el.querySelectorAll<HTMLElement>("[data-ac-step]"));
    let raf = 0;
    const measure = () => {
      raf = 0;
      const mobile = window.innerWidth <= MOBILE_MAX;
      const trig = window.innerHeight * (mobile ? 0.8 : 0.6);
      let n = 0;
      items.forEach((s, i) => {
        if (s.getBoundingClientRect().top < trig) n = i;
      });
      setStep(n);
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(measure);
    };
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  return (
    <section id={id} className="ac-block" aria-labelledby={`${id}-t`} data-step={step}>
      <header className="ac-head">
        <span className="eyebrow">{eyebrow}</span>
        <h2 id={`${id}-t`}>{title}</h2>
      </header>
      <div className={`ac-scene${tall ? " tall" : ""}`} ref={ref}>
        <div className="ac-graphic">{graphic(step)}</div>
        <div className="ac-steps">
          {steps.map((s, i) => (
            <div key={i} data-ac-step={i} className={`ac-step${i === step ? " on" : ""}`}>
              <div className="ac-card">
                <span className="ac-n">
                  {i + 1} / {steps.length}
                </span>
                {s}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
