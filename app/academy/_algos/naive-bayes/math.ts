import { rng } from "@/app/academy/_kit";
import { CONTEOS, N_HAM, N_SPAM } from "./datos-sms";

/* ─────────────── Probabilidades por palabra (con suavizado de Laplace α) ─────────────── */

export const PRIOR_SPAM = N_SPAM / (N_SPAM + N_HAM);

/** P(palabra | spam) y P(palabra | legítimo), con suavizado α (α = 0: frecuencia cruda). */
export function pWord(w: string, alpha = 1) {
  const [s, h] = CONTEOS[w];
  return { s: (s + alpha) / (N_SPAM + 2 * alpha), h: (h + alpha) / (N_HAM + 2 * alpha) };
}

/** Log-cociente de una palabra: cuánto empuja hacia spam (positivo) o hacia legítimo (negativo). */
export function logRatio(w: string, alpha = 1) {
  const p = pWord(w, alpha);
  return Math.log(p.s / p.h);
}

export const LOG_PRIOR = Math.log(PRIOR_SPAM / (1 - PRIOR_SPAM));
export const sigmoid = (z: number) => 1 / (1 + Math.exp(-z));

/** P(spam | palabras) sumando log-cocientes (cada aparición cuenta una vez). */
export function posterior(words: string[], alpha = 1, prior = PRIOR_SPAM) {
  const z = Math.log(prior / (1 - prior)) + words.reduce((a, w) => a + logRatio(w, alpha), 0);
  return { z, p: sigmoid(z) };
}

/** Teorema de Bayes con una sola evidencia. */
export function bayes(prior: number, ps: number, ph: number) {
  const a = prior * ps;
  const b = (1 - prior) * ph;
  return a + b > 0 ? a / (a + b) : 0;
}

/* ─────────────── Bandeja de ejemplo (apertura) ─────────────── */

export const BANDEJA_PALABRAS = ["claim", "free", "call", "you", "ok"] as const;
export type Msg = { spam: boolean; words: Set<string> };

/**
 * 200 mensajes ilustrativos (26 spam = 13 %, como el corpus real). Para cada palabra, la cantidad de mensajes
 * que la tienen sale de las proporciones reales del corpus; cuáles la tienen, de rng(semilla) fijo.
 */
export function bandeja(): Msg[] {
  const R = rng(1763);
  const nS = 26;
  const n = 200;
  const msgs: Msg[] = Array.from({ length: n }, () => ({ spam: false, words: new Set<string>() }));
  // posiciones de los spam mezcladas en la grilla
  const idx = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(R.next() * (i + 1));
    [idx[i], idx[j]] = [idx[j], idx[i]];
  }
  idx.slice(0, nS).forEach((i) => (msgs[i].spam = true));
  const spamIdx = idx.slice(0, nS);
  const hamIdx = idx.slice(nS);
  const pick = (pool: number[], k: number) => {
    const p = [...pool];
    for (let i = p.length - 1; i > 0; i--) {
      const j = Math.floor(R.next() * (i + 1));
      [p[i], p[j]] = [p[j], p[i]];
    }
    return p.slice(0, k);
  };
  for (const w of BANDEJA_PALABRAS) {
    const [cs, ch] = CONTEOS[w];
    pick(spamIdx, Math.round((cs / N_SPAM) * nS)).forEach((i) => msgs[i].words.add(w));
    pick(hamIdx, Math.round((ch / N_HAM) * (n - nS))).forEach((i) => msgs[i].words.add(w));
  }
  return msgs;
}

/* ─────────────── La mesa de Bayes ─────────────── */

/** Posición escondida de la primera bola y las tiradas siguientes (true = cayó a la izquierda). */
export const MESA_THETA = 0.31;
export function tiradasMesa(n = 60) {
  const R = rng(1761);
  return Array.from({ length: n }, () => {
    const x = R.next();
    const y = 0.08 + 0.84 * R.next();
    return { x, y, izq: x < MESA_THETA };
  });
}

/** Densidad de la creencia sobre θ después de k a la izquierda en n (beta(k+1, n−k+1)), en una grilla. */
export function creencia(k: number, n: number, pasos = 120) {
  const xs = Array.from({ length: pasos + 1 }, (_, i) => i / pasos);
  const lg = xs.map((t) => {
    const a = t <= 0 ? (k > 0 ? -Infinity : 0) : k * Math.log(t);
    const b = t >= 1 ? (n - k > 0 ? -Infinity : 0) : (n - k) * Math.log(1 - t);
    return a + b;
  });
  const mx = Math.max(...lg);
  const u = lg.map((v) => Math.exp(v - mx));
  const area = u.reduce((a, v) => a + v, 0) / pasos;
  return xs.map((t, i) => ({ t, d: u[i] / area }));
}

/* ─────────────── Gaussiano: dos variables correlacionadas ─────────────── */

export type Pt = { x: number; y: number; c: 0 | 1 };

/** Bases normales fijas: al cambiar la correlación, los puntos se deslizan sin re-sortearse. */
function bases(seed: number, n: number) {
  const R = rng(seed);
  return Array.from({ length: n }, (_, i) => ({ z1: R.gauss(), z2: R.gauss(), c: (i % 2) as 0 | 1 }));
}
const BASE_TR = bases(2001, 160);
const BASE_TE = bases(2002, 2000);
const MU = 1.1;

function datos(base: { z1: number; z2: number; c: 0 | 1 }[], rho: number): Pt[] {
  const k = Math.sqrt(1 - rho * rho);
  return base.map(({ z1, z2, c }) => ({ x: (c ? MU : -MU) + z1, y: rho * z1 + k * z2, c }));
}

export type GNB = { mx: number[]; my: number[]; sx: number[]; sy: number[]; pc: number[] };
export function fitGNB(pts: Pt[]): GNB {
  const g: GNB = { mx: [0, 0], my: [0, 0], sx: [0, 0], sy: [0, 0], pc: [0, 0] };
  for (const c of [0, 1]) {
    const q = pts.filter((p) => p.c === c);
    const mx = q.reduce((a, p) => a + p.x, 0) / q.length;
    const my = q.reduce((a, p) => a + p.y, 0) / q.length;
    g.mx[c] = mx;
    g.my[c] = my;
    g.sx[c] = Math.sqrt(q.reduce((a, p) => a + (p.x - mx) ** 2, 0) / q.length);
    g.sy[c] = Math.sqrt(q.reduce((a, p) => a + (p.y - my) ** 2, 0) / q.length);
    g.pc[c] = q.length / pts.length;
  }
  return g;
}
const logN = (v: number, m: number, s: number) => -Math.log(s) - ((v - m) ** 2) / (2 * s * s);
/** Log-cociente clase 1 contra clase 0 según el Naive Bayes gaussiano. */
export function gnbScore(g: GNB, x: number, y: number) {
  return Math.log(g.pc[1] / g.pc[0]) + logN(x, g.mx[1], g.sx[1]) + logN(y, g.my[1], g.sy[1]) - logN(x, g.mx[0], g.sx[0]) - logN(y, g.my[0], g.sy[0]);
}

/** Regresión logística con descenso de gradiente (pesos w1, w2, b). */
export function fitLogistica(pts: Pt[], iters = 400, lr = 0.5) {
  let w1 = 0;
  let w2 = 0;
  let b = 0;
  const n = pts.length;
  for (let it = 0; it < iters; it++) {
    let g1 = 0;
    let g2 = 0;
    let gb = 0;
    for (const p of pts) {
      const e = sigmoid(w1 * p.x + w2 * p.y + b) - p.c;
      g1 += e * p.x;
      g2 += e * p.y;
      gb += e;
    }
    w1 -= (lr * g1) / n;
    w2 -= (lr * g2) / n;
    b -= (lr * gb) / n;
  }
  return { w1, w2, b };
}

export function gaussiano(rho: number) {
  const tr = datos(BASE_TR, rho);
  const te = datos(BASE_TE, rho);
  const g = fitGNB(tr);
  const lg = fitLogistica(tr);
  const accNB = te.filter((p) => (gnbScore(g, p.x, p.y) > 0 ? 1 : 0) === p.c).length / te.length;
  const accLog = te.filter((p) => (lg.w1 * p.x + lg.w2 * p.y + lg.b > 0 ? 1 : 0) === p.c).length / te.length;
  return { tr, g, lg, accNB, accLog };
}
