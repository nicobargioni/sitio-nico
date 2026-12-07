"use client";

/** Piezas SVG compartidas para dibujar series en el tiempo. */

import { Axes, fmt, type Sc } from "@/app/academy/_kit";
import { rotuloMes, ticksMes } from "./math";

/** Camino de una línea; corta donde hay NaN. `x0` es el índice del primer valor. */
export function linea(s: Sc, ys: number[], x0 = 0, xs?: number[]) {
  let d = "";
  let pen = false;
  ys.forEach((v, i) => {
    if (!Number.isFinite(v)) {
      pen = false;
      return;
    }
    const x = xs ? xs[i] : x0 + i;
    d += `${pen ? "L" : "M"}${s.sx(x).toFixed(1)},${s.sy(v).toFixed(1)}`;
    pen = true;
  });
  return d;
}

/** Área entre `lo` y `hi` (banda). Salta tramos con NaN. */
export function banda(s: Sc, lo: number[], hi: number[], x0 = 0) {
  let d = "";
  let seg: number[] = [];
  const cerrar = () => {
    if (seg.length < 2) {
      seg = [];
      return;
    }
    d += seg.map((i, k) => `${k ? "L" : "M"}${s.sx(x0 + i).toFixed(1)},${s.sy(hi[i]).toFixed(1)}`).join("");
    d += [...seg].reverse().map((i) => `L${s.sx(x0 + i).toFixed(1)},${s.sy(lo[i]).toFixed(1)}`).join("") + "Z";
    seg = [];
  };
  lo.forEach((v, i) => {
    if (Number.isFinite(v) && Number.isFinite(hi[i])) seg.push(i);
    else cerrar();
  });
  cerrar();
  return d;
}

/** Ejes con meses en x (día 1 de cada mes) y números en y. */
export function EjesFecha({
  s,
  start,
  yt,
  yf = (v) => fmt(v, 0),
  yl,
  xl,
  cadaMes,
}: {
  s: Sc;
  start: string;
  yt: number[];
  yf?: (v: number) => string;
  yl?: string;
  xl?: string;
  cadaMes?: number;
}) {
  const pw = s.w - s.L - s.R;
  const span = s.x1 - s.x0;
  const meses = span / 30.4;
  const maxT = Math.max(2, Math.floor(pw / 58));
  // Sólo divisores de 12, así enero siempre cae en un tick y los rótulos no se pisan al cambiar de año.
  const cada = cadaMes ?? [1, 2, 3, 4, 6, 12].find((c) => meses / c <= maxT) ?? 12;
  const xt = ticksMes(start, s.x0, s.x1, cada);
  return <Axes s={s} xt={xt} yt={yt} xf={(i) => rotuloMes(start, i)} yf={yf} yl={yl} xl={xl} />;
}

/** Rectángulo de recorte del área de datos, con id propio. */
export function Recorte({ id, s }: { id: string; s: Sc }) {
  return (
    <defs>
      <clipPath id={id}>
        <rect x={s.L} y={s.T - 4} width={Math.max(0, s.w - s.L - s.R)} height={Math.max(0, s.h - s.T - s.B + 8)} />
      </clipPath>
    </defs>
  );
}

/** Franja vertical sombreada entre dos índices (zona de test, feriado, ventana etiquetada). */
export function Franja({ s, a, b, fill = "rgba(10,10,15,.05)", rotulo, color = "var(--muted)" }: { s: Sc; a: number; b: number; fill?: string; rotulo?: string; color?: string }) {
  const x = s.sx(a);
  const w = Math.max(1, s.sx(b) - x);
  return (
    <g aria-hidden>
      <rect x={x} y={s.T} width={w} height={s.h - s.T - s.B} fill={fill} />
      {rotulo && (
        <text x={x + 5} y={s.T + 14} fontSize={11.5} fontWeight={600} fill={color}>
          {rotulo}
        </text>
      )}
    </g>
  );
}

export const miles = (v: number) => (Math.abs(v) >= 1000 ? `${fmt(v / 1000, v % 1000 === 0 ? 0 : 1)} mil` : fmt(v, 0));
export const pct = (v: number, d = 1) => `${fmt(v, d)} %`;
