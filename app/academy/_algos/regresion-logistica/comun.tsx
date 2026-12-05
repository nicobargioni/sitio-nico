"use client";

/** Piezas de dibujo compartidas por las escenas de regresión logística. */

import type { Sc } from "@/app/academy/_kit";
import { sig, type Caso } from "./math";

export const XD: [number, number] = [0, 10];
export const XT = [0, 2, 4, 6, 8, 10];
export const XL = "Horas de estudio la semana anterior";
export const YD: [number, number] = [-0.12, 1.12];
export const YT = [0, 0.5, 1];
export const pct = (v: number) => `${Math.round(v * 100)} %`;
/** Margen del gráfico de alumnos: deja lugar a la lectura flotante y a los rótulos de las dos filas. */
export const MA = { L: 62, R: 16, T: 84, B: 42 };

/** Camino SVG de la curva S entre a y b. */
export function curva(s: Sc, w: number, b: number, a = s.x0, z = s.x1, f: (x: number) => number = (x) => sig(w * x + b)) {
  let d = "";
  const n = 160;
  for (let i = 0; i <= n; i++) {
    const x = a + ((z - a) * i) / n;
    d += `${i ? "L" : "M"}${s.sx(x).toFixed(1)},${s.sy(f(x)).toFixed(1)}`;
  }
  return d;
}

/** Los alumnos: aprobados arriba (cian), desaprobados abajo (coral). */
export function Puntos({ pts, s, r = 5.5, jit = 0.035, dim }: { pts: Caso[]; s: Sc; r?: number; jit?: number; dim?: (p: Caso, i: number) => boolean }) {
  return (
    <g>
      {pts.map((p, i) => (
        <circle
          key={i}
          cx={s.sx(p.x)}
          cy={s.sy(p.y + p.j * jit)}
          r={r}
          fill={p.y ? "var(--cyan)" : "var(--coral)"}
          stroke="#fff"
          strokeWidth={1.4}
          opacity={dim && dim(p, i) ? 0.25 : 0.92}
        />
      ))}
    </g>
  );
}

/** Rótulos de las dos filas (aprobó / desaprobó) pegados al borde derecho. */
export function Filas({ s, si = "aprobó", no = "desaprobó" }: { s: Sc; si?: string; no?: string }) {
  return (
    <g fontSize={12} fontWeight={600}>
      <text x={s.w - s.R - 2} y={s.sy(1) - 12} textAnchor="end" fill="var(--cyan)">
        {si}
      </text>
      <text x={s.w - s.R - 2} y={s.sy(0) + 20} textAnchor="end" fill="var(--coral)">
        {no}
      </text>
    </g>
  );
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
