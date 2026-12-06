/**
 * Matemática real de la lección de SVM: datos con semilla fija y un solver SMO determinista
 * (selección del par que más viola las condiciones, como LIBSVM) con kernel lineal o RBF.
 */
import { rng } from "@/app/academy/_kit/util";
import { BC } from "./cancer";

export type P = { x: number; y: number; c: 1 | -1 };
export type Kind = "lineal" | "rbf";

export type Fit = {
  kind: Kind;
  gamma: number;
  C: number;
  /** Puntos con los que se entrenó (en las coordenadas del modelo). */
  pts: P[];
  alpha: Float64Array;
  b: number;
  /** Sólo con kernel lineal: w = Σ αᵢ yᵢ xᵢ. */
  w: [number, number];
  sv: number[];
  f: (x: number, y: number) => number;
  iters: number;
};

const kLin = (ax: number, ay: number, bx: number, by: number) => ax * bx + ay * by;
const kRbf = (g: number) => (ax: number, ay: number, bx: number, by: number) => Math.exp(-g * ((ax - bx) ** 2 + (ay - by) ** 2));

/**
 * Núcleo SMO sobre una matriz de kernel ya calculada (Kij = K(xᵢ, xⱼ)). Devuelve los α y el sesgo b.
 * Selección del par que más viola las condiciones (primer orden, como LIBSVM), tolerancia 1e-3.
 */
export function smo(Kij: Float64Array, y: (1 | -1)[], C: number, maxIter = 40000) {
  const n = y.length;
  const Q = new Float64Array(n * n);
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) Q[i * n + j] = y[i] * y[j] * Kij[i * n + j];
  const a = new Float64Array(n);
  const G = new Float64Array(n).fill(-1);
  const eps = 1e-3;
  const tau = 1e-12;
  let it = 0;
  for (; it < maxIter; it++) {
    let gmax = -Infinity;
    let gmin = Infinity;
    let i = -1;
    let j = -1;
    for (let t = 0; t < n; t++) {
      const up = (y[t] === 1 && a[t] < C) || (y[t] === -1 && a[t] > 0);
      const low = (y[t] === -1 && a[t] < C) || (y[t] === 1 && a[t] > 0);
      const v = -y[t] * G[t];
      if (up && v > gmax) {
        gmax = v;
        i = t;
      }
      if (low && v < gmin) {
        gmin = v;
        j = t;
      }
    }
    if (i < 0 || j < 0 || gmax - gmin < eps) break;
    const ai = a[i];
    const aj = a[j];
    const Qii = Q[i * n + i];
    const Qjj = Q[j * n + j];
    const Qij = Q[i * n + j];
    if (y[i] !== y[j]) {
      const quad = Math.max(Qii + Qjj + 2 * Qij, tau);
      const delta = (-G[i] - G[j]) / quad;
      const diff = a[i] - a[j];
      a[i] += delta;
      a[j] += delta;
      if (diff > 0) {
        if (a[j] < 0) {
          a[j] = 0;
          a[i] = diff;
        }
      } else if (a[i] < 0) {
        a[i] = 0;
        a[j] = -diff;
      }
      if (diff > 0) {
        if (a[i] > C) {
          a[i] = C;
          a[j] = C - diff;
        }
      } else if (a[j] > C) {
        a[j] = C;
        a[i] = C + diff;
      }
    } else {
      const quad = Math.max(Qii + Qjj - 2 * Qij, tau);
      const delta = (G[i] - G[j]) / quad;
      const sum = a[i] + a[j];
      a[i] -= delta;
      a[j] += delta;
      if (sum > C) {
        if (a[i] > C) {
          a[i] = C;
          a[j] = sum - C;
        }
      } else if (a[j] < 0) {
        a[j] = 0;
        a[i] = sum;
      }
      if (sum > C) {
        if (a[j] > C) {
          a[j] = C;
          a[i] = sum - C;
        }
      } else if (a[i] < 0) {
        a[i] = 0;
        a[j] = sum;
      }
    }
    const di = a[i] - ai;
    const dj = a[j] - aj;
    for (let t = 0; t < n; t++) G[t] += Q[i * n + t] * di + Q[j * n + t] * dj;
  }
  // Sesgo: promedio sobre los soportes libres (0 < α < C), o el punto medio si no hay.
  let nFree = 0;
  let sFree = 0;
  let ub = Infinity;
  let lb = -Infinity;
  for (let t = 0; t < n; t++) {
    const yg = y[t] * G[t];
    if (a[t] > 1e-9 && a[t] < C - 1e-9) {
      nFree++;
      sFree += yg;
    } else if ((a[t] <= 1e-9 && y[t] === -1) || (a[t] >= C - 1e-9 && y[t] === 1)) ub = Math.min(ub, yg);
    else lb = Math.max(lb, yg);
  }
  const rho = nFree > 0 ? sFree / nFree : (ub + lb) / 2;
  return { a, b: -rho, iters: it };
}

/** Entrena una SVM de dos variables. C grande (1e4) equivale al margen duro. */
export function svm(pts: P[], C: number, kind: Kind = "lineal", gamma = 1, maxIter = 40000): Fit {
  const n = pts.length;
  const K = kind === "lineal" ? kLin : kRbf(gamma);
  const Kij = new Float64Array(n * n);
  for (let i = 0; i < n; i++)
    for (let j = i; j < n; j++) {
      const v = K(pts[i].x, pts[i].y, pts[j].x, pts[j].y);
      Kij[i * n + j] = v;
      Kij[j * n + i] = v;
    }
  const y = pts.map((p) => p.c);
  const { a, b, iters: it } = smo(Kij, y, C, maxIter);
  const sv: number[] = [];
  for (let t = 0; t < n; t++) if (a[t] > 1e-7) sv.push(t);
  let w: [number, number] = [0, 0];
  if (kind === "lineal") {
    for (const t of sv) w = [w[0] + a[t] * y[t] * pts[t].x, w[1] + a[t] * y[t] * pts[t].y];
  }
  const svx = sv.map((t) => pts[t].x);
  const svy = sv.map((t) => pts[t].y);
  const svc = sv.map((t) => a[t] * y[t]);
  const f =
    kind === "lineal"
      ? (x: number, yy: number) => w[0] * x + w[1] * yy + b
      : (x: number, yy: number) => {
          let s = b;
          for (let k = 0; k < svx.length; k++) s += svc[k] * Math.exp(-gamma * ((x - svx[k]) ** 2 + (yy - svy[k]) ** 2));
          return s;
        };
  return { kind, gamma, C, pts, alpha: a, b, w, sv, f, iters: it };
}

/** SVM lineal sobre filas de cualquier cantidad de columnas: devuelve w y b. */
export function svmLineal(X: number[][], y: (1 | -1)[], C: number) {
  const n = X.length;
  const Kij = new Float64Array(n * n);
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) Kij[i * n + j] = X[i].reduce((s, v, k) => s + v * X[j][k], 0);
  const { a, b } = smo(Kij, y, C);
  const w = X[0].map((_, k) => X.reduce((s, row, i) => s + a[i] * y[i] * row[k], 0));
  return { w, b };
}

/** Exactitud (proporción de aciertos) de un modelo sobre unos puntos. */
export function accuracy(f: (x: number, y: number) => number, pts: P[]) {
  if (!pts.length) return 0;
  let ok = 0;
  for (const p of pts) if ((f(p.x, p.y) >= 0 ? 1 : -1) === p.c) ok++;
  return ok / pts.length;
}

/** Ancho total de la calle de una SVM lineal: 2 / ‖w‖. */
export const ancho = (w: [number, number]) => 2 / Math.hypot(w[0], w[1]);

/** Cuántos puntos quedan dentro de la calle o del lado equivocado (y·f < 1). */
export const dentroCalle = (fit: Fit) => fit.pts.filter((p) => p.c * fit.f(p.x, p.y) < 1 - 1e-6).length;

/** Distancia de un punto a la recta que pasa por a y b. */
export function distRecta(p: { x: number; y: number }, a: [number, number], b: [number, number]) {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const L = Math.hypot(dx, dy) || 1;
  return ((p.x - a[0]) * dy - (p.y - a[1]) * dx) / L;
}

/** ¿La recta a→b deja a todos los cian de un lado y a todos los coral del otro? Devuelve margen (≥0) o null. */
export function separa(pts: P[], a: [number, number], b: [number, number]) {
  let sgn = 0;
  let m = Infinity;
  for (const p of pts) {
    const d = distRecta(p, a, b) * p.c;
    if (sgn === 0) sgn = Math.sign(d) || 1;
    if (d * sgn <= 0) return null;
    m = Math.min(m, Math.abs(d));
  }
  return m;
}

/* ───────────── Datos ilustrativos (semilla fija) ───────────── */

/** Dos grupos separables en un plano 0–10 (apertura, historia y teoría). */
export function grupos(): P[] {
  const r = rng(13);
  const out: P[] = [];
  const add = (cx: number, cy: number, c: 1 | -1, n: number) => {
    let k = 0;
    while (k < n) {
      const x = cx + r.gauss() * 1.05;
      const y = cy + r.gauss() * 1.05;
      // Garantiza un pasillo libre alrededor de la recta x + y = 10.
      const s = (x + y - 10) / Math.SQRT2;
      if (x < 0.6 || x > 9.4 || y < 0.6 || y > 9.4) continue;
      if (c === 1 ? s < 0.9 : s > -0.9) continue;
      out.push({ x, y, c });
      k++;
    }
  };
  add(6.9, 6.6, 1, 12);
  add(3.1, 3.4, -1, 12);
  return out;
}

/** Dos nubes que se pisan: no hay recta sin errores (margen blando). Train chico y test grande. */
export function solapados() {
  const r = rng(31);
  const gen = (n: number) => {
    const o: P[] = [];
    for (let i = 0; i < n; i++) {
      const c: 1 | -1 = i % 2 === 0 ? 1 : -1;
      const cx = c === 1 ? 6.2 : 3.8;
      const cy = c === 1 ? 6 : 4;
      o.push({ x: cx + r.gauss() * 1.1, y: cy + r.gauss() * 1.1, c });
    }
    return o;
  };
  return { train: gen(60), test: gen(400) };
}

/** Puntos en círculo: adentro cian, anillo coral. Coordenadas entre −2,5 y 2,5. */
export function circulos(nIn = 36, nOut = 54, seed = 7): P[] {
  const r = rng(seed);
  const out: P[] = [];
  for (let i = 0; i < nIn; i++) {
    const rad = Math.sqrt(r.next()) * 1.05;
    const t = r.next() * Math.PI * 2;
    out.push({ x: rad * Math.cos(t), y: rad * Math.sin(t), c: 1 });
  }
  for (let i = 0; i < nOut; i++) {
    const rad = 1.65 + r.next() * 0.75;
    const t = r.next() * Math.PI * 2;
    out.push({ x: rad * Math.cos(t), y: rad * Math.sin(t), c: -1 });
  }
  return out;
}

/** Dos medialunas entrelazadas con ruido (laboratorio RBF). */
export function lunas() {
  const r = rng(53);
  const gen = (n: number) => {
    const o: P[] = [];
    for (let i = 0; i < n; i++) {
      const c: 1 | -1 = i % 2 === 0 ? 1 : -1;
      const t = r.next() * Math.PI;
      const x = c === 1 ? Math.cos(t) : 1 - Math.cos(t);
      const y = c === 1 ? Math.sin(t) : 0.5 - Math.sin(t);
      o.push({ x: x + r.gauss() * 0.22, y: y + r.gauss() * 0.22, c });
    }
    return o;
  };
  return { train: gen(80), test: gen(400) };
}

/* ───────────── Datos reales: Breast Cancer Wisconsin ───────────── */

/** Maligno = −1 (coral), benigno = +1 (cian). */
export type Tumor = { radio: number; concavos: number; area: number; suavidad: number; c: 1 | -1 };
export const TUMORES: Tumor[] = BC.map(([radio, concavos, area, suavidad, m]) => ({ radio, concavos, area, suavidad, c: m === 1 ? -1 : 1 }));

/** Partición fija 75 / 25 (mezcla con semilla), estratificada por clase. */
export const SPLIT = (() => {
  const r = rng(2024);
  const idx = TUMORES.map((_, i) => i);
  for (let i = idx.length - 1; i > 0; i--) {
    const j = Math.floor(r.next() * (i + 1));
    [idx[i], idx[j]] = [idx[j], idx[i]];
  }
  const train: number[] = [];
  const test: number[] = [];
  for (const c of [1, -1]) {
    const g = idx.filter((i) => TUMORES[i].c === c);
    const nt = Math.round(g.length * 0.75);
    train.push(...g.slice(0, nt));
    test.push(...g.slice(nt));
  }
  return { train, test };
})();

/** Media y desvío de una columna, calculados sólo con train. */
export function stdz(get: (t: Tumor) => number) {
  const v = SPLIT.train.map((i) => get(TUMORES[i]));
  const mu = v.reduce((s, x) => s + x, 0) / v.length;
  const sd = Math.sqrt(v.reduce((s, x) => s + (x - mu) ** 2, 0) / v.length) || 1;
  return { mu, sd, z: (x: number) => (x - mu) / sd, inv: (z: number) => z * sd + mu };
}

/** Calibración de Platt: ajusta P(clase +1 | f) = 1 / (1 + exp(A·f + B)) por máxima verosimilitud. */
export function platt(fs: number[], ys: (1 | -1)[]) {
  let A = -1;
  let B = 0;
  for (let it = 0; it < 400; it++) {
    let gA = 0;
    let gB = 0;
    let hAA = 1e-9;
    let hAB = 0;
    let hBB = 1e-9;
    for (let i = 0; i < fs.length; i++) {
      const t = ys[i] === 1 ? 1 : 0;
      const p = 1 / (1 + Math.exp(A * fs[i] + B));
      const d = t - p; // derivada de la log-verosimilitud respecto de (A·f + B), cambiada de signo
      gA += d * fs[i];
      gB += d;
      const q = p * (1 - p);
      hAA += q * fs[i] * fs[i];
      hAB += q * fs[i];
      hBB += q;
    }
    const det = hAA * hBB - hAB * hAB;
    const dA = (hBB * gA - hAB * gB) / det;
    const dB = (hAA * gB - hAB * gA) / det;
    A -= dA;
    B -= dB;
    if (Math.abs(dA) + Math.abs(dB) < 1e-9) break;
  }
  return (f: number) => 1 / (1 + Math.exp(A * f + B));
}

/* ───────────── Curvas de nivel (cuadrados marchantes) ───────────── */

export type Seg = [number, number, number, number];

/**
 * Segmentos donde f(x, y) = nivel, muestreando una grilla nx × ny sobre [x0,x1] × [y0,y1].
 * Devuelve segmentos en coordenadas de los datos.
 */
export function contorno(f: (x: number, y: number) => number, x0: number, x1: number, y0: number, y1: number, nx: number, ny: number, nivel = 0): Seg[] {
  const dx = (x1 - x0) / nx;
  const dy = (y1 - y0) / ny;
  const v: number[] = [];
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) v.push(f(x0 + i * dx, y0 + j * dy) - nivel);
  const at = (i: number, j: number) => v[j * (nx + 1) + i];
  const segs: Seg[] = [];
  for (let j = 0; j < ny; j++)
    for (let i = 0; i < nx; i++) {
      const a = at(i, j);
      const b = at(i + 1, j);
      const c = at(i + 1, j + 1);
      const d = at(i, j + 1);
      const X = x0 + i * dx;
      const Y = y0 + j * dy;
      const cuts: [number, number][] = [];
      const edge = (va: number, vb: number, xa: number, ya: number, xb: number, yb: number) => {
        if (va >= 0 !== vb >= 0) {
          const t = va / (va - vb);
          cuts.push([xa + (xb - xa) * t, ya + (yb - ya) * t]);
        }
      };
      edge(a, b, X, Y, X + dx, Y);
      edge(b, c, X + dx, Y, X + dx, Y + dy);
      edge(c, d, X + dx, Y + dy, X, Y + dy);
      edge(d, a, X, Y + dy, X, Y);
      if (cuts.length >= 2) segs.push([cuts[0][0], cuts[0][1], cuts[1][0], cuts[1][1]]);
      if (cuts.length === 4) segs.push([cuts[2][0], cuts[2][1], cuts[3][0], cuts[3][1]]);
    }
  return segs;
}

/** Grilla de valores de f para pintar el mapa de decisión. */
export function grilla(f: (x: number, y: number) => number, x0: number, x1: number, y0: number, y1: number, nx: number, ny: number) {
  const out: { x: number; y: number; v: number }[] = [];
  const dx = (x1 - x0) / nx;
  const dy = (y1 - y0) / ny;
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) out.push({ x: x0 + i * dx, y: y0 + (j + 1) * dy, v: f(x0 + (i + 0.5) * dx, y0 + (j + 0.5) * dy) });
  return { cells: out, dx, dy };
}
