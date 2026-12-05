/** Bloques fijos de la lección fuera de las escenas: objetivos, checklist + código, y el puente al siguiente tema. */

import type { ReactNode } from "react";

/** Caja oscura "Al terminar esta página vas a poder", justo después de la escena de apertura. */
export function Objetivos({ items, nota }: { items: ReactNode[]; nota?: ReactNode }) {
  return (
    <section className="rounded-2xl bg-fg text-white p-7 md:p-9 flex flex-col gap-5">
      <span className="font-mono text-xs tracking-[0.18em] uppercase text-cyan-soft">Al terminar esta página vas a poder</span>
      <ul className="grid md:grid-cols-2 gap-x-8 gap-y-3 text-[16px] leading-relaxed text-white/90">
        {items.map((t, i) => (
          <li key={i} className="flex gap-3">
            <span className="text-cyan-soft font-mono">→</span>
            <span>{t}</span>
          </li>
        ))}
      </ul>
      {nota && <p className="text-sm text-white/70">{nota}</p>}
    </section>
  );
}

/** Cierre: checklist "antes de creerle" a la izquierda y el código en Python (sklearn) a la derecha. */
export function CierreCodigo({ titulo, checklist, codigo }: { titulo: string; checklist: ReactNode[]; codigo: string }) {
  return (
    <section className="grid lg:grid-cols-2 gap-6">
      <div className="rounded-2xl border border-border bg-white/80 p-6 md:p-7 flex flex-col gap-4">
        <span className="eyebrow">{titulo}</span>
        <ol className="list-decimal pl-5 flex flex-col gap-2 text-[15px] text-fg/85 leading-relaxed">
          {checklist.map((c, i) => (
            <li key={i}>{c}</li>
          ))}
        </ol>
      </div>
      <div className="flex flex-col gap-3 min-w-0">
        <span className="eyebrow">En código</span>
        <pre className="rounded-2xl bg-[#0b1117] text-[#d6e2ee] p-5 overflow-x-auto text-[13px] leading-relaxed font-mono">{codigo}</pre>
      </div>
    </section>
  );
}

/** Línea final que conecta con lo que sigue en Academy. */
export function Puente({ children }: { children: ReactNode }) {
  return <div className="border-l-[3px] border-cyan pl-4 py-1 text-[15px] text-fg/90">{children}</div>;
}
