"use client";

import { ticks, type Sc } from "@/app/academy/_kit";
import { REC_START } from "../_series-comun/datos";
import { linea } from "../_series-comun/graf";

export const START = REC_START;
export const idxDe = (iso: string) => Math.round((Date.parse(iso) - Date.parse(START)) / 864e5);

/** Dominio y ticks lindos para un conjunto de valores. */
export function dominio(vals: number[], pad = 0.06, n = 4): { d: [number, number]; t: number[] } {
  const ok = vals.filter((v) => Number.isFinite(v));
  const lo = Math.min(...ok);
  const hi = Math.max(...ok);
  const p = (hi - lo) * pad || 1;
  const t = ticks(lo - p, hi + p, n);
  return { d: [Math.min(lo - p, t[0]), Math.max(hi + p, t[t.length - 1])], t };
}

/** Línea fina + puntos chicos: así se leen los días sueltos sin perder la forma. */
export function SerieDiaria({ s, ys, x0 = 0, color = "#0a0a0a", r = 1.9, op = 1 }: { s: Sc; ys: number[]; x0?: number; color?: string; r?: number; op?: number }) {
  return (
    <g opacity={op}>
      <path d={linea(s, ys, x0)} fill="none" stroke={color} strokeWidth={1} strokeOpacity={0.45} />
      {ys.map((v, i) => (Number.isFinite(v) ? <circle key={i} cx={s.sx(x0 + i)} cy={s.sy(v)} r={r} fill={color} /> : null))}
    </g>
  );
}

/** Rotulito de texto con fondo blanco, para no pisar líneas. */
export function Rotulo({ x, y, children, color = "var(--muted)", anchor = "start", bold = false }: { x: number; y: number; children: string; color?: string; anchor?: "start" | "middle" | "end"; bold?: boolean }) {
  return (
    <text x={x} y={y} textAnchor={anchor} fontSize={12} fontWeight={bold ? 700 : 600} fill={color} stroke="#fff" strokeWidth={3} paintOrder="stroke">
      {children}
    </text>
  );
}
