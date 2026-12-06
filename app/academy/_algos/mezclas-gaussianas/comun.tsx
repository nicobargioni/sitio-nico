"use client";

/** Piezas de dibujo compartidas por las escenas de mezclas gaussianas. */

import { useEffect, useState } from "react";
import { CORAL, CYAN, makeScale, ticks, type Sc } from "@/app/academy/_kit";
import { elipse, type G, type Pt } from "./math";

/** Colores de grupo (los mismos que K-Means): cian, coral, violeta, ámbar, verde. */
export const COLORES = [CYAN, CORAL, "#7c3aed", "#d97706", "#059669"];
/** Punto todavía sin grupo. */
export const GRIS = "#3f4650";

const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));

/** Color mezclado según las responsabilidades: un punto 70 % cian y 30 % coral queda cian tirando a coral. */
export function colorMezcla(r: number[]) {
  const out = [0, 0, 0];
  r.forEach((p, k) => {
    const c = rgb(COLORES[k % COLORES.length]);
    for (let i = 0; i < 3; i++) out[i] += p * c[i];
  });
  return `rgb(${out.map((v) => Math.round(v)).join(",")})`;
}

/** Escala con los mismos píxeles por unidad en los dos ejes (así una elipse se ve con su forma real). */
export function escalaIgual(w: number, h: number, xd: [number, number], yd: [number, number], m: { L: number; R: number; T: number; B: number }): Sc {
  const pw = Math.max(1, w - m.L - m.R);
  const ph = Math.max(1, h - m.T - m.B);
  const u = Math.max((xd[1] - xd[0]) / pw, (yd[1] - yd[0]) / ph);
  const cx = (xd[0] + xd[1]) / 2;
  const cy = (yd[0] + yd[1]) / 2;
  return makeScale(w, h, [cx - (u * pw) / 2, cx + (u * pw) / 2], [cy - (u * ph) / 2, cy + (u * ph) / 2], m);
}

/** Ticks dentro de [a, b] (para no rotular zonas vacías de una escala agrandada). */
export const ticksEn = (lo: number, hi: number, a: number, b: number, n = 5) => ticks(Math.max(lo, a), Math.min(hi, b), n);

/** Elipse de una gaussiana a `ns` desvíos, dibujada en cualquier escala (aunque los ejes tengan unidades distintas). */
export function Elipse({ g, s, ns = 2, color, width = 2, dash, fill = "none", fillOpacity = 0.08 }: { g: G; s: Sc; ns?: number; color: string; width?: number; dash?: string; fill?: string; fillOpacity?: number }) {
  const d = elipse(g, ns)
    .map(([x, y], i) => `${i ? "L" : "M"}${s.sx(x).toFixed(1)},${s.sy(y).toFixed(1)}`)
    .join("") + "Z";
  return <path d={d} fill={fill} fillOpacity={fillOpacity} stroke={color} strokeWidth={width} strokeDasharray={dash} />;
}

/** Puntos pintados por sus responsabilidades (o grises si no hay). */
export function Puntos({ pts, s, R, r = 4.5, colores }: { pts: Pt[]; s: Sc; R?: number[][]; r?: number; colores?: string[] }) {
  return (
    <g>
      {pts.map((p, i) => (
        <circle key={i} cx={s.sx(p.x)} cy={s.sy(p.y)} r={r} fill={colores ? colores[i] : R ? colorMezcla(R[i]) : GRIS} stroke="#fff" strokeWidth={1.1} />
      ))}
    </g>
  );
}

/** Rótulo SVG con contorno blanco para que se lea sobre los puntos. */
export function Etiqueta({ x, y, children, color = "#0a0a0a", anchor = "start", size = 12.5 }: { x: number; y: number; children: string; color?: string; anchor?: "start" | "middle" | "end"; size?: number }) {
  return (
    <text x={x} y={y} textAnchor={anchor} fontSize={size} fontWeight={600} fill={color} stroke="#fff" strokeWidth={4} paintOrder="stroke">
      {children}
    </text>
  );
}

/** Mini gráfico de línea para un rincón (por ejemplo, la log-verosimilitud subiendo). */
export function Spark({ x, y, w, h, data, label, color = CYAN, lo, hi }: { x: number; y: number; w: number; h: number; data: number[]; label: string; color?: string; lo?: number; hi?: number }) {
  const a = lo ?? Math.min(...data);
  const b = hi ?? Math.max(...data);
  const span = b - a || 1;
  const n = Math.max(2, data.length);
  return (
    <g transform={`translate(${x},${y})`} aria-hidden>
      <rect width={w} height={h} rx={8} fill="rgba(255,255,255,.94)" stroke="rgba(10,10,15,.12)" />
      <text x={8} y={15} fontSize={11} fill="var(--muted)">
        {label}
      </text>
      <polyline
        fill="none"
        stroke={color}
        strokeWidth={2}
        points={data.map((v, i) => `${8 + (i / (n - 1)) * (w - 16)},${h - 7 - ((v - a) / span) * (h - 28)}`).join(" ")}
      />
      {data.length > 0 && <circle cx={8 + ((data.length - 1) / (n - 1)) * (w - 16)} cy={h - 7 - ((data[data.length - 1] - a) / span) * (h - 28)} r={3} fill={color} />}
    </g>
  );
}

export const pct = (v: number, d = 0) => `${(v * 100).toLocaleString("es-AR", { minimumFractionDigits: d, maximumFractionDigits: d })} %`;

/** Corre un cálculo pesado después de pintar (con una demora), para no trabar la carga de la página. */
export function useDiferido<T>(f: () => T, ms = 0, key: unknown = 0) {
  const [v, setV] = useState<{ key: unknown; val: T } | null>(null);
  useEffect(() => {
    const id = window.setTimeout(() => setV({ key, val: f() }), ms);
    return () => window.clearTimeout(id);
    // f cambia en cada render; lo que importa es la clave.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, ms]);
  return v && v.key === key ? v.val : null;
}
