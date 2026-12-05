/** Matemática y datasets de la lección de regresión logística. Todo se calcula de verdad en el navegador. */

import { rng } from "@/app/academy/_kit/util";
import { RADIO_BENIGNO, RADIO_MALIGNO } from "./datos-cancer";

/** Un caso 1D: x (horas de estudio) e y (1 aprobó, 0 desaprobó). `j` es un desplazamiento vertical fijo para dibujar. */
export type Caso = { x: number; y: 0 | 1; j: number };
/** Un caso 2D: dos variables y la clase. */
export type Caso2 = { a: number; b: number; y: 0 | 1 };

export const sig = (z: number) => (z >= 0 ? 1 / (1 + Math.exp(-z)) : Math.exp(z) / (1 + Math.exp(z)));
const EPS = 1e-12;
const clampP = (p: number) => Math.min(1 - EPS, Math.max(EPS, p));

/* ───────── Alumnos: horas de estudio → aprobó ───────── */

export function alumnos(): Caso[] {
  const r = rng(7);
  return Array.from({ length: 40 }, () => {
    const x = Math.round((0.4 + r.next() * 9.2) * 10) / 10;
    const p = sig(1.25 * (x - 4.9));
    return { x, y: (r.next() < p ? 1 : 0) as 0 | 1, j: r.next() * 2 - 1 };
  }).sort((u, v) => u.x - v.x);
}

/** Log-loss promedio (pérdida logarítmica). */
export function logloss(pts: { x: number; y: number }[], w: number, b: number) {
  let s = 0;
  for (const p of pts) {
    const q = clampP(sig(w * p.x + b));
    s -= p.y ? Math.log(q) : Math.log(1 - q);
  }
  return s / pts.length;
}

/** Error cuadrático medio entre la probabilidad y la etiqueta 0/1 (para comparar con log-loss). */
export function msep(pts: { x: number; y: number }[], w: number, b: number) {
  let s = 0;
  for (const p of pts) s += (sig(w * p.x + b) - p.y) ** 2;
  return s / pts.length;
}

/** Ajuste por máxima verosimilitud con Newton (lo mismo que hace lbfgs, más directo). `l2` penaliza w². */
export function fit1(pts: { x: number; y: number }[], l2 = 0) {
  let w = 0;
  let b = 0;
  const n = pts.length;
  for (let it = 0; it < 60; it++) {
    let gw = 0;
    let gb = 0;
    let hww = 0;
    let hwb = 0;
    let hbb = 0;
    for (const p of pts) {
      const q = sig(w * p.x + b);
      const e = q - p.y;
      const v = q * (1 - q);
      gw += e * p.x;
      gb += e;
      hww += v * p.x * p.x;
      hwb += v * p.x;
      hbb += v;
    }
    gw = gw / n + l2 * w;
    gb /= n;
    hww = hww / n + l2 + 1e-9;
    hwb /= n;
    hbb = hbb / n + 1e-9;
    const det = hww * hbb - hwb * hwb;
    const dw = (hbb * gw - hwb * gb) / det;
    const db = (hww * gb - hwb * gw) / det;
    const k = Math.max(1, Math.abs(dw) / 3, Math.abs(db) / 30);
    w -= dw / k;
    b -= db / k;
    if (Math.abs(dw) + Math.abs(db) < 1e-10) break;
  }
  return { w, b };
}

/** Recta de mínimos cuadrados sobre las etiquetas 0/1. */
export function ols(pts: { x: number; y: number }[]) {
  const n = pts.length;
  const mx = pts.reduce((s, p) => s + p.x, 0) / n;
  const my = pts.reduce((s, p) => s + p.y, 0) / n;
  let sxy = 0;
  let sxx = 0;
  for (const p of pts) {
    sxy += (p.x - mx) * (p.y - my);
    sxx += (p.x - mx) ** 2;
  }
  const w = sxy / sxx;
  return { w, b: my - w * mx };
}

/** Cuántos casos clasifica bien una regla "x ≥ corte → 1". */
export function aciertosCorte(pts: Caso[], corte: number) {
  return pts.reduce((s, p) => s + ((p.x >= corte ? 1 : 0) === p.y ? 1 : 0), 0);
}

export type Conf = { tp: number; fp: number; fn: number; tn: number };
/** Matriz de confusión con umbral sobre la probabilidad. */
export function confusion(pts: { x: number; y: number }[], w: number, b: number, thr: number): Conf {
  const c = { tp: 0, fp: 0, fn: 0, tn: 0 };
  for (const p of pts) {
    const pos = sig(w * p.x + b) >= thr;
    if (pos && p.y) c.tp++;
    else if (pos) c.fp++;
    else if (p.y) c.fn++;
    else c.tn++;
  }
  return c;
}
export const precisionDe = (c: Conf) => (c.tp + c.fp ? c.tp / (c.tp + c.fp) : NaN);
export const recallDe = (c: Conf) => (c.tp + c.fn ? c.tp / (c.tp + c.fn) : NaN);
export const accDe = (c: Conf) => (c.tp + c.tn) / (c.tp + c.fp + c.fn + c.tn);

/* ───────── Descenso de gradiente (x centrado para que converja parejo) ───────── */

export function gdPaso(pts: { x: number; y: number }[], w: number, b: number, lr: number, xc: number, l2 = 0) {
  // Parametrizamos z = w·(x − xc) + b' y devolvemos w, b en la escala original.
  const bp = b + w * xc;
  let gw = 0;
  let gb = 0;
  for (const p of pts) {
    const e = sig(w * (p.x - xc) + bp) - p.y;
    gw += e * (p.x - xc);
    gb += e;
  }
  const n = pts.length;
  const nw = w - lr * (gw / n + l2 * w);
  const nbp = bp - lr * (gb / n);
  return { w: nw, b: nbp - nw * xc };
}

/* ───────── Verhulst: crecimiento con techo ───────── */

export const verhulst = (t: number, r: number, K = 10, P0 = 0.25) => K / (1 + ((K - P0) / P0) * Math.exp(-r * t));
export const malthus = (t: number, r: number, P0 = 0.25) => P0 * Math.exp(r * t);

/* ───────── Dos variables: horas de estudio y horas de sueño ───────── */

export function alumnos2(): Caso2[] {
  const r = rng(23);
  return Array.from({ length: 70 }, () => {
    const a = 0.5 + r.next() * 9;
    const b = 4 + r.next() * 5;
    const p = sig(1.0 * (a - 5) + 1.4 * (b - 6.5));
    return { a, b, y: (r.next() < p ? 1 : 0) as 0 | 1 };
  });
}

/** Logística con varias variables por Newton. `feats(c)` devuelve las variables de cada caso (sin el 1 del sesgo). */
export function fitN<T extends { y: number }>(pts: T[], feats: (c: T) => number[], l2 = 1e-4) {
  const X = pts.map((p) => [...feats(p), 1]);
  const d = X[0].length;
  let th = new Array(d).fill(0);
  for (let it = 0; it < 50; it++) {
    const g = new Array(d).fill(0);
    const H = Array.from({ length: d }, () => new Array(d).fill(0));
    X.forEach((x, i) => {
      const q = sig(x.reduce((s, v, k) => s + v * th[k], 0));
      const e = q - pts[i].y;
      const v = q * (1 - q);
      for (let a = 0; a < d; a++) {
        g[a] += e * x[a];
        for (let c = 0; c < d; c++) H[a][c] += v * x[a] * x[c];
      }
    });
    for (let a = 0; a < d; a++) {
      g[a] = g[a] / X.length + (a < d - 1 ? l2 * th[a] : 0);
      for (let c = 0; c < d; c++) H[a][c] = H[a][c] / X.length + (a === c ? (a < d - 1 ? l2 : 0) + 1e-9 : 0);
    }
    const step = solve(H, g);
    const k = Math.max(1, Math.max(...step.map(Math.abs)) / 5);
    th = th.map((t, i) => t - step[i] / k);
    if (step.reduce((s, v) => s + Math.abs(v), 0) < 1e-9) break;
  }
  return th;
}

function solve(A: number[][], bv: number[]) {
  const n = bv.length;
  const M = A.map((r, i) => [...r, bv[i]]);
  for (let c = 0; c < n; c++) {
    let piv = c;
    for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[piv][c])) piv = r;
    [M[c], M[piv]] = [M[piv], M[c]];
    for (let r = 0; r < n; r++) {
      if (r === c) continue;
      const f = M[r][c] / M[c][c];
      for (let k = c; k <= n; k++) M[r][k] -= f * M[c][k];
    }
  }
  return M.map((r, i) => r[n] / r[i]);
}

/* ───────── Dónde falla: un anillo y una separación perfecta ───────── */

export function anillo(): Caso2[] {
  const r = rng(41);
  return Array.from({ length: 90 }, () => {
    const a = r.next() * 6 - 3;
    const b = r.next() * 6 - 3;
    const rad = Math.hypot(a, b) + 0.25 * r.gauss();
    return { a, b, y: (rad < 1.7 ? 1 : 0) as 0 | 1 };
  });
}

export function separables(): Caso[] {
  const xs0 = [1.1, 1.8, 2.4, 3.0, 3.5, 4.1];
  const xs1 = [5.0, 5.6, 6.3, 7.0, 7.7, 8.6];
  const r = rng(5);
  return [...xs0.map((x) => ({ x, y: 0 as const, j: r.next() * 2 - 1 })), ...xs1.map((x) => ({ x, y: 1 as const, j: r.next() * 2 - 1 }))];
}

/* ───────── Caso real: Breast Cancer Wisconsin (radio medio) ───────── */

export function cancer(): Caso[] {
  const r = rng(99);
  return [
    ...RADIO_MALIGNO.map((x) => ({ x, y: 1 as const, j: r.next() * 2 - 1 })),
    ...RADIO_BENIGNO.map((x) => ({ x, y: 0 as const, j: r.next() * 2 - 1 })),
  ];
}
