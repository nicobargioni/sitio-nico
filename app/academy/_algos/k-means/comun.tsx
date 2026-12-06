"use client";

/** Piezas de dibujo compartidas por las escenas de K-Means. */

import { CORAL, CYAN, makeScale, mix, ticks, type Sc } from "@/app/academy/_kit";
import type { C, Pt } from "./math";

/** Colores de grupo (los mismos que usa la lección de mezclas gaussianas). */
export const GRUPO = [CYAN, CORAL, "#7c3aed", "#d97706", "#059669", "#db2777", "#4b5563", "#65a30d"];
/** Punto sin grupo: así se ven los datos antes de agrupar. */
export const SIN = "#3f4650";

/** Escala con los mismos píxeles por unidad en los dos ejes: la distancia que ves es la que mide K-Means. */
export function escalaIgual(w: number, h: number, xd: C, yd: C, m: { L: number; R: number; T: number; B: number }): Sc {
  const pw = Math.max(1, w - m.L - m.R);
  const ph = Math.max(1, h - m.T - m.B);
  const u = Math.max((xd[1] - xd[0]) / pw, (yd[1] - yd[0]) / ph);
  const cx = (xd[0] + xd[1]) / 2;
  const cy = (yd[0] + yd[1]) / 2;
  return makeScale(w, h, [cx - (u * pw) / 2, cx + (u * pw) / 2], [cy - (u * ph) / 2, cy + (u * ph) / 2], m);
}

export const ticksEn = (lo: number, hi: number, a: number, b: number, n = 5) => ticks(Math.max(lo, a), Math.min(hi, b), n);

/** Puntos: grises si no hay etiquetas, del color de su grupo si las hay. */
export function Puntos({ pts, s, lab, r = 4.6, alpha }: { pts: Pt[]; s: Sc; lab?: number[]; r?: number; alpha?: (i: number) => number }) {
  return (
    <g>
      {pts.map((p, i) => (
        <circle
          key={i}
          cx={s.sx(p.x)}
          cy={s.sy(p.y)}
          r={r}
          fill={lab ? GRUPO[lab[i] % GRUPO.length] : SIN}
          fillOpacity={alpha ? alpha(i) : 1}
          stroke="#fff"
          strokeWidth={1.2}
          style={{ transition: "fill .35s ease" }}
        />
      ))}
    </g>
  );
}

/** Recorta un polígono con el semiplano de los puntos más cerca de `a` que de `b` (Sutherland–Hodgman). */
function recortar(poly: C[], a: C, b: C): C[] {
  // Lado de a: (p − m) · (b − a) ≤ 0, con m el punto medio.
  const mx = (a[0] + b[0]) / 2;
  const my = (a[1] + b[1]) / 2;
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const f = (p: C) => (p[0] - mx) * dx + (p[1] - my) * dy;
  const out: C[] = [];
  for (let i = 0; i < poly.length; i++) {
    const p = poly[i];
    const q = poly[(i + 1) % poly.length];
    const fp = f(p);
    const fq = f(q);
    if (fp <= 0) out.push(p);
    if (fp * fq < 0) {
      const t = fp / (fp - fq);
      out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]);
    }
  }
  return out;
}

/** Zona de cada centro (diagrama de Voronoi) recortada al rectángulo visible. */
export function Zonas({ cs, s, opacidad = 0.13 }: { cs: C[]; s: Sc; opacidad?: number }) {
  const box: C[] = [
    [s.x0, s.y0],
    [s.x1, s.y0],
    [s.x1, s.y1],
    [s.x0, s.y1],
  ];
  return (
    <g aria-hidden>
      {cs.map((c, k) => {
        let poly = box;
        cs.forEach((o, j) => {
          if (j !== k && (o[0] !== c[0] || o[1] !== c[1])) poly = recortar(poly, c, o);
        });
        if (poly.length < 3) return null;
        return (
          <polygon
            key={k}
            points={poly.map((p) => `${s.sx(p[0])},${s.sy(p[1])}`).join(" ")}
            fill={mix(GRUPO[k % GRUPO.length], "#ffffff", 1 - opacidad)}
            stroke={GRUPO[k % GRUPO.length]}
            strokeOpacity={0.35}
            strokeDasharray="4 4"
          />
        );
      })}
    </g>
  );
}

/** Centro de un grupo: una cruz gruesa con borde blanco. */
export function Centro({ c, s, k, size = 9, ghost = false }: { c: C; s: Sc; k: number; size?: number; ghost?: boolean }) {
  const x = s.sx(c[0]);
  const y = s.sy(c[1]);
  const col = ghost ? "#0a0a0a" : GRUPO[k % GRUPO.length];
  const d = `M${x - size},${y - size}L${x + size},${y + size}M${x - size},${y + size}L${x + size},${y - size}`;
  return (
    <g aria-hidden opacity={ghost ? 0.55 : 1}>
      <path d={d} stroke="#fff" strokeWidth={ghost ? 5 : 7} strokeLinecap="round" />
      <path d={d} stroke={col} strokeWidth={ghost ? 2 : 3.6} strokeLinecap="round" />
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

/**
 * Gráfico chiquito de líneas para un rincón: eje x = índice, eje y desde 0.
 * `marca` resalta un índice; `etiquetas` rotula el eje x.
 */
export function MiniCurva({
  x,
  y,
  w,
  h,
  data,
  titulo,
  color = "#0a0a0a",
  marca,
  etiquetas,
  max,
  min = 0,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  data: number[];
  titulo: string;
  color?: string;
  marca?: number;
  etiquetas?: string[];
  max?: number;
  min?: number;
}) {
  const ok = data.filter((v) => Number.isFinite(v));
  const top = max ?? Math.max(...ok, 1e-9);
  const n = Math.max(2, data.length);
  const pl = 8;
  const pt = 20;
  const pb = etiquetas ? 18 : 8;
  const px = (i: number) => pl + (i / (n - 1)) * (w - 2 * pl);
  const py = (v: number) => pt + (1 - (v - min) / (top - min)) * (h - pt - pb);
  const pts = data.map((v, i) => (Number.isFinite(v) ? `${px(i)},${py(v)}` : null)).filter(Boolean);
  return (
    <g transform={`translate(${x},${y})`} aria-hidden>
      <rect width={w} height={h} rx={8} fill="rgba(255,255,255,.94)" stroke="rgba(10,10,15,.14)" />
      <text x={8} y={14} fontSize={11} fill="var(--muted)">
        {titulo}
      </text>
      <polyline fill="none" stroke={color} strokeWidth={1.8} points={pts.join(" ")} />
      {data.map((v, i) =>
        Number.isFinite(v) ? <circle key={i} cx={px(i)} cy={py(v)} r={i === marca ? 4.5 : 2.4} fill={i === marca ? CORAL : color} stroke="#fff" strokeWidth={i === marca ? 1.5 : 0} /> : null,
      )}
      {etiquetas?.map((t, i) => (
        <text key={i} x={px(i)} y={h - 5} fontSize={11} textAnchor="middle" fill={i === marca ? CORAL : "var(--muted)"} fontWeight={i === marca ? 700 : 400}>
          {t}
        </text>
      ))}
    </g>
  );
}

export const pct = (v: number) => `${(v * 100).toLocaleString("es-AR", { minimumFractionDigits: 0, maximumFractionDigits: 0 })} %`;
