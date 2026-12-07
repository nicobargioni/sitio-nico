"use client";

/** Piezas compartidas por las escenas de la lección de clientes. */

import { fmt, type Sc } from "@/app/academy/_kit";

export const pct = (v: number, d = 0) => `${fmt(v * 100, d)} %`;
export const usd = (v: number) => `${v < 0 ? "−" : ""}US$ ${fmt(Math.abs(v), 0)}`;
export const GRIS = "#64748b";
export const GRIS_CLARO = "#cbd5e1";

export function camino(s: Sc, pts: [number, number][]) {
  return pts.map(([x, y], i) => `${i ? "L" : "M"}${s.sx(x).toFixed(1)},${s.sy(y).toFixed(1)}`).join("");
}

/** Curva escalonada de supervivencia hasta `hasta`: (t, S) en cada cambio. */
export function escalon(s: Sc, pasos: { t: number; S: number }[], hasta: number) {
  let d = `M${s.sx(0).toFixed(1)},${s.sy(1).toFixed(1)}`;
  let S = 1;
  for (const p of pasos) {
    if (p.t > hasta) break;
    d += `L${s.sx(p.t).toFixed(1)},${s.sy(S).toFixed(1)}L${s.sx(p.t).toFixed(1)},${s.sy(p.S).toFixed(1)}`;
    S = p.S;
  }
  d += `L${s.sx(hasta).toFixed(1)},${s.sy(S).toFixed(1)}`;
  return d;
}

export function Clip({ id, s }: { id: string; s: Sc }) {
  return (
    <defs>
      <clipPath id={id}>
        <rect x={s.L} y={s.T} width={Math.max(0, s.w - s.L - s.R)} height={Math.max(0, s.h - s.T - s.B)} />
      </clipPath>
    </defs>
  );
}

/** Cruz (cliente que se fue). */
export function Cruz({ x, y, r = 5, color = "var(--coral)" }: { x: number; y: number; r?: number; color?: string }) {
  return <path d={`M${x - r},${y - r}L${x + r},${y + r}M${x + r},${y - r}L${x - r},${y + r}`} stroke={color} strokeWidth={2.4} strokeLinecap="round" />;
}

/** Margen con lugar para la lectura flotante y rótulos en dólares. */
export const MD = { L: 64, R: 24, T: 84, B: 42 };
