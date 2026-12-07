/**
 * Datos de las lecciones de series temporales y anomalías.
 * - AIR: real. Pasajeros internacionales de aerolíneas por mes, enero 1949 a diciembre 1960, en miles
 *   (Box y Jenkins, 1970, «Series G»; el AirPassengers de R).
 * - TAXI: real. Numenta Anomaly Benchmark (NAB), realKnownCause/nyc_taxi.csv: pasajeros de taxi en Nueva York cada
 *   30 minutos, sumados por día. Del 1 de julio de 2014 al 31 de enero de 2015. Guardado en cientos de pasajeros.
 * - Los generadores `traficoRecetas` y `traficoMedio` son ilustrativos: semilla fija, componentes conocidos.
 */

import { rng } from "@/app/academy/_kit";
import { dateAt, dow } from "./math";

export const AIR = [
  112, 118, 132, 129, 121, 135, 148, 148, 136, 119, 104, 118, 115, 126, 141, 135, 125, 149, 170, 170, 158, 133, 114, 140, 145, 150, 178, 163, 172, 178, 199, 199, 184,
  162, 146, 166, 171, 180, 193, 181, 183, 218, 230, 242, 209, 191, 172, 194, 196, 196, 236, 235, 229, 243, 264, 272, 237, 211, 180, 201, 204, 188, 235, 227, 234,
  264, 302, 293, 259, 229, 203, 229, 242, 233, 267, 269, 270, 315, 364, 347, 312, 274, 237, 278, 284, 277, 317, 313, 318, 374, 413, 405, 355, 306, 271, 306, 315,
  301, 356, 348, 355, 422, 465, 467, 404, 347, 305, 336, 340, 318, 362, 348, 363, 435, 491, 505, 404, 359, 310, 337, 360, 342, 406, 396, 420, 472, 548, 559, 463,
  407, 362, 405, 417, 391, 419, 461, 472, 535, 622, 606, 508, 461, 390, 432,
];

const TAXI_RAW =
  "7460,7336,7101,5526,5555,5503,6366,7265,7486,7616,7790,7950,7157,6957,7283,7505,7693,7813,7898,7013,6696,7479,7847,7716,7867,7983,7116,6056,7078,7398,7606,7692,7816,6994,6622,7107,7378,7543,7587,7440,6532,6355,6925,7286,7389,7557,7426,6680,6314,6818,7072,7412,7112,7116,6386,6019,6528,6972,6957,6997,6699,6226,5563,6779,7308,7795,8338,8817,7702,7139,7427,7702,7900,8150,8937,7799,6930,7349,7429,7694,8183,8628,6945,6521,6590,6888,7138,7565,8545,7492,6583,7138,7539,7716,8140,8144,7159,6752,7165,7516,7925,8245,8979,7665,6536,7098,7540,7994,8297,9014,8022,6867,7323,7611,7841,8281,8785,7629,6793,7156,7476,7778,8387,9866,7537,6819,6992,7375,7783,8186,9052,7667,6706,6611,7269,7635,8211,8840,7574,6587,7440,7473,7552,8267,8970,7358,6553,6750,7187,5232,6168,7044,6383,6568,7191,7201,7582,8300,8910,7942,7085,7139,7316,7736,8318,8767,7609,6750,7221,7525,7987,8557,8626,7326,6413,6457,6001,3793,4991,5866,5762,5880,6557,7049,6904,6067,7221,5657,6001,6319,7070,7454,7468,8927,7187,6477,7344,7241,7398,7951,8290,7431,5752,6605,7039,7394,7823,7985,6943,3753,2321,6215,7049,8005,8977";

/** Pasajeros por día, en miles. */
export const TAXI = TAXI_RAW.split(",").map((v) => +v / 10);
export const TAXI_START = "2014-07-01";

/** Ventanas etiquetadas por NAB (labels/combined_windows.json), pasadas a índices de día [desde, hasta] inclusive. */
export const NAB_VENTANAS: { desde: number; hasta: number; nombre: string }[] = [
  { desde: 121, hasta: 125, nombre: "Maratón de Nueva York (2 nov)" },
  { desde: 147, hasta: 151, nombre: "Día de Acción de Gracias (27 nov)" },
  { desde: 175, hasta: 179, nombre: "Navidad" },
  { desde: 181, hasta: 186, nombre: "Año Nuevo" },
  { desde: 207, hasta: 212, nombre: "Tormenta de nieve (26 y 27 ene)" },
];

/* ─────────────── Tráfico de un sitio de recetas (lección de pronóstico) ─────────────── */

export const REC_START = "2023-11-03";
/** Días de historia (104 semanas) y días a pronosticar (8 semanas). */
export const REC_HIST = 728;
export const REC_H = 56;

/** Efecto por día de la semana (0 = domingo): las recetas se buscan más el fin de semana. */
export const REC_DOW = [700, -150, -50, 0, -100, -350, 250];

/** Fiestas: picos en vísperas, caída el día mismo. Clave "MM-DD". */
export const REC_FIESTAS: Record<string, number> = { "12-24": 1500, "12-31": 1300, "12-25": -700, "01-01": -900 };

export type Comp = { t: number[]; w: number[]; a: number[]; f: number[]; e: number[]; y: number[] };

/** Clics diarios desde Google a un sitio de recetas: tendencia + semana + año + fiestas + ruido. Ilustrativo. */
export function traficoRecetas(seed = 11, n = REC_HIST + REC_H): Comp {
  const r = rng(seed);
  const out: Comp = { t: [], w: [], a: [], f: [], e: [], y: [] };
  for (let i = 0; i < n; i++) {
    const d = dateAt(REC_START, i);
    const doy = (d.getTime() - Date.UTC(d.getUTCFullYear(), 0, 1)) / 864e5;
    const t = 3000 + 1.6 * i;
    const w = REC_DOW[dow(REC_START, i)];
    const a = 1000 * Math.cos((2 * Math.PI * (doy - 354)) / 365.25);
    const key = `${String(d.getUTCMonth() + 1).padStart(2, "0")}-${String(d.getUTCDate()).padStart(2, "0")}`;
    const f = REC_FIESTAS[key] ?? 0;
    const e = 170 * r.gauss();
    out.t.push(t);
    out.w.push(w);
    out.a.push(a);
    out.f.push(f);
    out.e.push(e);
    out.y.push(Math.round(t + w + a + f + e));
  }
  return out;
}

/* ─────────────── Tráfico de un medio de noticias (lección de anomalías) ─────────────── */

export const MED_START = "2025-08-04";
export const MED_N = 182;

/** Efecto multiplicativo por día de la semana (0 = domingo): las noticias se leen menos el fin de semana. */
export const MED_DOW = [0.72, 1.06, 1.08, 1.05, 1.04, 0.98, 0.76];

export type Anom = { i: number; tipo: "caida" | "pico"; nombre: string };

export type Medio = { y: number[]; base: number[]; anomalias: Anom[]; feriados: Record<number, string>; cambio: number };

/**
 * Visitas diarias desde Google a un medio de noticias, en miles. Ilustrativo, con anomalías inyectadas que conocemos:
 * picos (una nota en Discover), caídas (una medición rota) y, si `cambio > 0`, una baja de nivel desde ese día
 * (un update de Google). Los feriados bajan el tráfico como un domingo largo.
 */
export function traficoMedio({ seed = 5, cambio = 0, caidaCambio = 0.12 }: { seed?: number; cambio?: number; caidaCambio?: number } = {}): Medio {
  const r = rng(seed);
  const feriados: Record<number, string> = {};
  const fer: [string, string][] = [
    ["2025-08-15", "Paso a la Inmortalidad de San Martín (trasladado)"],
    ["2025-10-10", "Día de la Diversidad Cultural (trasladado)"],
    ["2025-11-21", "Día de la Soberanía (trasladado)"],
    ["2025-12-08", "Inmaculada Concepción"],
    ["2025-12-25", "Navidad"],
    ["2026-01-01", "Año Nuevo"],
  ];
  for (const [iso, nombre] of fer) feriados[Math.round((Date.parse(iso) - Date.parse(MED_START)) / 864e5)] = nombre;
  const anomalias: Anom[] = [
    { i: 23, tipo: "pico", nombre: "Una nota explota en Discover" },
    { i: 51, tipo: "caida", nombre: "Se cayó la etiqueta de medición media mañana" },
    { i: 78, tipo: "pico", nombre: "Elecciones: cobertura en vivo" },
    { i: 97, tipo: "caida", nombre: "El sitio estuvo caído tres horas" },
    { i: 118, tipo: "pico", nombre: "Un video viral enlazado desde X" },
    { i: 166, tipo: "caida", nombre: "Error de robots.txt durante un día" },
  ];
  const fac: Record<number, number> = { 23: 1.62, 51: 0.58, 78: 1.45, 97: 0.7, 118: 1.33, 166: 0.62 };
  const y: number[] = [];
  const base: number[] = [];
  for (let i = 0; i < MED_N; i++) {
    const tr = 120 * (1 + 0.0009 * i);
    let b = tr * MED_DOW[dow(MED_START, i)];
    if (feriados[i] !== undefined) b = tr * 0.74;
    if (cambio > 0 && i >= cambio) b *= 1 - caidaCambio;
    base.push(b);
    const ruido = Math.exp(0.045 * r.gauss());
    y.push(+(b * ruido * (fac[i] ?? 1)).toFixed(1));
  }
  return { y, base, anomalias, feriados, cambio };
}
