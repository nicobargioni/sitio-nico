"use client";

/** Piezas de dibujo compartidas: colores de grupo, cajas para partir el lienzo, dendrograma y manchas de grupo. */

import { CORAL, CYAN, makeScale, type Sc } from "@/app/academy/_kit";
import { envolvente, type P, type Union } from "./math";

export const GRIS = "#9aa0a8";
export const COLORES = [CYAN, CORAL, "#7c3aed", "#059669", "#d97706", "#db2777", "#475569", "#0f766e"];
export const colorDe = (g: number) => COLORES[g % COLORES.length];

export type Caja = { x: number; y: number; w: number; h: number };

/** Parte el lienzo en dos: lado a lado si sobra ancho, uno arriba del otro si no. */
export function partir(w: number, h: number, frac = 0.55, top = 0): { a: Caja; b: Caja; lado: boolean } {
  const hh = h - top;
  if (w >= hh * 1.25) {
    const wa = Math.round(w * frac);
    return { a: { x: 0, y: top, w: wa, h: hh }, b: { x: wa, y: top, w: w - wa, h: hh }, lado: true };
  }
  const ha = Math.round(hh * frac);
  return { a: { x: 0, y: top, w, h: ha }, b: { x: 0, y: top + ha, w, h: hh - ha }, lado: false };
}

/** Escala dato↔píxel dentro de una caja, con la misma cantidad de píxeles por unidad en los dos ejes. */
export function escalaCaja(w: number, h: number, c: Caja, xd: [number, number], yd: [number, number], pad = 14): Sc {
  const pw = Math.max(1, c.w - 2 * pad);
  const ph = Math.max(1, c.h - 2 * pad);
  const u = Math.max((xd[1] - xd[0]) / pw, (yd[1] - yd[0]) / ph);
  const cx = (xd[0] + xd[1]) / 2;
  const cy = (yd[0] + yd[1]) / 2;
  return makeScale(
    w,
    h,
    [cx - (u * pw) / 2, cx + (u * pw) / 2],
    [cy - (u * ph) / 2, cy + (u * ph) / 2],
    { L: c.x + pad, R: w - (c.x + c.w) + pad, T: c.y + pad, B: h - (c.y + c.h) + pad },
  );
}

/** Rótulo SVG con halo blanco, para leerlo sobre puntos y líneas. */
export function Rotulo({
  x,
  y,
  children,
  color = "#0a0a0a",
  anchor = "start",
  size = 12,
  weight = 600,
}: {
  x: number;
  y: number;
  children: string;
  color?: string;
  anchor?: "start" | "middle" | "end";
  size?: number;
  weight?: number;
}) {
  return (
    <text x={x} y={y} textAnchor={anchor} fontSize={size} fontWeight={weight} fill={color} stroke="#fff" strokeWidth={4} paintOrder="stroke" style={{ pointerEvents: "none" }}>
      {children}
    </text>
  );
}

/** Un grupo dibujado como mancha redondeada alrededor de sus puntos (en píxeles). */
export function Mancha({ pts, color, r = 13, opacity = 0.16 }: { pts: P[]; color: string; r?: number; opacity?: number }) {
  if (pts.length === 0) return null;
  if (pts.length === 1) return <circle cx={pts[0][0]} cy={pts[0][1]} r={r} fill={color} fillOpacity={opacity} />;
  const hull = envolvente(pts);
  const d = `M${hull.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join("L")}Z`;
  return <path d={d} fill={color} fillOpacity={opacity} stroke={color} strokeOpacity={opacity} strokeWidth={2 * r} strokeLinejoin="round" strokeLinecap="round" />;
}

/**
 * Dendrograma. `orient="v"`: hojas abajo y alturas hacia arriba; `"h"`: hojas a la izquierda y alturas hacia la derecha.
 * Muestra las primeras `hasta` uniones; las primeras `color` se pintan con el color de su grupo, el resto en gris.
 */
export function Dendrograma({
  u,
  n,
  x,
  labs,
  color,
  hasta,
  caja,
  hmax,
  orient = "v",
  grosor = 2,
  resalta = -1,
}: {
  u: Union[];
  n: number;
  x: number[];
  labs: number[];
  color: number;
  hasta?: number;
  caja: Caja;
  hmax: number;
  orient?: "v" | "h";
  grosor?: number;
  resalta?: number;
}) {
  const lim = hasta ?? u.length;
  const hoja = new Array<number>(2 * n - 1);
  for (let i = 0; i < n; i++) hoja[i] = i;
  u.forEach((m, s) => (hoja[n + s] = hoja[m.a]));
  const alt = (id: number) => (id < n ? 0 : u[id - n].h);
  const paso = n > 1 ? 1 / (n - 1) : 0;
  // posición a lo largo de las hojas (0..1) y de la altura (0..1)
  const P = (pos: number, hh: number): [number, number] =>
    orient === "v"
      ? [caja.x + pos * paso * caja.w, caja.y + caja.h - (hh / hmax) * caja.h]
      : [caja.x + (hh / hmax) * caja.w, caja.y + pos * paso * caja.h];
  return (
    <g aria-hidden>
      {u.slice(0, lim).map((m, s) => {
        const c = s < color ? colorDe(labs[hoja[n + s]]) : GRIS;
        const [ax, ay] = P(x[m.a], alt(m.a));
        const [bx, by] = P(x[m.b], alt(m.b));
        const [a2x, a2y] = P(x[m.a], m.h);
        const [b2x, b2y] = P(x[m.b], m.h);
        return (
          <path
            key={s}
            d={`M${ax},${ay}L${a2x},${a2y}L${b2x},${b2y}L${bx},${by}`}
            fill="none"
            stroke={c}
            strokeWidth={s === resalta ? grosor + 1.5 : grosor}
            strokeLinejoin="round"
          />
        );
      })}
    </g>
  );
}

/** Posición en píxeles de una altura `hh` del dendrograma dentro de su caja (eje de alturas). */
export const altPx = (caja: Caja, hh: number, hmax: number, orient: "v" | "h" = "v") =>
  orient === "v" ? caja.y + caja.h - (hh / hmax) * caja.h : caja.x + (hh / hmax) * caja.w;
/** Inversa de altPx. */
export const pxAlt = (caja: Caja, px: number, hmax: number, orient: "v" | "h" = "v") =>
  orient === "v" ? ((caja.y + caja.h - px) / caja.h) * hmax : ((px - caja.x) / caja.w) * hmax;

export const pct = (v: number) => `${(v * 100).toLocaleString("es-AR", { maximumFractionDigits: 0 })} %`;
