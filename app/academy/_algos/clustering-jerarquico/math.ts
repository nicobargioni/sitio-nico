/**
 * Matemática real del clustering jerárquico aglomerativo: matriz de distancias, actualización de Lance-Williams
 * para los cuatro enlaces (simple, completo, promedio, Ward), orden de hojas del dendrograma, cortes e índice de
 * Rand ajustado. Los datos ilustrativos salen de rng(semilla) fijo; los del zoológico son reales (UCI Zoo).
 */

import { rng } from "@/app/academy/_kit";

export type P = [number, number];
export type Enlace = "simple" | "completo" | "promedio" | "ward";
/** Una unión: los grupos `a` y `b` (ids estilo scipy: hojas 0..n-1, grupo nuevo n+i) se juntan a altura `h`. */
export type Union = { a: number; b: number; h: number; n: number };

export const ENLACES: Enlace[] = ["simple", "completo", "promedio", "ward"];
export const NOMBRE_ENLACE: Record<Enlace, string> = { simple: "Simple", completo: "Completo", promedio: "Promedio", ward: "Ward" };

export function dist(a: number[], b: number[]) {
  let s = 0;
  for (let i = 0; i < a.length; i++) s += (a[i] - b[i]) ** 2;
  return Math.sqrt(s);
}

/** Clustering aglomerativo: n − 1 uniones, cada una del par de grupos más cercano según el enlace. */
export function aglomerar(pts: number[][], enlace: Enlace): Union[] {
  const n = pts.length;
  const tot = 2 * n - 1;
  const D: number[][] = Array.from({ length: tot }, () => new Array<number>(tot).fill(Infinity));
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) D[i][j] = D[j][i] = dist(pts[i], pts[j]);
  const tam = new Array<number>(tot).fill(1);
  const activos: number[] = Array.from({ length: n }, (_, i) => i);
  const out: Union[] = [];
  for (let paso = 0; paso < n - 1; paso++) {
    let bi = 0;
    let bj = 1;
    let best = Infinity;
    for (let x = 0; x < activos.length; x++)
      for (let y = x + 1; y < activos.length; y++) {
        const d = D[activos[x]][activos[y]];
        if (d < best - 1e-12) {
          best = d;
          bi = x;
          bj = y;
        }
      }
    const i = activos[bi];
    const j = activos[bj];
    const nuevo = n + paso;
    const ni = tam[i];
    const nj = tam[j];
    tam[nuevo] = ni + nj;
    for (const k of activos) {
      if (k === i || k === j) continue;
      const dik = D[i][k];
      const djk = D[j][k];
      const nk = tam[k];
      let d: number;
      if (enlace === "simple") d = Math.min(dik, djk);
      else if (enlace === "completo") d = Math.max(dik, djk);
      else if (enlace === "promedio") d = (ni * dik + nj * djk) / (ni + nj);
      else d = Math.sqrt(((ni + nk) * dik * dik + (nj + nk) * djk * djk - nk * best * best) / (ni + nj + nk));
      D[nuevo][k] = D[k][nuevo] = d;
    }
    out.push({ a: Math.min(i, j), b: Math.max(i, j), h: best, n: ni + nj });
    activos.splice(bj, 1);
    activos.splice(bi, 1);
    activos.push(nuevo);
  }
  return out;
}

/** Orden de las hojas (de izquierda a derecha) y posición x de cada nodo del dendrograma. */
export function ordenHojas(u: Union[], n: number) {
  const orden: number[] = [];
  const pila = [2 * n - 2];
  while (pila.length) {
    const id = pila.pop()!;
    if (id < n) orden.push(id);
    else {
      const m = u[id - n];
      pila.push(m.b, m.a);
    }
  }
  const x = new Array<number>(2 * n - 1).fill(0);
  orden.forEach((leaf, i) => (x[leaf] = i));
  u.forEach((m, i) => (x[n + i] = (x[m.a] + x[m.b]) / 2));
  return { orden, x };
}

/** Hojas debajo de cada nodo. */
export function hojasDe(u: Union[], n: number) {
  const h: number[][] = Array.from({ length: n }, (_, i) => [i]);
  u.forEach((m) => h.push([...h[m.a], ...h[m.b]]));
  return h;
}

/**
 * Etiquetas después de aplicar las primeras `aplicadas` uniones. Los grupos se numeran según aparecen
 * de izquierda a derecha en el dendrograma, así los colores no saltan al mover el corte.
 */
export function etiquetas(u: Union[], n: number, aplicadas: number, orden: number[]) {
  const padre = Array.from({ length: 2 * n - 1 }, (_, i) => i);
  const raiz = (i: number): number => (padre[i] === i ? i : (padre[i] = raiz(padre[i])));
  for (let s = 0; s < aplicadas; s++) {
    padre[raiz(u[s].a)] = n + s;
    padre[raiz(u[s].b)] = n + s;
  }
  const num = new Map<number, number>();
  const lab = new Array<number>(n).fill(0);
  for (const leaf of orden) {
    const r = raiz(leaf);
    if (!num.has(r)) num.set(r, num.size);
    lab[leaf] = num.get(r)!;
  }
  return lab;
}

/** Cuántas uniones quedan por debajo de la altura `h` (las alturas de estos cuatro enlaces nunca bajan). */
export const unionesBajo = (u: Union[], h: number) => u.filter((m) => m.h <= h).length;

/** Índice de Rand ajustado: 1 = mismos grupos que la referencia, 0 = lo que darías al azar. */
export function ari(a: number[], b: number[]) {
  const n = a.length;
  const c2 = (x: number) => (x * (x - 1)) / 2;
  const tab = new Map<string, number>();
  const fa = new Map<number, number>();
  const fb = new Map<number, number>();
  for (let i = 0; i < n; i++) {
    const k = `${a[i]}|${b[i]}`;
    tab.set(k, (tab.get(k) ?? 0) + 1);
    fa.set(a[i], (fa.get(a[i]) ?? 0) + 1);
    fb.set(b[i], (fb.get(b[i]) ?? 0) + 1);
  }
  let sij = 0;
  tab.forEach((v) => (sij += c2(v)));
  let sa = 0;
  fa.forEach((v) => (sa += c2(v)));
  let sb = 0;
  fb.forEach((v) => (sb += c2(v)));
  const esp = (sa * sb) / c2(n);
  const max = (sa + sb) / 2;
  return max === esp ? 1 : (sij - esp) / (max - esp);
}

/** Envolvente convexa (cadena monótona), para dibujar cada grupo como una mancha. */
export function envolvente(pts: P[]): P[] {
  if (pts.length < 3) return pts.slice();
  const p = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cr = (o: P, a: P, b: P) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo: P[] = [];
  for (const q of p) {
    while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop();
    lo.push(q);
  }
  const up: P[] = [];
  for (let i = p.length - 1; i >= 0; i--) {
    const q = p[i];
    while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop();
    up.push(q);
  }
  return lo.slice(0, -1).concat(up.slice(0, -1));
}

/* ───────────── Datos: 12 sabores de helado (ilustrativos) ───────────── */

const BASE_HELADOS: [string, number, number][] = [
  ["Limón", 3.0, 1.3],
  ["Frutilla al agua", 4.5, 1.7],
  ["Maracuyá", 3.5, 2.6],
  ["Chocolate amargo", 2.9, 7.5],
  ["Chocolate", 4.6, 8.1],
  ["Chocolate suizo", 5.3, 7.0],
  ["Dulce de leche", 8.5, 8.4],
  ["DDL granizado", 7.8, 7.4],
  ["Sambayón", 7.1, 8.9],
  ["Vainilla", 6.4, 5.0],
  ["Crema americana", 7.3, 4.3],
  ["Frutilla a la crema", 5.6, 4.0],
];

export const HELADOS: { nombre: string; p: P }[] = (() => {
  const r = rng(17);
  return BASE_HELADOS.map(([nombre, x, y]) => ({ nombre, p: [+(x + 0.3 * r.gauss()).toFixed(2), +(y + 0.3 * r.gauss()).toFixed(2)] as P }));
})();
export const HP = HELADOS.map((h) => h.p);
export const HN = HP.length;

/* ───────────── Datos: dos manchas, un puente y una franja (para comparar enlaces) ───────────── */

export const PUENTE_FIJO: P[] = [
  [4.15, 6.5],
  [5.85, 6.5],
];
export const PUENTE_MOVIL_INI: P = [5.0, 4.6];

export const ENLACE_PTS: P[] = (() => {
  const r = rng(29);
  const out: P[] = [];
  for (let i = 0; i < 9; i++) out.push([2.5 + 0.45 * r.gauss(), 6.6 + 0.45 * r.gauss()]);
  for (let i = 0; i < 9; i++) out.push([7.5 + 0.45 * r.gauss(), 6.6 + 0.45 * r.gauss()]);
  for (let i = 0; i < 11; i++) out.push([1.2 + (7.6 * i) / 10 + 0.15 * r.gauss(), 2.0 + 0.22 * r.gauss()]);
  return out.map(([x, y]) => [+x.toFixed(2), +y.toFixed(2)] as P).concat(PUENTE_FIJO);
})();

/* ───────────── Datos: puntos sin estructura ───────────── */

export function uniformes(seed: number, n = 22): P[] {
  const r = rng(seed);
  return Array.from({ length: n }, () => [+(10 * r.next()).toFixed(2), +(10 * r.next()).toFixed(2)] as P);
}

/** Memoria de la matriz de distancias: n(n − 1)/2 números de 8 bytes. */
export const memoriaBytes = (n: number) => ((n * (n - 1)) / 2) * 8;
