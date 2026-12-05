/** Matemática y datasets del recorrido de regresión lineal. Todo se calcula de verdad. */

export type P = { x: number; y: number };

export { rng } from "@/app/academy/_kit/util";
import { rng } from "@/app/academy/_kit/util";

/** Helado: x interno 0..10 ↔ temperatura 14..34 °C; y interno 0..10 ↔ 0..100 kg. */
export const tempOf = (x: number) => 14 + 2 * x;
export const kgOf = (y: number) => 10 * y;

export function heladoData(): P[] {
  const r = rng(11);
  return Array.from({ length: 16 }, () => {
    const x = 0.4 + r.next() * 9.2;
    return { x, y: Math.max(0.3, 1.5 + 0.7 * x + 0.8 * r.gauss()) };
  });
}

export function ols(pts: P[]) {
  const n = pts.length;
  const mx = pts.reduce((s, p) => s + p.x, 0) / n;
  const my = pts.reduce((s, p) => s + p.y, 0) / n;
  let sxy = 0;
  let sxx = 0;
  pts.forEach((p) => {
    sxy += (p.x - mx) * (p.y - my);
    sxx += (p.x - mx) ** 2;
  });
  const w = sxx ? sxy / sxx : 0;
  return { w, b: my - w * mx, mx, my, sxy, sxx };
}

export function metrics(pts: P[], w: number, b: number) {
  const n = pts.length;
  const my = pts.reduce((s, p) => s + p.y, 0) / n;
  let ae = 0;
  let se = 0;
  let st = 0;
  let sum = 0;
  pts.forEach((p) => {
    const e = p.y - (w * p.x + b);
    sum += e;
    ae += Math.abs(e);
    se += e * e;
    st += (p.y - my) ** 2;
  });
  return { sum, sae: ae, sse: se, sst: st, mae: ae / n, mse: se / n, rmse: Math.sqrt(se / n), r2: st ? 1 - se / st : 0 };
}

/* ───────── Descenso de gradiente ───────── */

export function gdModel(raw: P[], scaled: boolean) {
  let data = raw;
  if (scaled) {
    const n = raw.length;
    const mx = raw.reduce((s, p) => s + p.x, 0) / n;
    const sd = Math.sqrt(raw.reduce((s, p) => s + (p.x - mx) ** 2, 0) / n);
    data = raw.map((p) => ({ x: (p.x - mx) / sd, y: p.y }));
  }
  const opt = ols(data);
  const range = scaled ? { w: 4, b: 4 } : { w: 1.2, b: 4.5 };
  const loss = (w: number, b: number) => data.reduce((s, p) => s + (w * p.x + b - p.y) ** 2, 0) / data.length;
  const grad = (w: number, b: number) => {
    let gw = 0;
    let gb = 0;
    data.forEach((p) => {
      const e = w * p.x + b - p.y;
      gw += 2 * e * p.x;
      gb += 2 * e;
    });
    return [gw / data.length, gb / data.length] as const;
  };
  let lmax = 0;
  for (const sw of [-1, 1]) for (const sb of [-1, 1]) lmax = Math.max(lmax, loss(opt.w + sw * range.w, opt.b + sb * range.b));
  const height = (l: number) => (3.2 * Math.log1p(l)) / Math.log1p(lmax);
  return { data, opt, range, loss, grad, lmax, height, scaled };
}
export type GD = ReturnType<typeof gdModel>;

/* ───────── Residuos ───────── */

export type Shape = "lineal" | "curva" | "embudo" | "palanca";
export function makeShape(s: Shape): P[] {
  const r = rng(s.length * 7 + 3);
  const pts = Array.from({ length: 36 }, () => {
    const x = 0.5 + r.next() * 9;
    let y = 2 + 0.7 * x + 0.6 * r.gauss();
    if (s === "curva") y = 1 + 0.19 * (x - 5) ** 2 + 0.35 * x + 0.4 * r.gauss();
    if (s === "embudo") y = 2 + 0.7 * x + 0.26 * x * r.gauss();
    return { x, y };
  });
  if (s === "palanca") pts.push({ x: 15, y: 2 });
  return pts;
}

/* ───────── Anscombe (1973), valores publicados ───────── */

const AX = [10, 8, 13, 9, 11, 14, 6, 4, 12, 7, 5];
export const ANSCOMBE: P[][] = [
  [8.04, 6.95, 7.58, 8.81, 8.33, 9.96, 7.24, 4.26, 10.84, 4.82, 5.68].map((y, i) => ({ x: AX[i], y })),
  [9.14, 8.14, 8.74, 8.77, 9.26, 8.1, 6.13, 3.1, 9.13, 7.26, 4.74].map((y, i) => ({ x: AX[i], y })),
  [7.46, 6.77, 12.74, 7.11, 7.81, 8.84, 6.08, 5.39, 8.15, 6.42, 5.73].map((y, i) => ({ x: AX[i], y })),
  [6.58, 5.76, 7.71, 8.84, 8.47, 7.04, 5.25, 12.5, 5.56, 7.91, 6.89].map((y, i) => ({ x: [8, 8, 8, 8, 8, 8, 8, 19, 8, 8, 8][i], y })),
];

export function stats(pts: P[]) {
  const n = pts.length;
  const mx = pts.reduce((s, p) => s + p.x, 0) / n;
  const my = pts.reduce((s, p) => s + p.y, 0) / n;
  const vx = pts.reduce((s, p) => s + (p.x - mx) ** 2, 0) / (n - 1);
  const vy = pts.reduce((s, p) => s + (p.y - my) ** 2, 0) / (n - 1);
  const cxy = pts.reduce((s, p) => s + (p.x - mx) * (p.y - my), 0) / (n - 1);
  const o = ols(pts);
  return { mx, my, vx, vy, r: cxy / Math.sqrt(vx * vy), w: o.w, b: o.b };
}

/* ───────── Sistemas lineales chicos ───────── */

export function solve(A: number[][], bv: number[]) {
  const m = bv.length;
  const M = A.map((row, i) => [...row, bv[i]]);
  for (let c = 0; c < m; c++) {
    let piv = c;
    for (let r = c + 1; r < m; r++) if (Math.abs(M[r][c]) > Math.abs(M[piv][c])) piv = r;
    [M[c], M[piv]] = [M[piv], M[c]];
    for (let r = c + 1; r < m; r++) {
      const f = M[r][c] / M[c][c];
      for (let k = c; k <= m; k++) M[r][k] -= f * M[c][k];
    }
  }
  const w = Array(m).fill(0);
  for (let r = m - 1; r >= 0; r--) {
    let s = M[r][m];
    for (let k = r + 1; k < m; k++) s -= M[r][k] * w[k];
    w[r] = s / M[r][r];
  }
  return w as number[];
}

/** Mínimos cuadrados con intercepto vía ecuación normal: devuelve [b, w1, ..., wp]. */
export function olsMulti(X: number[][], y: number[]) {
  const Z = X.map((r) => [1, ...r]);
  const p = Z[0].length;
  const A = Array.from({ length: p }, (_, i) => Array.from({ length: p }, (_, j) => Z.reduce((s, r) => s + r[i] * r[j], 0)));
  const bv = Array.from({ length: p }, (_, i) => Z.reduce((s, r, k) => s + r[i] * y[k], 0));
  return solve(A, bv);
}

/* ───────── Departamentos: m² y antigüedad → precio (miles de USD) ───────── */

export function deptos() {
  const r = rng(5);
  const rows = Array.from({ length: 60 }, () => {
    const m2 = 30 + r.next() * 120;
    const ant = r.next() * 50;
    const precio = 25 + 1.8 * m2 - 0.9 * ant + 14 * r.gauss();
    return { m2, ant, precio };
  });
  const coef = olsMulti(rows.map((d) => [d.m2, d.ant]), rows.map((d) => d.precio));
  const sd = (k: "m2" | "ant") => {
    const m = rows.reduce((s, d) => s + d[k], 0) / rows.length;
    return Math.sqrt(rows.reduce((s, d) => s + (d[k] - m) ** 2, 0) / rows.length);
  };
  return { rows, b: coef[0], w1: coef[1], w2: coef[2], sd1: sd("m2"), sd2: sd("ant") };
}

/* ───────── Helado, ahogamientos y temperatura ───────── */

export function veranos() {
  const r = rng(9);
  const rows = Array.from({ length: 80 }, () => {
    const temp = 10 + r.next() * 28;
    const helado = 8 + 3.2 * temp + 9 * r.gauss();
    const ahog = Math.max(0, 0.25 * temp - 1.5 + 1.3 * r.gauss());
    return { temp, helado, ahog };
  });
  const corr = (a: number[], b: number[]) => {
    const n = a.length;
    const ma = a.reduce((s, v) => s + v, 0) / n;
    const mb = b.reduce((s, v) => s + v, 0) / n;
    let sab = 0;
    let saa = 0;
    let sbb = 0;
    for (let i = 0; i < n; i++) {
      sab += (a[i] - ma) * (b[i] - mb);
      saa += (a[i] - ma) ** 2;
      sbb += (b[i] - mb) ** 2;
    }
    return sab / Math.sqrt(saa * sbb);
  };
  const resid = (v: number[]) => {
    const o = ols(rows.map((d, i) => ({ x: d.temp, y: v[i] })));
    return v.map((y, i) => y - (o.w * rows[i].temp + o.b));
  };
  const H = rows.map((d) => d.helado);
  const A = rows.map((d) => d.ahog);
  return { rows, r: corr(H, A), rPartial: corr(resid(H), resid(A)) };
}

/* ───────── Ridge y Lasso ───────── */

export const COEF_NAMES = ["m² cubiertos", "m² totales", "antigüedad", "piso", "distancia al subte", "color de la puerta"];
export const TRUE_W = [3, 0, -2, 0.8, -1.5, 0];

export function regData() {
  const r = rng(21);
  const n = 30;
  const X: number[][] = [];
  const y: number[] = [];
  for (let i = 0; i < n; i++) {
    const a = r.gauss();
    const row = [a, a + 0.12 * r.gauss(), r.gauss(), r.gauss(), r.gauss(), r.gauss()];
    X.push(row);
    y.push(row.reduce((s, v, j) => s + v * TRUE_W[j], 0) + 1.2 * r.gauss());
  }
  for (let j = 0; j < 6; j++) {
    const m = X.reduce((s, row) => s + row[j], 0) / n;
    const sd = Math.sqrt(X.reduce((s, row) => s + (row[j] - m) ** 2, 0) / n);
    X.forEach((row) => (row[j] = (row[j] - m) / sd));
  }
  const my = y.reduce((s, v) => s + v, 0) / n;
  return { X, y: y.map((v) => v - my), n, p: 6 };
}
type RD = ReturnType<typeof regData>;

export function ridge(D: RD, lam: number) {
  const { X, y, n, p } = D;
  const A = Array.from({ length: p }, (_, i) => Array.from({ length: p }, (_, j) => X.reduce((s, row) => s + row[i] * row[j], 0) / n + (i === j ? lam : 0)));
  const bv = Array.from({ length: p }, (_, i) => X.reduce((s, row, k) => s + row[i] * y[k], 0) / n);
  return solve(A, bv);
}

export function lasso(D: RD, lam: number) {
  const { X, y, n, p } = D;
  const w = Array(p).fill(0);
  for (let it = 0; it < 200; it++) {
    for (let j = 0; j < p; j++) {
      let rho = 0;
      for (let i = 0; i < n; i++) {
        let pred = 0;
        for (let k = 0; k < p; k++) pred += X[i][k] * w[k];
        rho += X[i][j] * (y[i] - pred + X[i][j] * w[j]);
      }
      rho /= n;
      w[j] = Math.sign(rho) * Math.max(0, Math.abs(rho) - lam);
    }
  }
  return w as number[];
}

/** Geometría 2D: error cuadrático con centro c y matriz H; mínimo restringido a la bola L1 o L2 de radio t. */
export const GEO = { c: [2.2, 0.55], H: [[1, 0.55], [0.55, 0.8]] };
export function geoLoss(w1: number, w2: number) {
  const d1 = w1 - GEO.c[0];
  const d2 = w2 - GEO.c[1];
  return GEO.H[0][0] * d1 * d1 + 2 * GEO.H[0][1] * d1 * d2 + GEO.H[1][1] * d2 * d2;
}
export function geoContact(kind: "l1" | "l2", t: number) {
  if (Math.abs(GEO.c[0]) + Math.abs(GEO.c[1]) <= t && kind === "l1") return GEO.c as [number, number];
  if (Math.hypot(GEO.c[0], GEO.c[1]) <= t && kind === "l2") return GEO.c as [number, number];
  let best: [number, number] = [0, 0];
  let bl = Infinity;
  for (let i = 0; i < 2000; i++) {
    const a = (i / 2000) * Math.PI * 2;
    let w1: number;
    let w2: number;
    if (kind === "l2") {
      w1 = t * Math.cos(a);
      w2 = t * Math.sin(a);
    } else {
      const c = Math.cos(a);
      const s = Math.sin(a);
      const k = t / (Math.abs(c) + Math.abs(s));
      w1 = k * c;
      w2 = k * s;
    }
    const l = geoLoss(w1, w2);
    if (l < bl) {
      bl = l;
      best = [w1, w2];
    }
  }
  return best;
}

/* ───────── Galton (datos sintéticos con la forma de los de 1886) ───────── */

export function galton() {
  const r = rng(1886);
  const rows = Array.from({ length: 120 }, () => {
    const padres = 173 + 5.5 * r.gauss();
    const hijo = 173 + 0.62 * (padres - 173) + 5 * r.gauss();
    return { x: padres, y: hijo };
  });
  return { rows, fit: ols(rows) };
}

/* ───────── Helado en unidades reales: temperatura (°C) → kilos vendidos ───────── */

export function heladoKg(): P[] {
  return heladoData().map((p) => ({ x: tempOf(p.x), y: kgOf(p.y) }));
}

/** Separa train y test de forma fija (cada tercer punto va a test). */
export function splitTrainTest(pts: P[]) {
  const train: P[] = [];
  const test: P[] = [];
  pts.forEach((p, i) => (i % 3 === 2 ? test : train).push(p));
  return { train, test };
}

/* ───────── Ceres (esquema): posición en el cielo según el día de 1801 ───────── */

/** Curvatura fija: la pone la gravedad, Gauss sólo tenía que encontrar el resto. */
export const CERES_C = -0.00012;
export const ceresTrue = (t: number) => 2 + 0.05 * t + CERES_C * t * t;
export const CERES_SIGMA = 0.12;
export const CERES_RETURN = 364;

export function ceresObs(): P[] {
  const r = rng(1801);
  return [0, 3, 6, 9, 12, 16, 19, 23, 27, 31, 35, 40].map((t) => ({ x: t, y: ceresTrue(t) + CERES_SIGMA * r.gauss() }));
}

/** Ajuste de mínimos cuadrados de y − c·t² = a + b·t (la curvatura c es conocida). */
export function ceresFit(obs: P[]) {
  const o = ols(obs.map((p) => ({ x: p.x, y: p.y - CERES_C * p.x * p.x })));
  return { a: o.b, b: o.w };
}
export const ceresCurve = (a: number, b: number) => (t: number) => a + b * t + CERES_C * t * t;

export function sse(pts: P[], f: (x: number) => number) {
  return pts.reduce((s, p) => s + (p.y - f(p.x)) ** 2, 0);
}

/** Verosimilitud relativa al máximo, con ruido normal de desvío sigma: exp(−(SSE − SSEmin) / 2σ²). */
export function relLikelihood(sseNow: number, sseMin: number, sigma: number) {
  return Math.exp(-(sseNow - sseMin) / (2 * sigma * sigma));
}

/* ───────── Air Quality (ilustrativo): lectura de un sensor → CO en mg/m³ ───────── */

/** Datos ilustrativos con la forma del dataset de UCI: algunos faltantes vienen como −200. */
export function aireIlustrativo() {
  const r = rng(2004);
  const rows: P[] = [];
  for (let i = 0; i < 70; i++) {
    const sensor = 700 + r.next() * 1100;
    const co = Math.max(0.2, -1.6 + 0.0042 * sensor + 0.55 * r.gauss());
    const missing = i % 9 === 4;
    rows.push({ x: sensor, y: missing ? -200 : co });
  }
  return rows;
}
