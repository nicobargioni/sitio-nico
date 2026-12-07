/** Datos (con semilla fija) y matemática real de la lección de impacto causal y tests A/B. */

import { rng } from "../../_kit/util";

/* ───────────── Normal estándar ───────────── */

/** Función de distribución de la normal estándar (Abramowitz y Stegun 7.1.26, error < 1,5e-7). */
export function Phi(z: number) {
  const t = 1 / (1 + 0.3275911 * Math.abs(z) / Math.SQRT2);
  const y = 1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-(z * z) / 2);
  return z >= 0 ? 0.5 * (1 + y) : 0.5 * (1 - y);
}

/** Densidad de la normal estándar. */
export const phi = (z: number) => Math.exp(-(z * z) / 2) / Math.sqrt(2 * Math.PI);

/** p-valor de dos colas para un estadístico z. */
export const pDos = (z: number) => 2 * (1 - Phi(Math.abs(z)));

/** Inversa de la normal estándar (algoritmo de Acklam, error relativo ~1e-9). */
export function invPhi(p: number): number {
  const a = [-39.69683028665376, 220.9460984245205, -275.9285104469687, 138.357751867269, -30.66479806614716, 2.506628277459239];
  const b = [-54.47609879822406, 161.5858368580409, -155.6989798598866, 66.80131188771972, -13.28068155288572];
  const c = [-0.007784894002430293, -0.3223964580411365, -2.400758277161838, -2.549732539343734, 4.374664141464968, 2.938163982698783];
  const d = [0.007784695709041462, 0.3224671290700398, 2.445134137142996, 3.754408661907416];
  const lo = 0.02425;
  if (p < lo) {
    const q = Math.sqrt(-2 * Math.log(p));
    return (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
  }
  if (p > 1 - lo) return -invPhi(1 - p);
  const q = p - 0.5;
  const r = q * q;
  return ((((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q) / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1);
}

/* ───────────── Test de dos proporciones ───────────── */

/** Prueba z para dos proporciones con varianza combinada. */
export function zProp(xA: number, nA: number, xB: number, nB: number) {
  const pA = xA / nA;
  const pB = xB / nB;
  const pp = (xA + xB) / (nA + nB);
  const se = Math.sqrt(pp * (1 - pp) * (1 / nA + 1 / nB));
  const z = se > 0 ? (pB - pA) / se : 0;
  return { pA, pB, z, p: pDos(z), se };
}

/** Potencia de un test de dos colas (α) para detectar p1 → p2 con n por grupo (aproximación normal). */
export function potencia(p1: number, p2: number, n: number, alfa = 0.05) {
  const za = invPhi(1 - alfa / 2);
  const se = Math.sqrt((p1 * (1 - p1) + p2 * (1 - p2)) / n);
  const d = Math.abs(p2 - p1) / se;
  return Phi(d - za) + Phi(-d - za);
}

/** Visitas por grupo para detectar p1 → p2 con potencia (1 − β) y α de dos colas. */
export function nNecesario(p1: number, p2: number, pot = 0.8, alfa = 0.05) {
  const za = invPhi(1 - alfa / 2);
  const zb = invPhi(pot);
  return Math.ceil(((za + zb) ** 2 * (p1 * (1 - p1) + p2 * (1 - p2))) / (p2 - p1) ** 2);
}

/* ───────────── La señora que probaba té ───────────── */

const comb = (n: number, k: number) => {
  let r = 1;
  for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i;
  return Math.round(r);
};
/** Formas de acertar k de las 4 tazas con leche primero eligiendo 4 de 8 al azar: C(4,k)·C(4,4−k). Suman 70. */
export const TE = [0, 1, 2, 3, 4].map((k) => comb(4, k) * comb(4, 4 - k));

/* ───────────── Estreptomicina: sortear vs elegir ───────────── */

export type Paciente = { grave: number; x: number; y: number };
/** 107 pacientes ilustrativos con una gravedad oculta entre 0 y 1 (como en el ensayo de 1948: 55 + 52). */
export const PACIENTES: Paciente[] = (() => {
  const r = rng(1948);
  return Array.from({ length: 107 }, (_, i) => ({ grave: Math.min(1, Math.max(0, 0.5 + 0.22 * r.gauss())), x: i % 11, y: Math.floor(i / 11) }));
})();

/** Asignación: true = recibe el remedio. Sorteo con semilla o "elige el médico" (los más graves, a reposo). */
export function asignar(modo: "sorteo" | "medico", semilla: number) {
  if (modo === "medico") {
    const orden = PACIENTES.map((p, i) => [p.grave, i] as const).sort((a, b) => a[0] - b[0]);
    const trat = new Set(orden.slice(0, 55).map((o) => o[1]));
    return PACIENTES.map((_, i) => trat.has(i));
  }
  const r = rng(semilla * 7919 + 13);
  const idx = PACIENTES.map((_, i) => i);
  for (let i = idx.length - 1; i > 0; i--) {
    const j = Math.floor(r.next() * (i + 1));
    [idx[i], idx[j]] = [idx[j], idx[i]];
  }
  const trat = new Set(idx.slice(0, 55));
  return PACIENTES.map((_, i) => trat.has(i));
}

/** Proporción de pacientes graves (gravedad > 0,6) en cada grupo. */
export function balance(asig: boolean[]) {
  let gT = 0;
  let nT = 0;
  let gC = 0;
  let nC = 0;
  PACIENTES.forEach((p, i) => {
    const g = p.grave > 0.6 ? 1 : 0;
    if (asig[i]) {
      gT += g;
      nT++;
    } else {
      gC += g;
      nC++;
    }
  });
  return { trat: gT / nT, ctrl: gC / nC };
}

/* ───────────── Las dos versiones del título ───────────── */

export const CTR_A = 0.04;
export const CTR_B = 0.046;

/* ───────────── Mirar antes de tiempo: tests A/A ───────────── */

export const DIAS = 30;
/** Semilla del test A/A que se muestra primero: cruza 0,05 entre los días 4 y 14 y termina lejos. */
export const SEMILLA_AA = 39;
export const VISITAS_DIA = 1000;
export const P_AA = 0.04;

/** Un test A/A (las dos versiones son idénticas): p-valor acumulado al final de cada día. */
export function testAA(semilla: number) {
  const r = rng(semilla * 104729 + 7);
  const sd = Math.sqrt(VISITAS_DIA * P_AA * (1 - P_AA));
  let xa = 0;
  let xb = 0;
  const ps: number[] = [];
  for (let d = 1; d <= DIAS; d++) {
    xa += Math.max(0, Math.round(VISITAS_DIA * P_AA + sd * r.gauss()));
    xb += Math.max(0, Math.round(VISITAS_DIA * P_AA + sd * r.gauss()));
    ps.push(zProp(xa, d * VISITAS_DIA, xb, d * VISITAS_DIA).p);
  }
  return ps;
}

/** Sobre `n` tests A/A: qué fracción "encuentra" diferencia mirando todos los días vs sólo el último. */
export function resumenAA(n = 500) {
  let alguna = 0;
  let final = 0;
  for (let s = 1; s <= n; s++) {
    const ps = testAA(s);
    if (ps.some((p) => p < 0.05)) alguna++;
    if (ps[DIAS - 1] < 0.05) final++;
  }
  return { alguna: alguna / n, final: final / n, n };
}

/* ───────────── Tráfico semanal: notas tocadas y notas de control ───────────── */

export const SEMANAS = 104;
export const CAMBIO = 64;
export const EFECTO = 0.08;

/** Estacionalidad compartida: un pico a mitad de año (ilustrativo). */
const estacion = (t: number) => 1 + 0.2 * Math.sin((2 * Math.PI * (t - 10)) / 52);

export type Semana = { t: number; trat: number; ctrl: number; otro: number; base: number };
/** Clics semanales de las 40 notas a las que les cambiaste el título (trat) y de las que no tocaste (ctrl). */
export function genTrafico(semilla: number): Semana[] {
  const r = rng(semilla);
  const r2 = rng(semilla + 1);
  return Array.from({ length: SEMANAS }, (_, t) => {
    const comun = estacion(t) * (1 + 0.0018 * t) * (1 + 0.025 * r.gauss());
    const base = 10000 * comun;
    const trat = base * (1 + 0.02 * r.gauss()) * (t >= CAMBIO ? 1 + EFECTO : 1);
    const ctrl = 6000 * comun * (1 + 0.02 * r.gauss());
    // Notas de otro tema: misma tendencia, sin la ola de temporada (un mal control).
    const otro = 5000 * (1 + 0.0018 * t) * (1 + 0.03 * r2.gauss());
    return { t, trat, ctrl, otro, base };
  });
}
export const TRAFICO: Semana[] = genTrafico(13);

const media = (a: number[]) => a.reduce((s, v) => s + v, 0) / Math.max(1, a.length);

/** Antes y después de la semana `d`, con `v` semanas a cada lado. */
export function antesDespues(d: number, v: number, serie: "trat" | "ctrl" | "otro" = "trat") {
  const antes = TRAFICO.slice(Math.max(0, d - v), d).map((s) => s[serie]);
  const desp = TRAFICO.slice(d, Math.min(SEMANAS, d + v)).map((s) => s[serie]);
  const a = media(antes);
  const b = media(desp);
  return { a, b, cambio: b / a - 1 };
}

/** Diferencias en diferencias (en proporción): (T_desp/T_antes) / (C_desp/C_antes) − 1. */
export function did(d: number, v: number, control: "ctrl" | "otro" = "ctrl") {
  const t = antesDespues(d, v, "trat");
  const c = antesDespues(d, v, control);
  return { t, c, efecto: (1 + t.cambio) / (1 + c.cambio) - 1 };
}

/**
 * Contrafactual con una serie de control: regresión trat = a + b·ctrl ajustada antes de `d`,
 * proyectada `h` semanas después. Banda: ±1,96 desvíos de los residuos (simplificada: ignora la
 * incertidumbre de a y b y la autocorrelación; CausalImpact hace la versión completa).
 */
export function contrafactual(d: number, h = 12) {
  const pre = TRAFICO.slice(0, d);
  const xm = media(pre.map((s) => s.ctrl));
  const ym = media(pre.map((s) => s.trat));
  let sxy = 0;
  let sxx = 0;
  pre.forEach((s) => {
    sxy += (s.ctrl - xm) * (s.trat - ym);
    sxx += (s.ctrl - xm) ** 2;
  });
  const b = sxy / sxx;
  const a = ym - b * xm;
  const res = pre.map((s) => s.trat - (a + b * s.ctrl));
  const sd = Math.sqrt(res.reduce((acc, e) => acc + e * e, 0) / Math.max(1, pre.length - 2));
  const pred = TRAFICO.map((s) => a + b * s.ctrl);
  const fin = Math.min(SEMANAS, d + h);
  let real = 0;
  let cf = 0;
  for (let t = d; t < fin; t++) {
    real += TRAFICO[t].trat;
    cf += pred[t];
  }
  const nPost = fin - d;
  const banda = 1.96 * sd * Math.sqrt(nPost);
  return { a, b, sd, pred, fin, real, cf, efecto: real / cf - 1, lo: (real - cf - banda) / cf, hi: (real - cf + banda) / cf };
}

/* ───────────── Muchas variantes a la vez ───────────── */

/** p-valores de `k` variantes idénticas a la original (tests A/A con semilla). */
export function pVariantes(k: number) {
  return Array.from({ length: k }, (_, i) => testAA(80 + i)[DIAS - 1]);
}

/** Efecto novedad: el aumento medido si el test dura `s` semanas (el real a largo plazo es +2 %). */
export const novedad = (s: number) => 0.02 + 0.1 * Math.exp(-s / 1.6);

/* ───────────── Caso real: Cookie Cats ───────────── */

/** Totales calculados del CSV público de Cookie Cats (Tactile Entertainment, difundido por DataCamp/Kaggle). */
export const COOKIE = {
  n30: 44700,
  n40: 45489,
  r1: { g30: 20034, g40: 20119 },
  r7: { g30: 8502, g40: 8279 },
};

/** Test z de Cookie Cats usando una fracción `f` de los jugadores (mismas proporciones, menos gente). */
export function cookieTest(dia: "r1" | "r7", f: number) {
  const nA = Math.round(COOKIE.n30 * f);
  const nB = Math.round(COOKIE.n40 * f);
  const xA = Math.round(COOKIE[dia].g30 * f);
  const xB = Math.round(COOKIE[dia].g40 * f);
  return { nA, nB, ...zProp(xA, nA, xB, nB) };
}
