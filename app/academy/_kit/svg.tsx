"use client";

/** Lienzo SVG medido en píxeles reales, escalas, ejes, ticks, manijas arrastrables y capas con fundido. */

import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { fmt } from "./util";

export type Sc = {
  w: number;
  h: number;
  L: number;
  R: number;
  T: number;
  B: number;
  x0: number;
  x1: number;
  y0: number;
  y1: number;
  sx: (x: number) => number;
  sy: (y: number) => number;
  ix: (px: number) => number;
  iy: (py: number) => number;
};

export function makeScale(w: number, h: number, x: [number, number], y: [number, number], m: { L: number; R: number; T: number; B: number }): Sc {
  const { L, R, T, B } = m;
  const pw = Math.max(1, w - L - R);
  const ph = Math.max(1, h - T - B);
  const [x0, x1] = x;
  const [y0, y1] = y;
  return {
    w,
    h,
    L,
    R,
    T,
    B,
    x0,
    x1,
    y0,
    y1,
    sx: (v) => L + ((v - x0) / (x1 - x0)) * pw,
    sy: (v) => T + ph - ((v - y0) / (y1 - y0)) * ph,
    ix: (px) => x0 + ((px - L) / pw) * (x1 - x0),
    iy: (py) => y0 + ((T + ph - py) / ph) * (y1 - y0),
  };
}

export function useSize<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setSize({ w: Math.round(e.contentRect.width), h: Math.round(e.contentRect.height) }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, size] as const;
}

/** Ocupa todo el escenario; `children` recibe el tamaño real (w, h) en píxeles. */
export function Canvas({ label, children }: { label: string; children: (w: number, h: number) => ReactNode }) {
  const [ref, { w, h }] = useSize<HTMLDivElement>();
  return (
    <div ref={ref} style={{ position: "absolute", inset: 0 }}>
      {w > 0 && h > 0 && (
        <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} role="img" aria-label={label}>
          {children(w, h)}
        </svg>
      )}
    </div>
  );
}

/** Márgenes por defecto: dejan lugar a los rótulos de los ejes. */
export const M = { L: 52, R: 14, T: 16, B: 42 };
/** Margen superior extra cuando hay una lectura flotante arriba a la izquierda. */
export const MR = { L: 52, R: 14, T: 76, B: 42 };

export function Axes({
  s,
  xt,
  yt,
  xf = (v) => fmt(v, 0),
  yf = (v) => fmt(v, 0),
  xl,
  yl,
}: {
  s: Sc;
  xt: number[];
  yt: number[];
  xf?: (v: number) => string;
  yf?: (v: number) => string;
  xl?: string;
  yl?: string;
}) {
  const bottom = s.h - s.B;
  return (
    <g className="ac-ax" aria-hidden>
      {yt.map((t) => (
        <g key={`y${t}`}>
          <line x1={s.L} x2={s.w - s.R} y1={s.sy(t)} y2={s.sy(t)} stroke="rgba(10,10,15,.08)" />
          <text x={s.L - 7} y={s.sy(t) + 4} textAnchor="end">
            {yf(t)}
          </text>
        </g>
      ))}
      {xt.map((t) => (
        <g key={`x${t}`}>
          <line x1={s.sx(t)} x2={s.sx(t)} y1={s.T} y2={bottom} stroke="rgba(10,10,15,.05)" />
          <text x={s.sx(t)} y={bottom + 17} textAnchor="middle">
            {xf(t)}
          </text>
        </g>
      ))}
      {xl && (
        <text className="ac-axl" x={s.L + (s.w - s.L - s.R) / 2} y={s.h - 6} textAnchor="middle">
          {xl}
        </text>
      )}
      {yl && (
        <text className="ac-axl" x={13} y={s.T + (bottom - s.T) / 2} textAnchor="middle" transform={`rotate(-90 13 ${s.T + (bottom - s.T) / 2})`}>
          {yl}
        </text>
      )}
    </g>
  );
}

/** Ticks "lindos" entre a y b, unos `n` aproximadamente. */
export function ticks(a: number, b: number, n = 5) {
  const span = b - a;
  const raw = span / n;
  const p = Math.pow(10, Math.floor(Math.log10(raw)));
  const step = [1, 2, 2.5, 5, 10].map((k) => k * p).find((k) => span / k <= n + 0.5) ?? raw;
  const out: number[] = [];
  for (let v = Math.ceil(a / step) * step; v <= b + 1e-9; v += step) out.push(Math.round(v / step) * step);
  return out;
}

/** Manija arrastrable (también con flechas del teclado). `onDrag` recibe coordenadas del SVG en píxeles. */
export function Handle({
  cx,
  cy,
  onDrag,
  color = "var(--cyan)",
  label,
  pulse = false,
  r = 8,
  fill = "#fff",
}: {
  cx: number;
  cy: number;
  onDrag: (x: number, y: number) => void;
  color?: string;
  label: string;
  pulse?: boolean;
  r?: number;
  fill?: string;
}) {
  const move = (e: PointerEvent<SVGGElement>) => {
    const svg = e.currentTarget.ownerSVGElement;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    onDrag(e.clientX - rect.left, e.clientY - rect.top);
  };
  return (
    <g
      className="ac-h"
      role="slider"
      aria-label={label}
      aria-valuetext={label}
      tabIndex={0}
      onPointerDown={(e) => {
        e.preventDefault();
        e.currentTarget.setPointerCapture(e.pointerId);
        move(e);
      }}
      onPointerMove={(e) => {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) move(e);
      }}
      onKeyDown={(e) => {
        const d = e.shiftKey ? 24 : 6;
        const k: Record<string, [number, number]> = { ArrowUp: [0, -d], ArrowDown: [0, d], ArrowLeft: [-d, 0], ArrowRight: [d, 0] };
        const v = k[e.key];
        if (!v) return;
        e.preventDefault();
        onDrag(cx + v[0], cy + v[1]);
      }}
    >
      {pulse && <circle cx={cx} cy={cy} r={r + 2} fill="none" stroke={color} strokeWidth={2} className="ac-pulse" />}
      <circle cx={cx} cy={cy} r={24} fill="transparent" />
      <circle cx={cx} cy={cy} r={r} fill={fill} stroke={color} strokeWidth={3} />
    </g>
  );
}

/** Capa que aparece y desaparece con un fundido. */
export function Layer({ on, children, interactive = false }: { on: boolean; children: ReactNode; interactive?: boolean }) {
  return (
    <g className="ac-layer" style={{ opacity: on ? 1 : 0, pointerEvents: on && interactive ? "auto" : "none" }} aria-hidden={!on}>
      {children}
    </g>
  );
}
