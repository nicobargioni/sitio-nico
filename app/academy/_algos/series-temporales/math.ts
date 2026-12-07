/** Datos y cuentas de la lección de pronóstico. Todo con semilla fija: el texto cita números que el lector ve. */

import { AIR, REC_FIESTAS, REC_H, REC_HIST, REC_START, traficoRecetas } from "../_series-comun/datos";
import { dateAt, dow, dot, holt, holtWinters, mae, mape, mean, ols, quantile, ses, sum } from "../_series-comun/math";

export const REC = traficoRecetas();
export const Y = REC.y;
export const HIST = Y.slice(0, REC_HIST);
export const FUT = Y.slice(REC_HIST);
export const O = REC_HIST; // índice del primer día a pronosticar
export const N = Y.length;

/* ─────────────── Reglas simples desde el origen ─────────────── */

export type ReglaId = "promedio" | "ayer" | "semana" | "anio" | "anioCrec";

const crec = sum(HIST.slice(O - 56)) / sum(HIST.slice(O - 364 - 56, O - 364));

export const REGLAS: Record<ReglaId, { nombre: string; corto: string; pron: number[] }> = {
  promedio: { nombre: "El promedio de toda la historia", corto: "Promedio", pron: FUT.map(() => mean(HIST)) },
  ayer: { nombre: "Igual que el último día", corto: "Igual que ayer", pron: FUT.map(() => HIST[O - 1]) },
  semana: { nombre: "Igual que la última semana", corto: "Semana pasada", pron: FUT.map((_, h) => HIST[O - 7 + (h % 7)]) },
  anio: { nombre: "Mismo día de la semana, un año antes", corto: "Año pasado", pron: FUT.map((_, h) => Y[O + h - 364]) },
  anioCrec: { nombre: "Año pasado × lo que creció", corto: "Año pasado + crecimiento", pron: FUT.map((_, h) => Y[O + h - 364] * crec) },
};
export const CRECIMIENTO = crec;
export const MAE_REGLA = Object.fromEntries((Object.keys(REGLAS) as ReglaId[]).map((k) => [k, mae(FUT, REGLAS[k].pron)])) as Record<ReglaId, number>;

/* ─────────────── Semanas: suavizado exponencial ─────────────── */

/** Totales semanales en miles de clics (104 semanas de historia + 8 a pronosticar). */
export const SEM = Array.from({ length: N / 7 }, (_, w) => sum(Y.slice(7 * w, 7 * w + 7)) / 1000);
export const SEM_H = REC_H / 7;
export const SEM_HIST = SEM.slice(0, SEM.length - SEM_H);
export const SEM_FUT = SEM.slice(SEM.length - SEM_H);
/** Posición en días del centro de cada semana (para dibujar con el eje de fechas). */
export const SEM_X = SEM.map((_, w) => 7 * w + 3);

export type Suav = "simple" | "holt";
export const B_HOLT = 0.05;

export function suavizar(tipo: Suav, a: number) {
  const y = SEM_HIST;
  if (tipo === "simple") {
    const r = ses(y, a);
    return { unPaso: r.unPaso, pron: SEM_FUT.map(() => r.final) };
  }
  const r = holt(y, a, B_HOLT);
  return { unPaso: r.unPaso, pron: SEM_FUT.map((_, h) => r.pron(h + 1)) };
}
export function maeSuav(tipo: Suav, a: number) {
  return mae(SEM_FUT, suavizar(tipo, a).pron);
}
/** Mejor α (en pasos de 0,01) para cada tipo, medido en las 8 semanas a pronosticar. */
export const ALFA_OPT = Object.fromEntries(
  (["simple", "holt"] as Suav[]).map((t) => {
    let best = 0.01;
    for (let a = 0.01; a <= 1.0001; a += 0.01) if (maeSuav(t, a) < maeSuav(t, best)) best = +a.toFixed(2);
    return [t, { a: best, mae: maeSuav(t, best) }];
  }),
) as Record<Suav, { a: number; mae: number }>;

/* ─────────────── Variables de calendario ─────────────── */

export type Feat = "tendencia" | "semana" | "anio" | "fiestas";
const FIESTA_KEYS = Object.keys(REC_FIESTAS);

export function filaCal(i: number, on: Record<Feat, boolean>, desde?: number) {
  const row = [1];
  if (on.tendencia) row.push(i / 365);
  if (on.semana) for (let d = 1; d < 7; d++) row.push(dow(REC_START, i) === d ? 1 : 0);
  if (on.anio) {
    const d = dateAt(REC_START, i);
    const doy = (d.getTime() - Date.UTC(d.getUTCFullYear(), 0, 1)) / 864e5;
    for (let k = 1; k <= 2; k++) row.push(Math.sin((2 * Math.PI * k * doy) / 365.25), Math.cos((2 * Math.PI * k * doy) / 365.25));
  }
  if (on.fiestas) {
    const d = dateAt(REC_START, i);
    const key = `${String(d.getUTCMonth() + 1).padStart(2, "0")}-${String(d.getUTCDate()).padStart(2, "0")}`;
    for (const f of FIESTA_KEYS) row.push(key === f ? 1 : 0);
  }
  if (desde !== undefined) row.push(i >= desde ? 1 : 0);
  return row;
}

/** Ajusta mínimos cuadrados con las columnas elegidas sobre [inicio, O) y predice todos los días. */
export function modeloCal(on: Record<Feat, boolean>, y = Y, inicio = 0, cambio?: number) {
  const X: number[][] = [];
  const yy: number[] = [];
  for (let i = inicio; i < O; i++) {
    X.push(filaCal(i, on, cambio));
    yy.push(y[i]);
  }
  const w = ols(X, yy, 1e-3);
  const pred = y.map((_, i) => dot(w, filaCal(i, on, cambio)));
  return { pred, mae: mae(y.slice(O), pred.slice(O)), maeTrain: mae(yy, pred.slice(inicio, O)) };
}

/* ─────────────── Validación: separar al azar o por fecha ─────────────── */

/**
 * Modelo "copión de vecinos": para cada día, promedia los 2 días del mismo día de la semana más cercanos en el
 * calendario que estén en entrenamiento (antes o después). Mirar el día siguiente es justamente la trampa.
 */
export type Esquema = "azar" | "fecha" | "ventana";
function evalSplit(test: number[], train: number[]) {
  const tr = new Set(train);
  return mae(
    test.map((i) => HIST[i]),
    test.map((i) => {
      const vec: number[] = [];
      for (let k = 1; vec.length < 2 && k < 200; k++) {
        if (tr.has(i - 7 * k)) vec.push(HIST[i - 7 * k]);
        if (vec.length < 2 && tr.has(i + 7 * k)) vec.push(HIST[i + 7 * k]);
      }
      return mean(vec);
    }),
  );
}

const NV = HIST.length;
const TEST_N = 140;
const azar = (() => {
  let s = 99;
  const idx = Array.from({ length: NV }, (_, i) => i);
  for (let i = NV - 1; i > 0; i--) {
    s = (s * 1664525 + 1013904223) >>> 0;
    const j = s % (i + 1);
    [idx[i], idx[j]] = [idx[j], idx[i]];
  }
  return new Set(idx.slice(0, TEST_N));
})();

export const SPLITS: Record<Esquema, { test: Set<number>; folds?: [number, number][]; mae: number }> = (() => {
  const all = Array.from({ length: NV }, (_, i) => i);
  const tA = all.filter((i) => azar.has(i));
  const rA = all.filter((i) => !azar.has(i));
  const tF = all.slice(NV - TEST_N);
  const rF = all.slice(0, NV - TEST_N);
  const folds: [number, number][] = [];
  const maes: number[] = [];
  for (let k = 0; k < 5; k++) {
    const a = NV - TEST_N + 28 * k;
    folds.push([a, a + 28]);
    maes.push(evalSplit(all.slice(a, a + 28), all.slice(0, a)));
  }
  return {
    azar: { test: new Set(tA), mae: evalSplit(tA, rA) },
    fecha: { test: new Set(tF), mae: evalSplit(tF, rF) },
    ventana: { test: new Set(tF), folds, mae: mean(maes) },
  };
})();

/* ─────────────── Intervalos de pronóstico ─────────────── */

/** Errores pasados de "igual que la última semana" para cada horizonte 1..56, desde orígenes cada 7 días. */
const ERR_H: number[][] = (() => {
  const out: number[][] = Array.from({ length: REC_H }, () => []);
  for (let o = O - 364; o + REC_H <= O; o += 7) {
    for (let h = 0; h < REC_H; h++) out[h].push(HIST[o + h] - HIST[o - 7 + (h % 7)]);
  }
  return out;
})();
export const N_ORIGENES = ERR_H[0].length;
export const PRON_SEM = REGLAS.semana.pron;

export function cono(nivel: number) {
  const lo = ERR_H.map((e) => quantile(e, (1 - nivel) / 2));
  const hi = ERR_H.map((e) => quantile(e, 1 - (1 - nivel) / 2));
  const L = PRON_SEM.map((p, h) => p + lo[h]);
  const H = PRON_SEM.map((p, h) => p + hi[h]);
  const dentro = FUT.filter((v, h) => v >= L[h] && v <= H[h]).length;
  return { L, H, dentro, ancho1: H[0] - L[0], ancho56: H[REC_H - 1] - L[REC_H - 1] };
}

/* ─────────────── Cuando el pasado deja de valer: un update de Google ─────────────── */

export const UPDATE = O - 70;
export const Y_UPD = Y.map((v, i) => (i >= UPDATE ? Math.round(v * 0.72) : v));
export const TODO: Record<Feat, boolean> = { tendencia: true, semana: true, anio: true, fiestas: true };

/* ─────────────── Caso real: pasajeros de aerolíneas ─────────────── */

export const AIR_TR = AIR.slice(0, 120);
export const AIR_TE = AIR.slice(120);
export const AIR_SNAIVE = AIR_TE.map((_, h) => AIR_TR[108 + (h % 12)]);
export const MAPE_SNAIVE = mape(AIR_TE, AIR_SNAIVE);
const LOGTR = AIR_TR.map(Math.log);

export function hwAire(a: number, b = 0.01, g = 0.3) {
  const r = holtWinters(LOGTR, a, b, g, 12);
  const pron = AIR_TE.map((_, h) => Math.exp(r.pron(h + 1)));
  const ajuste = r.unPaso.map(Math.exp);
  return { pron, ajuste, mape: mape(AIR_TE, pron), sse: sum(LOGTR.slice(12).map((v, i) => (v - r.unPaso[i + 12]) ** 2)) };
}

/** Parámetros elegidos mirando sólo el entrenamiento (error a un paso en 1949-1958), como haría statsmodels. */
export const AIRE_OPT = (() => {
  let best = { a: 0.5, b: 0.01, g: 0.3, sse: Infinity };
  for (let a = 0.05; a <= 1; a += 0.05)
    for (const b of [0, 0.01, 0.02, 0.05, 0.1])
      for (let g = 0.05; g <= 1; g += 0.05) {
        const r = hwAire(a, b, g);
        if (r.sse < best.sse) best = { a: +a.toFixed(2), b, g: +g.toFixed(2), sse: r.sse };
      }
  return { ...best, mape: hwAire(best.a, best.b, best.g).mape };
})();
