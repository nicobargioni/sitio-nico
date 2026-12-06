/** Matemática y datos de la lección de PCA. Todo se calcula de verdad en el navegador, con semilla fija. */

import { rng } from "@/app/academy/_kit/util";
import { LAB, PIX } from "./digitos";

export type V3 = [number, number, number];

/* ───────── Álgebra chica ───────── */

/** Autovalores y autovectores de una matriz simétrica (método de Jacobi). Ordenados de mayor a menor. */
export function eigSym(A0: number[][]) {
  const n = A0.length;
  const A = A0.map((r) => r.slice());
  const V: number[][] = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 1 : 0)));
  for (let sweep = 0; sweep < 60; sweep++) {
    let off = 0;
    for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) off += A[p][q] * A[p][q];
    if (off < 1e-18) break;
    for (let p = 0; p < n; p++) {
      for (let q = p + 1; q < n; q++) {
        if (Math.abs(A[p][q]) < 1e-14) continue;
        const th = (A[q][q] - A[p][p]) / (2 * A[p][q]);
        const t = Math.sign(th || 1) / (Math.abs(th) + Math.sqrt(th * th + 1));
        const c = 1 / Math.sqrt(t * t + 1);
        const s = t * c;
        for (let k = 0; k < n; k++) {
          const akp = A[k][p];
          const akq = A[k][q];
          A[k][p] = c * akp - s * akq;
          A[k][q] = s * akp + c * akq;
        }
        for (let k = 0; k < n; k++) {
          const apk = A[p][k];
          const aqk = A[q][k];
          A[p][k] = c * apk - s * aqk;
          A[q][k] = s * apk + c * aqk;
        }
        for (let k = 0; k < n; k++) {
          const vkp = V[k][p];
          const vkq = V[k][q];
          V[k][p] = c * vkp - s * vkq;
          V[k][q] = s * vkp + c * vkq;
        }
      }
    }
  }
  const order = Array.from({ length: n }, (_, i) => i).sort((a, b) => A[b][b] - A[a][a]);
  const values = order.map((i) => Math.max(0, A[i][i]));
  // Cada autovector como fila; signo fijo: la componente más grande en valor absoluto, positiva.
  const vectors = order.map((i) => {
    const v = V.map((r) => r[i]);
    let big = 0;
    v.forEach((x, k) => {
      if (Math.abs(x) > Math.abs(v[big])) big = k;
    });
    return v[big] < 0 ? v.map((x) => -x) : v;
  });
  return { values, vectors };
}

export function mean(X: number[][]) {
  const d = X[0].length;
  const m = new Array(d).fill(0);
  X.forEach((r) => r.forEach((v, j) => (m[j] += v)));
  return m.map((v) => v / X.length);
}

export function cov(X: number[][]) {
  const m = mean(X);
  const d = m.length;
  const C = Array.from({ length: d }, () => new Array(d).fill(0));
  X.forEach((r) => {
    for (let i = 0; i < d; i++) {
      const a = r[i] - m[i];
      if (a === 0) continue;
      for (let j = i; j < d; j++) C[i][j] += a * (r[j] - m[j]);
    }
  });
  for (let i = 0; i < d; i++)
    for (let j = i; j < d; j++) {
      C[i][j] /= X.length - 1;
      C[j][i] = C[i][j];
    }
  return C;
}

/** PCA completo: media, covarianza, autovalores (varianza de cada componente) y autovectores (direcciones). */
export function pca(X: number[][]) {
  const m = mean(X);
  const C = cov(X);
  const { values, vectors } = eigSym(C);
  const total = values.reduce((s, v) => s + v, 0);
  return { mean: m, cov: C, values, vectors, total };
}

export const dot = (a: number[], b: number[]) => a.reduce((s, v, i) => s + v * b[i], 0);

/* ───────── Alumnos: tres exámenes (datos ilustrativos) ───────── */

export const MATERIAS = ["Matemática", "Física", "Lengua"] as const;

/**
 * 200 alumnos con notas de 0 a 10 en tres exámenes. Ilustrativo: cada nota mezcla un "rendimiento general"
 * (sube las tres) y una preferencia "números o letras" (sube Matemática y Física y baja Lengua), más ruido.
 */
export function alumnos(): V3[] {
  const r = rng(1933);
  return Array.from({ length: 200 }, () => {
    const g = r.gauss();
    const q = r.gauss();
    const nota = (base: number, a: number, b: number) => Math.min(10, Math.max(0, base + a * g + b * q + 0.32 * r.gauss()));
    return [nota(6.1, 1.25, 0.8), nota(5.9, 1.15, 0.72), nota(6.5, 1.05, -0.62)];
  });
}

/* ───────── Rollo suizo (ilustrativo) ───────── */

export type PuntoRollo = { p: V3; t: number; h: number };

/** 420 puntos sobre una hoja enrollada. `t` es la posición a lo largo del rollo (0 a 1) y `h` la altura. */
export function rolloSuizo(): PuntoRollo[] {
  const r = rng(77);
  return Array.from({ length: 420 }, () => {
    const t = r.next();
    const ang = 1.5 * Math.PI * (1 + 2 * t);
    const h = r.next();
    return { p: [(ang * Math.cos(ang)) / 3.4, (h - 0.5) * 10, (ang * Math.sin(ang)) / 3.4], t, h };
  });
}

/** Fracción de los k vecinos más cercanos en `ref` que siguen entre los k más cercanos en `emb`. */
export function vecinosConservados(ref: number[][], emb: number[][], k = 10) {
  const n = ref.length;
  const knn = (X: number[][], i: number) => {
    const d: [number, number][] = [];
    for (let j = 0; j < n; j++) {
      if (j === i) continue;
      let s = 0;
      for (let c = 0; c < X[i].length; c++) s += (X[i][c] - X[j][c]) ** 2;
      d.push([s, j]);
    }
    d.sort((a, b) => a[0] - b[0]);
    return d.slice(0, k).map((x) => x[1]);
  };
  let tot = 0;
  for (let i = 0; i < n; i++) {
    const a = new Set(knn(ref, i));
    tot += knn(emb, i).filter((j) => a.has(j)).length / k;
  }
  return tot / n;
}

/* ───────── Dígitos escritos a mano (sklearn load_digits, 600 de 1797) ───────── */

export function digitos() {
  const X: number[][] = [];
  const y: number[] = [];
  for (let i = 0; i < LAB.length; i++) {
    const fila: number[] = [];
    for (let j = 0; j < 64; j++) fila.push(PIX.charCodeAt(i * 64 + j) - 97);
    X.push(fila);
    y.push(+LAB[i]);
  }
  return { X, y };
}

/** Coordenadas de un dígito en las primeras `k` componentes. */
export function proyectar(x: number[], m: number[], vecs: number[][], k: number) {
  const c = x.map((v, j) => v - m[j]);
  return vecs.slice(0, k).map((v) => dot(c, v));
}

/** Reconstrucción de un dígito con sus primeras `k` componentes. */
export function reconstruir(x: number[], m: number[], vecs: number[][], k: number) {
  const z = proyectar(x, m, vecs, k);
  const out = m.slice();
  z.forEach((zk, i) => vecs[i].forEach((v, j) => (out[j] += zk * v)));
  return out;
}

/** Exactitud de 1 vecino más cercano entrenando con los primeros `nTrain` y probando con el resto, en k componentes. */
export function exactitud1NN(Z: number[][], y: number[], nTrain: number, k: number) {
  let ok = 0;
  for (let i = nTrain; i < Z.length; i++) {
    let best = Infinity;
    let lab = -1;
    for (let j = 0; j < nTrain; j++) {
      let s = 0;
      for (let c = 0; c < k; c++) {
        const d = Z[i][c] - Z[j][c];
        s += d * d;
      }
      if (s < best) {
        best = s;
        lab = y[j];
      }
    }
    if (lab === y[i]) ok++;
  }
  return ok / (Z.length - nTrain);
}
