/** Datos y matemática real de la lección de anomalías en series. Todo se calcula al cargar, con semilla fija. */

import { rng } from "@/app/academy/_kit";
import { MED_START, NAB_VENTANAS, TAXI, traficoMedio, type Anom } from "../_series-comun/datos";
import { dow, esperadoSemanal, madSd, mean, median, normCdf, puntajesZ, sd } from "../_series-comun/math";

/** Semanas de referencia para lo esperable: mediana del mismo día de la semana en las 3 semanas anteriores. */
export const K_REF = 3;
/** Semanas de referencia en el caso real (NAB). */
export const K_NAB = 4;

export type Deteccion = {
  /** Valor esperado en la escala original (NaN si falta historia). */
  esp: number[];
  /** Residuo en logaritmo: log(real) − log(esperado). */
  res: number[];
  z: number[];
  centro: number;
  escala: number;
};

/** Lo esperable (mediana o promedio del mismo día en semanas anteriores) y el puntaje z de cada día, en logaritmo. */
export function detectar(y: number[], { k = K_REF, robusto = true, excluir }: { k?: number; robusto?: boolean; excluir?: (i: number) => boolean } = {}): Deteccion {
  const lg = y.map(Math.log);
  const espL = esperadoSemanal(lg, k, robusto, excluir);
  const res = lg.map((v, i) => v - espL[i]);
  const { z, centro, escala } = puntajesZ(res, robusto);
  return { esp: espL.map(Math.exp), res, z, centro, escala };
}

/** Días cuyo |z| supera el umbral (y que no están en `ignorar`). */
export function alarmas(z: number[], umbral: number, ignorar?: (i: number) => boolean) {
  const out: number[] = [];
  z.forEach((v, i) => {
    if (Number.isFinite(v) && Math.abs(v) > umbral && !(ignorar && ignorar(i))) out.push(i);
  });
  return out;
}

/* ─────────────── El medio de noticias (ilustrativo) ─────────────── */

/**
 * Visitas diarias de un medio (ilustrativo). La base (semana, feriados, tendencia y, si hay, el cambio de nivel) sale de
 * `traficoMedio`; acá le sumamos ruido y seis anomalías con tamaños pensados para que se escondan entre los fines de
 * semana: grandes contra lo esperado para ese día, chicas contra la serie entera.
 */
const FACTORES: Record<number, number> = { 23: 1.36, 51: 0.72, 78: 1.27, 97: 0.74, 118: 1.36, 166: 0.7 };
export function medio(cambio = 0, caida = 0.12) {
  const m = traficoMedio({ cambio, caidaCambio: caida });
  const r = rng(29);
  const y = m.base.map((b, i) => +(b * Math.exp(0.045 * r.gauss()) * (FACTORES[i] ?? 1)).toFixed(1));
  const anomalias: Anom[] = m.anomalias.map((a) => ({ ...a, tipo: FACTORES[a.i] > 1 ? "pico" : "caida" }));
  return { y, anomalias, feriados: m.feriados };
}

export const MED = medio();
export const MED_Y = MED.y;
export const N = MED_Y.length;
export const ANOM = MED.anomalias;
export const ANOM_SET = new Set(ANOM.map((a) => a.i));
export const FERIADOS = MED.feriados;
export const esFeriado = (i: number) => FERIADOS[i] !== undefined;
export const esFinde = (i: number) => {
  const d = dow(MED_START, i);
  return d === 0 || d === 6;
};

/** Ventana de la apertura: 8 semanas, del lunes 13 de octubre al domingo 7 de diciembre de 2025. */
export const VENT: [number, number] = [70, 125];
export const VENT_Y = MED_Y.slice(VENT[0], VENT[1] + 1);
export const VENT_ANOM = ANOM.filter((a) => a.i >= VENT[0] && a.i <= VENT[1]);

/** Banda ingenua: promedio ± 2 desvíos de toda la serie. */
export const ING_M = mean(MED_Y);
export const ING_SD = sd(MED_Y);
export const ING_ALARMAS = MED_Y.map((v, i) => (Math.abs(v - ING_M) > 2 * ING_SD ? i : -1)).filter((i) => i >= 0);
export const ING_FINDE = ING_ALARMAS.filter((i) => esFinde(i) || esFeriado(i)).length;
export const ING_REALES = ING_ALARMAS.filter((i) => ANOM_SET.has(i)).length;

/** Detección con lo esperable semanal (mediana de 3 semanas, mediana y MAD). */
export const DET = detectar(MED_Y);
export const EVALUABLES = DET.z.filter((v) => Number.isFinite(v)).length;
export const PRIMER_DIA = DET.z.findIndex((v) => Number.isFinite(v));

/** Precision, recall y alarmas por mes de la regla |z| > umbral sobre las anomalías inyectadas. */
export function medir(z: number[], umbral: number, ignorar?: (i: number) => boolean) {
  const al = alarmas(z, umbral, ignorar);
  const tp = al.filter((i) => ANOM_SET.has(i)).length;
  const evaluables = ANOM.filter((a) => Number.isFinite(z[a.i])).length;
  return {
    al,
    tp,
    fp: al.length - tp,
    perdidas: evaluables - tp,
    precision: al.length ? tp / al.length : 1,
    recall: evaluables ? tp / evaluables : 0,
    porMes: al.length / (z.filter((v) => Number.isFinite(v)).length / 30.4),
  };
}

export const SEM_ALARMAS_3 = alarmas(DET.z, 3);

/* ─────────────── Robustez: un pico que arrastra todo ─────────────── */

/** Día del pico que el lector agranda (viernes 3 de octubre). */
export const PICO = 60;
export function conPico(f: number) {
  const y = [...MED_Y];
  y[PICO] = +(y[PICO] * f).toFixed(1);
  return y;
}

/* ─────────────── Feriados ─────────────── */

export const DET_FER = detectar(MED_Y, { excluir: esFeriado });

/* ─────────────── Cambio de régimen: desde el martes algo cambió ─────────────── */

export const CAMBIO = 85;
export const CAIDA = 0.12;
export const MC = medio(CAMBIO, CAIDA);
export const MC_DET = detectar(MC.y, { excluir: esFeriado });
/** z del cambio sin los feriados (ya sabemos por qué bajan). */
export const MC_Z = MC_DET.z.map((v, i) => (esFeriado(i) ? NaN : v));

/** CUSUM de Page hacia abajo sobre z recortado a ±3: S = max(0, S − z − k). Alarma cuando S > h, y vuelve a 0. */
export function cusum(z: number[], h: number, k = 0.5) {
  const S: number[] = [];
  const al: number[] = [];
  let s = 0;
  z.forEach((v, i) => {
    if (!Number.isFinite(v)) {
      S.push(NaN);
      return;
    }
    const zc = Math.max(-3, Math.min(3, v));
    s = Math.max(0, s - zc - k);
    S.push(s);
    if (s > h) {
      al.push(i);
      s = 0;
    }
  });
  return { S, al };
}

/** Serie sin la semana: log(y) menos la mediana de su día de la semana en toda la serie. */
export const MC_DES = (() => {
  const lg = MC.y.map(Math.log);
  const porDia: number[][] = [[], [], [], [], [], [], []];
  lg.forEach((v, i) => {
    if (!esFeriado(i)) porDia[dow(MED_START, i)].push(v);
  });
  const med = porDia.map(median);
  return lg.map((v, i) => (esFeriado(i) ? NaN : v - med[dow(MED_START, i)]));
})();

/** Suma de errores al cuadrado si la serie tiene un promedio antes del corte c y otro desde c. */
export function sseCorte(y: number[], c: number) {
  const a = y.slice(0, c).filter(Number.isFinite);
  const b = y.slice(c).filter(Number.isFinite);
  const ma = mean(a);
  const mb = mean(b);
  return a.reduce((s, v) => s + (v - ma) ** 2, 0) + b.reduce((s, v) => s + (v - mb) ** 2, 0);
}
export const MEJOR_CORTE = (() => {
  let best = 14;
  for (let c = 14; c <= MC_DES.length - 14; c++) if (sseCorte(MC_DES, c) < sseCorte(MC_DES, best)) best = c;
  return best;
})();
/** Nivel promedio (sin la semana) en las 4 semanas antes y después del corte, como factor (1 = nivel típico). */
export function nivelAntesDespues(c: number) {
  const a = MC_DES.slice(Math.max(0, c - 28), c).filter(Number.isFinite);
  const b = MC_DES.slice(c, c + 28).filter(Number.isFinite);
  return [Math.exp(mean(a)), Math.exp(mean(b))];
}

/* ─────────────── Muchas series a la vez ─────────────── */

/** Probabilidad de que un día normal pase el umbral |z| > u por azar, si el ruido es normal. */
export const pAzar = (u: number) => 2 * (1 - normCdf(u));

/* ─────────────── Caso real: taxis de Nueva York (NAB) ─────────────── */

export const NAB = detectar(TAXI, { k: K_NAB });
export const NAB_EVAL = NAB.z.filter((v) => Number.isFinite(v)).length;
export const NAB_PRIMER = NAB.z.findIndex((v) => Number.isFinite(v));
export const enVentana = (i: number) => NAB_VENTANAS.findIndex((w) => i >= w.desde && i <= w.hasta);

export function medirNab(u: number) {
  const al = alarmas(NAB.z, u);
  const atrapadas = NAB_VENTANAS.map((_, k) => al.some((i) => enVentana(i) === k));
  const falsas = al.filter((i) => enVentana(i) < 0);
  return { al, atrapadas, nAtrapadas: atrapadas.filter(Boolean).length, falsas };
}
export const NAB_35 = medirNab(3.5);
export const NAB_MAD = madSd(NAB.res.filter((v) => Number.isFinite(v)));
