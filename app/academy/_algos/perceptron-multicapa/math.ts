/**
 * Matemática y datos del perceptrón multicapa. Todo se calcula de verdad en el navegador:
 * redes chicas con propagación hacia adelante, retropropagación y Adam, con semillas fijas.
 * Convención: las entradas viven en el cuadrado [-1, 1] × [-1, 1]; la clase 1 se dibuja en cian y la 0 en coral.
 */

import { rng } from "@/app/academy/_kit/util";

export type Pt = { x: number; y: number; c: 0 | 1 };
export type Act = "sigmoide" | "tanh" | "relu" | "lineal";

/* ───────── Funciones de activación ───────── */

export const sigmoid = (z: number) => 1 / (1 + Math.exp(-z));

export function act(a: Act, z: number) {
  if (a === "sigmoide") return sigmoid(z);
  if (a === "tanh") return Math.tanh(z);
  if (a === "relu") return z > 0 ? z : 0;
  return z;
}

/** Derivada de la activación respecto de z. */
export function actD(a: Act, z: number) {
  if (a === "sigmoide") {
    const s = sigmoid(z);
    return s * (1 - s);
  }
  if (a === "tanh") {
    const t = Math.tanh(z);
    return 1 - t * t;
  }
  if (a === "relu") return z > 0 ? 1 : 0;
  return 1;
}

/* ───────── La red ───────── */

/**
 * Perceptrón multicapa para clasificar en dos clases. `sizes` = [entradas, ocultas…, 1].
 * Las capas ocultas usan `act`; la salida siempre es una sigmoide (una regresión logística sobre la última capa).
 * W[l][j][i] es el peso de la neurona i de la capa l hacia la neurona j de la capa l+1.
 */
export type Net = {
  sizes: number[];
  act: Act;
  W: number[][][];
  b: number[][];
  mW: number[][][];
  vW: number[][][];
  mb: number[][];
  vb: number[][];
  t: number;
};

const zeros3 = (W: number[][][]) => W.map((L) => L.map((r) => r.map(() => 0)));
const zeros2 = (b: number[][]) => b.map((r) => r.map(() => 0));

/** Inicialización de Glorot (la misma idea que usa scikit-learn): pesos al azar chicos, con semilla fija. */
export function makeNet(sizes: number[], a: Act, seed: number): Net {
  const r = rng(seed);
  const W: number[][][] = [];
  const b: number[][] = [];
  for (let l = 0; l < sizes.length - 1; l++) {
    const fin = sizes[l];
    const fout = sizes[l + 1];
    const k = a === "relu" ? Math.sqrt(6 / fin) : (a === "sigmoide" ? 2 : 1) * Math.sqrt(6 / (fin + fout));
    W.push(Array.from({ length: fout }, () => Array.from({ length: fin }, () => (2 * r.next() - 1) * k)));
    b.push(Array.from({ length: fout }, () => (2 * r.next() - 1) * k * 0.5));
  }
  return { sizes, act: a, W, b, mW: zeros3(W), vW: zeros3(W), mb: zeros2(b), vb: zeros2(b), t: 0 };
}

export function cloneNet(n: Net): Net {
  return {
    sizes: [...n.sizes],
    act: n.act,
    W: n.W.map((L) => L.map((r) => [...r])),
    b: n.b.map((r) => [...r]),
    mW: n.mW.map((L) => L.map((r) => [...r])),
    vW: n.vW.map((L) => L.map((r) => [...r])),
    mb: n.mb.map((r) => [...r]),
    vb: n.vb.map((r) => [...r]),
    t: n.t,
  };
}

/** Propagación hacia adelante: devuelve las sumas ponderadas z y las salidas a de cada capa (a[0] = entrada). */
export function forward(n: Net, x: number[]) {
  const a: number[][] = [x];
  const z: number[][] = [];
  const last = n.W.length - 1;
  for (let l = 0; l <= last; l++) {
    const prev = a[l];
    const zl = n.W[l].map((row, j) => {
      let s = n.b[l][j];
      for (let i = 0; i < row.length; i++) s += row[i] * prev[i];
      return s;
    });
    z.push(zl);
    a.push(zl.map((v) => (l === last ? sigmoid(v) : act(n.act, v))));
  }
  return { a, z };
}

export function predict(n: Net, x: number, y: number) {
  return forward(n, [x, y]).a[n.W.length][0];
}

export function predictV(n: Net, x: number[]) {
  return forward(n, x).a[n.W.length][0];
}

const EPS = 1e-12;
const logLoss = (p: number, c: number) => -(c * Math.log(p + EPS) + (1 - c) * Math.log(1 - p + EPS));

export type Row = { x: number[]; c: number };
export const rowsOf = (pts: Pt[]): Row[] => pts.map((p) => ({ x: [p.x, p.y], c: p.c }));

function l2(n: Net) {
  let s = 0;
  n.W.forEach((L) => L.forEach((r) => r.forEach((w) => (s += w * w))));
  return s;
}

/** Pérdida logarítmica (entropía cruzada) promedio, más la penalización L2 estilo scikit-learn: alpha·‖W‖² / 2n. */
export function lossOf(n: Net, data: Row[], alpha = 0) {
  let s = 0;
  data.forEach((d) => (s += logLoss(predictV(n, d.x), d.c)));
  return s / data.length + (alpha * l2(n)) / (2 * data.length);
}

export function accuracy(n: Net, data: Row[]) {
  let ok = 0;
  data.forEach((d) => (ok += (predictV(n, d.x) >= 0.5 ? 1 : 0) === d.c ? 1 : 0));
  return ok / data.length;
}

/**
 * Retropropagación sobre un conjunto de filas: devuelve el gradiente promedio de la pérdida respecto de cada peso.
 * `delta[l][j]` es la "culpa" de la neurona j de la capa l+1 en el error.
 */
export function backprop(n: Net, data: Row[], alpha = 0) {
  const gW = zeros3(n.W);
  const gb = zeros2(n.b);
  const L = n.W.length;
  let loss = 0;
  let lastDelta: number[][] = [];
  data.forEach((d) => {
    const { a, z } = forward(n, d.x);
    const p = a[L][0];
    loss += logLoss(p, d.c);
    const delta: number[][] = Array(L);
    delta[L - 1] = [p - d.c];
    for (let l = L - 2; l >= 0; l--) {
      delta[l] = z[l].map((zj, j) => {
        let s = 0;
        for (let k = 0; k < delta[l + 1].length; k++) s += n.W[l + 1][k][j] * delta[l + 1][k];
        return s * actD(n.act, zj);
      });
    }
    for (let l = 0; l < L; l++) {
      for (let j = 0; j < n.W[l].length; j++) {
        gb[l][j] += delta[l][j];
        for (let i = 0; i < n.W[l][j].length; i++) gW[l][j][i] += delta[l][j] * a[l][i];
      }
    }
    lastDelta = delta;
  });
  const m = data.length;
  for (let l = 0; l < L; l++)
    for (let j = 0; j < n.W[l].length; j++) {
      gb[l][j] /= m;
      for (let i = 0; i < n.W[l][j].length; i++) gW[l][j][i] = gW[l][j][i] / m + (alpha * n.W[l][j][i]) / m;
    }
  return { gW, gb, loss: loss / m + (alpha * l2(n)) / (2 * m), delta: lastDelta };
}

/** Un paso de descenso de gradiente común: w ← w − η·∂L/∂w. */
export function sgdStep(n: Net, g: { gW: number[][][]; gb: number[][] }, lr: number) {
  n.W.forEach((L, l) => L.forEach((r, j) => r.forEach((_, i) => (r[i] -= lr * g.gW[l][j][i]))));
  n.b.forEach((r, l) => r.forEach((_, j) => (r[j] -= lr * g.gb[l][j])));
}

/** Un paso de Adam (el optimizador por defecto de MLPClassifier): descenso de gradiente con memoria e inercia. */
export function adamStep(n: Net, g: { gW: number[][][]; gb: number[][] }, lr: number) {
  const b1 = 0.9;
  const b2 = 0.999;
  n.t += 1;
  const c1 = 1 - Math.pow(b1, n.t);
  const c2 = 1 - Math.pow(b2, n.t);
  const upd = (w: number[], m: number[], v: number[], gr: number[]) => {
    for (let i = 0; i < w.length; i++) {
      m[i] = b1 * m[i] + (1 - b1) * gr[i];
      v[i] = b2 * v[i] + (1 - b2) * gr[i] * gr[i];
      w[i] -= (lr * (m[i] / c1)) / (Math.sqrt(v[i] / c2) + 1e-8);
    }
  };
  n.W.forEach((L, l) => L.forEach((r, j) => upd(r, n.mW[l][j], n.vW[l][j], g.gW[l][j])));
  n.b.forEach((r, l) => upd(r, n.mb[l], n.vb[l], g.gb[l]));
}

/** Entrena `k` épocas completas con Adam y devuelve la última pérdida. */
export function train(n: Net, data: Row[], k: number, lr = 0.03, alpha = 0) {
  let loss = 0;
  for (let e = 0; e < k; e++) {
    const g = backprop(n, data, alpha);
    loss = g.loss;
    adamStep(n, g, lr);
  }
  return loss;
}

/* ───────── Mapa de probabilidad para pintar la frontera ───────── */

export const DOM = 1.15;
export const GRID = 44;

/** Probabilidad de la clase 1 en una grilla GRID × GRID que cubre [-DOM, DOM]²; fila 0 = arriba. */
export function probGrid(f: (x: number, y: number) => number, n = GRID): Float32Array {
  const g = new Float32Array(n * n);
  for (let r = 0; r < n; r++) {
    const y = DOM - ((r + 0.5) / n) * 2 * DOM;
    for (let c = 0; c < n; c++) {
      const x = -DOM + ((c + 0.5) / n) * 2 * DOM;
      g[r * n + c] = f(x, y);
    }
  }
  return g;
}

export const netGrid = (n: Net) => probGrid((x, y) => predict(n, x, y));

/* ───────── Datasets (ilustrativos, con semilla fija) ───────── */

/** La planta: riego (x) y sol (y). Vive con cantidades moderadas de los dos: la zona buena es una isla. */
export function planta(): Pt[] {
  const r = rng(58);
  return Array.from({ length: 150 }, () => {
    const x = -1 + 2 * r.next();
    const y = -1 + 2 * r.next();
    const d = ((x - 0.06) / 0.74) ** 2 + ((y - 0.04) / 0.68) ** 2 + 0.2 * r.gauss();
    return { x, y, c: d < 1 ? 1 : 0 } as Pt;
  });
}
/** Riego en vasos por semana y sol en horas por día, para los rótulos. */
export const riegoOf = (x: number) => (x + 1) * 7;
export const solOf = (y: number) => (y + 1) * 6;

/** Tarjetas de 1958: una marca a la izquierda (0) o a la derecha (1) de la tarjeta. */
export function tarjetas(): Pt[] {
  const r = rng(704);
  const out: Pt[] = [];
  for (let i = 0; i < 40; i++) {
    const c = (i % 2) as 0 | 1;
    const x = (c ? 1 : -1) * (0.12 + 0.82 * r.next());
    const y = -0.9 + 1.8 * r.next();
    out.push({ x, y, c });
  }
  return out;
}

/** Regla del perceptrón de Rosenblatt: si se equivoca, corre la recta hacia el ejemplo. Pesos [w1, w2, b]. */
export function perceptronStep(w: [number, number, number], p: Pt, eta = 0.5): { w: [number, number, number]; err: boolean } {
  const out = w[0] * p.x + w[1] * p.y + w[2] >= 0 ? 1 : 0;
  const e = p.c - out;
  if (!e) return { w, err: false };
  return { w: [w[0] + eta * e * p.x, w[1] + eta * e * p.y, w[2] + eta * e], err: true };
}
export const PERCEPTRON_W0: [number, number, number] = [0.25, 0.9, 0.3];

/** Cactus: el riego lo mata si no hay sol suficiente. Una recta alcanza para separar. */
export function cactus(): Pt[] {
  const r = rng(31);
  return Array.from({ length: 60 }, () => {
    const x = -1 + 2 * r.next();
    const y = -1 + 2 * r.next();
    return { x, y, c: 1.6 * y - 1.1 * x + 0.25 + 0.55 * r.gauss() > 0 ? 1 : 0 } as Pt;
  });
}

/** XOR: la luz de la escalera con dos llaves. Prende cuando las llaves están en posiciones distintas. */
export const XV = 0.6;
export const XOR4: Pt[] = [
  { x: -XV, y: -XV, c: 0 },
  { x: XV, y: -XV, c: 1 },
  { x: -XV, y: XV, c: 1 },
  { x: XV, y: XV, c: 0 },
];

/** La red armada a mano para el XOR: neurona 1 = "¿alguna llave arriba?", neurona 2 = "¿las dos arriba?". */
export const K_HID = 5;
export const K_OUT = 12;
/** Rectas de las dos neuronas ocultas como pesos [w1, w2, b] (no son paralelas: así el plano se dobla sin aplastarse). */
export const H1_W: [number, number, number] = [0.8, 1.2, XV];
export const H2_W: [number, number, number] = [1.2, 0.8, -XV];
export const hid1 = (x: number, y: number) => sigmoid(K_HID * (H1_W[0] * x + H1_W[1] * y + H1_W[2]));
export const hid2 = (x: number, y: number) => sigmoid(K_HID * (H2_W[0] * x + H2_W[1] * y + H2_W[2]));
export const xorOut = (x: number, y: number) => sigmoid(K_OUT * (hid1(x, y) - hid2(x, y) - 0.5));

export type Dataset = "circulo" | "xor" | "espiral";

export function dataset(kind: Dataset): Pt[] {
  const r = rng(kind === "circulo" ? 3 : kind === "xor" ? 5 : 7);
  const out: Pt[] = [];
  if (kind === "circulo") {
    for (let i = 0; i < 160; i++) {
      const c = (i % 2) as 0 | 1;
      const rad = c ? 0.42 * Math.sqrt(r.next()) : 0.62 + 0.38 * r.next();
      const a = r.next() * Math.PI * 2;
      out.push({ x: rad * Math.cos(a), y: rad * Math.sin(a), c });
    }
  } else if (kind === "xor") {
    for (let i = 0; i < 160; i++) {
      const x = -1 + 2 * r.next();
      const y = -1 + 2 * r.next();
      const xx = x + (x > 0 ? 0.06 : -0.06);
      const yy = y + (y > 0 ? 0.06 : -0.06);
      out.push({ x: xx * 0.9, y: yy * 0.9, c: x * y < 0 ? 1 : 0 });
    }
  } else {
    for (let i = 0; i < 180; i++) {
      const c = (i % 2) as 0 | 1;
      const t = (i >> 1) / 90;
      const ang = t * 3.2 * Math.PI + (c ? Math.PI : 0);
      const rad = 0.08 + 0.85 * t;
      out.push({ x: rad * Math.cos(ang) + 0.035 * r.gauss(), y: rad * Math.sin(ang) + 0.035 * r.gauss(), c });
    }
  }
  return out;
}

/* ───────── Gradiente por capa en una red profunda recién inicializada ───────── */

/** Tamaño promedio del gradiente de cada capa (de la primera a la última) en una red de `depth` capas de 8 neuronas. */
export function gradByLayer(a: Act, depth: number) {
  const net = makeNet([2, ...Array(depth).fill(8), 1], a, 17);
  const data = rowsOf(dataset("circulo"));
  const g = backprop(net, data);
  return g.gW.map((L) => {
    let s = 0;
    let k = 0;
    L.forEach((r) => r.forEach((v) => ((s += Math.abs(v)), k++)));
    return s / k;
  });
}

/* ───────── Sobreajuste: pocos datos con ruido ───────── */

function circuloRuidoso(n: number, seed: number, flip: number): Pt[] {
  const r = rng(seed);
  return Array.from({ length: n }, () => {
    const x = -1 + 2 * r.next();
    const y = -1 + 2 * r.next();
    let c: 0 | 1 = x * x + y * y < 0.5 ? 1 : 0;
    if (r.next() < flip) c = (1 - c) as 0 | 1;
    return { x, y, c };
  });
}
export const OVER_TRAIN = circuloRuidoso(40, 7, 0.12);
export const OVER_VAL = circuloRuidoso(40, 9, 0.12);
export const OVER_TEST = circuloRuidoso(400, 8, 0.12);

/* ───────── Hepatitis (ilustrativo): 155 pacientes, 6 columnas, ~1 de cada 5 fallece ───────── */

export function hepatitisSim() {
  const r = rng(155);
  const W = [1.4, -1.1, 0.9, -0.7, 0.5, 0.2];
  const rows: Row[] = [];
  for (let i = 0; i < 155; i++) {
    const x = W.map(() => r.gauss());
    let z = 1.55;
    x.forEach((v, j) => (z += W[j] * v));
    z += 0.6 * x[0] * x[1];
    rows.push({ x, c: sigmoid(z) > r.next() ? 1 : 0 });
  }
  return rows;
}

/** Separa 80/20 al azar con la semilla dada; entrena una regresión logística y una red; devuelve las dos accuracies de test. */
export function particion(rows: Row[], seed: number) {
  const r = rng(seed * 7919 + 1);
  const idx = rows.map((_, i) => i);
  for (let i = idx.length - 1; i > 0; i--) {
    const j = Math.floor(r.next() * (i + 1));
    [idx[i], idx[j]] = [idx[j], idx[i]];
  }
  const nTest = 31;
  const test = idx.slice(0, nTest).map((i) => rows[i]);
  const tr = idx.slice(nTest).map((i) => rows[i]);
  const p = rows[0].x.length;
  const logi = makeNet([p, 1], "relu", seed + 3);
  train(logi, tr, 300, 0.05, 1e-4);
  const mlp = makeNet([p, 8, 1], "relu", seed + 5);
  train(mlp, tr, 300, 0.02, 1e-4);
  return { logistica: accuracy(logi, test), red: accuracy(mlp, test) };
}

/* ───────── Redes ya entrenadas sobre la planta (Adam, 3.000 épocas; pesos redondeados) ───────── */

export function netFrom(W: number[][][], b: number[][], a: Act): Net {
  return { sizes: [W[0][0].length, ...W.map((L) => L.length)], act: a, W, b, mW: zeros3(W), vW: zeros3(W), mb: zeros2(b), vb: zeros2(b), t: 0 };
}

/**
 * Red 2-4-1 con sigmoides entrenada con alpha = 0,3. Cada neurona oculta quedó con una regla legible:
 * 0 = "hay sol suficiente", 1 = "demasiado riego", 2 = "poco riego", 3 = "demasiado sol".
 */
export const PLANTA_NET = netFrom(
  [
    [
      [0.29, 5.02],
      [4.16, 0.33],
      [-4.08, 0.89],
      [-0.16, 4.49],
    ],
    [[5.49, -4.01, -4.32, -4.81]],
  ],
  [[2.34, -2.77, -2.12, -2.71], [-1.76]],
  "sigmoide",
);
export const PLANTA_REGLAS = ["hay sol suficiente", "demasiado riego", "poco riego", "demasiado sol"];

/** La mejor neurona sola (una regresión logística) sobre los mismos datos. */
export const PLANTA_LOGI = netFrom([[[0.45, 0.062]]], [[-0.627]], "sigmoide");
