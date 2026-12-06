"use client";

/** Piezas de dibujo compartidas por las escenas de KNN. */

import { CORAL, CYAN, makeScale, mix, ticks, type Sc } from "@/app/academy/_kit";
import type { Mapa, Pt } from "./math";

export const VIOLETA = "#7c3aed";
/** Clase 0 coral, clase 1 cian, clase 2 violeta. */
export const COLOR = [CORAL, CYAN, VIOLETA];

/**
 * Escala con la misma cantidad de píxeles por unidad en los dos ejes (así un círculo se ve círculo).
 * Agranda el dominio que sobra alrededor del centro.
 */
export function escalaIgual(w: number, h: number, xd: [number, number], yd: [number, number], m: { L: number; R: number; T: number; B: number }): Sc {
  const pw = Math.max(1, w - m.L - m.R);
  const ph = Math.max(1, h - m.T - m.B);
  const ux = (xd[1] - xd[0]) / pw;
  const uy = (yd[1] - yd[0]) / ph;
  const u = Math.max(ux, uy);
  const cx = (xd[0] + xd[1]) / 2;
  const cy = (yd[0] + yd[1]) / 2;
  return makeScale(w, h, [cx - (u * pw) / 2, cx + (u * pw) / 2], [cy - (u * ph) / 2, cy + (u * ph) / 2], m);
}

/** Ticks dentro de [a, b] (para no rotular zonas vacías de una escala agrandada). */
export const ticksEn = (lo: number, hi: number, a: number, b: number, n = 5) => ticks(Math.max(lo, a), Math.min(hi, b), n);

/** `resalta`: borde grueso. `apaga`: atenúa los puntos que no están en `fuertes` (o en `resalta` si no hay `fuertes`). */
export function Puntos({ pts, s, r = 5, resalta, apaga, fuertes }: { pts: Pt[]; s: Sc; r?: number; resalta?: Set<number>; apaga?: boolean; fuertes?: Set<number> }) {
  return (
    <g>
      {pts.map((p, i) => {
        const on = resalta?.has(i);
        const fuerte = fuertes ? fuertes.has(i) : on;
        return (
          <circle
            key={i}
            cx={s.sx(p.x)}
            cy={s.sy(p.y)}
            r={on ? r + 1.5 : r}
            fill={COLOR[p.c]}
            fillOpacity={apaga && !fuerte ? 0.35 : 1}
            stroke={on ? "#0a0a0a" : "#fff"}
            strokeWidth={on ? 2 : 1.2}
          />
        );
      })}
    </g>
  );
}

/** Mapa de decisión rasterizado: una celda por punto de la grilla, pintada con la clase que ganaría. */
export function MapaRects({ m, clases, s, opacidad = 0.2 }: { m: Mapa; clases: number[]; s: Sc; opacidad?: number }) {
  const cw = (m.x1 - m.x0) / m.nx;
  const ch = (m.y1 - m.y0) / m.ny;
  const pw = Math.abs(s.sx(m.x0 + cw) - s.sx(m.x0)) + 0.8;
  const ph = Math.abs(s.sy(m.y0) - s.sy(m.y0 + ch)) + 0.8;
  // Colores sólidos aclarados (no transparencia): así las celdas superpuestas no dibujan una grilla.
  const fills = COLOR.map((c) => mix(c, "#ffffff", 1 - opacidad));
  return (
    <g aria-hidden>
      {clases.map((c, idx) => {
        const i = idx % m.nx;
        const j = Math.floor(idx / m.nx);
        return <rect key={idx} x={s.sx(m.x0 + i * cw)} y={s.sy(m.y0 + (j + 1) * ch)} width={pw} height={ph} fill={fills[c]} shapeRendering="crispEdges" />;
      })}
    </g>
  );
}

/** Rótulo SVG con fondo blanco para que se lea sobre el mapa. */
export function Etiqueta({ x, y, children, color = "#0a0a0a", anchor = "start" }: { x: number; y: number; children: string; color?: string; anchor?: "start" | "middle" | "end" }) {
  return (
    <text x={x} y={y} textAnchor={anchor} fontSize={12.5} fontWeight={600} fill={color} stroke="#fff" strokeWidth={4} paintOrder="stroke">
      {children}
    </text>
  );
}

export const pct = (v: number) => `${(v * 100).toLocaleString("es-AR", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}\u00a0%`;
