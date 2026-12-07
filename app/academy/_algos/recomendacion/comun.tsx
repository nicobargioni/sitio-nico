"use client";

/** Piezas gráficas compartidas por las escenas de recomendación. */

import type { KeyboardEvent, ReactNode } from "react";
import { makeScale, type Sc } from "@/app/academy/_kit";
import { GCOLOR, GENEROS } from "./math";

/** Recorta un texto para que entre en `px` píxeles (aprox. 0,55 em por carácter). */
export function recortar(t: string, px: number, font = 12) {
  const max = Math.max(3, Math.floor(px / (font * 0.56)));
  return t.length <= max ? t : `${t.slice(0, max - 1).trimEnd()}…`;
}

/** Grupo SVG que se comporta como botón (mouse, dedo y teclado). */
export function BotonSvg({ label, onClick, children, pressed }: { label: string; onClick: () => void; children: ReactNode; pressed?: boolean }) {
  return (
    <g
      role="button"
      tabIndex={0}
      aria-label={label}
      aria-pressed={pressed}
      className="rec-btn"
      style={{ cursor: "pointer" }}
      onClick={onClick}
      onKeyDown={(e: KeyboardEvent<SVGGElement>) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onClick();
        }
      }}
    >
      {children}
    </g>
  );
}

/** Estrella de cinco puntas centrada en (cx, cy). */
export function estrella(cx: number, cy: number, r: number) {
  const pts: string[] = [];
  for (let k = 0; k < 10; k++) {
    const a = -Math.PI / 2 + (k * Math.PI) / 5;
    const rr = k % 2 ? r * 0.45 : r;
    pts.push(`${(cx + rr * Math.cos(a)).toFixed(1)},${(cy + rr * Math.sin(a)).toFixed(1)}`);
  }
  return pts.join(" ");
}

/** Leyenda de géneros en HTML, para la barra de controles. */
export function Leyenda({ doc = false }: { doc?: boolean }) {
  return (
    <span className="ac-note" style={{ display: "inline-flex", gap: 10, flexWrap: "wrap" }}>
      {GENEROS.map((g, i) => (
        <span key={g} style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
          <span style={{ width: 9, height: 9, borderRadius: 9, background: GCOLOR[i], display: "inline-block" }} />
          {g}
        </span>
      ))}
      {doc && (
        <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
          <span style={{ width: 9, height: 9, borderRadius: 9, background: "#6b7280", display: "inline-block" }} />
          Documental
        </span>
      )}
    </span>
  );
}

/** Escala de color de una nota de 1 a 5: de gris claro a cian oscuro. */
export function colorNota(v: number) {
  const k = (v - 1) / 4;
  const a = [226, 232, 240];
  const b = [8, 145, 178];
  return `rgb(${a.map((x, i) => Math.round(x + (b[i] - x) * k)).join(",")})`;
}

export const pct = (v: number, d = 0) => `${(v * 100).toLocaleString("es-AR", { minimumFractionDigits: d, maximumFractionDigits: d })} %`;

/** Escala con la misma unidad en x y en y (los mapas de gustos no se deforman). */
export function escalaIgual(w: number, h: number, xd: [number, number], yd: [number, number], m: { L: number; R: number; T: number; B: number }): Sc {
  const pw = Math.max(1, w - m.L - m.R);
  const ph = Math.max(1, h - m.T - m.B);
  const u = Math.max((xd[1] - xd[0]) / pw, (yd[1] - yd[0]) / ph);
  const cx = (xd[0] + xd[1]) / 2;
  const cy = (yd[0] + yd[1]) / 2;
  return makeScale(w, h, [cx - (u * pw) / 2, cx + (u * pw) / 2], [cy - (u * ph) / 2, cy + (u * ph) / 2], m);
}
