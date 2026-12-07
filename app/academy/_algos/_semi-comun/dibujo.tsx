"use client";

/** Piezas de dibujo compartidas por las tres lecciones de semi-supervisado. */

import type { ReactNode } from "react";
import { CORAL, CYAN, makeScale, mix, ticks, type Sc } from "@/app/academy/_kit";
import { SIN, type Lin, type Pt } from "./math";

/** Clase 0 coral, clase 1 cian. Sin etiqueta: gris. */
export const COLOR = [CORAL, CYAN];
export const GRIS = "#b9bec6";
export const OK = "#047857";

export const pct = (v: number, d = 1) => `${(v * 100).toLocaleString("es-AR", { minimumFractionDigits: d, maximumFractionDigits: d })} %`;

/** Escala con la misma cantidad de píxeles por unidad en los dos ejes (un círculo se ve círculo). */
export function escalaIgual(w: number, h: number, xd: [number, number], yd: [number, number], m: { L: number; R: number; T: number; B: number }): Sc {
  const pw = Math.max(1, w - m.L - m.R);
  const ph = Math.max(1, h - m.T - m.B);
  const u = Math.max((xd[1] - xd[0]) / pw, (yd[1] - yd[0]) / ph);
  const cx = (xd[0] + xd[1]) / 2;
  const cy = (yd[0] + yd[1]) / 2;
  return makeScale(w, h, [cx - (u * pw) / 2, cx + (u * pw) / 2], [cy - (u * ph) / 2, cy + (u * ph) / 2], m);
}

/** Márgenes para gráficos sin ejes numéricos (los rasgos son ilustrativos): lugar para la lectura arriba. */
export const MS = { L: 14, R: 14, T: 84, B: 14 };

/** Ticks dentro de [a, b]. */
export const ticksEn = (lo: number, hi: number, a: number, b: number, n = 5) => ticks(Math.max(lo, a), Math.min(hi, b), n);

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

/**
 * Puntos con etiqueta parcial. `lab[i]` = SIN (gris), 0 o 1. Las semillas (etiquetas reales) van más grandes con
 * borde negro; las pseudoetiquetas, del color de su clase con borde blanco. `mal` marca con una cruz las que están mal.
 */
export function PuntosSemi({
  pts,
  s,
  lab,
  semillas,
  mal,
  anillo,
  r = 4.6,
  apagar,
}: {
  pts: Pt[];
  s: Sc;
  lab: ArrayLike<number>;
  semillas?: Set<number>;
  mal?: Set<number>;
  anillo?: Set<number>;
  r?: number;
  apagar?: boolean;
}) {
  const orden = pts.map((_, i) => i).sort((a, b) => +!!semillas?.has(a) - +!!semillas?.has(b));
  return (
    <g>
      {orden.map((i) => {
        const p = pts[i];
        const x = s.sx(p.x);
        const y = s.sy(p.y);
        const l = lab[i];
        const sem = semillas?.has(i);
        return (
          <g key={i}>
            {anillo?.has(i) && <circle cx={x} cy={y} r={r + 4.5} fill="none" stroke="#0a0a0a" strokeWidth={1.6} />}
            <circle
              cx={x}
              cy={y}
              r={sem ? r + 2.6 : r}
              fill={l === SIN ? GRIS : COLOR[l]}
              fillOpacity={l === SIN && apagar ? 0.5 : 1}
              stroke={sem ? "#0a0a0a" : "#fff"}
              strokeWidth={sem ? 2.2 : 1.1}
            />
            {mal?.has(i) && (
              <path d={`M${x - 4},${y - 4}L${x + 4},${y + 4}M${x + 4},${y - 4}L${x - 4},${y + 4}`} stroke="#0a0a0a" strokeWidth={2} strokeLinecap="round" />
            )}
          </g>
        );
      })}
    </g>
  );
}

export type Rejilla = { x0: number; x1: number; y0: number; y1: number; nx: number; ny: number; c: Int8Array; k: Float32Array };

/** Evalúa `f(x, y)` → [clase, intensidad 0..1] en una grilla fija en coordenadas de los datos (se calcula una vez). */
export function rejilla(f: (x: number, y: number) => [number, number], box: [number, number, number, number], nx = 46, ny = 34): Rejilla {
  const [x0, x1, y0, y1] = box;
  const c = new Int8Array(nx * ny);
  const k = new Float32Array(nx * ny);
  for (let j = 0; j < ny; j++)
    for (let i = 0; i < nx; i++) {
      const [cc, kk] = f(x0 + ((i + 0.5) / nx) * (x1 - x0), y0 + ((j + 0.5) / ny) * (y1 - y0));
      c[j * nx + i] = cc;
      k[j * nx + i] = kk;
    }
  return { x0, x1, y0, y1, nx, ny, c, k };
}

/** Mapa rasterizado de una rejilla: cada celda del color de su clase, más intenso cuanto más seguro. */
export function Mapa({ g, s, fuerza = 0.32 }: { g: Rejilla; s: Sc; fuerza?: number }) {
  const cw = (g.x1 - g.x0) / g.nx;
  const ch = (g.y1 - g.y0) / g.ny;
  const pw = Math.abs(s.sx(g.x0 + cw) - s.sx(g.x0)) + 0.7;
  const ph = Math.abs(s.sy(g.y0) - s.sy(g.y0 + ch)) + 0.7;
  const out: ReactNode[] = [];
  for (let j = 0; j < g.ny; j++)
    for (let i = 0; i < g.nx; i++) {
      const q = j * g.nx + i;
      const c = g.c[q];
      const k = g.k[q];
      if (c === SIN || k <= 0.02) continue;
      out.push(
        <rect
          key={q}
          x={s.sx(g.x0 + i * cw)}
          y={s.sy(g.y0 + (j + 1) * ch)}
          width={pw}
          height={ph}
          fill={mix(COLOR[c], "#ffffff", 1 - fuerza * Math.min(1, k))}
          shapeRendering="crispEdges"
        />,
      );
    }
  return <g aria-hidden>{out}</g>;
}

/** Rótulo SVG con halo blanco para que se lea sobre el mapa. */
export function Etiqueta({ x, y, children, color = "#0a0a0a", anchor = "start", size = 12.5 }: { x: number; y: number; children: ReactNode; color?: string; anchor?: "start" | "middle" | "end"; size?: number }) {
  return (
    <text x={x} y={y} textAnchor={anchor} fontSize={size} fontWeight={600} fill={color} stroke="#fff" strokeWidth={4} paintOrder="stroke">
      {children}
    </text>
  );
}

/** Extremos lejanos de la recta w·x + b = k. */
function linea(m: Lin, k: number): [number, number, number, number] {
  const [a, b] = m.w;
  const n2 = a * a + b * b || 1;
  const px = ((k - m.b) * a) / n2;
  const py = ((k - m.b) * b) / n2;
  const L = Math.sqrt(n2);
  const dx = (-b / L) * 60;
  const dy = (a / L) * 60;
  return [px - dx, py - dy, px + dx, py + dy];
}

/** Frontera de una SVM lineal (f = 0) y, si `calle`, sus bordes (f = ±1) con la franja sombreada. */
export function Recta({ m, s, clip, color = "#0a0a0a", calle = true, punteada = false, ancho = 2.6 }: { m: Lin; s: Sc; clip: string; color?: string; calle?: boolean; punteada?: boolean; ancho?: number }) {
  const [a1, a2, a3, a4] = linea(m, 1);
  const [c1, c2, c3, c4] = linea(m, -1);
  const [m1, m2, m3, m4] = linea(m, 0);
  const P = (x: number, y: number) => `${s.sx(x).toFixed(1)},${s.sy(y).toFixed(1)}`;
  return (
    <g clipPath={`url(#${clip})`}>
      {calle && (
        <>
          <polygon points={`${P(a1, a2)} ${P(a3, a4)} ${P(c3, c4)} ${P(c1, c2)}`} fill={color === "#0a0a0a" ? "rgba(10,10,15,.07)" : "rgba(124,58,237,.08)"} />
          <line x1={s.sx(a1)} y1={s.sy(a2)} x2={s.sx(a3)} y2={s.sy(a4)} stroke={color} strokeWidth={1.3} strokeDasharray="6 5" opacity={0.75} />
          <line x1={s.sx(c1)} y1={s.sy(c2)} x2={s.sx(c3)} y2={s.sy(c4)} stroke={color} strokeWidth={1.3} strokeDasharray="6 5" opacity={0.75} />
        </>
      )}
      <line x1={s.sx(m1)} y1={s.sy(m2)} x2={s.sx(m3)} y2={s.sy(m4)} stroke={color} strokeWidth={ancho} strokeDasharray={punteada ? "7 6" : undefined} />
    </g>
  );
}

/** Imagen de 8×8 en grises (un dígito). */
export function Digito({ px, x, y, lado, borde }: { px: number[]; x: number; y: number; lado: number; borde?: string }) {
  const c = lado / 8;
  return (
    <g>
      <rect x={x} y={y} width={lado} height={lado} fill="#fff" stroke={borde ?? "rgba(10,10,15,.15)"} strokeWidth={borde ? 2.4 : 1} />
      {px.map((v, k) =>
        v > 0.04 ? <rect key={k} x={x + (k % 8) * c} y={y + Math.floor(k / 8) * c} width={c + 0.3} height={c + 0.3} fill={`rgba(10,10,15,${v.toFixed(2)})`} shapeRendering="crispEdges" /> : null,
      )}
    </g>
  );
}

/** Curva chica (acierto por ronda o por iteración) dentro del gráfico. `ys` entre y0 e y1. */
export function MiniCurva({
  ys,
  x,
  y,
  w,
  h,
  y0 = 0.5,
  y1 = 1,
  color = "#0a0a0a",
  marca,
  titulo,
  extra,
}: {
  ys: number[];
  x: number;
  y: number;
  w: number;
  h: number;
  y0?: number;
  y1?: number;
  color?: string;
  marca?: number;
  titulo: string;
  extra?: { ys: number[]; color: string }[];
}) {
  const n = Math.max(2, ys.length, ...(extra ?? []).map((e) => e.ys.length));
  const X = (i: number) => x + 8 + (i / (n - 1)) * (w - 16);
  const Y = (v: number) => y + h - 8 - ((Math.max(y0, Math.min(y1, v)) - y0) / (y1 - y0)) * (h - 30);
  const path = (a: number[]) => a.map((v, i) => `${i ? "L" : "M"}${X(i).toFixed(1)},${Y(v).toFixed(1)}`).join("");
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={8} fill="rgba(255,255,255,.94)" stroke="rgba(10,10,15,.14)" />
      <text x={x + 8} y={y + 15} fontSize={11.5} fontWeight={600} fill="#555">
        {titulo}
      </text>
      <line x1={x + 8} x2={x + w - 8} y1={Y(y1)} y2={Y(y1)} stroke="rgba(10,10,15,.1)" strokeDasharray="3 3" />
      {extra?.map((e, k) => <path key={k} d={path(e.ys)} fill="none" stroke={e.color} strokeWidth={2} />)}
      <path d={path(ys)} fill="none" stroke={color} strokeWidth={2.2} />
      {ys.map((v, i) => (
        <circle key={i} cx={X(i)} cy={Y(v)} r={i === marca ? 4.2 : 2.4} fill={i === marca ? CORAL : color} />
      ))}
    </g>
  );
}

/** Proyección de datos de muchas columnas a 2D con las dos primeras componentes principales (iteración de potencias). */
export function pca2(X: number[][]) {
  const n = X.length;
  const d = X[0].length;
  const mu = new Array(d).fill(0);
  for (const x of X) for (let k = 0; k < d; k++) mu[k] += x[k] / n;
  const Z = X.map((x) => x.map((v, k) => v - mu[k]));
  const comps: number[][] = [];
  for (let c = 0; c < 2; c++) {
    let v = Array.from({ length: d }, (_, k) => Math.sin(k * 1.7 + c + 1));
    for (let it = 0; it < 120; it++) {
      const nv = new Array(d).fill(0);
      for (const z of Z) {
        const p = z.reduce((s, zz, k) => s + zz * v[k], 0);
        for (let k = 0; k < d; k++) nv[k] += p * z[k];
      }
      for (const u of comps) {
        const p = nv.reduce((s, a, k) => s + a * u[k], 0);
        for (let k = 0; k < d; k++) nv[k] -= p * u[k];
      }
      const L = Math.hypot(...nv) || 1;
      v = nv.map((a) => a / L);
    }
    comps.push(v);
  }
  return Z.map((z) => comps.map((u) => z.reduce((s, zz, k) => s + zz * u[k], 0)) as [number, number]);
}
