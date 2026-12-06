"use client";

/** Piezas compartidas por las escenas del perceptrón multicapa: mapa de probabilidad, puntos, rectas y visibilidad. */

import { useEffect, useMemo, useState, type RefObject } from "react";
import { CORAL, CYAN, type Sc } from "@/app/academy/_kit";
import { DOM, GRID, type Pt } from "./math";

/* Colores pálidos del fondo: coral para la clase 0, cian para la 1. */
const PALE0 = [253, 214, 199];
const PALE1 = [190, 233, 242];

let canvas: HTMLCanvasElement | null = null;

/** Convierte una grilla de probabilidades en una imagen (data URL) pálida coral ↔ cian. */
function gridURL(g: Float32Array, n: number) {
  if (!canvas) canvas = document.createElement("canvas");
  canvas.width = n;
  canvas.height = n;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";
  const img = ctx.createImageData(n, n);
  for (let i = 0; i < n * n; i++) {
    const p = g[i];
    const k = Math.min(1, Math.abs(p - 0.5) * 2.2);
    const base = p >= 0.5 ? PALE1 : PALE0;
    img.data[i * 4] = Math.round(255 + (base[0] - 255) * k);
    img.data[i * 4 + 1] = Math.round(255 + (base[1] - 255) * k);
    img.data[i * 4 + 2] = Math.round(255 + (base[2] - 255) * k);
    img.data[i * 4 + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  return canvas.toDataURL();
}

/** Escala cuadrada-ish sobre el dominio [-DOM, DOM]² de las entradas. */
export const DOMAIN: [number, number] = [-DOM, DOM];

/** Fondo pintado con la probabilidad de la clase 1 que da el modelo en cada lugar. */
export function Heat({ s, grid, n = GRID }: { s: Sc; grid: Float32Array; n?: number }) {
  const url = useMemo(() => gridURL(grid, n), [grid, n]);
  return (
    <image
      href={url}
      x={s.sx(-DOM)}
      y={s.sy(DOM)}
      width={s.sx(DOM) - s.sx(-DOM)}
      height={s.sy(-DOM) - s.sy(DOM)}
      preserveAspectRatio="none"
      aria-hidden
    />
  );
}

/** Puntos de dos clases: cian = 1, coral = 0. */
export function Dots({ pts, s, r = 5, dim }: { pts: Pt[]; s: Sc; r?: number; dim?: (p: Pt, i: number) => boolean }) {
  return (
    <g>
      {pts.map((p, i) => (
        <circle
          key={i}
          cx={s.sx(p.x)}
          cy={s.sy(p.y)}
          r={r}
          fill={p.c ? CYAN : CORAL}
          stroke="#fff"
          strokeWidth={1.4}
          opacity={dim && dim(p, i) ? 0.25 : 1}
        />
      ))}
    </g>
  );
}

/** Marco del cuadrado de las entradas (para los datasets sin unidades). */
export function Box({ s }: { s: Sc }) {
  return <rect x={s.sx(-DOM)} y={s.sy(DOM)} width={s.sx(DOM) - s.sx(-DOM)} height={s.sy(-DOM) - s.sy(DOM)} fill="none" stroke="rgba(10,10,15,.14)" />;
}

/** Tramo visible de la recta w1·x + w2·y + b = 0 dentro del cuadrado de las entradas. */
export function lineSeg(w1: number, w2: number, b: number, d = DOM): [number, number, number, number] | null {
  const pts: [number, number][] = [];
  if (Math.abs(w2) > 1e-9) {
    for (const x of [-d, d]) {
      const y = -(w1 * x + b) / w2;
      if (y >= -d - 1e-9 && y <= d + 1e-9) pts.push([x, y]);
    }
  }
  if (Math.abs(w1) > 1e-9) {
    for (const y of [-d, d]) {
      const x = -(w2 * y + b) / w1;
      if (x >= -d - 1e-9 && x <= d + 1e-9) pts.push([x, y]);
    }
  }
  if (pts.length < 2) return null;
  let best: [number, number, number, number] = [pts[0][0], pts[0][1], pts[1][0], pts[1][1]];
  let bd = -1;
  for (let i = 0; i < pts.length; i++)
    for (let j = i + 1; j < pts.length; j++) {
      const dd = Math.hypot(pts[i][0] - pts[j][0], pts[i][1] - pts[j][1]);
      if (dd > bd) {
        bd = dd;
        best = [pts[i][0], pts[i][1], pts[j][0], pts[j][1]];
      }
    }
  return best;
}

export function Recta({ s, w, color = "#0a0a0a", width = 2.4, dash }: { s: Sc; w: [number, number, number]; color?: string; width?: number; dash?: string }) {
  const seg = lineSeg(w[0], w[1], w[2]);
  if (!seg) return null;
  return <line x1={s.sx(seg[0])} y1={s.sy(seg[1])} x2={s.sx(seg[2])} y2={s.sy(seg[3])} stroke={color} strokeWidth={width} strokeDasharray={dash} strokeLinecap="round" />;
}

/** true mientras el elemento está en pantalla (para pausar entrenamientos que no se ven). */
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

/** Curva de pérdida chiquita para un rincón del gráfico. */
export function LossSpark({
  x,
  y,
  w,
  h,
  series,
  max = 0.8,
  label = "pérdida",
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  series: { data: number[]; color: string }[];
  max?: number;
  label?: string;
}) {
  const n = Math.max(2, ...series.map((s) => s.data.length));
  return (
    <g transform={`translate(${x},${y})`} aria-hidden>
      <rect width={w} height={h} rx={8} fill="rgba(255,255,255,.92)" stroke="rgba(10,10,15,.12)" />
      <text x={8} y={15} fontSize={11} fill="var(--muted)">
        {label}
      </text>
      {series.map((s, k) => (
        <polyline
          key={k}
          fill="none"
          stroke={s.color}
          strokeWidth={1.8}
          points={s.data.map((v, i) => `${6 + (i / (n - 1)) * (w - 12)},${h - 6 - (Math.min(v, max) / max) * (h - 26)}`).join(" ")}
        />
      ))}
    </g>
  );
}
