/**
 * Matemática real de la lección de bandidos multibrazo: máquinas con probabilidad oculta, agentes
 * (codicioso, ε-greedy, UCB1, Thompson) y promedios de arrepentimiento sobre muchas corridas con semilla fija.
 */

import { rng } from "@/app/academy/_kit";

export type Rand = ReturnType<typeof rng>;

/** Probabilidad de premio de cada máquina (oculta para el lector hasta el final de la apertura). */
export const PROBS = [0.25, 0.5, 0.35, 0.6, 0.45];
export const NAMES = ["A", "B", "C", "D", "E"];
export const BEST = PROBS.indexOf(Math.max(...PROBS));
export const P_STAR = PROBS[BEST];
export const BUDGET = 100;

/**
 * Resultados pregrabados de cada máquina: la k-ésima tirada de la máquina i siempre da lo mismo.
 * Así la partida del lector es reproducible y comparable con la de los algoritmos.
 */
export const TAPE: number[][] = PROBS.map((p, i) => {
  const r = rng(1933 + i * 101);
  return Array.from({ length: BUDGET + 1 }, () => (r.next() < p ? 1 : 0));
});

/* ───────────── Muestreo Beta (para Thompson) ───────────── */

function gammaSample(r: Rand, k: number): number {
  if (k < 1) return gammaSample(r, k + 1) * Math.pow(r.next() || 1e-12, 1 / k);
  const d = k - 1 / 3;
  const c = 1 / Math.sqrt(9 * d);
  for (;;) {
    let x = 0;
    let v = 0;
    do {
      x = r.gauss();
      v = 1 + c * x;
    } while (v <= 0);
    v = v * v * v;
    const u = r.next();
    if (u < 1 - 0.0331 * x * x * x * x) return d * v;
    if (Math.log(u || 1e-12) < 0.5 * x * x + d * (1 - v + Math.log(v))) return d * v;
  }
}

/** Una muestra de Beta(a, b). Con muchas observaciones usa la aproximación normal (rápida y muy precisa). */
export function betaSample(r: Rand, a: number, b: number): number {
  if (a + b > 80) {
    const m = a / (a + b);
    const sd = Math.sqrt((a * b) / ((a + b) * (a + b) * (a + b + 1)));
    return Math.min(1, Math.max(0, m + sd * r.gauss()));
  }
  const x = gammaSample(r, a);
  const y = gammaSample(r, b);
  return x / (x + y);
}

/** Densidad Beta(a, b) en x (para dibujar las campanas de Thompson). */
export function betaPdf(x: number, a: number, b: number) {
  if (x <= 0 || x >= 1) return 0;
  return Math.exp((a - 1) * Math.log(x) + (b - 1) * Math.log(1 - x) - lnBeta(a, b));
}
function lnGamma(z: number): number {
  // Lanczos (g = 7)
  const g = 7;
  const c = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
  if (z < 0.5) return Math.log(Math.PI / Math.sin(Math.PI * z)) - lnGamma(1 - z);
  z -= 1;
  let x = c[0];
  for (let i = 1; i < g + 2; i++) x += c[i] / (z + i);
  const t = z + g + 0.5;
  return 0.5 * Math.log(2 * Math.PI) + (z + 0.5) * Math.log(t) - t + Math.log(x);
}
const lnBeta = (a: number, b: number) => lnGamma(a) + lnGamma(b) - lnGamma(a + b);

/* ───────────── Agentes ───────────── */

export type Politica = "codicioso" | "epsilon" | "ucb" | "thompson";

export type Estado = {
  n: number[]; // tiradas por máquina
  s: number[]; // premios por máquina
  q: number[]; // estimación (promedio)
  t: number; // tiradas totales
  premios: number;
  regret: number; // arrepentimiento esperado acumulado
  ultima: number; // última máquina elegida
  ultimoPremio: number;
  muestras: number[]; // últimas muestras de Thompson (para dibujar)
};

export function estadoInicial(k = PROBS.length): Estado {
  return { n: Array(k).fill(0), s: Array(k).fill(0), q: Array(k).fill(0), t: 0, premios: 0, regret: 0, ultima: -1, ultimoPremio: 0, muestras: Array(k).fill(0) };
}

/** Índice UCB1 (Auer, Cesa-Bianchi y Fischer, 2002): promedio + c·√(2 ln t / n). */
export function ucbIndex(e: Estado, i: number, c: number) {
  if (e.n[i] === 0) return Infinity;
  return e.q[i] + c * Math.sqrt((2 * Math.log(Math.max(1, e.t))) / e.n[i]);
}

const argmax = (v: number[], r?: Rand) => {
  let best = -Infinity;
  let idx: number[] = [];
  v.forEach((x, i) => {
    if (x > best + 1e-12) {
      best = x;
      idx = [i];
    } else if (Math.abs(x - best) <= 1e-12) idx.push(i);
  });
  return idx.length === 1 || !r ? idx[0] : idx[Math.floor(r.next() * idx.length)];
};

/** Qué máquina elige la política en este estado. */
export function elegir(e: Estado, pol: Politica, r: Rand, par: number): { a: number; muestras?: number[] } {
  const k = e.n.length;
  if (pol === "thompson") {
    const m = e.n.map((n, i) => betaSample(r, 1 + e.s[i], 1 + n - e.s[i]));
    return { a: argmax(m, r), muestras: m };
  }
  // Las tres restantes prueban cada máquina una vez al principio.
  const sinProbar = e.n.findIndex((n) => n === 0);
  if (sinProbar >= 0) return { a: sinProbar };
  if (pol === "ucb") return { a: argmax(e.n.map((_, i) => ucbIndex(e, i, par)), r) };
  const eps = pol === "codicioso" ? 0 : par;
  if (r.next() < eps) return { a: Math.floor(r.next() * k) };
  return { a: argmax(e.q, r) };
}

/** Aplica una tirada: actualiza el promedio de forma incremental Q ← Q + (r − Q) / n (o con paso fijo α). */
export function aplicar(e: Estado, a: number, premio: number, probs = PROBS, alpha = 0): Estado {
  const n = e.n.slice();
  const s = e.s.slice();
  const q = e.q.slice();
  n[a] += 1;
  s[a] += premio;
  q[a] += alpha > 0 ? alpha * (premio - q[a]) : (premio - q[a]) / n[a];
  const pStar = Math.max(...probs);
  return { ...e, n, s, q, t: e.t + 1, premios: e.premios + premio, regret: e.regret + (pStar - probs[a]), ultima: a, ultimoPremio: premio };
}

/** Un paso completo de un agente "en vivo" (para las animaciones). */
export function paso(e: Estado, pol: Politica, r: Rand, par: number, probs = PROBS): Estado {
  const { a, muestras } = elegir(e, pol, r, par);
  const premio = r.next() < probs[a] ? 1 : 0;
  const nx = aplicar(e, a, premio, probs);
  return muestras ? { ...nx, muestras } : nx;
}

/**
 * Arrepentimiento acumulado promedio de una política en `runs` corridas de `T` tiradas.
 * Devuelve la curva muestreada en `pts` puntos y la fracción de veces que eligió la mejor máquina.
 */
export function curvaRegret(pol: Politica, par: number, T: number, runs: number, seed: number, pts = 60, probs = PROBS) {
  const acc = new Float64Array(pts + 1);
  const best = probs.indexOf(Math.max(...probs));
  let mejor = 0;
  let premios = 0;
  for (let run = 0; run < runs; run++) {
    const r = rng(seed + run * 7919);
    let e = estadoInicial(probs.length);
    let j = 1;
    for (let t = 1; t <= T; t++) {
      e = paso(e, pol, r, par, probs);
      if (e.ultima === best) mejor++;
      while (j <= pts && t >= Math.round((j / pts) * T)) acc[j++] += e.regret;
    }
    premios += e.premios;
  }
  return { curva: Array.from(acc, (v) => v / runs), mejor: mejor / (runs * T), premios: premios / runs };
}

/* ───────────── El mundo cambia (no estacionario) ───────────── */

/** Probabilidades antes y después del cambio: la mejor máquina pasa a ser otra. */
export const PROBS_ANTES = [0.25, 0.5, 0.35, 0.6, 0.45];
export const PROBS_DESPUES = [0.25, 0.7, 0.35, 0.5, 0.45];

/** % de veces que eligió la mejor máquina del momento, por tramo, para promedio simple vs paso fijo α. */
export function curvaCambio(alpha: number, cambia: boolean, T = 2000, runs = 150, seed = 77, eps = 0.1, bins = 40) {
  const hits = new Float64Array(bins);
  const cnt = new Float64Array(bins);
  for (let run = 0; run < runs; run++) {
    const r = rng(seed + run * 104729);
    let e = estadoInicial();
    for (let t = 0; t < T; t++) {
      const probs = cambia && t >= T / 2 ? PROBS_DESPUES : PROBS_ANTES;
      const best = probs.indexOf(Math.max(...probs));
      const sinProbar = e.n.findIndex((n) => n === 0);
      const a = sinProbar >= 0 ? sinProbar : r.next() < eps ? Math.floor(r.next() * 5) : argmax(e.q, r);
      const premio = r.next() < probs[a] ? 1 : 0;
      e = aplicar(e, a, premio, probs, alpha);
      const b = Math.floor((t / T) * bins);
      cnt[b]++;
      if (a === best) hits[b]++;
    }
  }
  return Array.from(hits, (h, i) => h / cnt[i]);
}

/* ───────────── Titulares: test A/B vs bandido ───────────── */

export const CTR_A = 0.04;
export const CTR_B = 0.05;

/**
 * Simula `visitas` lectores repartidos entre dos titulares. Test A/B: mitad y mitad durante `fraccionTest` del
 * tráfico y después todo al ganador. Bandido: Thompson con actualización por tandas de 100 visitas.
 * Devuelve clics perdidos (contra mostrar siempre el mejor) a lo largo del tráfico, promediados.
 */
export function titulares(visitas: number, fraccionTest: number, runs = 60, seed = 2016, pts = 50) {
  const tanda = 100;
  const nT = Math.ceil(visitas / tanda);
  const perdAB = new Float64Array(pts + 1);
  const perdTS = new Float64Array(pts + 1);
  const shareTS = new Float64Array(pts + 1);
  let equivocado = 0;
  const ctr = [CTR_A, CTR_B];
  const binom = (r: Rand, n: number, p: number) => {
    if (n <= 0) return 0;
    if (n * p * (1 - p) > 25) return Math.max(0, Math.round(n * p + Math.sqrt(n * p * (1 - p)) * r.gauss()));
    let k = 0;
    for (let i = 0; i < n; i++) if (r.next() < p) k++;
    return k;
  };
  for (let run = 0; run < runs; run++) {
    const r = rng(seed + run * 31337);
    // Test A/B
    const fin = Math.round(visitas * fraccionTest);
    const clicsAB = [0, 0];
    const vistasAB = [0, 0];
    let ganador = -1;
    let perdidosAB = 0;
    // Thompson por tandas
    const a = [1, 1];
    const b = [1, 1];
    let perdidosTS = 0;
    let j = 1;
    for (let k = 0; k < nT; k++) {
      const v0 = k * tanda;
      const n = Math.min(tanda, visitas - v0);
      // A/B
      if (v0 < fin) {
        const nTest = Math.min(n, fin - v0);
        const nA = Math.floor(nTest / 2);
        const nB = nTest - nA;
        clicsAB[0] += binom(r, nA, ctr[0]);
        clicsAB[1] += binom(r, nB, ctr[1]);
        vistasAB[0] += nA;
        vistasAB[1] += nB;
        perdidosAB += nA * (CTR_B - CTR_A);
        if (v0 + n >= fin && ganador < 0) {
          ganador = clicsAB[1] / Math.max(1, vistasAB[1]) >= clicsAB[0] / Math.max(1, vistasAB[0]) ? 1 : 0;
        }
        if (n > nTest && ganador === 0) perdidosAB += (n - nTest) * (CTR_B - CTR_A);
      } else if (ganador === 0) perdidosAB += n * (CTR_B - CTR_A);
      // Thompson: en cada visita elige el titular con la muestra más alta de su campana (parámetros fijos en la tanda).
      let nB = 0;
      for (let i = 0; i < n; i++) if (betaSample(r, a[1], b[1]) > betaSample(r, a[0], b[0])) nB++;
      const nA = n - nB;
      const cA = binom(r, nA, ctr[0]);
      const cB = binom(r, nB, ctr[1]);
      a[0] += cA;
      b[0] += nA - cA;
      a[1] += cB;
      b[1] += nB - cB;
      perdidosTS += nA * (CTR_B - CTR_A);
      const v1 = v0 + n;
      while (j <= pts && v1 >= Math.round((j / pts) * visitas)) {
        perdAB[j] += perdidosAB;
        perdTS[j] += perdidosTS;
        shareTS[j] += nB / Math.max(1, n);
        j++;
      }
    }
    if (ganador === 0) equivocado++;
  }
  const norm = (x: Float64Array) => Array.from(x, (v) => v / runs);
  return { ab: norm(perdAB), ts: norm(perdTS), share: norm(shareTS), equivocado: equivocado / runs };
}
