"use client";

/** Piezas compartidas de la lección: dibujo de grafos dirigidos con nodos tocables y formato de porcentajes. */

import type { KeyboardEvent, ReactNode } from "react";
import { CORAL, CYAN, fmt } from "@/app/academy/_kit";
import type { Arista, Nodo } from "./math";

export const pct = (v: number, d = 1) => `${fmt(v * 100, d)} %`;

/** Márgenes del grafo dentro del escenario (arriba deja lugar a la lectura flotante). */
export const MG = { L: 44, R: 44, T: 92, B: 34 };

export type Esc = { px: (x: number) => number; py: (y: number) => number; w: number; h: number };

export function escala(w: number, h: number, m = MG): Esc {
  const pw = Math.max(1, w - m.L - m.R);
  const ph = Math.max(1, h - m.T - m.B);
  return { px: (x) => m.L + x * pw, py: (y) => m.T + y * ph, w, h };
}

/** Radio de un nodo según su puntaje (área proporcional), acotado para que entre en celular. */
export function radioPR(v: number, n: number, w: number, h: number) {
  const base = Math.max(11, Math.min(22, Math.min(w, h) / 16));
  const k = Math.sqrt(Math.max(v, 0) * n);
  return Math.max(6, Math.min(base * 2.1, base * k));
}

export type EstiloArista = { stroke?: string; width?: number; dash?: string; opacity?: number; label?: string };

export function GrafoSvg({
  e,
  nodos,
  aristas,
  radio,
  fill = () => "#fff",
  stroke = () => "#0a0a0a",
  etiqueta = (i) => nodos[i].label,
  sub,
  estilo,
  onNodo,
  extra,
}: {
  e: Esc;
  nodos: Nodo[];
  aristas: Arista[];
  radio: (i: number) => number;
  fill?: (i: number) => string;
  stroke?: (i: number) => string;
  etiqueta?: (i: number) => string;
  sub?: (i: number) => string | null;
  estilo?: (k: number, a: Arista) => EstiloArista;
  onNodo?: (i: number) => void;
  extra?: ReactNode;
}) {
  const set = new Set(aristas.map(([a, b]) => `${a}-${b}`));
  return (
    <g>
      <g aria-hidden>
        {aristas.map(([a, b], k) => {
          if (a === b) return null;
          const st = estilo?.(k, [a, b]) ?? {};
          const x1 = e.px(nodos[a].x);
          const y1 = e.py(nodos[a].y);
          const x2 = e.px(nodos[b].x);
          const y2 = e.py(nodos[b].y);
          const dx = x2 - x1;
          const dy = y2 - y1;
          const L = Math.hypot(dx, dy) || 1;
          // Si hay enlace de ida y vuelta, cada uno se curva hacia su lado.
          const curva = set.has(`${b}-${a}`) ? Math.min(26, L * 0.14) : 0;
          const nx = -dy / L;
          const ny = dx / L;
          const cx = (x1 + x2) / 2 + nx * curva;
          const cy = (y1 + y2) / 2 + ny * curva;
          const ra = radio(a);
          const rb = radio(b) + 3;
          // Recorte aproximado sobre la cuerda hacia el punto de control.
          const ux1 = cx - x1;
          const uy1 = cy - y1;
          const l1 = Math.hypot(ux1, uy1) || 1;
          const sx = x1 + (ux1 / l1) * ra;
          const sy = y1 + (uy1 / l1) * ra;
          const ux2 = x2 - cx;
          const uy2 = y2 - cy;
          const l2 = Math.hypot(ux2, uy2) || 1;
          const ex = x2 - (ux2 / l2) * rb;
          const ey = y2 - (uy2 / l2) * rb;
          const col = st.stroke ?? "rgba(10,10,15,.32)";
          const ah = 8;
          const ax = ux2 / l2;
          const ay = uy2 / l2;
          const p1 = `${ex},${ey}`;
          const p2 = `${ex - ax * ah - ay * ah * 0.55},${ey - ay * ah + ax * ah * 0.55}`;
          const p3 = `${ex - ax * ah + ay * ah * 0.55},${ey - ay * ah - ax * ah * 0.55}`;
          return (
            <g key={`${a}-${b}-${k}`} opacity={st.opacity ?? 1}>
              <path d={`M${sx},${sy} Q${cx},${cy} ${ex - ax * 4},${ey - ay * 4}`} fill="none" stroke={col} strokeWidth={st.width ?? 1.6} strokeDasharray={st.dash} />
              <polygon points={`${p1} ${p2} ${p3}`} fill={col} />
              {st.label && (
                <text x={cx} y={cy - 4} textAnchor="middle" fontSize={11.5} fontWeight={700} fill={col} stroke="#fff" strokeWidth={3} paintOrder="stroke">
                  {st.label}
                </text>
              )}
            </g>
          );
        })}
      </g>
      {extra}
      {nodos.map((n, i) => {
        const x = e.px(n.x);
        const y = e.py(n.y);
        const r = radio(i);
        const lab = etiqueta(i);
        const s2 = sub?.(i);
        const abajo = n.y < 0.95;
        const ty = abajo ? y + r + 13 : y - r - (s2 ? 19 : 6);
        const cuerpo = (
          <>
            <circle cx={x} cy={y} r={Math.max(r, onNodo ? 22 : 0)} fill="transparent" />
            <circle cx={x} cy={y} r={r} fill={fill(i)} stroke={stroke(i)} strokeWidth={2} />
            {lab && (
              <text x={x} y={ty} textAnchor="middle" fontSize={12} fontWeight={600} fill="#0a0a0a" stroke="#fff" strokeWidth={3.5} paintOrder="stroke">
                {lab}
              </text>
            )}
            {s2 && (
              <text x={x} y={ty + 13.5} textAnchor="middle" fontSize={11.5} fontWeight={600} fill="#5b6470" stroke="#fff" strokeWidth={3} paintOrder="stroke" fontFamily="var(--font-geist-mono),monospace">
                {s2}
              </text>
            )}
          </>
        );
        if (!onNodo) return <g key={i}>{cuerpo}</g>;
        return (
          <g
            key={i}
            role="button"
            tabIndex={0}
            aria-label={`Página ${lab || i + 1}`}
            className="pr-nodo"
            style={{ cursor: "pointer", outline: "none" }}
            onClick={() => onNodo(i)}
            onKeyDown={(ev: KeyboardEvent<SVGGElement>) => {
              if (ev.key === "Enter" || ev.key === " ") {
                ev.preventDefault();
                onNodo(i);
              }
            }}
          >
            {cuerpo}
          </g>
        );
      })}
    </g>
  );
}

/** Colores de relleno por intensidad de PageRank (de blanco a cian). */
export function tinta(v: number, max: number) {
  const k = max > 0 ? Math.min(1, v / max) : 0;
  const a = [255, 255, 255];
  const b = [8, 145, 178];
  return `rgb(${a.map((x, i) => Math.round(x + (b[i] - x) * k * 0.85)).join(",")})`;
}

export { CORAL, CYAN };

/** Estilo de foco visible para los nodos tocables (se inyecta una vez por lección). */
export const CSS_PR = `.pr-nodo:focus-visible circle:nth-child(2){stroke:${CYAN};stroke-width:4}`;
