/** Datos (con semilla fija) y matemática real de la lección de clientes: abandono, supervivencia y valor de vida. */

import { rng } from "../../_kit/util";
import { TELCO } from "./datos-telco";

const sig = (z: number) => 1 / (1 + Math.exp(-z));

/* ───────────── Normal y chi-cuadrado ───────────── */

function Phi(z: number) {
  const t = 1 / (1 + (0.3275911 * Math.abs(z)) / Math.SQRT2);
  const y = 1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-(z * z) / 2);
  return z >= 0 ? 0.5 * (1 + y) : 0.5 * (1 - y);
}
/** p-valor de una chi-cuadrado con 1 grado de libertad. */
export const pChi1 = (x: number) => 2 * (1 - Phi(Math.sqrt(Math.max(0, x))));

/* ───────────── 1. La fuga compuesta ───────────── */

/** Clientes que quedan de 100 después de `t` meses con un abandono mensual `c`. */
export const quedan = (c: number, t: number) => 100 * (1 - c) ** t;

/* ───────────── 2. Abandono como clasificación: a quién llamar ───────────── */

export type Cliente = { score: number; seVa: 0 | 1 };

/** 300 clientes con el puntaje de un modelo de abandono (imperfecto) y lo que pasó de verdad (ilustrativo). */
export const CARTERA: Cliente[] = (() => {
  const r = rng(731);
  return Array.from({ length: 300 }, () => {
    const z = r.gauss();
    const pReal = sig(-1.5 + 1.6 * z);
    const seVa = (r.next() < pReal ? 1 : 0) as 0 | 1;
    const score = sig(-1.5 + 1.6 * (z + 0.45 * r.gauss()));
    return { score, seVa };
  }).sort((a, b) => a.score - b.score);
})();

/** Valor (margen futuro) de un cliente que se queda, éxito de la oferta y costo de ofrecerla (US$, ilustrativos). */
export const VALOR = 300;
export const EXITO = 0.35;

/** Resultado de llamar a todos los clientes con puntaje ≥ umbral, con un costo por contacto. */
export function campania(umbral: number, costo: number) {
  let llamados = 0;
  let seIban = 0;
  for (const c of CARTERA) {
    if (c.score >= umbral) {
      llamados++;
      seIban += c.seVa;
    }
  }
  const ganancia = seIban * EXITO * VALOR - llamados * costo;
  return { llamados, seIban, ganancia };
}

/** Mejor umbral (barrido de 0 a 1) para un costo dado. */
export function mejorUmbral(costo: number) {
  let best = { u: 1, g: -Infinity };
  for (let i = 0; i <= 200; i++) {
    const u = i / 200;
    const g = campania(u, costo).ganancia;
    if (g > best.g) best = { u, g };
  }
  return best;
}

/* ───────────── 3-4. Doce clientes, censura y Kaplan-Meier ───────────── */

export type Vida = { id: string; alta: number; dur: number; seFue: boolean };
/** Mes de alta, meses como cliente y si se fue (true) o sigue activo hoy (false, censurado). Hoy = mes 24. */
export const HOY = 24;
export const DOCE: Vida[] = [
  { id: "Ana", alta: 0, dur: 5, seFue: true },
  { id: "Beto", alta: 1, dur: 14, seFue: true },
  { id: "Caro", alta: 2, dur: 22, seFue: false },
  { id: "Dani", alta: 3, dur: 3, seFue: true },
  { id: "Eli", alta: 5, dur: 19, seFue: false },
  { id: "Fede", alta: 6, dur: 10, seFue: true },
  { id: "Gabi", alta: 8, dur: 2, seFue: true },
  { id: "Hugo", alta: 10, dur: 14, seFue: false },
  { id: "Inés", alta: 12, dur: 8, seFue: true },
  { id: "Juan", alta: 14, dur: 10, seFue: false },
  { id: "Kari", alta: 16, dur: 4, seFue: true },
  { id: "Lucho", alta: 19, dur: 5, seFue: false },
];

export type PasoKM = { t: number; n: number; d: number; c: number; S: number };

/** Kaplan-Meier a partir de duraciones y eventos. Devuelve un paso por cada tiempo con eventos o censuras. */
export function kaplanMeier(vidas: { dur: number; seFue: boolean }[]): PasoKM[] {
  const tiempos = Array.from(new Set(vidas.map((v) => v.dur))).sort((a, b) => a - b);
  let n = vidas.length;
  let S = 1;
  const out: PasoKM[] = [];
  for (const t of tiempos) {
    const d = vidas.filter((v) => v.dur === t && v.seFue).length;
    const c = vidas.filter((v) => v.dur === t && !v.seFue).length;
    if (d > 0) S *= 1 - d / n;
    out.push({ t, n, d, c, S });
    n -= d + c;
  }
  return out;
}

/** Valor de la curva escalonada en t. */
export function Sen(km: PasoKM[], t: number) {
  let S = 1;
  for (const p of km) {
    if (p.t <= t) S = p.S;
    else break;
  }
  return S;
}

/** Mediana: primer tiempo con S ≤ 0,5 (o null si la curva no baja tanto). */
export function mediana(km: PasoKM[]) {
  const p = km.find((x) => x.S <= 0.5);
  return p ? p.t : null;
}

const med = (a: number[]) => {
  const s = [...a].sort((x, y) => x - y);
  const m = s.length / 2;
  return s.length % 2 ? s[Math.floor(m)] : (s[m - 1] + s[m]) / 2;
};

/** Las tres formas de estimar la vida mediana de los doce. */
export const MEDIANAS = {
  soloIdos: med(DOCE.filter((v) => v.seFue).map((v) => v.dur)),
  activosComoIdos: med(DOCE.map((v) => v.dur)),
  km: mediana(kaplanMeier(DOCE)),
};

/* ───────────── 5. Mensual vs anual: log-rank y Cox ───────────── */

export type Sujeto = { dur: number; seFue: boolean; anual: 0 | 1 };

/**
 * 260 clientes por plan, con altas repartidas en los últimos 36 meses (ilustrativo).
 * Mensual: 6 % de abandono por mes. Anual: 1 % por mes, salvo en la renovación (meses 12, 24 y 36) donde se va el 25 %.
 */
export const PLANES: Sujeto[] = (() => {
  const r = rng(1972);
  const out: Sujeto[] = [];
  for (const anual of [0, 1] as const) {
    for (let i = 0; i < 260; i++) {
      const seguimiento = 1 + Math.floor(r.next() * 36);
      let dur = seguimiento;
      let seFue = false;
      for (let m = 1; m <= seguimiento; m++) {
        const h = anual ? (m % 12 === 0 ? 0.25 : 0.01) : 0.06;
        if (r.next() < h) {
          dur = m;
          seFue = true;
          break;
        }
      }
      out.push({ dur, seFue, anual });
    }
  }
  return out;
})();

/** Test log-rank entre dos grupos (0 y 1). Devuelve observados, esperados, chi² y p. */
export function logRank(suj: { dur: number; seFue: boolean; g: 0 | 1 }[]) {
  const tiempos = Array.from(new Set(suj.filter((s) => s.seFue).map((s) => s.dur))).sort((a, b) => a - b);
  let O1 = 0;
  let E1 = 0;
  let V = 0;
  for (const t of tiempos) {
    const riesgo = suj.filter((s) => s.dur >= t);
    const n = riesgo.length;
    const n1 = riesgo.filter((s) => s.g === 1).length;
    const d = riesgo.filter((s) => s.dur === t && s.seFue).length;
    const d1 = riesgo.filter((s) => s.dur === t && s.seFue && s.g === 1).length;
    O1 += d1;
    E1 += (d * n1) / n;
    if (n > 1) V += (d * (n1 / n) * (1 - n1 / n) * (n - d)) / (n - 1);
  }
  const chi = (O1 - E1) ** 2 / V;
  return { O1, E1, chi, p: pChi1(chi) };
}

/** Modelo de Cox con una sola variable binaria (empates de Breslow), por Newton-Raphson. Devuelve β y la razón de riesgo e^β. */
export function cox1(suj: { dur: number; seFue: boolean; x: 0 | 1 }[]) {
  const tiempos = Array.from(new Set(suj.filter((s) => s.seFue).map((s) => s.dur))).sort((a, b) => a - b);
  const grupos = tiempos.map((t) => {
    const riesgo = suj.filter((s) => s.dur >= t);
    return {
      n0: riesgo.filter((s) => s.x === 0).length,
      n1: riesgo.filter((s) => s.x === 1).length,
      d: riesgo.filter((s) => s.dur === t && s.seFue).length,
      d1: riesgo.filter((s) => s.dur === t && s.seFue && s.x === 1).length,
    };
  });
  let b = 0;
  for (let it = 0; it < 30; it++) {
    let U = 0;
    let I = 0;
    for (const g of grupos) {
      const e = Math.exp(b);
      const den = g.n0 + g.n1 * e;
      const p1 = (g.n1 * e) / den;
      U += g.d1 - g.d * p1;
      I += g.d * p1 * (1 - p1);
    }
    const paso = U / I;
    b += paso;
    if (Math.abs(paso) < 1e-10) break;
  }
  return { beta: b, hr: Math.exp(b) };
}

export const KM_MENSUAL = kaplanMeier(PLANES.filter((s) => !s.anual));
export const KM_ANUAL = kaplanMeier(PLANES.filter((s) => s.anual));
export const LR_PLANES = logRank(PLANES.map((s) => ({ dur: s.dur, seFue: s.seFue, g: (1 - s.anual) as 0 | 1 })));
/** Razón de riesgo del plan mensual frente al anual. */
export const COX_PLANES = cox1(PLANES.map((s) => ({ dur: s.dur, seFue: s.seFue, x: (1 - s.anual) as 0 | 1 })));

/** Riesgo (hazard) mensual observado: de los que llegan al mes m, qué fracción se va ese mes. */
export function riesgoMensual(anual: 0 | 1, hasta = 36) {
  const g = PLANES.filter((s) => s.anual === anual);
  return Array.from({ length: hasta }, (_, i) => {
    const m = i + 1;
    const n = g.filter((s) => s.dur >= m).length;
    const d = g.filter((s) => s.dur === m && s.seFue).length;
    return n > 0 ? d / n : 0;
  });
}

/* ───────────── 6. RFM ───────────── */

export type Comprador = { rec: number; frec: number; monto: number };
/** 160 clientes de una tienda online: días desde la última compra, compras en el año y gasto total en US$ (ilustrativo). */
export const COMPRADORES: Comprador[] = (() => {
  const r = rng(2005);
  return Array.from({ length: 160 }, () => {
    const tipo = r.next();
    let frec: number;
    let rec: number;
    if (tipo < 0.22) {
      frec = 6 + Math.floor(r.next() * 18);
      rec = 2 + Math.floor(r.next() * 70);
    } else if (tipo < 0.4) {
      frec = 5 + Math.floor(r.next() * 12);
      rec = 110 + Math.floor(r.next() * 220);
    } else if (tipo < 0.62) {
      frec = 1 + Math.floor(r.next() * 4);
      rec = 2 + Math.floor(r.next() * 80);
    } else {
      frec = 1 + Math.floor(r.next() * 4);
      rec = 100 + Math.floor(r.next() * 260);
    }
    const monto = Math.round(frec * (25 + 30 * r.next()));
    return { rec, frec, monto };
  });
})();

export const SEGMENTOS = ["Campeones", "Nuevos o prometedores", "En riesgo", "Dormidos"] as const;
export type Segmento = (typeof SEGMENTOS)[number];
export const segmento = (c: Comprador, corteRec: number, corteFrec: number): Segmento =>
  c.rec <= corteRec ? (c.frec >= corteFrec ? "Campeones" : "Nuevos o prometedores") : c.frec >= corteFrec ? "En riesgo" : "Dormidos";

export function resumenRFM(corteRec: number, corteFrec: number) {
  const total = COMPRADORES.reduce((s, c) => s + c.monto, 0);
  return SEGMENTOS.map((sg) => {
    const g = COMPRADORES.filter((c) => segmento(c, corteRec, corteFrec) === sg);
    return { seg: sg, n: g.length, monto: g.reduce((s, c) => s + c.monto, 0) / total };
  });
}

/* ───────────── 7. Valor de vida (CLV) ───────────── */

/** CLV con margen mensual m, retención mensual r y tasa de descuento mensual d (cobrando el mes actual). */
export const clv = (m: number, r: number, d: number) => (m * (1 + d)) / (1 + d - r);
/** Margen esperado y descontado del mes t (t = 0 es el mes actual). */
export const margenMes = (m: number, r: number, d: number, t: number) => m * (r / (1 + d)) ** t;

/* ───────────── 8. BG/NBD (Fader, Hardie y Lee, 2005) ───────────── */

/** Parámetros publicados para CDNOW (2.357 clientes, 39 semanas de calibración). */
export const BGNBD = { r: 0.243, alpha: 4.414, a: 0.793, b: 2.426 };
export const T_CDNOW = 39;

/** Probabilidad de que el cliente siga «vivo» con x compras repetidas, la última en la semana tx, observado hasta T. */
export function pVivo(x: number, tx: number, T = T_CDNOW) {
  if (x === 0) return 1;
  const { r, alpha, a, b } = BGNBD;
  return 1 / (1 + (a / (b + x - 1)) * ((alpha + T) / (alpha + tx)) ** (r + x));
}

/* ───────────── 9. Uplift: cuatro tipos de clientes ───────────── */

export const TIPOS = ["persuadible", "seguro", "perdido", "dormido"] as const;
export type Tipo = (typeof TIPOS)[number];
export type Persona = { tipo: Tipo; riesgo: number; uplift: number };

/** 200 clientes: cómo reacciona cada uno a una llamada de retención (ilustrativo). */
export const PERSONAS: Persona[] = (() => {
  const r = rng(42);
  const cuantos: Record<Tipo, number> = { persuadible: 24, seguro: 116, perdido: 40, dormido: 20 };
  const riesgoMedio: Record<Tipo, number> = { persuadible: 0.62, seguro: 0.15, perdido: 0.8, dormido: 0.66 };
  const upMedio: Record<Tipo, number> = { persuadible: 0.7, seguro: 0, perdido: 0.05, dormido: -0.6 };
  const out: Persona[] = [];
  for (const t of TIPOS)
    for (let i = 0; i < cuantos[t]; i++)
      out.push({
        tipo: t,
        riesgo: Math.min(0.99, Math.max(0.01, riesgoMedio[t] + 0.12 * r.gauss())),
        uplift: upMedio[t] + 0.15 * r.gauss(),
      });
  // Orden estable para dibujar: mezclado con semilla.
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(r.next() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
})();

/** Llamar a `k` clientes elegidos por mayor riesgo o por mayor efecto estimado de la llamada. */
export function estrategia(modo: "nadie" | "riesgo" | "uplift", k = 60) {
  const idx = PERSONAS.map((p, i) => i);
  if (modo === "riesgo") idx.sort((a, b) => PERSONAS[b].riesgo - PERSONAS[a].riesgo);
  if (modo === "uplift") idx.sort((a, b) => PERSONAS[b].uplift - PERSONAS[a].uplift);
  const llamados = new Set(modo === "nadie" ? [] : idx.slice(0, k));
  let salvados = 0;
  let espantados = 0;
  llamados.forEach((i) => {
    if (PERSONAS[i].tipo === "persuadible") salvados++;
    if (PERSONAS[i].tipo === "dormido") espantados++;
  });
  return { llamados, salvados, espantados, neto: salvados - espantados };
}

/* ───────────── 10. Caso real: IBM Telco ───────────── */

export type Contrato = keyof typeof TELCO;
export const CONTRATOS: Contrato[] = ["Month-to-month", "One year", "Two year"];
export const NOMBRE_CONTRATO: Record<Contrato, string> = { "Month-to-month": "Mes a mes", "One year": "Un año", "Two year": "Dos años" };

/** Kaplan-Meier por mes desde los conteos agregados (eventos y censuras por mes de antigüedad, 0 a 72). */
export function kmTelco(c: Contrato) {
  const { ev, ce } = TELCO[c];
  let n = ev.reduce((s, v) => s + v, 0) + ce.reduce((s, v) => s + v, 0);
  let S = 1;
  return ev.map((d, m) => {
    if (d > 0 && n > 0) S *= 1 - d / n;
    n -= d + ce[m];
    return S;
  });
}

export function resumenTelco(c: Contrato) {
  const { ev, ce } = TELCO[c];
  const se = ev.reduce((s, v) => s + v, 0);
  const n = se + ce.reduce((s, v) => s + v, 0);
  return { n, se, tasa: se / n };
}

/** Log-rank entre dos contratos desde los agregados. */
export function logRankTelco(a: Contrato, b: Contrato) {
  let O1 = 0;
  let E1 = 0;
  let V = 0;
  let nA = resumenTelco(a).n;
  let nB = resumenTelco(b).n;
  for (let m = 0; m <= 72; m++) {
    const dA = TELCO[a].ev[m];
    const dB = TELCO[b].ev[m];
    const d = dA + dB;
    const n = nA + nB;
    if (d > 0 && n > 1) {
      O1 += dA;
      E1 += (d * nA) / n;
      V += (d * (nA / n) * (1 - nA / n) * (n - d)) / (n - 1);
    }
    nA -= dA + TELCO[a].ce[m];
    nB -= dB + TELCO[b].ce[m];
  }
  const chi = (O1 - E1) ** 2 / V;
  return { chi, p: pChi1(chi) };
}
