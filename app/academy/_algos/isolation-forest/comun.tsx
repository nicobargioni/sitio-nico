"use client";

import { Axes, fmt, type Sc } from "@/app/academy/_kit";
import { colorPuntaje, type Box } from "./math";

/** Caja de las compras: hora 0-24, monto 0-120 mil pesos. */
export const BOX: Box = [0, 24, 0, 120];

export const pct = (v: number, d = 0) => `${fmt(100 * v, d)} %`;

/** Ejes del plano de compras. */
export function EjesCompras({ s }: { s: Sc }) {
  return (
    <Axes
      s={s}
      xt={[0, 6, 12, 18, 24]}
      yt={[0, 30, 60, 90, 120]}
      xf={(v) => `${v} h`}
      yf={(v) => fmt(v, 0)}
      xl="Hora de la compra"
      yl="Monto (miles de $)"
    />
  );
}

/** Mapa de calor: grilla nx × ny de puntajes pintada de blanco (normal) a coral (raro). */
export function Calor({ s, grid, nx, ny, box, opacity = 0.9 }: { s: Sc; grid: number[]; nx: number; ny: number; box: Box; opacity?: number }) {
  const cw = (s.sx(box[1]) - s.sx(box[0])) / nx;
  const ch = (s.sy(box[2]) - s.sy(box[3])) / ny;
  return (
    <g opacity={opacity} aria-hidden>
      {grid.map((v, k) => {
        const i = k % nx;
        const j = Math.floor(k / nx);
        return (
          <rect
            key={k}
            x={s.sx(box[0]) + i * cw}
            y={s.sy(box[2]) - (j + 1) * ch}
            width={cw + 0.6}
            height={ch + 0.6}
            fill={colorPuntaje(v)}
          />
        );
      })}
    </g>
  );
}

/** Leyenda chica del mapa de calor, arriba a la derecha (la lectura flotante queda a la izquierda). */
export function LeyendaCalor({ s }: { s: Sc }) {
  const w = 84;
  const x = s.w - s.R - w - 4;
  const y = 14;
  const stops = [0.44, 0.52, 0.6, 0.68, 0.78];
  return (
    <g aria-hidden>
      <rect x={x - 6} y={y - 4} width={w + 12} height={36} rx={6} fill="rgba(255,255,255,.9)" stroke="var(--border)" />
      {stops.map((v, i) => (
        <rect key={v} x={x + (i * w) / stops.length} y={y} width={w / stops.length + 0.5} height={9} fill={colorPuntaje(v)} />
      ))}
      <text x={x} y={y + 24} fontSize={11} fill="var(--muted)">
        normal
      </text>
      <text x={x + w} y={y + 24} fontSize={11} fill="var(--muted)" textAnchor="end">
        raro
      </text>
    </g>
  );
}
