"use client";

/** Piezas de dibujo de la lección de propagación: puntos teñidos por la tinta y aristas del grafo. */

import type { ReactNode } from "react";
import type { Sc } from "@/app/academy/_kit";
import type { Grafo, Pt } from "../_semi-comun/math";
import { tinta } from "./datos";

/** Puntos pintados con la tinta de F (n × 2). Las semillas, más grandes y con borde negro; `mal` con una cruz. */
export function PuntosTinta({ pts, s, F, semillas, mal, r = 4.6, satura = 5 }: { pts: Pt[]; s: Sc; F: Float64Array; semillas: Set<number>; mal?: Set<number>; r?: number; satura?: number }) {
  return (
    <g>
      {pts.map((p, i) => {
        const x = s.sx(p.x);
        const y = s.sy(p.y);
        const sem = semillas.has(i);
        return (
          <g key={i}>
            <circle cx={x} cy={y} r={sem ? r + 2.6 : r} fill={tinta(F[2 * i], F[2 * i + 1], satura)} stroke={sem ? "#0a0a0a" : "#fff"} strokeWidth={sem ? 2.2 : 1.1} />
            {mal?.has(i) && <path d={`M${x - 4},${y - 4}L${x + 4},${y + 4}M${x + 4},${y - 4}L${x - 4},${y + 4}`} stroke="#0a0a0a" strokeWidth={2} strokeLinecap="round" />}
          </g>
        );
      })}
    </g>
  );
}

/** Aristas del grafo. Con `F`, cada arista toma el color de la tinta promedio de sus puntas. `cruza` resalta las que unen clases distintas. */
export function Aristas({ pts, g, s, F, cruza = false, opacidad = 0.35 }: { pts: Pt[]; g: Grafo; s: Sc; F?: Float64Array; cruza?: boolean; opacidad?: number }) {
  const out: ReactNode[] = [];
  g.nb.forEach((l, i) =>
    l.forEach((j) => {
      if (j <= i) return;
      const malo = cruza && pts[i].c !== pts[j].c;
      const col = malo ? "#0a0a0a" : F ? tinta(F[2 * i] + F[2 * j], F[2 * i + 1] + F[2 * j + 1], 3) : "#9aa0a8";
      out.push(
        <line
          key={`${i}-${j}`}
          x1={s.sx(pts[i].x)}
          y1={s.sy(pts[i].y)}
          x2={s.sx(pts[j].x)}
          y2={s.sy(pts[j].y)}
          stroke={col}
          strokeWidth={malo ? 2 : 1}
          opacity={malo ? 0.9 : opacidad}
        />,
      );
    }),
  );
  return <g aria-hidden>{out}</g>;
}
