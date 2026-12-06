/** Datos y cálculos de la lección de gradient boosting. Todo con semilla fija y calculado en el navegador. */

import { boost, etapas, predBoost, type Boost, type Dato } from "../_arboles-comun/arbol";
import { cobertura, delivery, lineal, promo } from "../_arboles-comun/datos";

/* ─────────────── Pedidos por hora ─────────────── */

export const D = delivery(90, 5);
export const DT = delivery(400, 6);
export const PROM = D.reduce((a, d) => a + d.c, 0) / D.length;

/** Recta de mínimos cuadrados (para comparar). */
export function recta(ds: Dato[]) {
  const n = ds.length;
  const mx = ds.reduce((a, d) => a + d.f[0], 0) / n;
  const my = ds.reduce((a, d) => a + d.c, 0) / n;
  const w = ds.reduce((a, d) => a + (d.f[0] - mx) * (d.c - my), 0) / ds.reduce((a, d) => a + (d.f[0] - mx) ** 2, 0);
  return { w, b: my - w * mx };
}
export const errMSE = (ds: Dato[], f: (x: number) => number) => ds.reduce((a, d) => a + (d.c - f(d.f[0])) ** 2, 0) / ds.length;

/** El boosting de la escena central: árboles de profundidad 2, tasa 0,3. */
export const B_CENTRAL = boost(D, { M: 100, nu: 0.3, maxDepth: 2 });
/** Un boosting bien frenado (tasa 0,1, 80 árboles): el que se usa para comparar con la recta. */
export const B_BUENO = boost(D, { M: 80, nu: 0.1, maxDepth: 2 });

/** Curvas de error de train y test según la cantidad de árboles, para un boosting dado. */
export function curvas(b: Boost) {
  const tr = etapas(b, D.map((d) => d.f)).map((row) => row.reduce((a, p, i) => a + (D[i].c - p) ** 2, 0) / D.length);
  const te = etapas(b, DT.map((d) => d.f)).map((row) => row.reduce((a, p, i) => a + (DT[i].c - p) ** 2, 0) / DT.length);
  return { tr, te };
}

/* ─────────────── Datos con días raros (para la pérdida) ─────────────── */

/** Cinco horas raras: una promo viral (muchos pedidos) y una caída de la app (casi ninguno). */
export const RAROS: Dato[] = [
  { f: [11.2], c: 190 },
  { f: [14.6], c: 210 },
  { f: [17.8], c: 200 },
  { f: [20.4], c: 5 },
  { f: [23.3], c: 180 },
];
export const D_RAROS = [...D, ...RAROS];
let bPerd: Record<string, Boost> = {};
export function boostPerdida(perdida: "cuadratica" | "absoluta") {
  if (!bPerd[perdida]) bPerd = { ...bPerd, [perdida]: boost(D_RAROS, { M: 150, nu: 0.2, maxDepth: 2, perdida }) };
  return bPerd[perdida];
}

/* ─────────────── AdaBoost con tocones (historia) ─────────────── */

export const COB = cobertura(120, 12);
export type Tocon = { j: number; thr: number; pol: 1 | -1; alpha: number; err: number };

/** AdaBoost de Freund y Schapire: cada ronda, un tocón con los pesos actuales; los mal clasificados pesan más. */
export const ADA = (() => {
  const n = COB.length;
  const y = COB.map((d) => (d.c ? 1 : -1));
  let w = new Array(n).fill(1 / n);
  const tocones: Tocon[] = [];
  const pesos: number[][] = [w];
  for (let t = 0; t < 60; t++) {
    let best: Tocon | null = null;
    for (const j of [0, 1]) {
      const o = COB.map((_, i) => i).sort((a, b) => COB[a].f[j] - COB[b].f[j]);
      // error de la regla "pol · (x > thr ? 1 : −1)"; empezamos con thr por debajo de todo
      let errPos = 0;
      for (let i = 0; i < n; i++) if (y[i] !== 1) errPos += w[i];
      const cand = (thr: number, e: number) => {
        for (const pol of [1, -1] as const) {
          const ee = pol === 1 ? e : 1 - e;
          if (!best || ee < best.err - 1e-12) best = { j, thr, pol, alpha: 0, err: ee };
        }
      };
      cand(COB[o[0]].f[j] - 0.01, errPos);
      for (let k = 0; k < n - 1; k++) {
        const i = o[k];
        errPos += y[i] === 1 ? w[i] : -w[i];
        const a = COB[o[k]].f[j];
        const b = COB[o[k + 1]].f[j];
        if (b > a) cand((a + b) / 2, errPos);
      }
    }
    const tb = best as unknown as Tocon;
    const e = Math.min(Math.max(tb.err, 1e-6), 1 - 1e-6);
    tb.alpha = 0.5 * Math.log((1 - e) / e);
    tocones.push(tb);
    const h = COB.map((d) => tb.pol * (d.f[tb.j] > tb.thr ? 1 : -1));
    w = w.map((wi, i) => wi * Math.exp(-tb.alpha * y[i] * h[i]));
    const s = w.reduce((a, b) => a + b, 0);
    w = w.map((wi) => wi / s);
    pesos.push(w);
  }
  return { tocones, pesos };
})();

export function predAda(f: number[], rondas: number) {
  let s = 0;
  for (let t = 0; t < rondas; t++) {
    const tc = ADA.tocones[t];
    s += tc.alpha * tc.pol * (f[tc.j] > tc.thr ? 1 : -1);
  }
  return 1 / (1 + Math.exp(-2 * s));
}

/* ─────────────── Promo: interacción entre dos variables ─────────────── */

export const PROMO = promo(200, 4);
export const PROMO_T = promo(600, 8);
export const PROMO_B: [number, number, number, number] = [18, 70, 8, 24];
let bPromo: Record<number, Boost> = {};
export function boostPromo(depth: number) {
  if (!bPromo[depth]) bPromo = { ...bPromo, [depth]: boost(PROMO, { M: 100, nu: 0.3, maxDepth: depth, perdida: "logistica" }) };
  return bPromo[depth];
}
export const accPromo = (b: Boost, m: number) => {
  let ok = 0;
  for (const d of PROMO_T) if ((predBoost(b, d.f, m) >= 0.5 ? 1 : 0) === d.c) ok++;
  return ok / PROMO_T.length;
};

/* ─────────────── Departamentos: donde gana la recta ─────────────── */

export const DEPTOS = lineal(30, 8);
export const DEPTOS_T = lineal(400, 9);
export const B_DEPTOS = boost(DEPTOS, { M: 100, nu: 0.1, maxDepth: 2 });
export const R_DEPTOS = recta(DEPTOS);

/* ─────────────── California housing (resultados reales, scikit-learn) ─────────────── */

/** Calculado con scikit-learn 1.8 y XGBoost 3.2: train_test_split(test_size=0.2, random_state=42). MAE en dólares. */
export const CALIFORNIA = [
  { t: "Regresión lineal", r2: 0.576, mae: 53320 },
  { t: "Un árbol sin límite", r2: 0.622, mae: 45456 },
  { t: "Random forest (200 árboles)", r2: 0.807, mae: 32525 },
  { t: "HistGradientBoosting", r2: 0.837, mae: 30703 },
  { t: "XGBoost (1.000 árboles, tasa 0,05)", r2: 0.847, mae: 28985 },
];

/** R² de train y test de GradientBoostingRegressor (profundidad 3) según la cantidad de árboles, para dos tasas. */
export const CAL_CURVAS: Record<"lenta" | "rapida", [number, number, number][]> = {
  lenta: [
    [1, 0.102, 0.098], [2, 0.186, 0.179], [3, 0.257, 0.247], [4, 0.317, 0.306], [5, 0.367, 0.353], [7, 0.444, 0.427],
    [10, 0.523, 0.501], [15, 0.598, 0.574], [20, 0.648, 0.622], [30, 0.72, 0.694], [40, 0.751, 0.725], [50, 0.769, 0.743],
    [75, 0.79, 0.763], [100, 0.805, 0.776], [150, 0.823, 0.79], [200, 0.836, 0.8], [250, 0.844, 0.806], [300, 0.852, 0.81],
    [350, 0.858, 0.813], [400, 0.863, 0.815],
  ],
  rapida: [
    [1, 0.538, 0.51], [2, 0.614, 0.585], [3, 0.684, 0.659], [4, 0.713, 0.688], [5, 0.728, 0.702], [7, 0.755, 0.735],
    [10, 0.768, 0.739], [15, 0.787, 0.75], [20, 0.799, 0.759], [30, 0.82, 0.775], [40, 0.836, 0.78], [50, 0.845, 0.779],
    [75, 0.866, 0.789], [100, 0.879, 0.792], [150, 0.897, 0.794], [200, 0.909, 0.789], [250, 0.92, 0.786], [300, 0.929, 0.783],
    [350, 0.936, 0.78], [400, 0.942, 0.777],
  ],
};
