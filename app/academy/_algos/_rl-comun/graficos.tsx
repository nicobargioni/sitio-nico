"use client";

/** Piezas de dibujo compartidas por Q-Learning y SARSA: la grilla con la tabla Q, curvas de recompensa y visibilidad. */

import { useEffect, useState, type ReactNode, type RefObject } from "react";
import { Axes, CORAL, CYAN, INK, makeScale, mix, ticks } from "@/app/academy/_kit";
import type { Mundo } from "./mundos";

export const VERDE = "#059669";
export const HIELO = "#eaf4f8";
export const HOYO = "#1f2a37";

/** Caja donde dibujar la grilla: la más grande que entra en (x, y, w, h) con celdas cuadradas. */
export function cajaGrilla(m: Mundo, x: number, y: number, w: number, h: number) {
  const cel = Math.max(8, Math.floor(Math.min(w / m.cols, h / m.filas)));
  const gw = cel * m.cols;
  const gh = cel * m.filas;
  return { x: x + (w - gw) / 2, y: y + (h - gh) / 2, cel, gw, gh };
}
export type Caja = ReturnType<typeof cajaGrilla>;

export function centro(m: Mundo, k: Caja, s: number) {
  const r = Math.floor(s / m.cols);
  const c = s % m.cols;
  return [k.x + (c + 0.5) * k.cel, k.y + (r + 0.5) * k.cel] as const;
}

/** Color de un valor Q. Positivos: blanco → cian. Si hay negativos, escala relativa coral → blanco → cian. */
export function colorQ(v: number, lo: number, hi: number) {
  if (lo >= 0) return mix("#ffffff", CYAN, hi > 0 ? Math.min(1, v / hi) : 0);
  const t = hi > lo ? (v - lo) / (hi - lo) : 0.5;
  return t < 0.5 ? mix(CORAL, "#ffffff", t * 2) : mix("#ffffff", CYAN, (t - 0.5) * 2);
}

/** Rango de valores de la tabla sobre las casillas jugables (para colorear). */
export function rangoQ(m: Mundo, Q: Float64Array) {
  let lo = Infinity;
  let hi = -Infinity;
  for (let s = 0; s < m.celdas.length; s++) {
    const c = m.celdas[s];
    if (c === "H" || c === "G" || c === "C") continue;
    for (let a = 0; a < 4; a++) {
      lo = Math.min(lo, Q[s * 4 + a]);
      hi = Math.max(hi, Q[s * 4 + a]);
    }
  }
  if (!Number.isFinite(lo)) return [0, 1] as const;
  return [lo, hi] as const;
}

/** Triángulo de la acción a dentro de la celda (izquierda, abajo, derecha, arriba). */
function tri(x: number, y: number, c: number, a: number) {
  const cx = x + c / 2;
  const cy = y + c / 2;
  const P = [
    [x, y, x, y + c],
    [x, y + c, x + c, y + c],
    [x + c, y + c, x + c, y],
    [x + c, y, x, y],
  ][a];
  return `${cx},${cy} ${P[0]},${P[1]} ${P[2]},${P[3]}`;
}

/**
 * La grilla con la tabla Q: cada casilla partida en 4 triángulos (uno por acción) coloreados por su valor.
 * Agujeros oscuros, acantilado coral, meta verde. Opcional: flechas de la política, rastro, robot y casilla elegida.
 */
export function GrillaQ({
  m,
  k,
  Q,
  tris = true,
  flechas = false,
  robot,
  rastro,
  camino,
  caminoColor = INK,
  marca,
  sel,
  onSel,
  rango,
}: {
  m: Mundo;
  k: Caja;
  Q?: Float64Array | null;
  tris?: boolean;
  flechas?: boolean;
  robot?: number;
  rastro?: number[];
  camino?: number[];
  caminoColor?: string;
  /** Resalta el triángulo (s, a) de la última actualización. */
  marca?: { s: number; a: number } | null;
  sel?: number | null;
  onSel?: (s: number) => void;
  rango?: readonly [number, number];
}) {
  const [lo, hi] = rango ?? (Q ? rangoQ(m, Q) : [0, 1]);
  const { cel } = k;
  const out: ReactNode[] = [];
  for (let s = 0; s < m.celdas.length; s++) {
    const r = Math.floor(s / m.cols);
    const c = s % m.cols;
    const x = k.x + c * cel;
    const y = k.y + r * cel;
    const t = m.celdas[s];
    const jugable = t === "F" || t === "S";
    out.push(
      <g key={s}>
        <rect x={x} y={y} width={cel} height={cel} fill={t === "H" ? HOYO : t === "C" ? "#465363" : t === "G" ? "#d1fae5" : HIELO} stroke="rgba(10,10,15,.07)" />
        {t === "C" && <line x1={x + 3} y1={y + cel - 3} x2={x + cel - 3} y2={y + 3} stroke="#fff" strokeWidth={1.2} opacity={0.25} />}
        {jugable &&
          tris &&
          Q &&
          [0, 1, 2, 3].map((a) => (
            <polygon key={a} points={tri(x, y, cel, a)} fill={colorQ(Q[s * 4 + a], lo, hi)} stroke="rgba(255,255,255,.9)" strokeWidth={0.8} />
          ))}
        {t === "H" && <ellipse cx={x + cel / 2} cy={y + cel / 2} rx={cel * 0.3} ry={cel * 0.2} fill="#0b1117" stroke="#3b4a5a" />}
        {t === "G" && cel >= 40 && (
          <text x={x + cel / 2} y={y + cel / 2 + 5} textAnchor="middle" fontSize={Math.max(11, cel * 0.3)} fontWeight={700} fill={VERDE}>
            meta
          </text>
        )}
        {t === "G" && cel < 40 && (
          <g aria-hidden>
            <line x1={x + cel * 0.35} y1={y + cel * 0.2} x2={x + cel * 0.35} y2={y + cel * 0.82} stroke={VERDE} strokeWidth={2} strokeLinecap="round" />
            <polygon points={`${x + cel * 0.37},${y + cel * 0.2} ${x + cel * 0.75},${y + cel * 0.33} ${x + cel * 0.37},${y + cel * 0.47}`} fill={VERDE} />
          </g>
        )}
        {t === "S" && cel >= 18 && !(Q && tris) && (
          <text x={x + cel / 2} y={y + cel / 2 + 4} textAnchor="middle" fontSize={11} fill="var(--muted)">
            inicio
          </text>
        )}
      </g>,
    );
  }
  const pol: ReactNode[] = [];
  if (flechas && Q) {
    for (let s = 0; s < m.celdas.length; s++) {
      const t = m.celdas[s];
      if (t !== "F" && t !== "S") continue;
      const b = s * 4;
      let a = 0;
      for (let i = 1; i < 4; i++) if (Q[b + i] > Q[b + a]) a = i;
      const todos0 = Q[b] === Q[b + 1] && Q[b + 1] === Q[b + 2] && Q[b + 2] === Q[b + 3];
      if (todos0) continue;
      const [cx, cy] = centro(m, k, s);
      const L = cel * 0.26;
      const dx = [-1, 0, 1, 0][a] * L;
      const dy = [0, 1, 0, -1][a] * L;
      pol.push(
        <g key={s}>
          <line x1={cx - dx} y1={cy - dy} x2={cx + dx * 0.55} y2={cy + dy * 0.55} stroke={INK} strokeWidth={Math.max(1.6, cel * 0.06)} strokeLinecap="round" />
          <polygon
            points={`${cx + dx},${cy + dy} ${cx + dx * 0.4 - dy * 0.45},${cy + dy * 0.4 + dx * 0.45} ${cx + dx * 0.4 + dy * 0.45},${cy + dy * 0.4 - dx * 0.45}`}
            fill={INK}
          />
        </g>,
      );
    }
  }
  const linea = (cells: number[] | undefined, color: string, w: number, dash?: string, op = 1) =>
    cells && cells.length > 1 ? (
      <polyline
        points={cells.map((s) => centro(m, k, s).join(",")).join(" ")}
        fill="none"
        stroke={color}
        strokeWidth={w}
        strokeLinejoin="round"
        strokeLinecap="round"
        strokeDasharray={dash}
        opacity={op}
      />
    ) : null;
  let marcaEl: ReactNode = null;
  if (marca) {
    const r = Math.floor(marca.s / m.cols);
    const c = marca.s % m.cols;
    marcaEl = <polygon points={tri(k.x + c * cel, k.y + r * cel, cel, marca.a)} fill="none" stroke={INK} strokeWidth={2.4} strokeLinejoin="round" />;
  }
  const [rx, ry] = robot !== undefined ? centro(m, k, robot) : [0, 0];
  return (
    <g>
      {out}
      <rect x={k.x} y={k.y} width={k.gw} height={k.gh} fill="none" stroke="rgba(10,10,15,.18)" />
      {pol}
      {linea(rastro, "#7c3aed", Math.max(2, cel * 0.07), "4 4", 0.75)}
      {linea(camino, caminoColor, Math.max(2.5, cel * 0.09))}
      {marcaEl}
      {sel !== null && sel !== undefined && (
        <rect x={k.x + (sel % m.cols) * cel + 1} y={k.y + Math.floor(sel / m.cols) * cel + 1} width={cel - 2} height={cel - 2} fill="none" stroke={CORAL} strokeWidth={2.5} rx={3} />
      )}
      {robot !== undefined && (
        <g style={{ transition: "transform .18s ease" }} transform={`translate(${rx},${ry})`} aria-hidden>
          <circle r={Math.max(6, cel * 0.22)} fill={INK} stroke="#fff" strokeWidth={2} />
          <circle cx={-cel * 0.07} cy={-cel * 0.04} r={Math.max(1.2, cel * 0.04)} fill="#fff" />
          <circle cx={cel * 0.07} cy={-cel * 0.04} r={Math.max(1.2, cel * 0.04)} fill="#fff" />
        </g>
      )}
      {onSel &&
        m.celdas.map((t, s) =>
          t === "F" || t === "S" ? (
            <rect
              key={`h${s}`}
              x={k.x + (s % m.cols) * cel}
              y={k.y + Math.floor(s / m.cols) * cel}
              width={cel}
              height={cel}
              fill="transparent"
              style={{ cursor: "pointer" }}
              onClick={() => onSel(s)}
            />
          ) : null,
        )}
    </g>
  );
}

/** Curva de recompensa por episodio (una o varias series), dibujada dentro de la caja (x, y, w, h). */
export function Curva({
  x,
  y,
  w,
  h,
  series,
  dom,
  n,
  yl,
  xl = "episodio",
  yf,
  ref0,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  series: { data: number[]; color: string; dash?: string }[];
  dom: [number, number];
  /** Largo del eje x (cantidad de episodios). */
  n?: number;
  yl?: string;
  xl?: string;
  yf?: (v: number) => string;
  /** Línea horizontal de referencia (ej. el óptimo). */
  ref0?: { v: number; label: string; color?: string };
}) {
  const len = Math.max(n ?? 0, 2, ...series.map((s) => s.data.length));
  const s = makeScale(w, h, [0, len], dom, { L: 46, R: 10, T: 10, B: 34 });
  const xt = ticks(0, len, w < 260 ? 3 : 4);
  const yt = ticks(dom[0], dom[1], h < 120 ? 2 : 3);
  return (
    <g transform={`translate(${x},${y})`}>
      <rect x={0} y={0} width={w} height={h} rx={10} fill="rgba(255,255,255,.95)" stroke="rgba(10,10,15,.1)" />
      <Axes s={s} xt={xt} yt={yt} xl={xl} yf={yf} />
      {yl && (
        <text x={s.L + 6} y={s.T + 12} fontSize={11.5} fill="var(--muted)">
          {yl}
        </text>
      )}
      {ref0 && (
        <g>
          <line x1={s.L} x2={w - s.R} y1={s.sy(ref0.v)} y2={s.sy(ref0.v)} stroke={ref0.color ?? VERDE} strokeDasharray="5 4" strokeWidth={1.4} />
          <text x={w - s.R - 4} y={s.sy(ref0.v) - 5} fontSize={11} textAnchor="end" fill={ref0.color ?? VERDE}>
            {ref0.label}
          </text>
        </g>
      )}
      {series.map((sr, i) =>
        sr.data.length > 1 ? (
          <polyline
            key={i}
            fill="none"
            stroke={sr.color}
            strokeWidth={2}
            strokeDasharray={sr.dash}
            points={sr.data.map((v, j) => `${s.sx(j + 1)},${s.sy(Math.max(dom[0], Math.min(dom[1], v)))}`).join(" ")}
          />
        ) : null,
      )}
    </g>
  );
}

/** true mientras el elemento está en pantalla (para pausar simulaciones que no se ven). */
export function useVisible(ref: RefObject<HTMLElement | null>) {
  const [vis, setVis] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVis(e.isIntersecting), { threshold: 0.05 });
    io.observe(el);
    const onVis = () => {
      if (document.hidden) setVis(false);
      else io.takeRecords();
    };
    document.addEventListener("visibilitychange", onVis);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [ref]);
  return vis;
}

/** Fila de 4 botones de dirección para mover al robot a mano. */
export const DIRS = [
  { a: 3, t: "↑", l: "Arriba" },
  { a: 0, t: "←", l: "Izquierda" },
  { a: 1, t: "↓", l: "Abajo" },
  { a: 2, t: "→", l: "Derecha" },
] as const;
