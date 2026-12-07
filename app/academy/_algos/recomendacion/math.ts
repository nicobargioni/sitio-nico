/**
 * Datos y matemática de la lección de sistemas de recomendación. Todo se calcula de verdad en el navegador,
 * con datos ilustrativos generados con semilla fija (las películas son reales; las puntuaciones, inventadas).
 */

import { rng } from "@/app/academy/_kit/util";

/* ═══════════════════════ Películas y géneros ═══════════════════════ */

export type Genero = 0 | 1 | 2;
export const GENEROS = ["Acción", "Animación", "Romance"] as const;
export const GCOLOR = ["#f0521f", "#059669", "#7c3aed"] as const;

export type Peli = { t: string; corto: string; g: Genero | 3 };
export const PELIS: Peli[] = [
  { t: "Matrix", corto: "Matrix", g: 0 },
  { t: "Mad Max: Furia en el camino", corto: "Mad Max", g: 0 },
  { t: "Duro de matar", corto: "Duro de matar", g: 0 },
  { t: "Terminator 2", corto: "Terminator 2", g: 0 },
  { t: "Toy Story", corto: "Toy Story", g: 1 },
  { t: "Shrek", corto: "Shrek", g: 1 },
  { t: "Coco", corto: "Coco", g: 1 },
  { t: "Intensa-Mente", corto: "Intensa-Mente", g: 1 },
  { t: "Titanic", corto: "Titanic", g: 2 },
  { t: "Diario de una pasión", corto: "Diario de una pasión", g: 2 },
  { t: "La La Land", corto: "La La Land", g: 2 },
  { t: "Orgullo y prejuicio", corto: "Orgullo y prejuicio", g: 2 },
  { t: "El documental de tu primo", corto: "Doc. de tu primo", g: 3 },
];
export const NP = PELIS.length;
export const DOC = 12;
export const colorPeli = (i: number) => (PELIS[i].g === 3 ? "#6b7280" : GCOLOR[PELIS[i].g]);

/** Matriz de puntuaciones: null = hueco (esa persona no la vio o no la puntuó). */
export type Matriz = (number | null)[][];

const ANG = [0, (2 * Math.PI) / 3, (4 * Math.PI) / 3];

function genMatriz(): { R: Matriz; nombres: string[] } {
  const r = rng(2024);
  const nu = 40;
  const items = PELIS.map((p) => {
    const a = (p.g === 3 ? ANG[0] : ANG[p.g]) + 0.25 * r.gauss();
    const m = 0.85 + 0.2 * r.next();
    return { v: [m * Math.cos(a), m * Math.sin(a)], b: 0.35 * r.gauss() };
  });
  // Las populares se ven más.
  const verla = [0.5, 0.35, 0.45, 0.4, 0.6, 0.55, 0.4, 0.45, 0.6, 0.35, 0.45, 0.35, 0];
  const R: Matriz = [];
  for (let u = 0; u < nu; u++) {
    const g = u % 3;
    const a = ANG[g] + 0.55 * r.gauss();
    const m = 0.6 + 0.6 * r.next();
    const tu = [m * Math.cos(a), m * Math.sin(a)];
    const bu = 0.4 * r.gauss();
    const fila: (number | null)[] = [];
    for (let i = 0; i < NP; i++) {
      const it = items[i];
      const raw = 3.1 + bu + it.b + 1.6 * (tu[0] * it.v[0] + tu[1] * it.v[1]) + 0.45 * r.gauss();
      const ve = r.next() < verla[i] + (it.v[0] * tu[0] + it.v[1] * tu[1] > 0.2 ? 0.15 : 0);
      fila.push(ve ? Math.max(1, Math.min(5, Math.round(raw))) : null);
    }
    R.push(fila);
  }
  // El documental: lo vieron sólo dos personas (tu primo y su novia) y le pusieron 5.
  R.forEach((f) => (f[DOC] = null));
  R[5][DOC] = 5;
  R[17][DOC] = 5;
  // Ana (fila 0) es la protagonista de los vecinos: le dejamos huecos en las que vamos a predecir.
  R[0] = [5, 4, null, 5, 2, null, 1, null, 2, 1, null, 1, null];
  const nombres = R.map((_, u) => (u === 0 ? "Ana" : `Persona ${u + 1}`));
  return { R, nombres };
}

const GEN = genMatriz();
export const R = GEN.R;
export const NOMBRES = GEN.nombres;
export const NU = R.length;

export function llenado(M: Matriz) {
  let n = 0;
  M.forEach((f) => f.forEach((v) => v !== null && n++));
  return { n, total: M.length * M[0].length, frac: n / (M.length * M[0].length) };
}

/* ═══════════════════════ Popularidad ═══════════════════════ */

export function statsPeli(M: Matriz) {
  const all: number[] = [];
  M.forEach((f) => f.forEach((v) => v !== null && all.push(v)));
  const C = all.reduce((s, v) => s + v, 0) / all.length;
  const pelis = M[0].map((_, i) => {
    const vs = M.map((f) => f[i]).filter((v): v is number => v !== null);
    const media = vs.length ? vs.reduce((s, v) => s + v, 0) / vs.length : C;
    return { i, n: vs.length, media };
  });
  return { C, pelis };
}
export const STATS = statsPeli(R);
/** Promedio suavizado ("bayesiano"): como si cada película arrancara con m votos imaginarios de nota C. */
export const suavizado = (n: number, media: number, m: number, C: number) => (n * media + m * C) / (n + m);

/* ═══════════════════════ Vecinos de usuarios ═══════════════════════ */

const mediaDe = (f: (number | null)[]) => {
  const vs = f.filter((v): v is number => v !== null);
  return vs.length ? vs.reduce((s, v) => s + v, 0) / vs.length : 3;
};

/** Similitud coseno entre dos personas sobre las películas que vieron las dos, con las notas centradas en 3. */
export function simUsuarios(a: (number | null)[], b: (number | null)[]) {
  let ab = 0;
  let aa = 0;
  let bb = 0;
  let n = 0;
  for (let i = 0; i < a.length; i++) {
    const x = a[i];
    const y = b[i];
    if (x === null || y === null) continue;
    const xc = x - 3;
    const yc = y - 3;
    ab += xc * yc;
    aa += xc * xc;
    bb += yc * yc;
    n++;
  }
  if (!n || !aa || !bb) return { s: 0, n };
  // Con pocas películas en común la similitud se encoge (no confiamos en dos coincidencias).
  return { s: (ab / Math.sqrt(aa * bb)) * (n / (n + 2)), n };
}

export type Vecino = { u: number; s: number; r: number };

/** Predicción de la nota de `fila` para la película i, con los k vecinos más parecidos que la vieron. */
export function predUsuarios(fila: (number | null)[], i: number, k: number, excluir = -1) {
  const mu = mediaDe(fila);
  const cands: Vecino[] = [];
  for (let u = 0; u < NU; u++) {
    if (u === excluir) continue;
    const r = R[u][i];
    if (r === null) continue;
    const { s } = simUsuarios(fila, R[u]);
    if (s > 0) cands.push({ u, s, r });
  }
  cands.sort((a, b) => b.s - a.s);
  const top = cands.slice(0, k);
  let num = 0;
  let den = 0;
  top.forEach((v) => {
    num += v.s * (v.r - mediaDe(R[v.u]));
    den += v.s;
  });
  const pred = den ? Math.max(1, Math.min(5, mu + num / den)) : STATS.pelis[i].media;
  return { pred, top, mu, cands };
}

/** Recomendaciones para alguien que puntuó `fila` (nulls = no vista). Sin puntuaciones: popularidad suavizada. */
export function recomendar(fila: (number | null)[], k = 5) {
  const vistas = fila.filter((v) => v !== null).length;
  return fila
    .map((v, i) => {
      if (v !== null) return null;
      const pred = vistas ? predUsuarios(fila, i, k).pred : suavizado(STATS.pelis[i].n, STATS.pelis[i].media, 5, STATS.C);
      return { i, pred };
    })
    .filter((x): x is { i: number; pred: number } => x !== null && x.i !== DOC)
    .sort((a, b) => b.pred - a.pred);
}

/* ═══════════════════════ Vecinos de ítems ═══════════════════════ */

/** Coseno ajustado entre películas: a cada nota se le resta el promedio de quien la puso. */
export function simItems(M: Matriz) {
  const mu = M.map(mediaDe);
  const n = M[0].length;
  const S: number[][] = Array.from({ length: n }, () => Array(n).fill(0));
  const comun: number[][] = Array.from({ length: n }, () => Array(n).fill(0));
  for (let i = 0; i < n; i++)
    for (let j = 0; j < n; j++) {
      let ab = 0;
      let aa = 0;
      let bb = 0;
      let c = 0;
      M.forEach((f, u) => {
        const x = f[i];
        const y = f[j];
        if (x === null || y === null) return;
        ab += (x - mu[u]) * (y - mu[u]);
        aa += (x - mu[u]) ** 2;
        bb += (y - mu[u]) ** 2;
        c++;
      });
      comun[i][j] = c;
      S[i][j] = i === j ? 1 : aa && bb ? (ab / Math.sqrt(aa * bb)) * (c / (c + 3)) : 0;
    }
  return { S, comun };
}
export const SIM_ITEMS = simItems(R);

/* ═══════════════════════ Factorización de matrices (SGD) ═══════════════════════ */

export type Obs = { u: number; i: number; r: number };
export type Snap = { P: number[][]; Q: number[][]; bu: number[]; bi: number[]; mu: number; rmseTr: number; rmseTe: number };

export function observaciones(M: Matriz) {
  const out: Obs[] = [];
  M.forEach((f, u) => f.forEach((r, i) => r !== null && out.push({ u, i, r })));
  return out;
}

export function separar(obs: Obs[], fracTest: number, seed: number) {
  const r = rng(seed);
  const tr: Obs[] = [];
  const te: Obs[] = [];
  obs.forEach((o) => (r.next() < fracTest ? te : tr).push(o));
  return { tr, te };
}

const dot = (a: number[], b: number[]) => a.reduce((s, v, k) => s + v * b[k], 0);
const clip = (v: number) => Math.max(1, Math.min(5, v));

export function predMF(s: Pick<Snap, "P" | "Q" | "bu" | "bi" | "mu">, u: number, i: number) {
  return s.mu + s.bu[u] + s.bi[i] + dot(s.P[u], s.Q[i]);
}

function rmse(s: Pick<Snap, "P" | "Q" | "bu" | "bi" | "mu">, obs: Obs[]) {
  if (!obs.length) return 0;
  return Math.sqrt(obs.reduce((acc, o) => acc + (clip(predMF(s, o.u, o.i)) - o.r) ** 2, 0) / obs.length);
}

/**
 * Entrena r̂ = μ + b_u + b_i + p_u·q_i con descenso de gradiente estocástico (el método de Simon Funk, 2006).
 * Devuelve una foto por época para poder mostrar el entrenamiento.
 */
export function entrenarMF(
  nu: number,
  ni: number,
  tr: Obs[],
  te: Obs[],
  { k = 2, epocas = 60, lr = 0.03, lambda = 0.06, seed = 7, init = 0.35 }: { k?: number; epocas?: number; lr?: number; lambda?: number; seed?: number; init?: number } = {},
) {
  const r = rng(seed);
  const mu = tr.reduce((s, o) => s + o.r, 0) / tr.length;
  const P = Array.from({ length: nu }, () => Array.from({ length: k }, () => init * r.gauss()));
  const Q = Array.from({ length: ni }, () => Array.from({ length: k }, () => init * r.gauss()));
  const bu = Array(nu).fill(0);
  const bi = Array(ni).fill(0);
  const fotos: Snap[] = [];
  const foto = () => {
    const s = { P: P.map((p) => [...p]), Q: Q.map((q) => [...q]), bu: [...bu], bi: [...bi], mu };
    fotos.push({ ...s, rmseTr: rmse(s, tr), rmseTe: rmse(s, te) });
  };
  foto();
  const orden = tr.map((_, j) => j);
  for (let e = 0; e < epocas; e++) {
    for (let j = orden.length - 1; j > 0; j--) {
      const x = Math.floor(r.next() * (j + 1));
      [orden[j], orden[x]] = [orden[x], orden[j]];
    }
    for (const j of orden) {
      const { u, i, r: y } = tr[j];
      const err = y - (mu + bu[u] + bi[i] + dot(P[u], Q[i]));
      bu[u] += lr * (err - lambda * bu[u]);
      bi[i] += lr * (err - lambda * bi[i]);
      for (let f = 0; f < k; f++) {
        const pu = P[u][f];
        const qi = Q[i][f];
        P[u][f] += lr * (err * qi - lambda * pu);
        Q[i][f] += lr * (err * pu - lambda * qi);
      }
    }
    foto();
  }
  return fotos;
}

// El documental queda afuera de la factorización: con dos votos no hay nada que aprender de él.
const OBS = observaciones(R).filter((o) => o.i !== DOC);
export const SPLIT = separar(OBS, 0.15, 99);
export const FOTOS = entrenarMF(NU, NP, SPLIT.tr, SPLIT.te, { epocas: 60 });
export const FINAL = FOTOS[FOTOS.length - 1];

/** Recomendación para un punto libre del mapa de gustos: nota = μ + b_i + p·q_i (sin sesgo de persona). */
export function recPunto(p: number[], s: Snap = FINAL) {
  return s.Q.map((q, i) => ({ i, pred: clip(s.mu + s.bi[i] + dot(p, q)) }))
    .filter((x) => x.i !== DOC)
    .sort((a, b) => b.pred - a.pred);
}

/* ═══════════════════════ Mundo simulado grande (arranque en frío, burbuja, evaluación) ═══════════════════════ */

export const SIM_NU = 400;
export const SIM_NI = 45;
export const SIM_GEN = Array.from({ length: SIM_NI }, (_, i) => (i % 3) as Genero);
export const SIM_NOMBRE = SIM_GEN.map((g, i) => `${GENEROS[g]} ${Math.floor(i / 3) + 1}`);

function genSim() {
  const r = rng(31);
  const items = SIM_GEN.map((g) => {
    const a = ANG[g] + 0.3 * r.gauss();
    const m = 0.8 + 0.3 * r.next();
    return { v: [m * Math.cos(a), m * Math.sin(a)], b: 0.4 * r.gauss() };
  });
  const M: Matriz = [];
  for (let u = 0; u < SIM_NU; u++) {
    const g = Math.floor(r.next() * 3);
    const a = ANG[g] + 0.6 * r.gauss();
    const m = 0.5 + 0.7 * r.next();
    const t = [m * Math.cos(a), m * Math.sin(a)];
    const b = 0.35 * r.gauss();
    M.push(
      items.map((it) => {
        const afin = t[0] * it.v[0] + t[1] * it.v[1];
        // Uno tiende a ver lo que le gusta: la probabilidad de haberla visto sube con la afinidad.
        const ve = r.next() < 0.22 + 0.25 * Math.max(0, afin) + 0.08 * it.b;
        if (!ve) return null;
        return clip(Math.round(3 + b + it.b + 1.5 * afin + 0.5 * r.gauss()));
      }),
    );
  }
  return M;
}
export const SIM = genSim();

/** Usuarios de prueba (los últimos 100) y el resto para entrenar. */
const NTEST = 100;
const SIM_TRAIN_U = SIM_NU - NTEST;

/** Para evaluar rankings: a cada usuario de prueba le escondemos el 30 % de sus notas. */
function splitRanking() {
  const r = rng(5);
  const tr: Obs[] = [];
  const oculto: Obs[][] = Array.from({ length: SIM_NU }, () => []);
  SIM.forEach((f, u) =>
    f.forEach((v, i) => {
      if (v === null) return;
      if (u >= SIM_TRAIN_U && r.next() < 0.3) oculto[u].push({ u, i, r: v });
      else tr.push({ u, i, r: v });
    }),
  );
  return { tr, oculto };
}

let cacheEval: ReturnType<typeof calcEval> | null = null;

function calcEval() {
  const { tr, oculto } = splitRanking();
  const mf = entrenarMF(SIM_NU, SIM_NI, tr, [], { epocas: 40, lr: 0.02, lambda: 0.08, seed: 3, init: 0.1 });
  const s = mf[mf.length - 1];
  const vistos: Set<number>[] = Array.from({ length: SIM_NU }, () => new Set());
  tr.forEach((o) => vistos[o.u].add(o.i));
  // Popularidad: cuántas personas la vieron (la regla de "lo más visto").
  const cuenta = Array(SIM_NI).fill(0);
  tr.forEach((o) => cuenta[o.i]++);
  const usuarios: { u: number; rel: Set<number>; listas: number[][] }[] = [];
  const r = rng(77);
  for (let u = SIM_TRAIN_U; u < SIM_NU; u++) {
    const rel = new Set(oculto[u].filter((o) => o.r >= 4).map((o) => o.i));
    if (!rel.size) continue;
    const cand = Array.from({ length: SIM_NI }, (_, i) => i).filter((i) => !vistos[u].has(i));
    const azar = [...cand];
    for (let j = azar.length - 1; j > 0; j--) {
      const x = Math.floor(r.next() * (j + 1));
      [azar[j], azar[x]] = [azar[x], azar[j]];
    }
    const pop = [...cand].sort((a, b) => cuenta[b] - cuenta[a]);
    const fac = [...cand].sort((a, b) => predMF(s, u, b) - predMF(s, u, a));
    usuarios.push({ u, rel, listas: [azar, pop, fac] });
  }
  const precisionAt = (m: number, k: number) =>
    usuarios.reduce((acc, x) => acc + x.listas[m].slice(0, k).filter((i) => x.rel.has(i)).length / k, 0) / usuarios.length;
  const recallAt = (m: number, k: number) =>
    usuarios.reduce((acc, x) => acc + x.listas[m].slice(0, k).filter((i) => x.rel.has(i)).length / x.rel.size, 0) / usuarios.length;
  return { usuarios, precisionAt, recallAt, modelo: s };
}
export function evaluacion() {
  if (!cacheEval) cacheEval = calcEval();
  return cacheEval;
}

/* ───────── Arranque en frío: usuarios nuevos, fuera del entrenamiento ───────── */

/** Encuentra el vector de gustos de alguien nuevo a partir de unas pocas notas (cuadrados mínimos con freno). */
export function plegar(s: Snap, notas: Obs[], lambda = 0.6) {
  // Resuelve (QᵀQ + λI) p = Qᵀ(r − μ − b_i), con k = 2.
  let a = lambda;
  let b = 0;
  let d = lambda;
  let y0 = 0;
  let y1 = 0;
  notas.forEach((o) => {
    const q = s.Q[o.i];
    const e = o.r - s.mu - s.bi[o.i];
    a += q[0] * q[0];
    b += q[0] * q[1];
    d += q[1] * q[1];
    y0 += q[0] * e;
    y1 += q[1] * e;
  });
  const det = a * d - b * b;
  return [(d * y0 - b * y1) / det, (a * y1 - b * y0) / det];
}

let cacheFrio: ReturnType<typeof calcFrio> | null = null;
export const FRIO_MAX = 10;

function calcFrio() {
  const tr: Obs[] = [];
  SIM.forEach((f, u) => u < SIM_TRAIN_U && f.forEach((v, i) => v !== null && tr.push({ u, i, r: v })));
  const mf = entrenarMF(SIM_NU, SIM_NI, tr, [], { epocas: 40, lr: 0.02, lambda: 0.08, seed: 4, init: 0.1 });
  const s = mf[mf.length - 1];
  const r = rng(13);
  const pop: number[] = [];
  const per: number[] = [];
  const mezcladas: Obs[][] = [];
  for (let u = SIM_TRAIN_U; u < SIM_NU; u++) {
    const notas: Obs[] = [];
    SIM[u].forEach((v, i) => v !== null && notas.push({ u, i, r: v }));
    for (let j = notas.length - 1; j > 0; j--) {
      const x = Math.floor(r.next() * (j + 1));
      [notas[j], notas[x]] = [notas[x], notas[j]];
    }
    if (notas.length >= FRIO_MAX + 5) mezcladas.push(notas);
  }
  for (let n = 0; n <= FRIO_MAX; n++) {
    let sp = 0;
    let sf = 0;
    let cnt = 0;
    for (const notas of mezcladas) {
      // Las últimas 5 notas de cada persona quedan fijas como examen; las primeras n son las que nos "cuenta".
      const examen = notas.slice(-5);
      const dadas = notas.slice(0, n);
      const p = plegar(s, dadas);
      examen.forEach((o) => {
        sp += Math.abs(clip(s.mu + s.bi[o.i]) - o.r);
        sf += Math.abs(clip(s.mu + s.bi[o.i] + dot(p, s.Q[o.i])) - o.r);
      });
      cnt++;
    }
    pop.push(sp / (5 * cnt));
    per.push(sf / (5 * cnt));
  }
  return { pop, per, n: mezcladas.length };
}
export function frio() {
  if (!cacheFrio) cacheFrio = calcFrio();
  return cacheFrio;
}

/* ───────── Burbuja y diversidad: reordenar con MMR ───────── */

/**
 * Relevancia marginal máxima (MMR): en cada lugar de la lista elegís la que maximiza
 * λ·relevancia − (1 − λ)·parecido con lo que ya pusiste.
 */
export function mmr(cand: number[], rel: (i: number) => number, sim: (i: number, j: number) => number, lambda: number, n: number) {
  const elegidas: number[] = [];
  const quedan = new Set(cand);
  while (elegidas.length < n && quedan.size) {
    let best = -1;
    let bestV = -Infinity;
    quedan.forEach((i) => {
      const parecido = elegidas.length ? Math.max(...elegidas.map((j) => sim(i, j))) : 0;
      const v = lambda * rel(i) - (1 - lambda) * parecido;
      if (v > bestV) {
        bestV = v;
        best = i;
      }
    });
    elegidas.push(best);
    quedan.delete(best);
  }
  return elegidas;
}

export function burbuja() {
  const { modelo: s } = evaluacion();
  // Una persona de prueba fanática de la acción: su vector apunta hacia donde quedaron las películas de acción.
  const acc = s.Q.filter((_, i) => SIM_GEN[i] === 0);
  const cx = acc.reduce((t, q) => t + q[0], 0) / acc.length;
  const cy = acc.reduce((t, q) => t + q[1], 0) / acc.length;
  const nn = Math.hypot(cx, cy) || 1;
  const p = [(1.3 * cx) / nn, (1.3 * cy) / nn];
  const rel = (i: number) => (s.mu + s.bi[i] + dot(p, s.Q[i]) - 1) / 4;
  const norm = s.Q.map((q) => Math.hypot(q[0], q[1]) || 1);
  const sim = (i: number, j: number) => (dot(s.Q[i], s.Q[j]) / (norm[i] * norm[j]) + 1) / 2;
  const cand = Array.from({ length: SIM_NI }, (_, i) => i);
  return { rel, sim, cand, pred: (i: number) => clip(s.mu + s.bi[i] + dot(p, s.Q[i])) };
}

/* ═══════════════════════ MovieLens 100K (dato público) ═══════════════════════ */

/** Benchmark publicado por la librería Surprise: validación cruzada de 5 pliegues, parámetros por defecto. */
export const MOVIELENS = [
  { a: "Al azar", rmse: 1.518, mae: 1.219 },
  { a: "Vecinos (k-NN)", rmse: 0.98, mae: 0.774 },
  { a: "NMF", rmse: 0.963, mae: 0.758 },
  { a: "Vecinos centrados", rmse: 0.951, mae: 0.749 },
  { a: "Slope One", rmse: 0.946, mae: 0.743 },
  { a: "Sólo sesgos", rmse: 0.944, mae: 0.748 },
  { a: "SVD (factorización)", rmse: 0.934, mae: 0.737 },
  { a: "Vecinos + sesgos", rmse: 0.931, mae: 0.733 },
  { a: "SVD++", rmse: 0.919, mae: 0.721 },
];
