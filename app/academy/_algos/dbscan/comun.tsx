"use client";

/** Piezas de dibujo compartidas por las escenas de DBSCAN. */

import { CORAL, CYAN, makeScale, ticks, type Sc } from "@/app/academy/_kit";
import type { Pt, Tipo } from "./math";

export const RUIDO = "#9ca3af";
/** Un color por grupo; se repiten si hay más de 8. */
export const PALETA = [CYAN, CORAL, "#7c3aed", "#059669", "#d97706", "#db2777", "#2563eb", "#65a30d"];
export const colorGrupo = (g: number) => (g < 0 ? RUIDO : PALETA[g % PALETA.length]);

/** Escala con la misma cantidad de píxeles por unidad en los dos ejes (así un círculo se ve círculo). */
export function escalaIgual(w: number, h: number, xd: [number, number], yd: [number, number], m: { L: number; R: number; T: number; B: number }): Sc {
  const pw = Math.max(1, w - m.L - m.R);
  const ph = Math.max(1, h - m.T - m.B);
  const u = Math.max((xd[1] - xd[0]) / pw, (yd[1] - yd[0]) / ph);
  const cx = (xd[0] + xd[1]) / 2;
  const cy = (yd[0] + yd[1]) / 2;
  return makeScale(w, h, [cx - (u * pw) / 2, cx + (u * pw) / 2], [cy - (u * ph) / 2, cy + (u * ph) / 2], m);
}

export const ticksEn = (lo: number, hi: number, a: number, b: number, n = 5) => ticks(Math.max(lo, a), Math.min(hi, b), n);

/**
 * Puntos coloreados por grupo. Con `tipos`: núcleo lleno, borde más chico con aro blanco, ruido hueco gris.
 * Sin `labels`, todos en gris oscuro.
 */
export function Puntos({ pts, s, r = 4.5, labels, tipos, resalta, apaga }: { pts: Pt[]; s: Sc; r?: number; labels?: number[]; tipos?: Tipo[]; resalta?: Set<number>; apaga?: Set<number> }) {
  return (
    <g>
      {pts.map((p, i) => {
        const g = labels ? labels[i] : -2;
        const t = tipos?.[i];
        const col = g === -2 ? "#374151" : colorGrupo(g);
        const op = apaga?.has(i) ? 0.25 : 1;
        const on = resalta?.has(i);
        if (t === 2 || (labels && g === -1)) {
          return <circle key={i} cx={s.sx(p.x)} cy={s.sy(p.y)} r={r - 0.5} fill="#fff" stroke={RUIDO} strokeWidth={1.6} opacity={op} />;
        }
        return (
          <circle
            key={i}
            cx={s.sx(p.x)}
            cy={s.sy(p.y)}
            r={t === 1 ? r - 1.2 : on ? r + 1.5 : r}
            fill={col}
            fillOpacity={t === 1 ? 0.55 : 1}
            stroke={on ? "#0a0a0a" : "#fff"}
            strokeWidth={on ? 2 : 1}
            opacity={op}
          />
        );
      })}
    </g>
  );
}

/** Rótulo SVG con fondo blanco para que se lea sobre los puntos. */
export function Etiqueta({ x, y, children, color = "#0a0a0a", anchor = "start", size = 12.5 }: { x: number; y: number; children: string; color?: string; anchor?: "start" | "middle" | "end"; size?: number }) {
  return (
    <text x={x} y={y} textAnchor={anchor} fontSize={size} fontWeight={600} fill={color} stroke="#fff" strokeWidth={4} paintOrder="stroke">
      {children}
    </text>
  );
}

/** Leyenda núcleo / borde / ruido, arriba a la derecha. */
export function LeyendaTipos({ s, color = CYAN }: { s: Sc; color?: string }) {
  const x = s.w - s.R - 82;
  const y = s.T + 4;
  return (
    <g aria-hidden>
      <rect x={x - 8} y={y - 4} width={88} height={58} rx={8} fill="rgba(255,255,255,.92)" stroke="rgba(10,10,15,.1)" />
      <circle cx={x + 4} cy={y + 9} r={4.5} fill={color} stroke="#fff" />
      <text x={x + 14} y={y + 13} fontSize={11.5} fill="#374151">núcleo</text>
      <circle cx={x + 4} cy={y + 26} r={3.3} fill={color} fillOpacity={0.55} stroke="#fff" />
      <text x={x + 14} y={y + 30} fontSize={11.5} fill="#374151">borde</text>
      <circle cx={x + 4} cy={y + 43} r={4} fill="#fff" stroke={RUIDO} strokeWidth={1.6} />
      <text x={x + 14} y={y + 47} fontSize={11.5} fill="#374151">ruido</text>
    </g>
  );
}

export const pct = (v: number) => `${(v * 100).toLocaleString("es-AR", { minimumFractionDigits: 1, maximumFractionDigits: 1 })} %`;
