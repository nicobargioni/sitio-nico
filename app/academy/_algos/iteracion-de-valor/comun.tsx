"use client";

/** Piezas compartidas: la grilla (mapa con valores, flechas y camino) y la visibilidad para pausar animaciones. */

import { useEffect, useState, type ReactNode, type RefObject } from "react";
import { CORAL, CYAN, fmt, mix } from "@/app/academy/_kit";
import { RECOMPENSA, esTerminal, type Mapa } from "./math";

/** Geometría de la grilla dentro de un rectángulo: tamaño de celda y esquina. */
export function geo(m: Mapa, w: number, h: number, top: number, bottom = 12, pad = 12) {
  const cs = Math.floor(Math.min((w - pad * 2) / m.w, (h - top - bottom) / m.h, 86));
  const x0 = (w - cs * m.w) / 2;
  const y0 = top + (h - top - bottom - cs * m.h) / 2;
  return { cs, x0, y0, cx: (s: number) => x0 + (s % m.w) * cs + cs / 2, cy: (s: number) => y0 + Math.floor(s / m.w) * cs + cs / 2 };
}
export type Geo = ReturnType<typeof geo>;

const TXT_TERM: Record<string, string> = { G: "+1", g: "+0,4", P: "−1", H: "0" };

/** Color de fondo de una casilla libre según su valor (blanco en 0, cian hacia +1, coral hacia −1). */
export function colorValor(v: number) {
  if (v >= 0) return mix("#ffffff", "#7fd3e6", Math.min(1, v));
  return mix("#ffffff", "#f7a68a", Math.min(1, -v));
}

/** Flecha chica centrada en (x, y) apuntando en la dirección a (0 ↑, 1 →, 2 ↓, 3 ←). */
export function Flecha({ x, y, a, size, color = "#0a0a0a", opacity = 1 }: { x: number; y: number; a: number; size: number; color?: string; opacity?: number }) {
  const L = size * 0.42;
  const hw = size * 0.16;
  const d = `M${-L},0 L${L - hw * 1.4},0 M${L},0 L${L - hw * 1.6},${-hw} L${L - hw * 1.6},${hw} Z`;
  return <path d={d} transform={`translate(${x},${y}) rotate(${a * 90 - 90})`} stroke={color} strokeWidth={Math.max(1.6, size * 0.07)} fill={color} strokeLinecap="round" strokeLinejoin="round" opacity={opacity} />;
}

/**
 * Mapa en grilla. `V` pinta cada casilla con su valor (y el número si `nums`); `pol` dibuja flechas;
 * `camino` dibuja una línea por las casillas; `onCell` vuelve tocable cada casilla.
 */
export function Grilla({
  m,
  g,
  V,
  nums = false,
  pol,
  camino,
  agente,
  onCell,
  sel,
  inicio = true,
  children,
  etiquetaCelda = "Casilla",
}: {
  m: Mapa;
  g: Geo;
  V?: ArrayLike<number>;
  nums?: boolean;
  pol?: number[];
  camino?: number[];
  agente?: number;
  onCell?: (s: number) => void;
  sel?: number;
  inicio?: boolean;
  children?: ReactNode;
  etiquetaCelda?: string;
}) {
  const { cs, x0, y0 } = g;
  const fs = Math.max(11, Math.min(14, cs * 0.26));
  return (
    <g>
      {m.c.map((c, s) => {
        const x = x0 + (s % m.w) * cs;
        const y = y0 + Math.floor(s / m.w) * cs;
        const term = esTerminal(c);
        const fill =
          c === "#" ? "#3f444b" : c === "G" ? CYAN : c === "g" ? "#7fd3e6" : c === "P" ? CORAL : c === "H" ? "#1e3a5f" : V ? colorValor(V[s]) : "#fff";
        const body = (
          <>
            <rect x={x + 1} y={y + 1} width={cs - 2} height={cs - 2} rx={Math.min(8, cs * 0.14)} fill={fill} stroke={sel === s ? "#0a0a0a" : "rgba(10,10,15,.1)"} strokeWidth={sel === s ? 3 : 1} />
            {term && (
              <text x={x + cs / 2} y={y + cs / 2 + fs * 0.38} textAnchor="middle" fontSize={fs + 1} fontWeight={700} fill="#fff">
                {TXT_TERM[c] ?? fmt(RECOMPENSA[c], 1)}
              </text>
            )}
            {!term && c !== "#" && V && nums && (
              <text x={x + cs / 2} y={pol && pol[s] >= 0 ? y + cs * 0.3 : y + cs / 2 + fs * 0.38} textAnchor="middle" fontSize={fs} fontWeight={600} fill="#0a0a0a" style={{ fontVariantNumeric: "tabular-nums" }}>
                {fmt(V[s], 2)}
              </text>
            )}
            {pol && pol[s] >= 0 && <Flecha x={x + cs / 2} y={nums ? y + cs * 0.66 : y + cs / 2} a={pol[s]} size={nums ? cs * 0.62 : cs * 0.8} />}
            {inicio && s === m.inicio && !term && <rect x={x + 3} y={y + 3} width={cs - 6} height={cs - 6} rx={Math.min(6, cs * 0.1)} fill="none" stroke="#0a0a0a" strokeWidth={1.5} strokeDasharray="4 3" />}
          </>
        );
        return onCell ? (
          <g
            key={s}
            role="button"
            tabIndex={0}
            aria-label={`${etiquetaCelda} fila ${Math.floor(s / m.w) + 1}, columna ${(s % m.w) + 1}`}
            style={{ cursor: "pointer" }}
            onClick={() => onCell(s)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onCell(s);
              }
            }}
          >
            {body}
          </g>
        ) : (
          <g key={s}>{body}</g>
        );
      })}
      {camino && camino.length > 1 && (
        <polyline points={camino.map((s) => `${g.cx(s)},${g.cy(s)}`).join(" ")} fill="none" stroke="#0a0a0a" strokeWidth={3} strokeLinejoin="round" strokeLinecap="round" opacity={0.75} pointerEvents="none" />
      )}
      {agente !== undefined && agente >= 0 && (
        <g pointerEvents="none">
          <circle cx={g.cx(agente)} cy={g.cy(agente)} r={cs * 0.24} fill="#f5b700" stroke="#0a0a0a" strokeWidth={2.5} />
          <circle cx={g.cx(agente)} cy={g.cy(agente)} r={cs * 0.08} fill="#0a0a0a" />
        </g>
      )}
      {children}
    </g>
  );
}

/** true mientras el elemento está en pantalla y la pestaña visible (para pausar animaciones que no se ven). */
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
