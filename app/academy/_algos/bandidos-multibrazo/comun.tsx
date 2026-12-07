"use client";

/** Piezas compartidas: las cinco máquinas, la partida del lector (compartida entre escenas), curvas y visibilidad. */

import { useEffect, useState, useSyncExternalStore, type ReactNode, type RefObject } from "react";
import { CORAL, CYAN, fmt, type Sc } from "@/app/academy/_kit";
import { BUDGET, NAMES, PROBS, P_STAR, TAPE } from "./math";

/* ───────────── La partida del lector ───────────── */

export type Partida = { n: number[]; s: number[]; seq: number[]; regret: number; ultimo: number };
const VACIA: Partida = { n: PROBS.map(() => 0), s: PROBS.map(() => 0), seq: [], regret: 0, ultimo: -1 };
let partida = VACIA;
const subs = new Set<() => void>();
const emit = () => subs.forEach((f) => f());

export function usePartida() {
  return useSyncExternalStore(
    (cb) => {
      subs.add(cb);
      return () => subs.delete(cb);
    },
    () => partida,
    () => VACIA,
  );
}

/** El lector tira de la máquina i: el resultado sale de la cinta pregrabada de esa máquina. */
export function tirar(i: number) {
  if (partida.seq.length >= BUDGET) return;
  const k = partida.n[i];
  const premio = TAPE[i][k];
  const n = partida.n.slice();
  const s = partida.s.slice();
  n[i]++;
  s[i] += premio;
  partida = { n, s, seq: [...partida.seq, i], regret: partida.regret + (P_STAR - PROBS[i]), ultimo: premio };
  emit();
}

export function reiniciarPartida() {
  partida = VACIA;
  emit();
}

/** Juega las tiradas que falten repartiéndolas en forma pareja (para quien no quiere tocar 100 veces). */
export function completarPartida() {
  while (partida.seq.length < BUDGET) {
    const min = Math.min(...partida.n);
    tirar(partida.n.indexOf(min));
  }
}

/* ───────────── Máquinas ───────────── */

/**
 * Las cinco máquinas en fila. Cada una muestra cuántas veces se jugó, cuántos premios dio y la tasa estimada
 * (barra cian). `reveal` agrega la probabilidad real (raya coral). `extra(i)` dibuja algo encima de cada barra.
 */
export function Maquinas({
  w,
  h,
  top,
  n,
  s,
  q,
  ultima = -1,
  ultimoPremio = 0,
  reveal = false,
  onTirar,
  resaltar,
  extra,
}: {
  w: number;
  h: number;
  top: number;
  n: number[];
  s: number[];
  q?: number[];
  ultima?: number;
  ultimoPremio?: number;
  reveal?: boolean;
  onTirar?: (i: number) => void;
  resaltar?: number;
  extra?: (i: number, sc: (p: number) => number, x: number, bw: number) => ReactNode;
}) {
  const k = PROBS.length;
  const pad = 10;
  const colW = (w - pad * 2) / k;
  const bw = Math.min(64, colW - 12);
  const headH = Math.min(58, Math.max(44, h * 0.13));
  const barTop = top + headH + 18;
  const barBot = h - 54;
  const sc = (p: number) => barBot - p * (barBot - barTop);
  return (
    <g>
      {[0, 0.25, 0.5, 0.75, 1].map((p) => (
        <g key={p} aria-hidden>
          <line x1={pad} x2={w - pad} y1={sc(p)} y2={sc(p)} stroke="rgba(10,10,15,.07)" />
          <text x={pad + 2} y={sc(p) - 3} fontSize={11} fill="var(--muted)">
            {fmt(p * 100, 0)}%
          </text>
        </g>
      ))}
      {PROBS.map((p, i) => {
        const cx = pad + colW * (i + 0.5);
        const x = cx - bw / 2;
        const est = q ? q[i] : n[i] ? s[i] / n[i] : 0;
        const activa = ultima === i;
        const destacada = resaltar === i;
        const body = (
          <>
            <rect x={x} y={top} width={bw} height={headH} rx={10} fill={activa ? (ultimoPremio ? CYAN : "#3f444b") : "#0b1117"} stroke={destacada ? CORAL : "none"} strokeWidth={3} />
            <text x={cx} y={top + headH * 0.45} textAnchor="middle" fontSize={17} fontWeight={700} fill="#fff">
              {NAMES[i]}
            </text>
            <text x={cx} y={top + headH * 0.8} textAnchor="middle" fontSize={11} fill="rgba(255,255,255,.8)">
              {activa ? (ultimoPremio ? "¡premio!" : "nada") : onTirar ? "tirar" : ""}
            </text>
          </>
        );
        return (
          <g key={i}>
            {onTirar ? (
              <g
                role="button"
                tabIndex={0}
                aria-label={`Tirar de la máquina ${NAMES[i]}`}
                style={{ cursor: "pointer" }}
                onClick={() => onTirar(i)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onTirar(i);
                  }
                }}
              >
                {body}
              </g>
            ) : (
              body
            )}
            <rect x={x + bw * 0.2} y={sc(est)} width={bw * 0.6} height={Math.max(0, barBot - sc(est))} rx={3} fill={CYAN} opacity={n[i] ? 0.85 : 0.15} />
            {extra?.(i, sc, x, bw)}
            {reveal && (
              <g>
                <line x1={x} x2={x + bw} y1={sc(p)} y2={sc(p)} stroke={CORAL} strokeWidth={3} />
                <text x={cx} y={sc(p) - 5} textAnchor="middle" fontSize={11.5} fontWeight={700} fill={CORAL} stroke="#fff" strokeWidth={3} paintOrder="stroke">
                  {fmt(p * 100, 0)}%
                </text>
              </g>
            )}
            <text x={cx} y={barBot + 16} textAnchor="middle" fontSize={12} fontWeight={600} fill="var(--fg)">
              {n[i] ? `${fmt(est * 100, 0)}%` : "—"}
            </text>
            <text x={cx} y={barBot + 30} textAnchor="middle" fontSize={11} fill="var(--muted)">
              {s[i]}/{n[i]}
            </text>
          </g>
        );
      })}
      <text x={w / 2} y={h - 8} textAnchor="middle" fontSize={11.5} fill="var(--muted)">
        premios/tiradas · barra cian: tasa estimada{reveal ? " · raya coral: la real" : ""}
      </text>
    </g>
  );
}

/* ───────────── Curvas ───────────── */

/** Polilínea de una serie de valores repartidos a lo ancho de [0, T]. */
export function Serie({ s, data, T, color, width = 2.4, dash, opacity = 1 }: { s: Sc; data: number[]; T: number; color: string; width?: number; dash?: string; opacity?: number }) {
  const n = data.length - 1;
  const pts = data.map((v, i) => `${s.sx((i / n) * T)},${s.sy(v)}`).join(" ");
  return <polyline points={pts} fill="none" stroke={color} strokeWidth={width} strokeDasharray={dash} strokeLinejoin="round" opacity={opacity} />;
}

/** true mientras el elemento está en pantalla y la pestaña visible (para pausar simulaciones que no se ven). */
export function useVisible(ref: RefObject<HTMLElement | null>) {
  const [vis, setVis] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let enPantalla = false;
    const io = new IntersectionObserver(
      ([e]) => {
        enPantalla = e.isIntersecting;
        setVis(enPantalla && !document.hidden);
      },
      { threshold: 0.05 },
    );
    io.observe(el);
    const onVis = () => setVis(enPantalla && !document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [ref]);
  return vis;
}

export const COLOR_POL = { codicioso: "#9aa0a8", epsilon: "#7c3aed", ucb: CORAL, thompson: CYAN, vos: "#0a0a0a" } as const;
export const NOMBRE_POL = { codicioso: "Codicioso", epsilon: "ε-greedy", ucb: "UCB", thompson: "Thompson", vos: "Vos" } as const;
