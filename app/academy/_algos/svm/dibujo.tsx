"use client";

/** Piezas de dibujo compartidas por las escenas de SVM: puntos, calle lineal y mapa de decisión. */

import { useMemo } from "react";
import { CORAL, CYAN, mix, type Sc } from "@/app/academy/_kit";
import { contorno, grilla, type Fit, type P } from "./math";

export const colorDe = (c: 1 | -1) => (c === 1 ? CYAN : CORAL);

/** Rectángulo del área de datos, para recortar líneas y mapas. */
export function Clip({ id, s }: { id: string; s: Sc }) {
  return (
    <defs>
      <clipPath id={id}>
        <rect x={s.L} y={s.T} width={Math.max(0, s.w - s.L - s.R)} height={Math.max(0, s.h - s.T - s.B)} />
      </clipPath>
    </defs>
  );
}

/** Puntos de dos clases. `sv` marca con un anillo negro los vectores de soporte. */
export function Puntos({
  pts,
  s,
  sv,
  hollow,
  r = 5.5,
}: {
  pts: P[];
  s: Sc;
  sv?: Set<number>;
  hollow?: boolean;
  r?: number;
}) {
  return (
    <g>
      {pts.map((p, i) => (
        <g key={i}>
          {sv?.has(i) && <circle cx={s.sx(p.x)} cy={s.sy(p.y)} r={r + 4} fill="none" stroke="#0a0a0a" strokeWidth={1.8} />}
          <circle
            cx={s.sx(p.x)}
            cy={s.sy(p.y)}
            r={r}
            fill={hollow ? "#fff" : colorDe(p.c)}
            stroke={hollow ? colorDe(p.c) : "#fff"}
            strokeWidth={hollow ? 2 : 1.4}
          />
        </g>
      ))}
    </g>
  );
}

/** Extremos lejanos de la recta w·x + b = k (se recorta con el clip). */
function linea(w: [number, number], b: number, k: number): [number, number, number, number] {
  const n2 = w[0] * w[0] + w[1] * w[1] || 1;
  const px = ((k - b) * w[0]) / n2;
  const py = ((k - b) * w[1]) / n2;
  const L = Math.sqrt(n2);
  const dx = (-w[1] / L) * 1e4;
  const dy = (w[0] / L) * 1e4;
  return [px - dx, py - dy, px + dx, py + dy];
}

/** La calle de una SVM lineal: frontera (w·x + b = 0) y bordes punteados (= ±1). */
export function Calle({ w, b, s, clip, color = "#0a0a0a", bordes = true, relleno = true }: { w: [number, number]; b: number; s: Sc; clip: string; color?: string; bordes?: boolean; relleno?: boolean }) {
  const [a1, a2, a3, a4] = linea(w, b, 1);
  const [c1, c2, c3, c4] = linea(w, b, -1);
  const [m1, m2, m3, m4] = linea(w, b, 0);
  // Se limita a coordenadas razonables para que el SVG no reciba números gigantes.
  const P = (x: number, y: number) => `${Math.max(-1e5, Math.min(1e5, s.sx(x))).toFixed(1)},${Math.max(-1e5, Math.min(1e5, s.sy(y))).toFixed(1)}`;
  return (
    <g clipPath={`url(#${clip})`}>
      {relleno && <polygon points={`${P(a1, a2)} ${P(a3, a4)} ${P(c3, c4)} ${P(c1, c2)}`} fill="rgba(10,10,15,.06)" />}
      {bordes && (
        <>
          <line x1={s.sx(a1)} y1={s.sy(a2)} x2={s.sx(a3)} y2={s.sy(a4)} stroke={color} strokeWidth={1.4} strokeDasharray="6 5" />
          <line x1={s.sx(c1)} y1={s.sy(c2)} x2={s.sx(c3)} y2={s.sy(c4)} stroke={color} strokeWidth={1.4} strokeDasharray="6 5" />
        </>
      )}
      <line x1={s.sx(m1)} y1={s.sy(m2)} x2={s.sx(m3)} y2={s.sy(m4)} stroke={color} strokeWidth={2.6} />
    </g>
  );
}

/**
 * Mapa de decisión: celdas teñidas de cian (f > 0) o coral (f < 0), más intensas lejos de la frontera,
 * con la frontera (f = 0) y opcionalmente los bordes de la calle (f = ±1).
 * `toData` convierte coordenadas del gráfico a las del modelo (por ejemplo, para escalar).
 */
export function Mapa({
  f,
  s,
  clip,
  nx = 56,
  ny = 40,
  bordes = true,
  toData,
}: {
  f: (x: number, y: number) => number;
  s: Sc;
  clip: string;
  nx?: number;
  ny?: number;
  bordes?: boolean;
  toData?: (x: number, y: number) => [number, number];
}) {
  const { x0, x1, y0, y1 } = s;
  const g = useMemo(() => {
    const ff = toData ? (x: number, y: number) => f(...toData(x, y)) : f;
    return {
      cells: grilla(ff, x0, x1, y0, y1, nx, ny),
      c0: contorno(ff, x0, x1, y0, y1, nx * 2, ny * 2, 0),
      cp: bordes ? contorno(ff, x0, x1, y0, y1, nx * 2, ny * 2, 1) : [],
      cn: bordes ? contorno(ff, x0, x1, y0, y1, nx * 2, ny * 2, -1) : [],
    };
  }, [f, toData, x0, x1, y0, y1, nx, ny, bordes]);
  const cw = Math.abs(s.sx(x0 + g.cells.dx) - s.sx(x0)) + 0.6;
  const ch = Math.abs(s.sy(y0 + g.cells.dy) - s.sy(y0)) + 0.6;
  const path = (segs: number[][]) => segs.map(([a, b, c, d]) => `M${s.sx(a).toFixed(1)},${s.sy(b).toFixed(1)}L${s.sx(c).toFixed(1)},${s.sy(d).toFixed(1)}`).join("");
  return (
    <g clipPath={`url(#${clip})`}>
      {g.cells.cells.map((c, i) => {
        const k = Math.min(1, Math.abs(c.v) / 1.6);
        return <rect key={i} x={s.sx(c.x)} y={s.sy(c.y)} width={cw} height={ch} fill={mix(c.v >= 0 ? CYAN : CORAL, "#ffffff", 0.93 - 0.2 * k)} shapeRendering="crispEdges" />;
      })}
      {bordes && <path d={path(g.cp) + path(g.cn)} fill="none" stroke="#0a0a0a" strokeWidth={1.2} strokeDasharray="5 4" opacity={0.7} />}
      <path d={path(g.c0)} fill="none" stroke="#0a0a0a" strokeWidth={2.4} />
    </g>
  );
}

/** Conjunto de índices de vectores de soporte de un ajuste. */
export const svSet = (fit: Fit) => new Set(fit.sv);
