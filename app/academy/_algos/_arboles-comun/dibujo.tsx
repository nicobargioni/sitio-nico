"use client";

/** Piezas de SVG compartidas por la trilogía de árboles: puntos por clase, mapas de regiones y el dibujo del árbol. */

import { CORAL, CYAN, fmt, mix, type Sc } from "@/app/academy/_kit";
import { layoutArbol, regiones, type Dato, type Nodo } from "./arbol";

/** Color de una probabilidad de clase 1: coral (0) → gris → cian (1). */
export const colorClase = (p: number) => mix(CORAL, CYAN, Math.max(0, Math.min(1, p)));

/** Camino SVG por una lista de puntos en coordenadas de datos. */
export function linea(pts: [number, number][], s: Sc) {
  return pts.map(([x, y], i) => `${i ? "L" : "M"}${s.sx(x).toFixed(1)},${s.sy(y).toFixed(1)}`).join("");
}

/** Recorte al área de dibujo de una escala. */
export function Clip({ id, s }: { id: string; s: Sc }) {
  return (
    <defs>
      <clipPath id={id}>
        <rect x={s.L} y={s.T} width={Math.max(0, s.w - s.L - s.R)} height={Math.max(0, s.h - s.T - s.B)} />
      </clipPath>
    </defs>
  );
}

export function Puntos({
  ds,
  s,
  r = 5,
  hueco = false,
  tam,
  opacidad = 1,
  fx = 0,
  fy = 1,
}: {
  ds: Dato[];
  s: Sc;
  r?: number;
  /** Puntos huecos (casos de test). */
  hueco?: boolean;
  /** Radio por punto (opcional), por ejemplo según cuántas veces salió en el sorteo. */
  tam?: number[];
  opacidad?: number;
  fx?: number;
  fy?: number;
}) {
  return (
    <g opacity={opacidad}>
      {ds.map((d, i) => {
        const col = d.c ? CYAN : CORAL;
        const rr = tam ? tam[i] : r;
        if (rr <= 0) return null;
        return (
          <circle
            key={i}
            cx={s.sx(d.f[fx])}
            cy={s.sy(d.f[fy])}
            r={rr}
            fill={hueco ? "#fff" : col}
            stroke={hueco ? col : "#fff"}
            strokeWidth={hueco ? 1.6 : 1.2}
          />
        );
      })}
    </g>
  );
}

/** Rectángulos de las hojas de un árbol de dos variables, pintados según lo que predice cada hoja. */
export function MapaRegiones({
  t,
  s,
  b,
  alfa = 0.24,
  marcada,
  onPick,
}: {
  t: Nodo;
  s: Sc;
  b: [number, number, number, number];
  alfa?: number;
  marcada?: number;
  onPick?: (id: number) => void;
}) {
  return (
    <g>
      {regiones(t, b).map((rg) => {
        const x = s.sx(rg.x0);
        const y = s.sy(rg.y1);
        const w = Math.max(0, s.sx(rg.x1) - x);
        const h = Math.max(0, s.sy(rg.y0) - y);
        const on = marcada === rg.id;
        return (
          <rect
            key={rg.id}
            x={x}
            y={y}
            width={w}
            height={h}
            fill={colorClase(rg.value)}
            fillOpacity={on ? alfa + 0.22 : alfa}
            stroke={on ? "#0a0a0a" : "#fff"}
            strokeWidth={on ? 2 : 1}
            onClick={onPick ? () => onPick(rg.id) : undefined}
            style={onPick ? { cursor: "pointer" } : undefined}
          />
        );
      })}
    </g>
  );
}

/** Valores de un predictor en una grilla nx × ny sobre la caja b (para mapas de bosques y boosting). */
export function grilla(pred: (f: number[]) => number, b: [number, number, number, number], nx: number, ny: number) {
  const out: number[] = [];
  for (let j = 0; j < ny; j++)
    for (let i = 0; i < nx; i++) out.push(pred([b[0] + ((i + 0.5) / nx) * (b[1] - b[0]), b[2] + ((j + 0.5) / ny) * (b[3] - b[2])]));
  return out;
}

export function MapaGrilla({ v, nx, ny, s, b, alfa = 0.3 }: { v: number[]; nx: number; ny: number; s: Sc; b: [number, number, number, number]; alfa?: number }) {
  const cw = (s.sx(b[1]) - s.sx(b[0])) / nx;
  const ch = (s.sy(b[2]) - s.sy(b[3])) / ny;
  return (
    <g>
      {v.map((p, k) => {
        const i = k % nx;
        const j = Math.floor(k / nx);
        const x0 = Math.round(s.sx(b[0]) + i * cw);
        const x1 = Math.round(s.sx(b[0]) + (i + 1) * cw);
        const y1 = Math.round(s.sy(b[2]) - j * ch);
        const y0 = Math.round(s.sy(b[2]) - (j + 1) * ch);
        return <rect key={k} x={x0} y={y0} width={x1 - x0} height={y1 - y0} shapeRendering="crispEdges" fill={colorClase(p)} fillOpacity={alfa * (0.35 + 1.3 * Math.abs(p - 0.5))} />;
      })}
    </g>
  );
}

/** Contorno de la frontera p = 0,5 de una grilla (segmentos entre celdas de distinto lado). */
export function FronteraGrilla({ v, nx, ny, s, b, color = "#0a0a0a", ancho = 2, opacidad = 1 }: { v: number[]; nx: number; ny: number; s: Sc; b: [number, number, number, number]; color?: string; ancho?: number; opacidad?: number }) {
  const cw = (s.sx(b[1]) - s.sx(b[0])) / nx;
  const ch = (s.sy(b[2]) - s.sy(b[3])) / ny;
  const X0 = s.sx(b[0]);
  const Y0 = s.sy(b[2]);
  let d = "";
  const side = (i: number, j: number) => v[j * nx + i] >= 0.5;
  for (let j = 0; j < ny; j++)
    for (let i = 0; i < nx; i++) {
      if (i < nx - 1 && side(i, j) !== side(i + 1, j)) d += `M${(X0 + (i + 1) * cw).toFixed(1)},${(Y0 - j * ch).toFixed(1)}v${(-ch).toFixed(1)}`;
      if (j < ny - 1 && side(i, j) !== side(i, j + 1)) d += `M${(X0 + i * cw).toFixed(1)},${(Y0 - (j + 1) * ch).toFixed(1)}h${cw.toFixed(1)}`;
    }
  return <path d={d} fill="none" stroke={color} strokeWidth={ancho} strokeOpacity={opacidad} strokeLinecap="round" />;
}

/**
 * Dibujo del árbol en la caja (x, y, w, h). Con lugar, cada nodo interno muestra su pregunta y cada hoja su
 * respuesta; si no entra, quedan círculos. `marcados` resalta un camino; `onPick` hace tocables las hojas.
 */
export function ArbolSVG({
  t,
  x,
  y,
  w,
  h,
  pregunta,
  hojaTxt,
  hojaCorta,
  colorHoja = (n) => colorClase(n.value),
  marcados,
  onPick,
  siNo = true,
}: {
  t: Nodo;
  x: number;
  y: number;
  w: number;
  h: number;
  pregunta: (n: Nodo) => string;
  hojaTxt?: (n: Nodo) => string;
  /** Versión corta del rótulo de la hoja, para cuando el largo no entra. */
  hojaCorta?: (n: Nodo) => string;
  colorHoja?: (n: Nodo) => string;
  marcados?: Set<number>;
  onPick?: (n: Nodo) => void;
  siNo?: boolean;
}) {
  const { items, prof } = layoutArbol(t);
  const nh = items.filter((it) => !it.nodo.left).length;
  const perLeaf = w / Math.max(1, nh);
  const dy = prof ? (h - 36) / prof : 0;
  const px = (it: { x: number }) => x + it.x * w;
  const py = (it: { y: number }) => y + 16 + it.y * dy;
  const tw = (n: Nodo) => pregunta(n).length * 6.7 + 14;
  // Las preguntas entran si, en cada nivel, dos nodos internos vecinos no se pisan.
  const showQ =
    prof <= 5 &&
    Array.from({ length: prof }, (_, d) => items.filter((it) => it.y === d && it.nodo.left).sort((a, b) => a.x - b.x)).every((lvl) =>
      lvl.every((it, i) => i === 0 || (it.x - lvl[i - 1].x) * w >= (tw(it.nodo) + tw(lvl[i - 1].nodo)) / 2 + 6),
    );
  const showLeaf = perLeaf >= 30 && prof <= 5;
  const hasHi = !!marcados && marcados.size > 0;
  const cabe = (txt: string) => txt.length * 6.7 <= perLeaf - 4;
  const leafLabel = (n: Nodo) => {
    if (!hojaTxt) return "";
    const largo = hojaTxt(n);
    if (cabe(largo)) return largo;
    const corto = hojaCorta ? hojaCorta(n) : "";
    return corto && cabe(corto) ? corto : "";
  };
  return (
    <g>
      {items.map((it) =>
        it.padre ? (
          <line
            key={`e${it.nodo.id}`}
            x1={px(it.padre)}
            y1={py(it.padre)}
            x2={px(it)}
            y2={py(it)}
            stroke={hasHi && marcados!.has(it.nodo.id) ? "#0a0a0a" : "rgba(10,10,15,.28)"}
            strokeWidth={hasHi && marcados!.has(it.nodo.id) ? 2.6 : 1.4}
          />
        ) : null,
      )}
      {siNo && showQ && t.left && t.right && (
        <>
          <text x={(px(items[0]) + px(items.find((i) => i.nodo === t.left)!)) / 2 - 6} y={py(items[0]) + dy / 2 + 2} textAnchor="end" fontSize={11} fill="var(--muted)">
            sí
          </text>
          <text x={(px(items[0]) + px(items.find((i) => i.nodo === t.right)!)) / 2 + 6} y={py(items[0]) + dy / 2 + 2} fontSize={11} fill="var(--muted)">
            no
          </text>
        </>
      )}
      {items.map((it) => {
        const n = it.nodo;
        const cx = px(it);
        const cy = py(it);
        const on = hasHi && marcados!.has(n.id);
        const dim = hasHi && !on ? 0.45 : 1;
        if (n.left) {
          if (!showQ) return <circle key={n.id} cx={cx} cy={cy} r={4} fill="#fff" stroke="#0a0a0a" strokeWidth={1.4} opacity={dim} />;
          const q = pregunta(n);
          const qw = tw(n);
          const qx = Math.min(Math.max(cx, x + qw / 2), x + w - qw / 2);
          return (
            <g key={n.id} opacity={dim}>
              <rect x={qx - qw / 2} y={cy - 11} width={qw} height={22} rx={6} fill={on ? "#0a0a0a" : "#fff"} stroke="#0a0a0a" strokeWidth={1.2} />
              <text x={qx} y={cy + 4} textAnchor="middle" fontSize={11.5} fontWeight={600} fill={on ? "#fff" : "#0a0a0a"} fontFamily="var(--font-geist-mono),monospace">
                {q}
              </text>
            </g>
          );
        }
        const r = showLeaf ? 9 : Math.max(3, Math.min(7, perLeaf / 3));
        return (
          <g key={n.id} opacity={dim} onClick={onPick ? () => onPick(n) : undefined} style={onPick ? { cursor: "pointer" } : undefined}>
            <circle cx={cx} cy={cy} r={r} fill={colorHoja(n)} stroke={on ? "#0a0a0a" : "#fff"} strokeWidth={on ? 2.4 : 1.4} />
            {showLeaf && hojaTxt && leafLabel(n) && (
              <text x={cx} y={cy + 23} textAnchor="middle" fontSize={11} fill="var(--fg)" fontFamily="var(--font-geist-mono),monospace">
                {leafLabel(n)}
              </text>
            )}
          </g>
        );
      })}
    </g>
  );
}

/** "62 %" a partir de 0,62. */
export const pct = (v: number, d = 0) => `${fmt(100 * v, d)} %`;
