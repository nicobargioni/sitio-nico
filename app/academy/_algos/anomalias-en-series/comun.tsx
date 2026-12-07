"use client";

/** Piezas de dibujo propias de la lección: puntos de la serie del medio con alarmas y anillos de anomalías reales. */

import { fmt, type Sc } from "@/app/academy/_kit";
import { MED_START } from "../_series-comun/datos";
import { fechaCorta, DIAS } from "../_series-comun/math";

export const YD_MED: [number, number] = [40, 240];
export const YT_MED = [50, 100, 150, 200];
export const YL_MED = "Visitas desde Google (miles)";
export const milesTxt = (v: number) => `${fmt(v, 0)} mil`;
export const pctTxt = (v: number, d = 0) => `${v > 0 ? "+" : ""}${fmt(100 * v, d)} %`;
export const diaTxt = (i: number, start = MED_START) => `${DIAS[new Date(Date.parse(start + "T00:00:00Z") + i * 864e5).getUTCDay()]} ${fechaCorta(start, i)}`;

/** Puntos de la serie: grises chicos; con alarma, coral grande; anillo cian en las anomalías reales (si `anillos`). */
export function Puntos({
  s,
  y,
  x0 = 0,
  alarmas,
  anillos,
  r = 2.4,
  desde = -Infinity,
  hasta = Infinity,
}: {
  s: Sc;
  y: number[];
  x0?: number;
  alarmas?: Set<number>;
  anillos?: Set<number>;
  r?: number;
  desde?: number;
  hasta?: number;
}) {
  return (
    <g>
      {y.map((v, k) => {
        const i = x0 + k;
        if (i < desde || i > hasta || !Number.isFinite(v)) return null;
        const al = alarmas?.has(i);
        return (
          <g key={i}>
            {anillos?.has(i) && <circle cx={s.sx(i)} cy={s.sy(v)} r={r + 6} fill="none" stroke="var(--cyan)" strokeWidth={2.2} />}
            <circle cx={s.sx(i)} cy={s.sy(v)} r={al ? r + 2.4 : r} fill={al ? "var(--coral)" : "#0a0a0a"} stroke="#fff" strokeWidth={al ? 1.4 : 0.8} />
          </g>
        );
      })}
    </g>
  );
}

/** Leyenda chica arriba a la derecha. */
export function Leyenda({ s, items }: { s: Sc; items: { color: string; txt: string; anillo?: boolean }[] }) {
  const x = s.w - s.R - 8;
  return (
    <g aria-hidden>
      {items.map((it, k) => (
        <g key={it.txt} transform={`translate(${x},${s.T + 12 + k * 17})`}>
          <text x={-14} y={4} textAnchor="end" fontSize={11.5} fill="var(--muted)">
            {it.txt}
          </text>
          {it.anillo ? (
            <circle cx={-5} cy={0} r={5} fill="none" stroke={it.color} strokeWidth={2} />
          ) : (
            <circle cx={-5} cy={0} r={4.5} fill={it.color} />
          )}
        </g>
      ))}
    </g>
  );
}
