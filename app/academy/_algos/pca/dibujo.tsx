"use client";

/** Piezas de dibujo propias de la lección de PCA. */

import { makeScale, type Sc } from "@/app/academy/_kit";

/** Escala con la misma cantidad de píxeles por unidad en los dos ejes (para que lo perpendicular se vea perpendicular). */
export function escalaIgual(w: number, h: number, cx: number, cy: number, span: number, m: { L: number; R: number; T: number; B: number }): Sc {
  const pw = Math.max(1, w - m.L - m.R);
  const ph = Math.max(1, h - m.T - m.B);
  const u = Math.min(pw, ph) / span;
  const hx = pw / u / 2;
  const hy = ph / u / 2;
  return makeScale(w, h, [cx - hx, cx + hx], [cy - hy, cy + hy], m);
}

/** Flecha SVG de (x1, y1) a (x2, y2) en píxeles. */
export function Flecha({ x1, y1, x2, y2, color, w = 2.6, label, dx = 6, dy = -6 }: { x1: number; y1: number; x2: number; y2: number; color: string; w?: number; label?: string; dx?: number; dy?: number }) {
  const a = Math.atan2(y2 - y1, x2 - x1);
  const L = Math.hypot(x2 - x1, y2 - y1);
  const hl = Math.min(11, L * 0.4);
  const p1 = [x2 - hl * Math.cos(a - 0.4), y2 - hl * Math.sin(a - 0.4)];
  const p2 = [x2 - hl * Math.cos(a + 0.4), y2 - hl * Math.sin(a + 0.4)];
  return (
    <g>
      <line x1={x1} y1={y1} x2={x2 - (hl * 0.6) * Math.cos(a)} y2={y2 - (hl * 0.6) * Math.sin(a)} stroke={color} strokeWidth={w} strokeLinecap="round" />
      <polygon points={`${x2},${y2} ${p1[0]},${p1[1]} ${p2[0]},${p2[1]}`} fill={color} />
      {label && (
        <text x={x2 + dx} y={y2 + dy} fontSize={12.5} fontWeight={700} fill={color} style={{ paintOrder: "stroke", stroke: "#fff", strokeWidth: 3 }}>
          {label}
        </text>
      )}
    </g>
  );
}

/** Paleta de 10 colores para los dígitos 0 a 9. */
export const COLORES_DIGITO = ["#0891b2", "#f0521f", "#16a34a", "#7c3aed", "#b45309", "#db2777", "#0a0a0a", "#2563eb", "#65a30d", "#64748b"];

/** Un dígito de 8 × 8 píxeles dibujado como grilla. `vals` de 0 a 16; con `signo`, positivo cian y negativo coral. */
export function Digito({ vals, x, y, size, signo = false, max = 16, borde = true }: { vals: number[]; x: number; y: number; size: number; signo?: boolean; max?: number; borde?: boolean }) {
  const c = size / 8;
  return (
    <g>
      {borde && <rect x={x - 1} y={y - 1} width={size + 2} height={size + 2} fill="#fff" stroke="var(--border)" />}
      {vals.map((v, k) => {
        const i = Math.floor(k / 8);
        const j = k % 8;
        let fill: string;
        if (signo) {
          const t = Math.min(1, Math.abs(v) / max);
          fill = v >= 0 ? `rgba(8,145,178,${t})` : `rgba(240,82,31,${t})`;
        } else {
          const t = Math.min(1, Math.max(0, v / max));
          fill = `rgba(10,10,10,${t})`;
        }
        return <rect key={k} x={x + j * c} y={y + i * c} width={c + 0.4} height={c + 0.4} fill={fill} />;
      })}
    </g>
  );
}
