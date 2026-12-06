import { rng } from "@/app/academy/_kit/util";

/* ═══════════════ Datos ilustrativos: compras de una noche en una billetera virtual ═══════════════ */

export type P = { x: number; y: number; raro?: boolean };

/** Rango de los ejes: hora del día (0 a 24) y monto en miles de pesos (0 a 120). */
export const XR: [number, number] = [0, 24];
export const YR: [number, number] = [0, 120];

/** Las 8 compras raras que plantamos a mano (el lector no sabe cuáles son). */
const RARAS: [number, number][] = [
  [3.5, 92],
  [4.3, 22],
  [13.2, 80],
  [21.3, 106],
  [9.2, 56],
  [16.6, 62],
  [1.2, 38],
  [17.5, 4],
];

function nube(r: ReturnType<typeof rng>, n: number, mx: number, sx: number, my: number, sy: number): P[] {
  const out: P[] = [];
  while (out.length < n) {
    const x = mx + sx * r.gauss();
    const y = my + sy * r.gauss();
    if (x > 0.2 && x < 23.8 && y > 0.5 && y < 118) out.push({ x, y });
  }
  return out;
}

function compras(): P[] {
  const r = rng(2008);
  const pts = [
    ...nube(r, 60, 8.6, 0.7, 6, 2.2), // café de la mañana
    ...nube(r, 110, 13, 0.9, 13, 4), // almuerzo
    ...nube(r, 150, 20.2, 1.3, 30, 8), // súper y delivery a la noche
    ...RARAS.map(([x, y]) => ({ x, y, raro: true })),
  ];
  // mezclar para que las raras no queden al final
  for (let i = pts.length - 1; i > 0; i--) {
    const j = Math.floor(r.next() * (i + 1));
    [pts[i], pts[j]] = [pts[j], pts[i]];
  }
  return pts;
}

export const COMPRAS = compras();
export const N_RARAS = RARAS.length;
/** Índices fijos para el juego de cortar: una compra rara y una común del almuerzo. */
export const I_RARA = COMPRAS.findIndex((p) => p.raro && p.x === 3.5);
export const I_COMUN = (() => {
  let best = 0;
  let bd = Infinity;
  COMPRAS.forEach((p, i) => {
    const d = (p.x - 13) ** 2 + ((p.y - 13) / 4) ** 2;
    if (!p.raro && d < bd) {
      bd = d;
      best = i;
    }
  });
  return best;
})();

/** Anillo de fraude: 24 compras casi idénticas de madrugada (para mostrar el enmascaramiento). */
export const ANILLO: P[] = (() => {
  const r = rng(77);
  return Array.from({ length: 24 }, () => ({ x: 3 + 0.25 * r.gauss(), y: 70 + 1.5 * r.gauss(), raro: true }));
})();

/** Datos en diagonal (dos montos que suben juntos) con un punto fuera de la diagonal pero dentro del rango de cada eje. */
export const DIAGONAL: P[] = (() => {
  const r = rng(31);
  const out: P[] = [];
  for (let i = 0; i < 300; i++) {
    const t = r.next() * 20 + 2;
    out.push({ x: t, y: t * 5 + 6 * r.gauss() });
  }
  out.push({ x: 6, y: 95, raro: true });
  return out;
})();

/* ═══════════════ Isolation Forest de verdad ═══════════════ */

const EULER = 0.5772156649;
const harm = (i: number) => Math.log(i) + EULER;

/** c(n): largo promedio del camino de una búsqueda fallida en un árbol binario de n puntos. Normaliza h(x). */
export function cN(n: number) {
  if (n > 2) return 2 * harm(n - 1) - (2 * (n - 1)) / n;
  if (n === 2) return 1;
  return 0;
}

export type Nodo =
  | { hoja: true; n: number; idx: number[]; box: Box; depth: number }
  | { hoja: false; f: 0 | 1; v: number; izq: Nodo; der: Nodo; box: Box; depth: number; n: number };
export type Box = [number, number, number, number]; // x0, x1, y0, y1

const coord = (p: P, f: 0 | 1) => (f === 0 ? p.x : p.y);

/** Arma un árbol de aislamiento: corte al azar en una variable al azar, entre el mínimo y el máximo de lo que queda. */
export function arbol(pts: P[], idx: number[], limite: number, r: ReturnType<typeof rng>, box: Box, depth = 0): Nodo {
  if (depth >= limite || idx.length <= 1) return { hoja: true, n: idx.length, idx, box, depth };
  const f: 0 | 1 = r.next() < 0.5 ? 0 : 1;
  let lo = Infinity;
  let hi = -Infinity;
  for (const i of idx) {
    const v = coord(pts[i], f);
    if (v < lo) lo = v;
    if (v > hi) hi = v;
  }
  if (hi - lo < 1e-9) {
    // en esta variable no se puede separar: probá la otra
    const g: 0 | 1 = f === 0 ? 1 : 0;
    let lo2 = Infinity;
    let hi2 = -Infinity;
    for (const i of idx) {
      const v = coord(pts[i], g);
      if (v < lo2) lo2 = v;
      if (v > hi2) hi2 = v;
    }
    if (hi2 - lo2 < 1e-9) return { hoja: true, n: idx.length, idx, box, depth };
    return partir(pts, idx, limite, r, box, depth, g, lo2, hi2);
  }
  return partir(pts, idx, limite, r, box, depth, f, lo, hi);
}

function partir(pts: P[], idx: number[], limite: number, r: ReturnType<typeof rng>, box: Box, depth: number, f: 0 | 1, lo: number, hi: number): Nodo {
  const v = lo + r.next() * (hi - lo);
  const a: number[] = [];
  const b: number[] = [];
  for (const i of idx) (coord(pts[i], f) < v ? a : b).push(i);
  const bi: Box = f === 0 ? [box[0], v, box[2], box[3]] : [box[0], box[1], box[2], v];
  const bd: Box = f === 0 ? [v, box[1], box[2], box[3]] : [box[0], box[1], v, box[3]];
  return {
    hoja: false,
    f,
    v,
    box,
    depth,
    n: idx.length,
    izq: arbol(pts, a, limite, r, bi, depth + 1),
    der: arbol(pts, b, limite, r, bd, depth + 1),
  };
}

/** h(x): cortes hasta la hoja, más c(tamaño de la hoja) si la hoja quedó con varios puntos. */
export function camino(t: Nodo, x: number, y: number): number {
  let n = t;
  while (!n.hoja) n = (n.f === 0 ? x : y) < n.v ? n.izq : n.der;
  return n.depth + cN(n.n);
}

export type Bosque = { arboles: Nodo[]; psi: number };

/** Bosque: `t` árboles, cada uno con una submuestra de `psi` puntos y altura máxima ⌈log2 psi⌉. */
export function bosque(pts: P[], t: number, psi: number, seed: number, box: Box): Bosque {
  const r = rng(seed);
  const m = Math.min(psi, pts.length);
  const lim = Math.ceil(Math.log2(Math.max(2, m)));
  const arboles: Nodo[] = [];
  const todos = pts.map((_, i) => i);
  for (let k = 0; k < t; k++) {
    // submuestra sin reemplazo (Fisher-Yates parcial)
    const pool = todos.slice();
    for (let i = 0; i < m; i++) {
      const j = i + Math.floor(r.next() * (pool.length - i));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    arboles.push(arbol(pts, pool.slice(0, m), lim, r, box));
  }
  return { arboles, psi: m };
}

/** Camino promedio E[h(x)] usando los primeros `t` árboles. */
export function caminoMedio(b: Bosque, x: number, y: number, t = b.arboles.length) {
  let s = 0;
  const k = Math.max(1, Math.min(t, b.arboles.length));
  for (let i = 0; i < k; i++) s += camino(b.arboles[i], x, y);
  return s / k;
}

/** Puntaje de anomalía s = 2^(−E[h] / c(psi)): cerca de 1, raro; cerca de 0,5 o menos, normal. */
export function puntaje(b: Bosque, x: number, y: number, t?: number) {
  return Math.pow(2, -caminoMedio(b, x, y, t) / cN(b.psi));
}

/** Grilla de puntajes para el mapa de calor. */
export function mapa(b: Bosque, box: Box, nx: number, ny: number, t?: number) {
  const out: number[] = [];
  for (let j = 0; j < ny; j++)
    for (let i = 0; i < nx; i++) {
      const x = box[0] + ((i + 0.5) / nx) * (box[1] - box[0]);
      const y = box[2] + ((j + 0.5) / ny) * (box[3] - box[2]);
      out.push(puntaje(b, x, y, t));
    }
  return out;
}

/* ═══════════════ El juego de cortar a mano ═══════════════ */

export type Corte = { f: 0 | 1; v: number; box: Box; quedan: number };

/**
 * Secuencia de cortes al azar hasta dejar solo al punto `obj`. Cada corte cae en una variable al azar,
 * entre el mínimo y el máximo de los puntos que siguen en la misma celda que `obj`.
 */
export function cortesHastaAislar(pts: P[], obj: number, seed: number, box: Box): Corte[] {
  const r = rng(seed);
  let idx = pts.map((_, i) => i);
  let b: Box = box;
  const out: Corte[] = [];
  const o = pts[obj];
  while (idx.length > 1 && out.length < 60) {
    const f: 0 | 1 = r.next() < 0.5 ? 0 : 1;
    let lo = Infinity;
    let hi = -Infinity;
    for (const i of idx) {
      const v = coord(pts[i], f);
      if (v < lo) lo = v;
      if (v > hi) hi = v;
    }
    if (hi - lo < 1e-9) continue;
    const v = lo + r.next() * (hi - lo);
    const ladoIzq = coord(o, f) < v;
    idx = idx.filter((i) => (coord(pts[i], f) < v) === ladoIzq);
    const nb: Box = f === 0 ? (ladoIzq ? [b[0], v, b[2], b[3]] : [v, b[1], b[2], b[3]]) : ladoIzq ? [b[0], b[1], b[2], v] : [b[0], b[1], v, b[3]];
    out.push({ f, v, box: b, quedan: idx.length });
    b = nb;
  }
  return out;
}

/** Celda final (rectángulo) que contiene al punto después de aplicar los cortes. */
export function celda(cortes: Corte[], k: number, p: P, box: Box): Box {
  let b = box;
  for (let i = 0; i < k && i < cortes.length; i++) {
    const c = cortes[i];
    const izq = coord(p, c.f) < c.v;
    b = c.f === 0 ? (izq ? [b[0], c.v, b[2], b[3]] : [c.v, b[1], b[2], b[3]]) : izq ? [b[0], b[1], b[2], c.v] : [b[0], b[1], c.v, b[3]];
  }
  return b;
}

/** Promedio de cortes para aislar a `obj` en `n` intentos con semillas distintas. */
export function cortesPromedio(pts: P[], obj: number, n: number, box: Box) {
  let s = 0;
  for (let k = 0; k < n; k++) s += cortesHastaAislar(pts, obj, 500 + k, box).length;
  return s / n;
}

/* ═══════════════ Métricas ═══════════════ */

/** Área bajo la curva ROC (AUC): probabilidad de que un raro al azar puntúe más alto que un normal al azar. */
export function auc(scores: number[], raro: boolean[]) {
  let pos = 0;
  let neg = 0;
  let gana = 0;
  for (let i = 0; i < scores.length; i++) {
    if (!raro[i]) continue;
    pos++;
    for (let j = 0; j < scores.length; j++) {
      if (raro[j]) continue;
      if (scores[i] > scores[j]) gana += 1;
      else if (scores[i] === scores[j]) gana += 0.5;
    }
  }
  for (const r of raro) if (!r) neg++;
  return pos && neg ? gana / (pos * neg) : NaN;
}

/** Umbral para marcar la fracción `cont` de puntajes más altos. */
export function umbral(scores: number[], cont: number) {
  const s = [...scores].sort((a, b) => b - a);
  const k = Math.round(cont * s.length);
  if (k <= 0) return Infinity;
  return s[Math.min(s.length - 1, k - 1)];
}

/** Color del mapa de calor: de blanco (normal) a coral (raro). Escala entre s = 0,42 y s = 0,82. */
export function colorPuntaje(s: number) {
  const k = Math.max(0, Math.min(1, (s - 0.42) / 0.4));
  const a = [255, 255, 255];
  const b = [240, 82, 31];
  const c = a.map((v, i) => Math.round(v + (b[i] - v) * Math.pow(k, 1.5)));
  return `rgb(${c.join(",")})`;
}
