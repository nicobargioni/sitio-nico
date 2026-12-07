"use client";

/** Piezas propias de la lección de Q-Learning: el panel con la regla de actualización y sus números. */

import type { CSSProperties } from "react";
import { fmt } from "@/app/academy/_kit";
import { ACCIONES, type Transicion } from "../_rl-comun/mundos";

export const pct = (v: number) => `${fmt(v * 100, 0)} %`;

const n2 = (v: number) => fmt(v, 2);

/** Ubicación legible de una casilla del lago (fila y columna desde 1). */
export const casilla = (s: number, cols = 4) => `(${Math.floor(s / cols) + 1}, ${(s % cols) + 1})`;

/** La regla de Q-Learning con los números de la última transición. */
export function PanelRegla({ t, alpha, gamma, compacto = false }: { t: Transicion | null; alpha: number; gamma: number; compacto?: boolean }) {
  const caja: CSSProperties = {
    position: "absolute",
    left: 10,
    right: 10,
    bottom: 8,
    background: "rgba(255,255,255,.96)",
    border: "1px solid var(--border)",
    borderRadius: 10,
    padding: compacto ? "6px 10px" : "8px 12px",
    font: "500 12.5px/1.45 var(--font-geist-mono),monospace",
    color: "var(--fg)",
    overflowX: "auto",
    whiteSpace: "nowrap",
  };
  if (!t)
    return (
      <div style={caja}>
        <div style={{ color: "var(--muted)" }}>Q(s,a) ← Q(s,a) + α·(r + γ·máx Q(s′,·) − Q(s,a))</div>
        <div style={{ color: "var(--muted)" }}>Tocá «Paso» para ver la cuenta con números.</div>
      </div>
    );
  const fut = t.fin ? "0 (terminó)" : n2(t.maxSig);
  return (
    <div style={caja} aria-live="polite">
      {!compacto && (
        <div style={{ color: "var(--muted)" }}>
          {casilla(t.s)} {ACCIONES[t.a]}
          {t.real !== t.a ? ` (resbaló: ${ACCIONES[t.real]})` : ""} → {casilla(t.s2)}, r = {fmt(t.r, 0)}
          {t.explora ? " · exploró" : ""}
        </div>
      )}
      <div>
        Q ← {n2(t.viejo)} + {fmt(alpha, 2)}·({fmt(t.r, 0)} + {fmt(gamma, 2)}·{fut} − {n2(t.viejo)}) ={" "}
        <b style={{ color: t.nuevo > t.viejo + 1e-9 ? "var(--cyan)" : t.nuevo < t.viejo - 1e-9 ? "var(--coral)" : "var(--fg)" }}>{fmt(t.nuevo, 3)}</b>
      </div>
    </div>
  );
}
