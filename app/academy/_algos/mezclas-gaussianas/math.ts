/**
 * Matemática de la lección de mezclas gaussianas: densidades 2D, EM (full, diag, spherical), K-Means de comparación,
 * BIC y los datasets ilustrativos con semilla fija.
 */
import { rng } from "@/app/academy/_kit/util";
import { FAITHFUL } from "./faithful";

export type Pt = { x: number; y: number; c: number };
/** Gaussiana 2D: media (mx, my) y covarianza [[a, b], [b, c]]. */
export type G = { mx: number; my: number; a: number; b: number; c: number };
export type Mix = { w: number[]; g: G[] };
export type Cov = "full" | "diag" | "spherical";

const TAU = Math.PI * 2;

/* ───────────── Densidad ───────────── */

export function logpdf(g: G, x: number, y: number) {
  const det = Math.max(g.a * g.c - g.b * g.b, 1e-300);
  const dx = x - g.mx;
  const dy = y - g.my;
  const q = (dx * dx * g.c - 2 * g.b * dx * dy + dy * dy * g.a) / det;
  return -0.5 * q - Math.log(TAU) - 0.5 * Math.log(det);
}
export const pdf = (g: G, x: number, y: number) => Math.exp(logpdf(g, x, y));

/** Densidad de la mezcla en (x, y). */
export function mixPdf(m: Mix, x: number, y: number) {
  let s = 0;
  m.g.forEach((g, k) => (s += m.w[k] * pdf(g, x, y)));
  return s;
}

/** Responsabilidades: probabilidad de cada componente para el punto (x, y). */
export function resp(m: Mix, x: number, y: number) {
  const l = m.g.map((g, k) => Math.log(Math.max(m.w[k], 1e-300)) + logpdf(g, x, y));
  const mx = Math.max(...l);
  const e = l.map((v) => Math.exp(v - mx));
  const s = e.reduce((a, b) => a + b, 0);
  return e.map((v) => v / s);
}

/** Log-verosimilitud total de los puntos bajo la mezcla. */
export function logLik(m: Mix, pts: { x: number; y: number }[]) {
  let tot = 0;
  for (const p of pts) {
    const l = m.g.map((g, k) => Math.log(Math.max(m.w[k], 1e-300)) + logpdf(g, p.x, p.y));
    const mx = Math.max(...l);
    tot += mx + Math.log(l.reduce((a, v) => a + Math.exp(v - mx), 0));
  }
  return tot;
}

/* ───────────── EM ───────────── */

export function eStep(m: Mix, pts: { x: number; y: number }[]) {
  return pts.map((p) => resp(m, p.x, p.y));
}

/** Paso M: medias, covarianzas y pesos a partir de las responsabilidades. `reg` se suma a la diagonal (reg_covar). */
export function mStep(pts: { x: number; y: number }[], R: number[][], type: Cov = "full", reg = 1e-6): Mix {
  const k = R[0].length;
  const n = pts.length;
  const w: number[] = [];
  const g: G[] = [];
  for (let j = 0; j < k; j++) {
    let nk = 0;
    let sx = 0;
    let sy = 0;
    for (let i = 0; i < n; i++) {
      nk += R[i][j];
      sx += R[i][j] * pts[i].x;
      sy += R[i][j] * pts[i].y;
    }
    nk += 10 * Number.EPSILON;
    const mx = sx / nk;
    const my = sy / nk;
    let a = 0;
    let b = 0;
    let c = 0;
    for (let i = 0; i < n; i++) {
      const dx = pts[i].x - mx;
      const dy = pts[i].y - my;
      a += R[i][j] * dx * dx;
      b += R[i][j] * dx * dy;
      c += R[i][j] * dy * dy;
    }
    a /= nk;
    b /= nk;
    c /= nk;
    if (type === "diag") b = 0;
    if (type === "spherical") {
      const v = (a + c) / 2;
      a = v;
      c = v;
      b = 0;
    }
    w.push(nk / n);
    g.push({ mx, my, a: a + reg, b, c: c + reg });
  }
  return { w, g };
}

export type EmRun = { mix: Mix; ll: number; iters: number; hist: number[] };

/** EM completo desde `init` hasta que la log-verosimilitud media cambia menos que `tol`. */
export function em(pts: { x: number; y: number }[], init: Mix, type: Cov = "full", maxIter = 200, tol = 1e-5, reg = 1e-6): EmRun {
  let m = init;
  let ll = logLik(m, pts);
  const hist = [ll];
  let it = 0;
  for (; it < maxIter; it++) {
    m = mStep(pts, eStep(m, pts), type, reg);
    const nl = logLik(m, pts);
    hist.push(nl);
    if (Math.abs(nl - ll) / pts.length < tol) {
      ll = nl;
      it++;
      break;
    }
    ll = nl;
  }
  return { mix: m, ll, iters: it, hist };
}

/** Mezcla inicial con medias dadas y covarianza redonda igual para todas. */
export function initFromMeans(means: [number, number][], v: number): Mix {
  return { w: means.map(() => 1 / means.length), g: means.map(([mx, my]) => ({ mx, my, a: v, b: 0, c: v })) };
}

/* ───────────── K-Means (para inicializar y para comparar) ───────────── */

export type KM = { centers: [number, number][]; labels: number[]; inertia: number };

function kmeansFrom(pts: { x: number; y: number }[], centers: [number, number][]): KM {
  let C = centers.map((c) => [...c] as [number, number]);
  let labels: number[] = [];
  for (let it = 0; it < 300; it++) {
    const nl = pts.map((p) => {
      let best = 0;
      let bd = Infinity;
      C.forEach((c, j) => {
        const d = (p.x - c[0]) ** 2 + (p.y - c[1]) ** 2;
        if (d < bd) {
          bd = d;
          best = j;
        }
      });
      return best;
    });
    const same = labels.length && nl.every((v, i) => v === labels[i]);
    labels = nl;
    const nc = C.map((c, j) => {
      const mine = pts.filter((_, i) => labels[i] === j);
      if (!mine.length) return c;
      return [mine.reduce((s, p) => s + p.x, 0) / mine.length, mine.reduce((s, p) => s + p.y, 0) / mine.length] as [number, number];
    });
    C = nc;
    if (same) break;
  }
  const inertia = pts.reduce((s, p, i) => s + (p.x - C[labels[i]][0]) ** 2 + (p.y - C[labels[i]][1]) ** 2, 0);
  return { centers: C, labels, inertia };
}

/** K-Means con siembra k-means++ y varios arranques; devuelve el de menor inercia. */
export function kmeans(pts: { x: number; y: number }[], k: number, seed = 7, nInit = 8): KM {
  const r = rng(seed);
  let best: KM | null = null;
  for (let t = 0; t < nInit; t++) {
    const C: [number, number][] = [];
    const first = pts[Math.floor(r.next() * pts.length)];
    C.push([first.x, first.y]);
    while (C.length < k) {
      const d2 = pts.map((p) => Math.min(...C.map((c) => (p.x - c[0]) ** 2 + (p.y - c[1]) ** 2)));
      const tot = d2.reduce((a, b) => a + b, 0);
      let u = r.next() * tot;
      let i = 0;
      while (i < pts.length - 1 && u > d2[i]) u -= d2[i++];
      C.push([pts[i].x, pts[i].y]);
    }
    const km = kmeansFrom(pts, C);
    if (!best || km.inertia < best.inertia) best = km;
  }
  return best as KM;
}

/**
 * Mezcla ajustada con varios arranques (como n_init de sklearn): la mitad desde K-Means (responsabilidades duras) y la
 * otra mitad desde puntos al azar con la covarianza de todos los datos. Se queda con la de mayor log-verosimilitud.
 */
export function fitGmm(pts: { x: number; y: number }[], k: number, type: Cov = "full", seed = 3, nInit = 6): EmRun {
  const r = rng(seed * 7919 + k);
  const n = pts.length;
  const mx = pts.reduce((s, p) => s + p.x, 0) / n;
  const my = pts.reduce((s, p) => s + p.y, 0) / n;
  const va = pts.reduce((s, p) => s + (p.x - mx) ** 2, 0) / n;
  const vc = pts.reduce((s, p) => s + (p.y - my) ** 2, 0) / n;
  let best: EmRun | null = null;
  for (let t = 0; t < nInit; t++) {
    let init: Mix;
    if (t % 2 === 0) {
      const km = kmeans(pts, k, seed + t * 101, 1);
      const R = km.labels.map((l) => Array.from({ length: k }, (_, j) => (j === l ? 1 : 0)));
      init = mStep(pts, R, type);
    } else {
      init = {
        w: Array.from({ length: k }, () => 1 / k),
        g: Array.from({ length: k }, () => {
          const p = pts[Math.floor(r.next() * n)];
          return { mx: p.x, my: p.y, a: va / k, b: 0, c: vc / k };
        }),
      };
    }
    const run = em(pts, init, type);
    if (!best || run.ll > best.ll) best = run;
  }
  return best as EmRun;
}

/* ───────────── Elegir cuántos componentes ───────────── */

/** Cantidad de números libres de una mezcla de k componentes en d dimensiones. */
export function nParams(k: number, type: Cov, d = 2) {
  const cov = type === "full" ? (d * (d + 1)) / 2 : type === "diag" ? d : 1;
  return k * cov + k * d + (k - 1);
}

/** Criterio de información bayesiano: −2·log-verosimilitud + parámetros·ln(n). Más chico, mejor. */
export const bic = (ll: number, k: number, n: number, type: Cov, d = 2) => -2 * ll + nParams(k, type, d) * Math.log(n);

/* ───────────── Geometría ───────────── */

/** Ejes de la elipse de una gaussiana: radios (desvíos) y ángulo del eje mayor en radianes. */
export function ejes(g: G) {
  const t = (g.a + g.c) / 2;
  const d = Math.sqrt(((g.a - g.c) / 2) ** 2 + g.b * g.b);
  return { r1: Math.sqrt(Math.max(t + d, 0)), r2: Math.sqrt(Math.max(t - d, 0)), ang: 0.5 * Math.atan2(2 * g.b, g.a - g.c) };
}

/** Puntos (en coordenadas de datos) de la elipse a `ns` desvíos. */
export function elipse(g: G, ns: number, n = 72): [number, number][] {
  const { r1, r2, ang } = ejes(g);
  const ca = Math.cos(ang);
  const sa = Math.sin(ang);
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = (i / n) * TAU;
    const u = ns * r1 * Math.cos(t);
    const v = ns * r2 * Math.sin(t);
    return [g.mx + u * ca - v * sa, g.my + u * sa + v * ca];
  });
}

/** Covarianza desde desvíos de los ejes y ángulo (radianes). */
export function covDe(s1: number, s2: number, ang: number) {
  const ca = Math.cos(ang);
  const sa = Math.sin(ang);
  return { a: s1 * s1 * ca * ca + s2 * s2 * sa * sa, b: (s1 * s1 - s2 * s2) * ca * sa, c: s1 * s1 * sa * sa + s2 * s2 * ca * ca };
}

/** Acuerdo entre etiquetas encontradas y verdaderas, con la mejor correspondencia entre nombres de grupo. */
export function acuerdo(labels: number[], truth: number[], k: number) {
  const perms = (a: number[]): number[][] => (a.length <= 1 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map((p) => [x, ...p])));
  let best = 0;
  for (const p of perms(Array.from({ length: k }, (_, i) => i))) {
    const ok = labels.reduce((s, l, i) => s + (p[l] === truth[i] ? 1 : 0), 0);
    best = Math.max(best, ok);
  }
  return best / labels.length;
}

export const argmax = (v: number[]) => v.reduce((bi, x, i) => (x > v[bi] ? i : bi), 0);

/* ───────────── Datasets ───────────── */

function nube(r: ReturnType<typeof rng>, n: number, mx: number, my: number, s1: number, s2: number, ang: number, c: number): Pt[] {
  const ca = Math.cos(ang);
  const sa = Math.sin(ang);
  return Array.from({ length: n }, () => {
    const u = r.gauss() * s1;
    const v = r.gauss() * s2;
    return { x: mx + u * ca - v * sa, y: my + u * sa + v * ca, c };
  });
}

/** Apertura: compras de una tienda online. x = hora del día, y = monto en miles de pesos. Ilustrativo. */
export const TIENDA: Pt[] = (() => {
  const r = rng(11);
  return [...nube(r, 70, 13.2, 14, 4.2, 1.5, 1.32, 0), ...nube(r, 55, 20.6, 31, 8.5, 1.4, 1.4, 1)].map((p) => ({
    ...p,
    x: Math.min(23.8, Math.max(8.2, p.x)),
    y: Math.max(1, p.y),
  }));
})();
export const TIENDA_FIT = fitGmm(TIENDA, 2);

/** Historia: relación frente/largo del caparazón de 1000 cangrejos. Ilustrativo, con la forma del caso de Pearson. */
export const CANGREJOS = { a: { m: 0.626, s: 0.0135, w: 0.4 }, b: { m: 0.658, s: 0.0105, w: 0.6 } };
export const CRAB: number[] = (() => {
  const r = rng(1894);
  const { a, b } = CANGREJOS;
  return Array.from({ length: 1000 }, () => (r.next() < a.w ? a.m + a.s * r.gauss() : b.m + b.s * r.gauss()));
})();
export const CRAB_X: [number, number] = [0.575, 0.695];
export const CRAB_BINS = 30;
/** Histograma como densidad (área total 1 dentro del rango). */
export const CRAB_HIST: number[] = (() => {
  const h = new Array(CRAB_BINS).fill(0);
  const bw = (CRAB_X[1] - CRAB_X[0]) / CRAB_BINS;
  CRAB.forEach((v) => {
    const i = Math.floor((v - CRAB_X[0]) / bw);
    if (i >= 0 && i < CRAB_BINS) h[i]++;
  });
  return h.map((c) => c / (CRAB.length * bw));
})();
export const npdf = (x: number, m: number, s: number) => Math.exp(-0.5 * ((x - m) / s) ** 2) / (s * Math.sqrt(TAU));

/** Desajuste entre una mezcla 1D y el histograma: área que no coincide (0 = perfecto, 2 = nada en común). */
export function desajuste(wa: number, ma: number, sa: number, mb: number, sb: number) {
  const bw = (CRAB_X[1] - CRAB_X[0]) / CRAB_BINS;
  let e = 0;
  CRAB_HIST.forEach((h, i) => {
    const x = CRAB_X[0] + (i + 0.5) * bw;
    e += Math.abs(h - (wa * npdf(x, ma, sa) + (1 - wa) * npdf(x, mb, sb))) * bw;
  });
  return e;
}

/** EM en una dimensión para los cangrejos (lo que Pearson no tenía). */
export const CRAB_EM = (() => {
  let wa = 0.5;
  let ma = 0.62;
  let mb = 0.67;
  let sa = 0.02;
  let sb = 0.02;
  for (let it = 0; it < 2000; it++) {
    let na = 0;
    let sxa = 0;
    let sxb = 0;
    const ra = CRAB.map((x) => {
      const pa = wa * npdf(x, ma, sa);
      const pb = (1 - wa) * npdf(x, mb, sb);
      return pa / (pa + pb);
    });
    ra.forEach((r, i) => {
      na += r;
      sxa += r * CRAB[i];
      sxb += (1 - r) * CRAB[i];
    });
    const nb = CRAB.length - na;
    ma = sxa / na;
    mb = sxb / nb;
    let va = 0;
    let vb = 0;
    ra.forEach((r, i) => {
      va += r * (CRAB[i] - ma) ** 2;
      vb += (1 - r) * (CRAB[i] - mb) ** 2;
    });
    sa = Math.sqrt(va / na);
    sb = Math.sqrt(vb / nb);
    wa = na / CRAB.length;
  }
  return { wa, ma, sa, mb, sb };
})();

/** EM paso a paso: tres grupos ilustrativos sin unidades. */
export const TRES: Pt[] = (() => {
  const r = rng(77);
  return [...nube(r, 60, -2.2, 1.6, 1.1, 0.5, 0.5, 0), ...nube(r, 50, 2.1, 2.0, 0.6, 0.6, 0, 1), ...nube(r, 70, 0.4, -2.0, 1.5, 0.55, -0.25, 2)];
})();
export const TRES_FIT = fitGmm(TRES, 3);

/** Comparación con K-Means: dos barras paralelas inclinadas y un grupo chico redondo. */
export const BARRAS: Pt[] = (() => {
  const r = rng(2024);
  const ang = 0.6;
  const off = 0.95;
  const [bx, by] = [-0.3, 0.6];
  const [px, py] = [-Math.sin(ang), Math.cos(ang)];
  return [
    ...nube(r, 110, bx - off * px, by - off * py, 2.1, 0.3, ang, 0),
    ...nube(r, 110, bx + off * px, by + off * py, 2.1, 0.3, ang, 1),
    ...nube(r, 30, 3.0, -2.4, 0.35, 0.35, 0, 2),
  ];
})();
export const BARRAS_TRUTH = BARRAS.map((p) => p.c);
export const BARRAS_KM = kmeans(BARRAS, 3);
export const BARRAS_GMM = fitGmm(BARRAS, 3);
export const BARRAS_GMM_LAB = BARRAS.map((p) => argmax(resp(BARRAS_GMM.mix, p.x, p.y)));
export const ACUERDO_KM = acuerdo(BARRAS_KM.labels, BARRAS_TRUTH, 3);
export const ACUERDO_GMM = acuerdo(BARRAS_GMM_LAB, BARRAS_TRUTH, 3);

/** BIC para k = 1..6 y los tres tipos de covarianza, sobre las barras. */
export const KS = [1, 2, 3, 4, 5, 6];
export type FilaBic = { k: number; bic: number; run: EmRun };
/** Memoriza un cálculo pesado y lo corre recién cuando alguien lo pide. */
function perezoso<T>(f: () => T) {
  let v: T | undefined;
  return () => (v ??= f());
}
const BIC_CACHE = new Map<Cov, FilaBic[]>();
/** BIC para k = 1..6 con un tipo de covarianza, sobre las barras (se calcula la primera vez que se pide). */
export function bicDe(t: Cov): FilaBic[] {
  let v = BIC_CACHE.get(t);
  if (!v) {
    v = KS.map((k) => {
      const run = fitGmm(BARRAS, k, t);
      return { k, bic: bic(run.ll, k, BARRAS.length, t), run };
    });
    BIC_CACHE.set(t, v);
  }
  return v;
}

/** Medialunas para mostrar dónde falla. */
export const LUNAS: Pt[] = (() => {
  const r = rng(5);
  const out: Pt[] = [];
  for (let i = 0; i < 160; i++) {
    const t = r.next() * Math.PI;
    const top = i % 2 === 0;
    const x = top ? Math.cos(t) : 1 - Math.cos(t);
    const y = top ? Math.sin(t) : 0.5 - Math.sin(t);
    out.push({ x: x + 0.09 * r.gauss(), y: y + 0.09 * r.gauss(), c: top ? 0 : 1 });
  }
  return out;
})();
export const LUNAS_KS = [1, 2, 3, 4, 5, 6, 7, 8];
export const lunasFits = perezoso((): FilaBic[] =>
  LUNAS_KS.map((k) => {
    const run = fitGmm(LUNAS, k);
    return { k, run, bic: bic(run.ll, k, LUNAS.length, "full") };
  }),
);

/** Máximos locales: el mismo EM desde dos arranques distintos sobre TRES. */
export const INICIO_BUENO: [number, number][] = [
  [-3, 2],
  [3, 3],
  [0, -3],
];
export const INICIO_MALO: [number, number][] = [
  [1.1, 2.6],
  [0.1, -2.7],
  [1.3, -3.1],
];
export const RUN_BUENO = em(TRES, initFromMeans(INICIO_BUENO, 1));
export const RUN_MALO = em(TRES, initFromMeans(INICIO_MALO, 1));

/** Colapso: la mezcla buena de TRES más una cuarta campana chiquita encima de un solo punto. */
export const PUNTO_COLAPSO = 17;
export function llColapso(s: number) {
  const base = TRES_FIT.mix;
  const p = TRES[PUNTO_COLAPSO];
  const m: Mix = { w: [...base.w.map((w) => w * 0.98), 0.02], g: [...base.g, { mx: p.x, my: p.y, a: s * s, b: 0, c: s * s }] };
  return logLik(m, TRES);
}

/** Old Faithful. */
export const GEISER = FAITHFUL.map(([x, y]) => ({ x, y, c: 0 }));
export const geiserFits = perezoso((): FilaBic[] =>
  [1, 2, 3, 4, 5].map((k) => {
    const run = k === 2 ? GEISER_RUN : fitGmm(GEISER, k);
    return { k, run, bic: bic(run.ll, k, GEISER.length, "full") };
  }),
);
/** Componentes ordenados por duración: 0 = erupciones cortas, 1 = largas. */
const GEISER_RUN = (() => {
  const r = fitGmm(GEISER, 2);
  const o = r.mix.g[0].mx <= r.mix.g[1].mx ? [0, 1] : [1, 0];
  return { ...r, mix: { w: o.map((i) => r.mix.w[i]), g: o.map((i) => r.mix.g[i]) } };
})();
export const GEISER_LL = GEISER_RUN.ll;
export const GEISER_2 = GEISER_RUN.mix;
export const GEISER_P = GEISER.map((p) => resp(GEISER_2, p.x, p.y));
export const GEISER_DUDOSOS = GEISER_P.map((r, i) => [Math.max(...r), i] as [number, number]).filter(([m]) => m < 0.9);
