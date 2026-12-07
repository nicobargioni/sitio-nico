/** Matemática compartida de series temporales: fechas, estadísticos, reglas simples, suavizado, autocorrelación, OLS. */

/* ─────────────── Fechas (UTC, sin husos) ─────────────── */

export const MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
export const DIAS = ["dom", "lun", "mar", "mié", "jue", "vie", "sáb"];
export const DIAS_LARGO = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];

export function dateAt(startISO: string, i: number) {
  return new Date(Date.parse(startISO + "T00:00:00Z") + i * 864e5);
}
/** Día de la semana (0 = domingo) del día i. */
export function dow(startISO: string, i: number) {
  return dateAt(startISO, i).getUTCDay();
}
/** "3 nov 2025" o "3 nov". */
export function fechaCorta(startISO: string, i: number, conAnio = false) {
  const d = dateAt(startISO, i);
  return `${d.getUTCDate()} ${MESES[d.getUTCMonth()]}${conAnio ? ` ${d.getUTCFullYear()}` : ""}`;
}
/** Índices de los días 1 de cada mes en [a, b], cada `cada` meses. */
export function ticksMes(startISO: string, a: number, b: number, cada = 1) {
  const out: number[] = [];
  for (let i = Math.ceil(a); i <= b; i++) {
    const d = dateAt(startISO, i);
    if (d.getUTCDate() === 1 && d.getUTCMonth() % cada === 0) out.push(i);
  }
  return out;
}
export function rotuloMes(startISO: string, i: number) {
  const d = dateAt(startISO, i);
  const m = d.getUTCMonth();
  return m === 0 ? `${MESES[m]} ${String(d.getUTCFullYear()).slice(2)}` : MESES[m];
}

/* ─────────────── Estadísticos ─────────────── */

export const sum = (a: number[]) => a.reduce((s, v) => s + v, 0);
export const mean = (a: number[]) => (a.length ? sum(a) / a.length : NaN);
export function sd(a: number[]) {
  const m = mean(a);
  return Math.sqrt(mean(a.map((v) => (v - m) ** 2)));
}
export function median(a: number[]) {
  const s = [...a].sort((x, y) => x - y);
  const n = s.length;
  if (!n) return NaN;
  return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2;
}
/** Desvío mediano absoluto escalado por 1,4826: con datos normales coincide con el desvío estándar. */
export function madSd(a: number[]) {
  const m = median(a);
  return 1.4826 * median(a.map((v) => Math.abs(v - m)));
}
export function quantile(a: number[], q: number) {
  const s = [...a].sort((x, y) => x - y);
  const p = (s.length - 1) * q;
  const lo = Math.floor(p);
  const hi = Math.ceil(p);
  return s[lo] + (s[hi] - s[lo]) * (p - lo);
}
export function mae(y: number[], p: number[]) {
  let s = 0;
  for (let i = 0; i < y.length; i++) s += Math.abs(y[i] - p[i]);
  return s / y.length;
}
export function mape(y: number[], p: number[]) {
  let s = 0;
  for (let i = 0; i < y.length; i++) s += Math.abs(y[i] - p[i]) / Math.abs(y[i]);
  return (100 * s) / y.length;
}
export function corr(a: number[], b: number[]) {
  const ma = mean(a);
  const mb = mean(b);
  let num = 0;
  let da = 0;
  let db = 0;
  for (let i = 0; i < a.length; i++) {
    num += (a[i] - ma) * (b[i] - mb);
    da += (a[i] - ma) ** 2;
    db += (b[i] - mb) ** 2;
  }
  return num / Math.sqrt(da * db);
}

/** Función de distribución de la normal estándar (aproximación de Abramowitz y Stegun). */
export function normCdf(z: number) {
  const t = 1 / (1 + 0.2316419 * Math.abs(z));
  const d = 0.3989423 * Math.exp((-z * z) / 2);
  const p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
  return z > 0 ? 1 - p : p;
}
/** Inversa de la normal estándar por bisección (suficiente para rótulos). */
export function normInv(p: number) {
  let lo = -8;
  let hi = 8;
  for (let k = 0; k < 60; k++) {
    const m = (lo + hi) / 2;
    if (normCdf(m) < p) lo = m;
    else hi = m;
  }
  return (lo + hi) / 2;
}

/* ─────────────── Autocorrelación y diferencias ─────────────── */

export function diff(y: number[], lag = 1) {
  return y.slice(lag).map((v, i) => v - y[i]);
}
/** Autocorrelación para rezagos 1..maxLag. */
export function acf(y: number[], maxLag: number) {
  const m = mean(y);
  const den = sum(y.map((v) => (v - m) ** 2));
  const out: number[] = [];
  for (let k = 1; k <= maxLag; k++) {
    let num = 0;
    for (let t = k; t < y.length; t++) num += (y[t] - m) * (y[t - k] - m);
    out.push(num / den);
  }
  return out;
}

/* ─────────────── Suavizado exponencial ─────────────── */

/** Suavizado exponencial simple: devuelve el nivel después de cada dato y el pronóstico a un paso (antes de verlo). */
export function ses(y: number[], a: number) {
  const nivel: number[] = [];
  const unPaso: number[] = [];
  let l = y[0];
  for (let t = 0; t < y.length; t++) {
    unPaso.push(l);
    l = a * y[t] + (1 - a) * l;
    nivel.push(l);
  }
  return { nivel, unPaso, final: l };
}

/** Holt (nivel + tendencia). */
export function holt(y: number[], a: number, b: number) {
  let l = y[0];
  let tr = (y[Math.min(y.length - 1, 4)] - y[0]) / Math.min(y.length - 1, 4);
  const unPaso: number[] = [];
  for (let t = 0; t < y.length; t++) {
    unPaso.push(l + tr);
    const lp = l;
    l = a * y[t] + (1 - a) * (l + tr);
    tr = b * (l - lp) + (1 - b) * tr;
  }
  return { unPaso, pron: (h: number) => l + h * tr };
}

/** Holt-Winters aditivo con estación de largo m. Inicializa con las dos primeras temporadas. */
export function holtWinters(y: number[], a: number, b: number, g: number, m: number) {
  const m1 = mean(y.slice(0, m));
  const m2 = mean(y.slice(m, 2 * m));
  let l = m1;
  let tr = (m2 - m1) / m;
  const s = y.slice(0, m).map((v) => v - m1);
  const unPaso: number[] = [];
  for (let t = 0; t < y.length; t++) {
    const si = s[t % m];
    unPaso.push(l + tr + si);
    const lp = l;
    l = a * (y[t] - si) + (1 - a) * (l + tr);
    tr = b * (l - lp) + (1 - b) * tr;
    s[t % m] = g * (y[t] - l) + (1 - g) * si;
  }
  const n = y.length;
  return { unPaso, pron: (h: number) => l + h * tr + s[(n + h - 1) % m] };
}

/* ─────────────── Mínimos cuadrados con varias columnas ─────────────── */

/** Resuelve (XᵀX + λI) w = Xᵀy por eliminación de Gauss. λ chico para estabilidad. */
export function ols(X: number[][], y: number[], lambda = 1e-6) {
  const p = X[0].length;
  const A = Array.from({ length: p }, () => new Array(p + 1).fill(0));
  for (let r = 0; r < X.length; r++) {
    const x = X[r];
    for (let i = 0; i < p; i++) {
      A[i][p] += x[i] * y[r];
      for (let j = 0; j < p; j++) A[i][j] += x[i] * x[j];
    }
  }
  for (let i = 0; i < p; i++) A[i][i] += lambda;
  for (let c = 0; c < p; c++) {
    let piv = c;
    for (let r = c + 1; r < p; r++) if (Math.abs(A[r][c]) > Math.abs(A[piv][c])) piv = r;
    [A[c], A[piv]] = [A[piv], A[c]];
    for (let r = 0; r < p; r++) {
      if (r === c) continue;
      const f = A[r][c] / A[c][c];
      for (let k = c; k <= p; k++) A[r][k] -= f * A[c][k];
    }
  }
  return A.map((row, i) => row[p] / row[i]);
}
export const dot = (a: number[], b: number[]) => a.reduce((s, v, i) => s + v * b[i], 0);

/* ─────────────── Lo esperable y el residuo robusto (lección de anomalías) ─────────────── */

/**
 * Valor esperado de cada día = mediana (o promedio) del mismo día de la semana en las `k` semanas anteriores.
 * NaN si todavía no hay `k` semanas de historia.
 */
export function esperadoSemanal(y: number[], k = 4, usarMediana = true, excluir?: (i: number) => boolean) {
  return y.map((_, i) => {
    const prev: number[] = [];
    for (let j = 1; prev.length < k && i - 7 * j >= 0; j++) {
      const q = i - 7 * j;
      if (excluir && excluir(q)) continue;
      prev.push(y[q]);
    }
    if (prev.length < k) return NaN;
    return usarMediana ? median(prev) : mean(prev);
  });
}

/** Puntaje z de cada residuo: (r − centro) / escala, con mediana y MAD (robusto) o promedio y desvío. */
export function puntajesZ(res: number[], robusto = true) {
  const ok = res.filter((v) => Number.isFinite(v));
  const c = robusto ? median(ok) : mean(ok);
  const e = robusto ? madSd(ok) : sd(ok);
  return { z: res.map((v) => (Number.isFinite(v) ? (v - c) / e : NaN)), centro: c, escala: e };
}
