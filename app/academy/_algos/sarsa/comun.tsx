"use client";

/** Piezas propias de la lección de SARSA: colores de cada algoritmo y el rótulo del acantilado. */

import { CORAL, CYAN, fmt } from "@/app/academy/_kit";
import { centro, type Caja } from "../_rl-comun/graficos";
import { CLIFF } from "./datos";

export const COL_Q = CORAL;
export const COL_S = CYAN;

export const n1 = (v: number) => fmt(v, 1);

/** Rótulo blanco sobre la franja del acantilado. */
export function RotuloAcantilado({ k }: { k: Caja }) {
  if (k.cel < 16) return null;
  const [x1] = centro(CLIFF, k, 37);
  const [x2, y] = centro(CLIFF, k, 46);
  return (
    <text x={(x1 + x2) / 2} y={y + 4} textAnchor="middle" fontSize={Math.max(11, Math.min(13, k.cel * 0.4))} fontWeight={600} fill="#fff" aria-hidden>
      {k.cel * 10 >= 230 ? "acantilado: −100 y volvés al inicio" : "acantilado"}
    </text>
  );
}
