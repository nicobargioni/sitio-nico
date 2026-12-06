/** Matemática y datos de la lección de t-SNE y UMAP. t-SNE corre de verdad en el navegador (versión exacta, O(n²)). */

import { rng } from "@/app/academy/_kit/util";
import { LAB, PIX } from "./digitos";

export type Pt = number[];

/* ───────── Distancias y probabilidades de vecino ───────── */

/** Distancias al cuadrado entre todos los pares (matriz n × n aplanada). */
export function dist2(X: Pt[]) {
  const n = X.length;
  const D = new Float64Array(n * n);
  for (let i = 0; i < n; i++)
    for (let j = i + 1; j < n; j++) {
      let s = 0;
      for (let c = 0; c < X[i].length; c++) {
        const d = X[i][c] - X[j][c];
        s += d * d;
      }
      D[i * n + j] = s;
      D[j * n + i] = s;
    }
  return D;
}

/**
 * Probabilidades condicionales p(j|i) de una fila: una campana alrededor de i con el ancho (σ) justo para que la
 * perplejidad (2 elevado a la entropía) sea la pedida. Búsqueda binaria sobre β = 1 / (2σ²).
 */
export function filaP(D: Float64Array, n: number, i: number, perp: number, out: Float64Array) {
  const objetivo = Math.log(perp);
  let beta = 1;
  let lo = -Infinity;
  let hi = Infinity;
  // Escala inicial razonable: la mediana aproximada de las distancias de esa fila.
  let dmin = Infinity;
  for (let j = 0; j < n; j++) if (j !== i && D[i * n + j] < dmin) dmin = D[i * n + j];
  for (let it = 0; it < 60; it++) {
    let sum = 0;
    let sumDP = 0;
    for (let j = 0; j < n; j++) {
      if (j === i) {
        out[j] = 0;
        continue;
      }
      const d = D[i * n + j] - dmin;
      const p = Math.exp(-d * beta);
      out[j] = p;
      sum += p;
      sumDP += d * p;
    }
    const H = Math.log(sum) + (beta * sumDP) / sum;
    for (let j = 0; j < n; j++) out[j] /= sum;
    const diff = H - objetivo;
    if (Math.abs(diff) < 1e-5) break;
    if (diff > 0) {
      lo = beta;
      beta = hi === Infinity ? beta * 2 : (beta + hi) / 2;
    } else {
      hi = beta;
      beta = lo === -Infinity ? beta / 2 : (beta + lo) / 2;
    }
  }
  return beta;
}

/** Matriz P simétrica de t-SNE: p_ij = (p(j|i) + p(i|j)) / 2n. */
export function matrizP(D: Float64Array, n: number, perp: number) {
  const Pc = new Float64Array(n * n);
  const fila = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    filaP(D, n, i, perp, fila);
    Pc.set(fila, i * n);
  }
  const P = new Float64Array(n * n);
  for (let i = 0; i < n; i++)
    for (let j = 0; j < n; j++) P[i * n + j] = Math.max((Pc[i * n + j] + Pc[j * n + i]) / (2 * n), 1e-12);
  return P;
}

/* ───────── t-SNE (van der Maaten y Hinton, 2008) ───────── */

export const EXAGERACION = 12;
export const FIN_EXAGERACION = 250;

/**
 * Optimizador de t-SNE paso a paso: descenso de gradiente con momento y ganancias adaptativas, y exageración
 * temprana durante las primeras 250 iteraciones (como sklearn). Arranca de puntos al azar muy juntos (semilla fija).
 */
export class TSNE {
  n: number;
  P: Float64Array;
  Y: Float64Array;
  upd: Float64Array;
  gains: Float64Array;
  iter = 0;
  lr: number;
  private num: Float64Array;
  private grad: Float64Array;

  constructor(P: Float64Array, n: number, seed = 7, lr?: number, init?: [number, number][]) {
    this.n = n;
    this.P = P;
    const r = rng(seed);
    this.Y = new Float64Array(n * 2).map(() => r.gauss() * 1e-4);
    if (init) {
      // Arranque desde otro mapa (por ejemplo PCA), reescalado a un desvío de 1e-4 como hace scikit-learn.
      const sd = Math.sqrt(init.reduce((s, p) => s + p[0] * p[0], 0) / n) || 1;
      init.forEach((p, i) => {
        this.Y[2 * i] = (p[0] / sd) * 1e-4;
        this.Y[2 * i + 1] = (p[1] / sd) * 1e-4;
      });
    }
    this.upd = new Float64Array(n * 2);
    this.gains = new Float64Array(n * 2).fill(1);
    this.num = new Float64Array(n * n);
    this.grad = new Float64Array(n * 2);
    this.lr = lr ?? Math.max(n / EXAGERACION / 4, 50) * 4;
  }

  /** Una iteración. Devuelve la suma de las similitudes en el mapa (Z), útil para la divergencia. */
  step() {
    const { n, P, Y, num, grad, upd, gains } = this;
    const ex = this.iter < FIN_EXAGERACION ? EXAGERACION : 1;
    const mom = this.iter < FIN_EXAGERACION ? 0.5 : 0.8;
    let Z = 0;
    for (let i = 0; i < n; i++) {
      const xi = Y[2 * i];
      const yi = Y[2 * i + 1];
      for (let j = i + 1; j < n; j++) {
        const dx = xi - Y[2 * j];
        const dy = yi - Y[2 * j + 1];
        const q = 1 / (1 + dx * dx + dy * dy);
        num[i * n + j] = q;
        num[j * n + i] = q;
        Z += 2 * q;
      }
    }
    grad.fill(0);
    for (let i = 0; i < n; i++) {
      let gx = 0;
      let gy = 0;
      const xi = Y[2 * i];
      const yi = Y[2 * i + 1];
      for (let j = 0; j < n; j++) {
        if (j === i) continue;
        const q = num[i * n + j];
        const mult = (ex * P[i * n + j] - q / Z) * q;
        gx += mult * (xi - Y[2 * j]);
        gy += mult * (yi - Y[2 * j + 1]);
      }
      grad[2 * i] = 4 * gx;
      grad[2 * i + 1] = 4 * gy;
    }
    let mx = 0;
    let my = 0;
    for (let k = 0; k < 2 * n; k++) {
      const g = grad[k];
      gains[k] = Math.sign(g) !== Math.sign(upd[k]) ? gains[k] + 0.2 : Math.max(0.01, gains[k] * 0.8);
      upd[k] = mom * upd[k] - this.lr * gains[k] * g;
      Y[k] += upd[k];
      if (k % 2 === 0) mx += Y[k];
      else my += Y[k];
    }
    mx /= n;
    my /= n;
    for (let i = 0; i < n; i++) {
      Y[2 * i] -= mx;
      Y[2 * i + 1] -= my;
    }
    this.iter++;
    return Z;
  }

  /** Divergencia de Kullback-Leibler entre P y Q: cuánto difieren los vecinos del mapa de los de verdad. */
  kl() {
    const { n, P, Y } = this;
    let Z = 0;
    const q = new Float64Array(n * n);
    for (let i = 0; i < n; i++)
      for (let j = i + 1; j < n; j++) {
        const dx = Y[2 * i] - Y[2 * j];
        const dy = Y[2 * i + 1] - Y[2 * j + 1];
        const v = 1 / (1 + dx * dx + dy * dy);
        q[i * n + j] = v;
        Z += 2 * v;
      }
    let s = 0;
    for (let i = 0; i < n; i++)
      for (let j = i + 1; j < n; j++) {
        const p = P[i * n + j];
        s += 2 * p * Math.log(p / Math.max(q[i * n + j] / Z, 1e-12));
      }
    return s;
  }

  puntos(): [number, number][] {
    return Array.from({ length: this.n }, (_, i) => [this.Y[2 * i], this.Y[2 * i + 1]]);
  }
}

/* ───────── PCA mínimo (dos componentes, iteración de potencias) ───────── */

export function pca2(X: Pt[]): [number, number][] {
  const n = X.length;
  const d = X[0].length;
  const m = new Array(d).fill(0);
  X.forEach((r) => r.forEach((v, j) => (m[j] += v / n)));
  const C = X.map((r) => r.map((v, j) => v - m[j]));
  const cov = Array.from({ length: d }, (_, a) => Array.from({ length: d }, (_, b) => C.reduce((s, r) => s + r[a] * r[b], 0) / (n - 1)));
  const vecs: number[][] = [];
  for (let k = 0; k < 2; k++) {
    let v = Array.from({ length: d }, (_, i) => 1 + ((i * 7919) % 13) / 13);
    for (let it = 0; it < 300; it++) {
      let w = cov.map((row) => row.reduce((s, c, j) => s + c * v[j], 0));
      vecs.forEach((u) => {
        const p = w.reduce((s, x, j) => s + x * u[j], 0);
        w = w.map((x, j) => x - p * u[j]);
      });
      const norm = Math.hypot(...w);
      v = w.map((x) => x / norm);
    }
    let big = 0;
    v.forEach((x, i) => {
      if (Math.abs(x) > Math.abs(v[big])) big = i;
    });
    vecs.push(v[big] < 0 ? v.map((x) => -x) : v);
  }
  return C.map((r) => [vecs[0].reduce((s, u, j) => s + u * r[j], 0), vecs[1].reduce((s, u, j) => s + u * r[j], 0)]);
}

/** Fracción promedio de los k vecinos más cercanos de cada punto (en los datos) que siguen siéndolo en el mapa. */
export function vecinosConservados(Dalto: Float64Array, mapa: [number, number][], k = 10) {
  const n = mapa.length;
  const top = (dist: (j: number) => number, i: number) => {
    const a: [number, number][] = [];
    for (let j = 0; j < n; j++) if (j !== i) a.push([dist(j), j]);
    a.sort((x, y) => x[0] - y[0]);
    return a.slice(0, k).map((x) => x[1]);
  };
  let tot = 0;
  for (let i = 0; i < n; i++) {
    const alto = new Set(top((j) => Dalto[i * n + j], i));
    const bajo = top((j) => (mapa[i][0] - mapa[j][0]) ** 2 + (mapa[i][1] - mapa[j][1]) ** 2, i);
    tot += bajo.filter((j) => alto.has(j)).length / k;
  }
  return tot / n;
}

/* ───────── Datos ───────── */

export function digitos() {
  const X: Pt[] = [];
  const y: number[] = [];
  for (let i = 0; i < LAB.length; i++) {
    const fila: number[] = [];
    for (let j = 0; j < 64; j++) fila.push(PIX.charCodeAt(i * 64 + j) - 97);
    X.push(fila);
    y.push(+LAB[i]);
  }
  return { X, y };
}

export type Grupo = { X: Pt[]; g: number[] };

function nube(r: ReturnType<typeof rng>, centros: Pt[], sds: number[], cuantos: number[]): Grupo {
  const X: Pt[] = [];
  const g: number[] = [];
  centros.forEach((c, k) => {
    for (let i = 0; i < cuantos[k]; i++) {
      X.push(c.map((v) => v + sds[k] * r.gauss()));
      g.push(k);
    }
  });
  return { X, g };
}

/** Cuatro grupos en 3D, de 60 puntos cada uno (ilustrativo). */
export function cuatroGrupos3D(): Grupo {
  const r = rng(2008);
  return nube(
    r,
    [
      [2.2, 2.2, 2.2],
      [-2.2, -2.2, 2.2],
      [-2.2, 2.2, -2.2],
      [2.2, -2.2, -2.2],
    ],
    [0.7, 0.7, 0.7, 0.7],
    [60, 60, 60, 60],
  );
}

/** Tres pares de grupos en 5 dimensiones: dentro de cada par, cerca; entre pares, lejos (ilustrativo). */
export function paresDeGrupos(): Grupo {
  const r = rng(30);
  const centros: Pt[] = [];
  const base: Pt[] = [
    [12, 0, 0, 0, 0],
    [0, 12, 0, 0, 0],
    [0, 0, 12, 0, 0],
  ];
  base.forEach((b) => {
    centros.push(b.map((v, i) => v + (i === 3 ? 2.2 : 0)));
    centros.push(b.map((v, i) => v + (i === 3 ? -2.2 : 0)));
  });
  return nube(r, centros, [0.8, 0.8, 0.8, 0.8, 0.8, 0.8], [40, 40, 40, 40, 40, 40]);
}

/** Trampas de lectura, en 2D para poder ver los datos de verdad al lado del mapa (ilustrativas). */
export function trampaTamanos(): Grupo {
  return nube(rng(5), [
    [-6, 0],
    [6, 0],
  ], [0.35, 2.4], [100, 100]);
}
export function trampaDistancias(): Grupo {
  return nube(rng(6), [
    [-14, -2],
    [-9, 3],
    [16, 0],
  ], [1, 1, 1], [70, 70, 70]);
}
export function trampaRuido(): Grupo {
  const r = rng(8);
  return { X: Array.from({ length: 300 }, () => [r.gauss() * 3, r.gauss() * 3]), g: new Array(300).fill(0) };
}
