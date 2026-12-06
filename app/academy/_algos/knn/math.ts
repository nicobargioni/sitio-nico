/**
 * Datos y matemática de la lección de k vecinos más cercanos (KNN).
 * Todo sale de rng(semilla) fijo: el texto puede citar números que el lector ve en el gráfico.
 */
import { rng } from "@/app/academy/_kit";
import { WINE } from "./wine";

export type Pt = { x: number; y: number; c: number };
export type Metrica = "euclidea" | "manhattan";

export const dist = (ax: number, ay: number, bx: number, by: number, m: Metrica = "euclidea") =>
  m === "euclidea" ? Math.hypot(ax - bx, ay - by) : Math.abs(ax - bx) + Math.abs(ay - by);

/** Índices de `pts` ordenados por distancia a (x, y); empates por índice, como sklearn. */
export function ordenar(pts: Pt[], x: number, y: number, m: Metrica = "euclidea", sx = 1, sy = 1, salvo = -1) {
  const d: [number, number][] = [];
  for (let i = 0; i < pts.length; i++) {
    if (i === salvo) continue;
    d.push([dist(x / sx, y / sy, pts[i].x / sx, pts[i].y / sy, m), i]);
  }
  d.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  return d;
}

/** Voto de los primeros k de una lista ordenada. Empate: gana la clase más baja (igual que sklearn). */
export function votar(pts: Pt[], orden: [number, number][], k: number, nClases = 2) {
  const v = new Array(nClases).fill(0);
  for (let j = 0; j < Math.min(k, orden.length); j++) v[pts[orden[j][1]].c]++;
  let best = 0;
  for (let c = 1; c < nClases; c++) if (v[c] > v[best]) best = c;
  return { clase: best, votos: v };
}

/* ───────────── Gimnasio: ¿renueva la cuota? (ilustrativo) ───────────── */

export const GYM_X: [number, number] = [0, 12];
export const GYM_Y: [number, number] = [0, 12];

/** x = visitas el último mes, y = meses como socio. c = 1 renovó, 0 se fue. */
function gymPunto(r: ReturnType<typeof rng>): Pt {
  const x = 0.3 + r.next() * 11.4;
  const y = 0.3 + r.next() * 11.4;
  const score = 0.55 * x + 0.25 * y + 1.1 * Math.sin(y / 1.9) + r.gauss() * 0.95;
  return { x, y, c: score > 4.1 ? 1 : 0 };
}

function gymSet(seed: number, n: number) {
  const r = rng(seed);
  return Array.from({ length: n }, () => gymPunto(r));
}

/** 40 socios para la apertura. */
export const GYM = gymSet(7, 40);
/** 120 socios para entrenar y 400 para medir, del mismo proceso. */
export const GYM_TRAIN = gymSet(21, 120);
export const GYM_TEST = gymSet(99, 400);

/* ───────────── Mapa de decisión y curva de error según k ───────────── */

export type Mapa = { nx: number; ny: number; x0: number; x1: number; y0: number; y1: number; orden: number[][] };

/** Para cada celda de una grilla, los índices de los puntos ordenados por cercanía (se calcula una vez; después cualquier k es contar). */
export function mapaVecinos(pts: Pt[], xd: [number, number], yd: [number, number], nx: number, ny: number, sx = 1, sy = 1): Mapa {
  const orden: number[][] = [];
  for (let j = 0; j < ny; j++)
    for (let i = 0; i < nx; i++) {
      const x = xd[0] + ((i + 0.5) / nx) * (xd[1] - xd[0]);
      const y = yd[0] + ((j + 0.5) / ny) * (yd[1] - yd[0]);
      orden.push(ordenar(pts, x, y, "euclidea", sx, sy).slice(0, 61).map((d) => d[1]));
    }
  return { nx, ny, x0: xd[0], x1: xd[1], y0: yd[0], y1: yd[1], orden };
}

export function clasesMapa(pts: Pt[], m: Mapa, k: number, nClases = 2) {
  return m.orden.map((o) => {
    const v = new Array(nClases).fill(0);
    for (let j = 0; j < k; j++) v[pts[o[j]].c]++;
    let best = 0;
    for (let c = 1; c < nClases; c++) if (v[c] > v[best]) best = c;
    return best;
  });
}

const ordTrain = GYM_TRAIN.map((p) => ordenar(GYM_TRAIN, p.x, p.y).slice(0, 61));
const ordTest = GYM_TEST.map((p) => ordenar(GYM_TRAIN, p.x, p.y).slice(0, 61));

/** Accuracy de train (cada punto se cuenta a sí mismo como vecino, como en sklearn) y de test para un k. */
export function accGym(k: number) {
  let tr = 0;
  let te = 0;
  GYM_TRAIN.forEach((p, i) => (votar(GYM_TRAIN, ordTrain[i], k).clase === p.c ? tr++ : 0));
  GYM_TEST.forEach((p, i) => (votar(GYM_TRAIN, ordTest[i], k).clase === p.c ? te++ : 0));
  return { train: tr / GYM_TRAIN.length, test: te / GYM_TEST.length };
}

export const KS = Array.from({ length: 31 }, (_, i) => 2 * i + 1);
export const CURVA_K = KS.map((k) => ({ k, ...accGym(k) }));
export const MEJOR_K = CURVA_K.reduce((a, b) => (b.test > a.test ? b : a));
/** Proporción de la clase mayoritaria en test: lo que acierta un modelo que siempre dice lo mismo. */
export const MAYORIA_TEST = (() => {
  const n1 = GYM_TRAIN.filter((p) => p.c === 1).length;
  const mayor = n1 >= GYM_TRAIN.length - n1 ? 1 : 0;
  return GYM_TEST.filter((p) => p.c === mayor).length / GYM_TEST.length;
})();

/* ───────────── 1951-1967: 1-NN contra el mínimo posible ───────────── */

/** Dos campanas de desvío 1 con centros en (−0,9, 0) y (0,9, 0). */
export const BAYES_MU = 0.9;
function erf(x: number) {
  const s = Math.sign(x);
  const a = Math.abs(x);
  const t = 1 / (1 + 0.3275911 * a);
  const y = 1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-a * a);
  return s * y;
}
const Phi = (z: number) => 0.5 * (1 + erf(z / Math.SQRT2));
/** Error de Bayes: el mínimo que puede lograr cualquier regla conociendo las campanas (corta en x = 0). */
export const BAYES = Phi(-BAYES_MU);
/** Techo de Cover y Hart para dos clases con infinitos ejemplos: 2R*(1 − R*). */
export const COVER_HART = 2 * BAYES * (1 - BAYES);

function campanas(seed: number, n: number): Pt[] {
  const r = rng(seed);
  return Array.from({ length: n }, (_, i) => {
    const c = i % 2;
    return { x: (c ? BAYES_MU : -BAYES_MU) + r.gauss(), y: r.gauss(), c };
  });
}
export const BAYES_TRAIN = campanas(1951, 400);
const BAYES_TEST = campanas(1967, 3000);

/** Error de 1-NN en test usando los primeros n ejemplos de entrenamiento. */
export function error1NN(n: number) {
  const tr = BAYES_TRAIN.slice(0, n);
  let mal = 0;
  for (const p of BAYES_TEST) {
    let best = Infinity;
    let c = 0;
    for (const q of tr) {
      const d = (p.x - q.x) ** 2 + (p.y - q.y) ** 2;
      if (d < best) {
        best = d;
        c = q.c;
      }
    }
    if (c !== p.c) mal++;
  }
  return mal / BAYES_TEST.length;
}
export const NS_BAYES = [10, 20, 50, 100, 200, 400];

/* ───────────── Escalar: ingreso en dólares contra edad (ilustrativo) ───────────── */

export const SEG_X: [number, number] = [10000, 90000];
export const SEG_Y: [number, number] = [18, 70];
/** x = ingreso anual en dólares, y = edad. c = 1 contrató el seguro. Depende sobre todo de la edad. */
function seguros(seed: number, n: number): Pt[] {
  const r = rng(seed);
  return Array.from({ length: n }, () => {
    const x = 12000 + r.next() * 76000;
    const y = 19 + r.next() * 50;
    const s = (y - 44) / 6 + (x - 50000) / 60000 + r.gauss() * 0.8;
    return { x, y, c: s > 0 ? 1 : 0 };
  });
}
export const SEG_TRAIN = seguros(5, 90);
const SEG_TEST = seguros(55, 400);

const media = (v: number[]) => v.reduce((a, b) => a + b, 0) / v.length;
/** Desvío poblacional (ddof = 0), el mismo que usa StandardScaler. */
const desvio = (v: number[]) => {
  const m = media(v);
  return Math.sqrt(v.reduce((a, b) => a + (b - m) ** 2, 0) / v.length);
};
export const SEG_SD = { x: desvio(SEG_TRAIN.map((p) => p.x)), y: desvio(SEG_TRAIN.map((p) => p.y)) };
export const SEG_MEAN = { x: media(SEG_TRAIN.map((p) => p.x)), y: media(SEG_TRAIN.map((p) => p.y)) };

export function accSeguros(k: number, escalado: boolean) {
  const sx = escalado ? SEG_SD.x : 1;
  const sy = escalado ? SEG_SD.y : 1;
  let ok = 0;
  for (const p of SEG_TEST) if (votar(SEG_TRAIN, ordenar(SEG_TRAIN, p.x, p.y, "euclidea", sx, sy), k).clase === p.c) ok++;
  return ok / SEG_TEST.length;
}
export const ACC_SEG = { sin: accSeguros(7, false), con: accSeguros(7, true) };

/* ───────────── La maldición de la dimensión ───────────── */

export const DIMS = [1, 2, 3, 5, 10, 20, 50, 100, 500];
export type Dim = { d: number; dists: number[]; min: number; max: number; ratio: number; lado1: number };

/** Distancias de un punto al azar a otros 400 en el cubo unitario de d dimensiones. */
export function maldicion(d: number): Dim {
  const r = rng(3000 + d);
  const q = Array.from({ length: d }, () => r.next());
  const dists: number[] = [];
  for (let i = 0; i < 400; i++) {
    let s = 0;
    for (let j = 0; j < d; j++) s += (r.next() - q[j]) ** 2;
    dists.push(Math.sqrt(s));
  }
  const min = Math.min(...dists);
  const max = Math.max(...dists);
  return { d, dists, min, max, ratio: max / min, lado1: Math.pow(0.01, 1 / d) };
}
export const CURSE = DIMS.map(maldicion);

/* ───────────── Caso real: Wine ───────────── */

export const VINOS: Pt[] = WINE.map(([x, y, c]) => ({ x, y, c }));
export const VINO_X: [number, number] = [0, 5.5];
export const VINO_Y: [number, number] = [200, 1750];
export const VINO_SD = { x: desvio(VINOS.map((p) => p.x)), y: desvio(VINOS.map((p) => p.y)) };

/** Accuracy dejando uno afuera (leave-one-out): cada vino se predice con los otros 177. */
export function looVinos(k: number, escalado: boolean) {
  const sx = escalado ? VINO_SD.x : 1;
  const sy = escalado ? VINO_SD.y : 1;
  let ok = 0;
  VINOS.forEach((p, i) => {
    if (votar(VINOS, ordenar(VINOS, p.x, p.y, "euclidea", sx, sy, i), k, 3).clase === p.c) ok++;
  });
  return ok / VINOS.length;
}
