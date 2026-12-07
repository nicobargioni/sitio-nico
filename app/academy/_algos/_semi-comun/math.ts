/**
 * Matemática compartida por las tres lecciones de aprendizaje semi-supervisado:
 * datos de juguete con semilla fija, un clasificador por cercanía con probabilidades, autoentrenamiento,
 * grafos de vecinos con propagación de etiquetas, una SVM lineal con peso por punto y el SVM transductivo de Joachims.
 * Todo corre en el navegador y es determinístico: el texto puede citar los números que el lector ve.
 */
import { rng } from "@/app/academy/_kit/util";
import { DIGITOS_PIX, DIGITOS_Y } from "./digitos";

/** Punto de juguete: coordenadas y clase verdadera (0 coral, 1 cian). La clase verdadera sólo se usa para medir. */
export type Pt = { x: number; y: number; c: number };
export type V = number[];

/** Marca de "sin etiqueta" (como el -1 de scikit-learn). */
export const SIN = -1;

/* ───────────── Datos de juguete ───────────── */

/** Dos medialunas entrelazadas. `n` por luna. Centradas cerca del origen. */
export function lunas(n: number, ruido: number, seed: number): Pt[] {
  const r = rng(seed);
  const out: Pt[] = [];
  for (let i = 0; i < 2 * n; i++) {
    const c = i % 2;
    const t = r.next() * Math.PI;
    const x = c === 0 ? Math.cos(t) : 1 - Math.cos(t);
    const y = c === 0 ? Math.sin(t) : 0.5 - Math.sin(t);
    out.push({ x: (x - 0.5) * 2 + r.gauss() * ruido * 2, y: (y - 0.25) * 2 + r.gauss() * ruido * 2, c });
  }
  return out;
}

/** Dos anillos concéntricos (interior cian, exterior coral). */
export function anillos(nIn: number, nOut: number, ruido: number, seed: number): Pt[] {
  const r = rng(seed);
  const out: Pt[] = [];
  for (let i = 0; i < nIn + nOut; i++) {
    const dentro = i < nIn;
    const t = r.next() * Math.PI * 2;
    const rad = (dentro ? 1 : 2.4) + r.gauss() * ruido;
    out.push({ x: rad * Math.cos(t), y: rad * Math.sin(t), c: dentro ? 1 : 0 });
  }
  return out;
}

/** Dos nubes alargadas en diagonal, separadas por un pasillo vacío de ancho `hueco` (0 = se pisan). */
export function nubes(n: number, hueco: number, seed: number, giro = 0.5): Pt[] {
  const r = rng(seed);
  const out: Pt[] = [];
  const ca = Math.cos(giro);
  const sa = Math.sin(giro);
  for (let i = 0; i < 2 * n; i++) {
    const c = i % 2;
    const u = r.gauss() * 1.35;
    const v = (c === 1 ? 1 : -1) * (0.55 + hueco / 2) + r.gauss() * 0.42;
    out.push({ x: u * ca - v * sa, y: u * sa + v * ca, c });
  }
  return out;
}

export const aV = (pts: Pt[]): V[] => pts.map((p) => [p.x, p.y]);

/* ───────────── Distancias ───────────── */

export function d2(a: V, b: V) {
  let s = 0;
  for (let k = 0; k < a.length; k++) {
    const t = a[k] - b[k];
    s += t * t;
  }
  return s;
}

/** Matriz de distancias al cuadrado n×n (plana). */
export function matrizD2(X: V[]) {
  const n = X.length;
  const D = new Float64Array(n * n);
  for (let i = 0; i < n; i++)
    for (let j = i + 1; j < n; j++) {
      const v = d2(X[i], X[j]);
      D[i * n + j] = v;
      D[j * n + i] = v;
    }
  return D;
}

/* ───────────── Clasificador por cercanía (ventanas de Parzen) ───────────── */

/**
 * Confianza en cada clase en `x`: cada punto etiquetado vota con un peso que cae como una campana con la distancia,
 * K = exp(−d² / 2h²). Confianza en la clase c = votos de c / (κ + todos los votos). κ es el voto fijo de «no sé»:
 * lejos de todo punto etiquetado los votos son casi cero y la confianza baja. Con κ = 0 es la proporción clásica.
 * La clase ganadora es la de más votos. Se resta la distancia mínima antes de exponenciar para que no quede 0/0.
 */
export function parzen(dist2: (j: number) => number, idx: number[], lab: number[], nC: number, h: number, kappa = 0) {
  const p = new Array(nC).fill(0);
  if (!idx.length) return p.map(() => 1 / nC);
  let m = Infinity;
  const ds = idx.map((j) => {
    const v = dist2(j);
    if (v < m) m = v;
    return v;
  });
  const k2 = 2 * h * h;
  let tot = 0;
  for (let t = 0; t < idx.length; t++) {
    const wv = Math.exp(-(ds[t] - m) / k2);
    p[lab[t]] += wv;
    tot += wv;
  }
  if (kappa <= 0) return p.map((v) => v / tot);
  const real = tot * Math.exp(-m / k2);
  const f = real / (kappa + real);
  return p.map((v) => (v / tot) * f);
}

const argmax = (a: ArrayLike<number>) => {
  let b = 0;
  for (let i = 1; i < a.length; i++) if (a[i] > a[b]) b = i;
  return b;
};

/* ───────────── Autoentrenamiento ───────────── */

export type Ronda = {
  /** Etiqueta usada para entrenar en esta ronda (SIN si todavía no tiene). */
  lab: Int8Array;
  /** Predicción del modelo de esta ronda para cada punto. */
  pred: Int8Array;
  /** Confianza (probabilidad de la clase predicha). */
  conf: Float64Array;
  /** Índices que esta ronda suma como pseudoetiquetas (se usan en la ronda siguiente). */
  nuevos: number[];
  /** Aciertos de `pred` sobre los puntos que arrancaron sin etiqueta. */
  acc: number;
  /** Pseudoetiquetas acumuladas que están mal (contra la clase verdadera). */
  malas: number;
};

/**
 * Autoentrenamiento (self-training) con criterio de umbral, como SelfTrainingClassifier(criterion="threshold").
 * Ronda 0: entrena sólo con las semillas. Cada ronda suma los puntos sin etiqueta cuya confianza ≥ tau, con la
 * etiqueta que predijo, y reentrena. Para cuando no entra nadie o se llega a `maxRondas`.
 */
export function autoentrenar(D: Float64Array, n: number, semillas: [number, number][], verdad: ArrayLike<number>, nC: number, h: number, tau: number, maxRondas = 30, kappa = 0): Ronda[] {
  const lab = new Int8Array(n).fill(SIN);
  for (const [i, c] of semillas) lab[i] = c;
  const inicial = new Set(semillas.map((s) => s[0]));
  const rondas: Ronda[] = [];
  for (let r = 0; r <= maxRondas; r++) {
    const idx: number[] = [];
    const ly: number[] = [];
    for (let i = 0; i < n; i++)
      if (lab[i] !== SIN) {
        idx.push(i);
        ly.push(lab[i]);
      }
    const pred = new Int8Array(n);
    const conf = new Float64Array(n);
    let ok = 0;
    let tot = 0;
    let malas = 0;
    for (let i = 0; i < n; i++) {
      const p = parzen((j) => D[i * n + j], idx, ly, nC, h, kappa);
      const c = argmax(p);
      pred[i] = c;
      conf[i] = p[c];
      if (!inicial.has(i)) {
        tot++;
        if (c === verdad[i]) ok++;
        if (lab[i] !== SIN && lab[i] !== verdad[i]) malas++;
      }
    }
    const nuevos: number[] = [];
    if (r < maxRondas) for (let i = 0; i < n; i++) if (lab[i] === SIN && conf[i] >= tau) nuevos.push(i);
    rondas.push({ lab: lab.slice(), pred, conf, nuevos, acc: tot ? ok / tot : 0, malas });
    if (!nuevos.length) break;
    for (const i of nuevos) lab[i] = pred[i];
  }
  return rondas;
}

/* ───────────── Grafos de vecinos y propagación ───────────── */

export type Grafo = { nb: number[][]; wt: number[][] };

/** Grafo de k vecinos simétrico: i y j se unen si cualquiera de los dos está entre los k más cercanos del otro. Peso 1. */
export function grafoKnn(D: Float64Array, n: number, k: number): Grafo {
  const sets: Set<number>[] = Array.from({ length: n }, () => new Set());
  for (let i = 0; i < n; i++) {
    const o: number[] = [];
    for (let j = 0; j < n; j++) if (j !== i) o.push(j);
    o.sort((a, b) => D[i * n + a] - D[i * n + b] || a - b);
    for (let t = 0; t < Math.min(k, o.length); t++) {
      sets[i].add(o[t]);
      sets[o[t]].add(i);
    }
  }
  const nb = sets.map((s) => [...s].sort((a, b) => a - b));
  return { nb, wt: nb.map((l) => l.map(() => 1)) };
}

/** Grafo completo con pesos de campana w = exp(−d² / 2σ²); se descartan pesos menores a 1e-4 para aligerar. */
export function grafoRbf(D: Float64Array, n: number, sigma: number): Grafo {
  const nb: number[][] = [];
  const wt: number[][] = [];
  const k2 = 2 * sigma * sigma;
  for (let i = 0; i < n; i++) {
    const a: number[] = [];
    const b: number[] = [];
    for (let j = 0; j < n; j++) {
      if (j === i) continue;
      const v = Math.exp(-D[i * n + j] / k2);
      if (v > 1e-4) {
        a.push(j);
        b.push(v);
      }
    }
    nb.push(a);
    wt.push(b);
  }
  return { nb, wt };
}

/** Cantidad de pedazos sueltos del grafo y cuántos de esos pedazos no tienen ninguna etiqueta. */
export function componentes(g: Grafo, etiquetados: number[]) {
  const n = g.nb.length;
  const comp = new Int32Array(n).fill(-1);
  let nc = 0;
  for (let s = 0; s < n; s++) {
    if (comp[s] >= 0) continue;
    const pila = [s];
    comp[s] = nc;
    while (pila.length) {
      const u = pila.pop()!;
      for (const v of g.nb[u])
        if (comp[v] < 0) {
          comp[v] = nc;
          pila.push(v);
        }
    }
    nc++;
  }
  const conEtiqueta = new Set(etiquetados.map((i) => comp[i]));
  return { n: nc, huerfanos: nc - conEtiqueta.size, comp };
}

/**
 * Propagación de etiquetas. F es una tabla n×nC de "tinta" de cada clase.
 * - modo "fija" (Zhu y Ghahramani, 2002): F ← D⁻¹ W F y después se vuelve a pisar F con las etiquetas conocidas.
 * - modo "suave" (Zhou y otros, 2004, LabelSpreading): F ← α S F + (1 − α) Y, con S = D^(−½) W D^(−½).
 * Devuelve F después de cada iteración (la 0 es la tinta inicial).
 */
export function propagar(g: Grafo, semillas: [number, number][], nC: number, modo: "fija" | "suave", alpha: number, iters: number) {
  const n = g.nb.length;
  const Y = new Float64Array(n * nC);
  for (const [i, c] of semillas) Y[i * nC + c] = 1;
  const grado = g.wt.map((l) => l.reduce((a, b) => a + b, 0));
  let F = Y.slice();
  const hist: Float64Array[] = [F];
  for (let t = 0; t < iters; t++) {
    const G = new Float64Array(n * nC);
    for (let i = 0; i < n; i++) {
      const nbi = g.nb[i];
      const wi = g.wt[i];
      for (let q = 0; q < nbi.length; q++) {
        const j = nbi[q];
        const w = modo === "fija" ? wi[q] / (grado[i] || 1) : wi[q] / Math.sqrt((grado[i] || 1) * (grado[j] || 1));
        for (let c = 0; c < nC; c++) G[i * nC + c] += w * F[j * nC + c];
      }
    }
    if (modo === "fija") for (const [i, c] of semillas) for (let k = 0; k < nC; k++) G[i * nC + k] = k === c ? 1 : 0;
    else for (let k = 0; k < n * nC; k++) G[k] = alpha * G[k] + (1 - alpha) * Y[k];
    F = G;
    hist.push(F);
  }
  return hist;
}

/** Clase ganadora de cada fila de F (−1 si no le llegó tinta) y cuánta tinta tiene en proporción. */
export function leerF(F: Float64Array, n: number, nC: number) {
  const clase = new Int8Array(n);
  const seg = new Float64Array(n);
  const masa = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    let s = 0;
    let b = 0;
    for (let c = 0; c < nC; c++) {
      s += F[i * nC + c];
      if (F[i * nC + c] > F[i * nC + b]) b = c;
    }
    masa[i] = s;
    clase[i] = s > 1e-12 ? b : SIN;
    seg[i] = s > 1e-12 ? F[i * nC + b] / s : 0;
  }
  return { clase, seg, masa };
}

/* ───────────── SVM lineal con peso por punto ───────────── */

export type Lin = { w: V; b: number };

/**
 * SVM lineal de margen blando resuelta por descenso por coordenadas en el problema dual (el método de LIBLINEAR).
 * Cada punto tiene su propio C (así los no etiquetados pueden pesar menos). El sesgo va como una columna constante.
 */
export function svmLin(X: V[], y: number[], C: number[], maxEpocas = 400, tol = 1e-4): Lin {
  const n = X.length;
  const d = X[0].length;
  const w = new Array(d + 1).fill(0);
  const a = new Float64Array(n);
  const Q = X.map((x) => x.reduce((s, v) => s + v * v, 0) + 1);
  const r = rng(11);
  const orden = Array.from({ length: n }, (_, i) => i);
  for (let ep = 0; ep < maxEpocas; ep++) {
    for (let i = n - 1; i > 0; i--) {
      const j = Math.floor(r.next() * (i + 1));
      [orden[i], orden[j]] = [orden[j], orden[i]];
    }
    let maxPG = 0;
    for (const i of orden) {
      const x = X[i];
      let f = w[d];
      for (let k = 0; k < d; k++) f += w[k] * x[k];
      const G = y[i] * f - 1;
      const PG = a[i] <= 0 ? Math.min(G, 0) : a[i] >= C[i] ? Math.max(G, 0) : G;
      if (Math.abs(PG) > maxPG) maxPG = Math.abs(PG);
      if (Math.abs(PG) > 1e-12) {
        const old = a[i];
        a[i] = Math.min(Math.max(a[i] - G / Q[i], 0), C[i]);
        const dl = (a[i] - old) * y[i];
        for (let k = 0; k < d; k++) w[k] += dl * x[k];
        w[d] += dl;
      }
    }
    if (maxPG < tol) break;
  }
  return { w: w.slice(0, d), b: w[d] };
}

export const decision = (m: Lin, x: V) => m.w.reduce((s, v, k) => s + v * x[k], m.b);

/* ───────────── SVM transductivo (Joachims, 1999) ───────────── */

export type FotoTsvm = { m: Lin; yu: Int8Array; peso: number; cambio: [number, number] | null };

/**
 * SVM transductivo al estilo de Joachims: entrena con las etiquetas, pone etiquetas provisorias a los demás
 * respetando la proporción `fracPos`, y va subiendo el peso de los no etiquetados (de 1e-5 a `Cu`, duplicando).
 * En cada peso, mientras haya un par de etiquetas provisorias de clases opuestas que estén las dos del lado
 * equivocado de la calle (ξᵢ + ξⱼ > 2), las intercambia y reentrena. Devuelve una foto por cada reentrenamiento.
 * `y` en {−1, +1}.
 */
export function tsvm(Xl: V[], yl: number[], Xu: V[], C: number, Cu: number, fracPos: number, maxFotos = 400): FotoTsvm[] {
  const fotos: FotoTsvm[] = [];
  const m0 = svmLin(Xl, yl, yl.map(() => C));
  const nPos = Math.round(fracPos * Xu.length);
  const orden = Xu.map((x, i) => [decision(m0, x), i]).sort((a, b) => b[0] - a[0] || a[1] - b[1]);
  const yu = new Int8Array(Xu.length).fill(-1);
  for (let t = 0; t < nPos; t++) yu[orden[t][1]] = 1;
  fotos.push({ m: m0, yu: yu.slice(), peso: 0, cambio: null });
  const X = [...Xl, ...Xu];
  let peso = 1e-5;
  for (;;) {
    let cambio: [number, number] | null = null;
    for (;;) {
      const m = svmLin(X, [...yl, ...Array.from(yu)], [...yl.map(() => C), ...Xu.map(() => peso)]);
      fotos.push({ m, yu: yu.slice(), peso, cambio });
      if (fotos.length >= maxFotos) return fotos;
      let bi = -1;
      let bj = -1;
      let xi = 0;
      let xj = 0;
      for (let k = 0; k < Xu.length; k++) {
        const e = Math.max(0, 1 - yu[k] * decision(m, Xu[k]));
        if (e <= 0) continue;
        if (yu[k] > 0 && e > xi) {
          xi = e;
          bi = k;
        }
        if (yu[k] < 0 && e > xj) {
          xj = e;
          bj = k;
        }
      }
      if (bi < 0 || bj < 0 || xi + xj <= 2) break;
      yu[bi] = -1;
      yu[bj] = 1;
      cambio = [bi, bj];
    }
    if (peso >= Cu) break;
    peso = Math.min(2 * peso, Cu);
  }
  return fotos;
}

/* ───────────── Dígitos reales (load_digits de scikit-learn) ───────────── */

const B17 = "0123456789abcdefg";
/** 600 imágenes de 8×8 con valores de 0 a 1 y su dígito verdadero. */
export const DIG_X: V[] = Array.from({ length: DIGITOS_Y.length }, (_, i) =>
  Array.from({ length: 64 }, (_, k) => B17.indexOf(DIGITOS_PIX[i * 64 + k]) / 16),
);
export const DIG_Y: number[] = Array.from(DIGITOS_Y, (c) => +c);

/** `porClase` índices etiquetados de cada dígito, elegidos con semilla fija (los primeros que aparecen en un orden al azar). */
export function semillasDigitos(porClase: number, seed: number, y: number[] = DIG_Y, clases = 10) {
  const r = rng(seed);
  const orden = y.map((_, i) => i);
  for (let i = orden.length - 1; i > 0; i--) {
    const j = Math.floor(r.next() * (i + 1));
    [orden[i], orden[j]] = [orden[j], orden[i]];
  }
  const cuenta = new Array(clases).fill(0);
  const out: [number, number][] = [];
  for (const i of orden)
    if (cuenta[y[i]] < porClase) {
      cuenta[y[i]]++;
      out.push([i, y[i]]);
    }
  return out;
}

/** Aciertos de una predicción sobre los índices que no están entre las semillas. */
export function aciertos(pred: ArrayLike<number>, verdad: ArrayLike<number>, semillas: [number, number][]) {
  const s = new Set(semillas.map((q) => q[0]));
  let ok = 0;
  let t = 0;
  for (let i = 0; i < verdad.length; i++) {
    if (s.has(i)) continue;
    t++;
    if (pred[i] === verdad[i]) ok++;
  }
  return t ? ok / t : 0;
}

let _dDig: Float64Array | null = null;
/** Distancias al cuadrado entre los 600 dígitos (se calcula una vez, al primer uso). */
export function dDigitos() {
  if (!_dDig) _dDig = matrizD2(DIG_X);
  return _dDig;
}
