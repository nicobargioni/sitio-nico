"use client";

/** Piezas compartidas por las escenas: grilla de tickets, selector compacto y formato de porcentajes. */

import { MR, fmt } from "@/app/academy/_kit";
import type { Ticket } from "./math";

export const GRIS = "#c9ced6";
export const pct = (v: number, d = 0) => `${fmt(100 * v, d)} %`;

/** Desplegable compacto con el estilo de los botones del kit (ocupa una sola línea en celular). */
export function Sel({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: number;
  options: { v: number; t: string }[];
  onChange: (v: number) => void;
}) {
  return (
    <label className="ac-sl" style={{ flex: "0 1 auto" }}>
      <span>{label}</span>
      <select
        className="ac-btn"
        style={{ paddingRight: 8, maxWidth: 190, textOverflow: "ellipsis" }}
        value={value}
        onChange={(e) => onChange(+e.target.value)}
      >
        {options.map((o) => (
          <option key={o.v} value={o.v}>
            {o.t}
          </option>
        ))}
      </select>
    </label>
  );
}

/** 200 tickets en una grilla de 20 × 10; `paint` decide color y opacidad de cada uno. */
export function Grilla({
  w,
  h,
  tickets,
  paint,
  bottom = 12,
}: {
  w: number;
  h: number;
  tickets: Ticket[];
  paint: (t: Ticket) => { fill: string; op: number };
  bottom?: number;
}) {
  const cols = 20;
  const rows = Math.ceil(tickets.length / cols);
  const top = MR.T;
  const cell = Math.max(4, Math.min((w - 24) / cols, (h - top - bottom) / rows));
  const x0 = (w - cell * cols) / 2;
  return (
    <g>
      {tickets.map((t, i) => {
        const { fill, op } = paint(t);
        return (
          <rect
            key={i}
            x={x0 + (i % cols) * cell + 1.5}
            y={top + Math.floor(i / cols) * cell + 1.5}
            width={cell - 3}
            height={cell - 3}
            rx={2.5}
            fill={fill}
            opacity={op}
            style={{ transition: "opacity .3s, fill .3s" }}
          />
        );
      })}
    </g>
  );
}
