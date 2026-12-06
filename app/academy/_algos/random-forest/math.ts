/** Datos, bosques y cálculos de la lección de random forest. Todo con semilla fija y calculado en el navegador. */

import { rng } from "@/app/academy/_kit";
import { bosque, crecer, exactitud, importanciaMDI, predBosque, predecir, type Dato, type Nodo } from "../_arboles-comun/arbol";
import { grilla } from "../_arboles-comun/dibujo";
import { cobertura, gimnasio6, helado } from "../_arboles-comun/datos";

/* ─────────────── Pedidos alrededor de un local ─────────────── */

export const COB = cobertura(120, 5);
export const COB_TEST = cobertura(1000, 99);
export const COB_B: [number, number, number, number] = [-4, 4, -4, 4];
export const NG = 44;

export const COB_ARBOL = crecer(COB, {});
/** Con dos columnas, max_features = "sqrt" de scikit-learn da 1: cada corte sortea una de las dos. */
export const COB_BOSQUE = bosque(COB, { B: 100, seed: 3, mtry: 1 });
export const ACC_ARBOL = exactitud(COB_TEST, (f) => predecir(COB_ARBOL, f));
export const ACC_BOSQUE = exactitud(COB_TEST, (f) => predBosque(COB_BOSQUE.arboles, f));
export const ACC_UNO = COB_BOSQUE.arboles.reduce((a, t) => a + exactitud(COB_TEST, (f) => predecir(t, f)), 0) / COB_BOSQUE.arboles.length;

let grillas: number[][] | null = null;
/** Grilla de cada árbol del bosque (se calcula una vez, al primer uso). */
export function grillasBosque() {
  if (!grillas) grillas = COB_BOSQUE.arboles.map((t) => grilla((f) => predecir(t, f), COB_B, NG, NG));
  return grillas;
}
/** Promedio de las grillas de los primeros k árboles. */
export function grillaPromedio(k: number) {
  const gs = grillasBosque();
  const m = Math.max(1, Math.min(k, gs.length));
  const out = new Array(NG * NG).fill(0);
  for (let b = 0; b < m; b++) for (let i = 0; i < out.length; i++) out[i] += gs[b][i] / m;
  return out;
}

let curvaK: { k: number; acc: number }[] | null = null;
/** Exactitud en test del bosque con los primeros k árboles, k = 1…100. */
export function curvaArboles() {
  if (!curvaK) {
    const sum = new Array(COB_TEST.length).fill(0);
    curvaK = COB_BOSQUE.arboles.map((t, b) => {
      let ok = 0;
      COB_TEST.forEach((d, i) => {
        sum[i] += predecir(t, d.f);
        if ((sum[i] / (b + 1) >= 0.5 ? 1 : 0) === d.c) ok++;
      });
      return { k: b + 1, acc: ok / COB_TEST.length };
    });
  }
  return curvaK;
}

/** Exactitud "fuera de la bolsa": cada pedido votado sólo por los árboles que no lo vieron. */
export const OOB = (() => {
  let ok = 0;
  let n = 0;
  COB.forEach((d, i) => {
    const ts = COB_BOSQUE.arboles.filter((_, b) => !COB_BOSQUE.bolsas[b].includes(i));
    if (!ts.length) return;
    n++;
    const p = ts.reduce((a, t) => a + predecir(t, d.f), 0) / ts.length;
    if ((p >= 0.5 ? 1 : 0) === d.c) ok++;
  });
  return ok / Math.max(1, n);
})();

/* ─────────────── La multitud (datos ilustrativos) ─────────────── */

export const BUEY = 1198;
export const SIGMA = 75;
const rc = rng(1907);
const Z_IND = Array.from({ length: 800 }, () => rc.gauss());
const Z_Y = Array.from({ length: 800 }, () => rc.next());
/** Error compartido (el «rumor»): fijo, para que se vea dónde queda el promedio. */
export const Z_COMUN = 0.9;
export function apuestas(rho: number) {
  return Z_IND.map((z, i) => ({ v: BUEY + SIGMA * (Math.sqrt(rho) * Z_COMUN + Math.sqrt(1 - rho) * z), y: Z_Y[i] }));
}
/** Desvío del promedio de B apuestas con correlación rho: σ·√(ρ + (1 − ρ)/B). */
export const errTeorico = (B: number, rho: number) => SIGMA * Math.sqrt(rho + (1 - rho) / B);

/* ─────────────── Bootstrap ─────────────── */

/** Cuántas veces sale cada pedido en el sorteo k (120 sorteos con reposición). */
export function bolsa(k: number) {
  const r = rng(500 + k * 17);
  const cnt = new Array(COB.length).fill(0);
  for (let i = 0; i < COB.length; i++) cnt[Math.floor(r.next() * COB.length)]++;
  return cnt;
}
export function arbolDeBolsa(cnt: number[]): Nodo {
  const idx: number[] = [];
  cnt.forEach((c, i) => {
    for (let j = 0; j < c; j++) idx.push(i);
  });
  return crecer(COB, {}, idx);
}

/* ─────────────── Gimnasio con seis columnas ─────────────── */

export const G6 = gimnasio6(300, 21);
export const G6_TEST = gimnasio6(600, 22);

export type FilaMtry = { mtry: number; acc: number; uno: number; corr: number; raices: number[] };
let filas: FilaMtry[] | null = null;
/** Para cada max_features 1…6: exactitud del bosque, de un árbol promedio, parecido entre árboles y variable de la raíz. */
export function tablaMtry() {
  if (!filas) {
    filas = [1, 2, 3, 4, 5, 6].map((mtry) => {
      const b = bosque(G6, { B: 40, mtry, seed: 5 });
      const P = b.arboles.map((t) => G6_TEST.map((d) => predecir(t, d.f)));
      let cs = 0;
      let np = 0;
      for (let i = 0; i < P.length; i++)
        for (let j = i + 1; j < P.length; j++) {
          const x = P[i];
          const y = P[j];
          const mx = x.reduce((a, v) => a + v, 0) / x.length;
          const my = y.reduce((a, v) => a + v, 0) / y.length;
          let sxy = 0;
          let sxx = 0;
          let syy = 0;
          for (let k = 0; k < x.length; k++) {
            sxy += (x[k] - mx) * (y[k] - my);
            sxx += (x[k] - mx) ** 2;
            syy += (y[k] - my) ** 2;
          }
          if (sxx > 0 && syy > 0) {
            cs += sxy / Math.sqrt(sxx * syy);
            np++;
          }
        }
      const raices = [0, 0, 0, 0, 0, 0];
      b.arboles.forEach((t) => {
        if (t.feat !== undefined) raices[t.feat]++;
      });
      const uno = b.arboles.reduce((a, t) => a + exactitud(G6_TEST, (f) => predecir(t, f)), 0) / b.arboles.length;
      return { mtry, acc: exactitud(G6_TEST, (f) => predBosque(b.arboles, f)), uno, corr: cs / Math.max(1, np), raices };
    });
  }
  return filas;
}

let imps: { mdi: number[]; perm: number[]; base: number } | null = null;
/** Importancia MDI y por permutación (en test) de un bosque de 60 árboles con max_features = 2. */
export function importancias() {
  if (!imps) {
    const b = bosque(G6, { B: 60, mtry: 2, seed: 5 });
    const mdi = importanciaMDI(b.arboles, 6);
    const base = exactitud(G6_TEST, (f) => predBosque(b.arboles, f));
    const perm = [0, 1, 2, 3, 4, 5].map((j) => {
      let s = 0;
      for (let rep = 0; rep < 3; rep++) {
        const r = rng(91 + rep * 31 + j * 7);
        const idx = G6_TEST.map((_, i) => i);
        for (let k = idx.length - 1; k > 0; k--) {
          const q = Math.floor(r.next() * (k + 1));
          [idx[k], idx[q]] = [idx[q], idx[k]];
        }
        const mezclado: Dato[] = G6_TEST.map((d, i) => ({ f: d.f.map((v, c) => (c === j ? G6_TEST[idx[i]].f[j] : v)), c: d.c }));
        s += base - exactitud(mezclado, (f) => predBosque(b.arboles, f));
      }
      return Math.max(0, s / 3);
    });
    imps = { mdi, perm, base };
  }
  return imps;
}

/* ─────────────── Helado: bosque de regresión ─────────────── */

export const HELADO = helado(40, 21);
export const H_ARBOL = crecer(HELADO, { criterio: "mse" });
export const H_BOSQUE = bosque(HELADO, { B: 100, seed: 4, criterio: "mse" });
