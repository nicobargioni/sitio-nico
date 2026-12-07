"use client";

/** Piezas compartidas por las escenas de impacto causal. */

import { fmt, type Sc } from "@/app/academy/_kit";

/** Porcentaje con coma: 0,046 → "4,6 %". */
export const pct = (v: number, d = 1) => `${fmt(v * 100, d)} %`;
/** Porcentaje con signo: 0,08 → "+8,0 %". */
export const sg = (v: number, d = 1) => `${v >= 0 ? "+" : "−"}${fmt(Math.abs(v) * 100, d)} %`;
/** p-valor legible: muy chicos como "< 0,001". */
export const pv = (p: number) => (p < 0.001 ? "< 0,001" : fmt(p, 3));
/** Miles: 12345 → "12,3 mil". */
export const mil = (v: number) => `${fmt(v / 1000, 0)} mil`;

/** Camino SVG por una lista de puntos en coordenadas de datos. */
export function camino(s: Sc, pts: [number, number][]) {
  return pts.map(([x, y], i) => `${i ? "L" : "M"}${s.sx(x).toFixed(1)},${s.sy(y).toFixed(1)}`).join("");
}

/** Banda (área) entre dos curvas, en coordenadas de datos. */
export function banda(s: Sc, xs: number[], lo: number[], hi: number[]) {
  const a = xs.map((x, i) => `${i ? "L" : "M"}${s.sx(x).toFixed(1)},${s.sy(hi[i]).toFixed(1)}`).join("");
  const b = xs
    .map((x, i) => [x, lo[i]] as const)
    .reverse()
    .map(([x, y]) => `L${s.sx(x).toFixed(1)},${s.sy(y).toFixed(1)}`)
    .join("");
  return `${a}${b}Z`;
}

/** Rectángulo de recorte del área del gráfico. */
export function Clip({ id, s }: { id: string; s: Sc }) {
  return (
    <defs>
      <clipPath id={id}>
        <rect x={s.L} y={s.T} width={Math.max(0, s.w - s.L - s.R)} height={Math.max(0, s.h - s.T - s.B)} />
      </clipPath>
    </defs>
  );
}

/** Margen de los gráficos de tráfico: lugar para la lectura y para "12 mil" en el eje. */
export const MT = { L: 68, R: 14, T: 84, B: 42 };
