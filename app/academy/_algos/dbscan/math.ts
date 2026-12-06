/**
 * Datos y matemática de la lección de DBSCAN.
 * Todo sale de rng(semilla) fijo: el texto puede citar números que el lector ve en el gráfico.
 * DBSCAN sigue la misma regla que sklearn: el propio punto cuenta en su vecindario y un punto de borde
 * queda en el primer grupo que lo alcanza (recorriendo los puntos en orden).
 */
import { rng } from "@/app/academy/_kit";
import { FAITHFUL } from "./faithful";

export type Pt = { x: number; y: number };
/** 0 = núcleo, 1 = borde, 2 = ruido. */
export type Tipo = 0 | 1 | 2;
export type Resultado = { labels: number[]; tipos: Tipo[]; grupos: number; ruido: number; tamanos: number[] };

const d2 = (a: Pt, b: Pt, sx = 1, sy = 1) => ((a.x - b.x) / sx) ** 2 + ((a.y - b.y) / sy) ** 2;

/** Índices de los puntos a distancia ≤ eps de `p` (incluye al propio punto si está en `pts`). */
export function vecindario(pts: Pt[], p: Pt, eps: number, sx = 1, sy = 1) {
  const e2 = eps * eps + 1e-12;
  const out: number[] = [];
  for (let i = 0; i < pts.length; i++) if (d2(pts[i], p, sx, sy) <= e2) out.push(i);
  return out;
}

/** DBSCAN completo. `sx`, `sy` dividen cada eje antes de medir (para estandarizar sin copiar los datos). */
export function dbscan(pts: Pt[], eps: number, minPts: number, sx = 1, sy = 1): Resultado {
  const n = pts.length;
  const vec = pts.map((p) => vecindario(pts, p, eps, sx, sy));
  const nucleo = vec.map((v) => v.length >= minPts);
  const labels = new Array<number>(n).fill(-1);
  let g = 0;
  for (let i = 0; i < n; i++) {
    if (labels[i] !== -1 || !nucleo[i]) continue;
    const pila = [i];
    while (pila.length) {
      const j = pila.pop()!;
      if (labels[j] !== -1) continue;
      labels[j] = g;
      if (nucleo[j]) for (const v of vec[j]) if (labels[v] === -1) pila.push(v);
    }
    g++;
  }
  const tipos = labels.map((l, i) => (nucleo[i] ? 0 : l >= 0 ? 1 : 2)) as Tipo[];
  const tamanos = new Array<number>(g).fill(0);
  labels.forEach((l) => l >= 0 && tamanos[l]++);
  return { labels, tipos, grupos: g, ruido: labels.filter((l) => l < 0).length, tamanos };
}

/**
 * Crecimiento de un grupo en oleadas (búsqueda en anchura) desde el núcleo `semilla`.
 * `olas[t]` = puntos que se suman en el paso t. Sólo los núcleos contagian a sus vecinos.
 */
export function oleadas(pts: Pt[], eps: number, minPts: number, semilla: number) {
  const vec = pts.map((p) => vecindario(pts, p, eps));
  const nucleo = vec.map((v) => v.length >= minPts);
  const visto = new Array<boolean>(pts.length).fill(false);
  visto[semilla] = true;
  const olas: number[][] = [[semilla]];
  let frente = [semilla];
  while (frente.length) {
    const nueva: number[] = [];
    for (const j of frente) {
      if (!nucleo[j]) continue;
      for (const v of vec[j])
        if (!visto[v]) {
          visto[v] = true;
          nueva.push(v);
        }
    }
    if (nueva.length) olas.push(nueva);
    frente = nueva;
  }
  return { olas, nucleo };
}

/** K-Means de Lloyd con k-means++ y semilla fija (para comparar). Devuelve etiqueta y centros. */
export function kmeans(pts: Pt[], k: number, seed: number, iter = 60) {
  const r = rng(seed);
  const c: Pt[] = [pts[Math.floor(r.next() * pts.length)]];
  while (c.length < k) {
    const ds = pts.map((p) => Math.min(...c.map((q) => d2(p, q))));
    const tot = ds.reduce((a, b) => a + b, 0);
    let u = r.next() * tot;
    let i = 0;
    while (i < pts.length - 1 && u > ds[i]) u -= ds[i++];
    c.push(pts[i]);
  }
  let lab = new Array<number>(pts.length).fill(0);
  for (let t = 0; t < iter; t++) {
    lab = pts.map((p) => {
      let b = 0;
      for (let j = 1; j < k; j++) if (d2(p, c[j]) < d2(p, c[b])) b = j;
      return b;
    });
    for (let j = 0; j < k; j++) {
      const m = pts.filter((_, i) => lab[i] === j);
      if (m.length) c[j] = { x: m.reduce((a, p) => a + p.x, 0) / m.length, y: m.reduce((a, p) => a + p.y, 0) / m.length };
    }
  }
  return { labels: lab, centros: c };
}

/** Distancia de cada punto a su k-ésimo vecino (sin contarse a sí mismo), ordenada de mayor a menor. */
export function kDistancias(pts: Pt[], k: number) {
  return pts
    .map((p, i) => {
      const ds: number[] = [];
      for (let j = 0; j < pts.length; j++) if (j !== i) ds.push(Math.sqrt(d2(p, pts[j])));
      ds.sort((a, b) => a - b);
      return ds[k - 1];
    })
    .sort((a, b) => b - a);
}

/* ═══════════ Datos ═══════════ */

/** Pedidos de una app de delivery en una ciudad de 12 × 8 km (ilustrativos). */
export const MAPA_X: [number, number] = [0, 12];
export const MAPA_Y: [number, number] = [0, 8];
export const PEDIDOS: Pt[] = (() => {
  const r = rng(1996);
  const out: Pt[] = [];
  // La costanera: un arco largo y angosto.
  for (let i = 0; i < 70; i++) {
    const t = r.next();
    const a = Math.PI * (0.95 - 0.6 * t);
    out.push({ x: 6.2 + 5 * Math.cos(a) + r.gauss() * 0.16, y: 7.4 - 5.4 * Math.sin(a) + r.gauss() * 0.16 });
  }
  // Un barrio denso.
  for (let i = 0; i < 55; i++) out.push({ x: 9.7 + r.gauss() * 0.5, y: 5.7 + r.gauss() * 0.42 });
  // Una galería comercial chica.
  for (let i = 0; i < 16; i++) out.push({ x: 10.7 + r.gauss() * 0.22, y: 1.3 + r.gauss() * 0.22 });
  // Pedidos sueltos por toda la ciudad.
  for (let i = 0; i < 26; i++) out.push({ x: 0.3 + r.next() * 11.4, y: 0.3 + r.next() * 7.4 });
  return out.map((p) => ({ x: Math.min(11.8, Math.max(0.2, p.x)), y: Math.min(7.8, Math.max(0.2, p.y)) }));
})();
export const EPS_MAPA = 0.7;
export const MIN_MAPA = 5;

/** Dos medias lunas con un poco de ruido alrededor (como make_moons de sklearn, más 18 puntos sueltos). */
export const LUNAS_X: [number, number] = [-1.5, 2.5];
export const LUNAS_Y: [number, number] = [-1, 1.5];
export const LUNAS: Pt[] = (() => {
  const r = rng(42);
  const out: Pt[] = [];
  for (let i = 0; i < 110; i++) {
    const t = Math.PI * r.next();
    out.push({ x: Math.cos(t) + r.gauss() * 0.07, y: Math.sin(t) + r.gauss() * 0.07 });
  }
  for (let i = 0; i < 110; i++) {
    const t = Math.PI * r.next();
    out.push({ x: 1 - Math.cos(t) + r.gauss() * 0.07, y: 0.5 - Math.sin(t) + r.gauss() * 0.07 });
  }
  for (let i = 0; i < 18; i++) out.push({ x: -1.3 + r.next() * 3.6, y: -0.85 + r.next() * 2.2 });
  return out;
})();
export const LUNAS_KM = kmeans(LUNAS, 2, 7);

/** Tres grupos: dos densos pegados y uno ralo y grande (ilustrativos). */
export const DENS_X: [number, number] = [0, 10];
export const DENS_Y: [number, number] = [0, 6];
export const DENSIDADES: Pt[] = (() => {
  const r = rng(7);
  const out: Pt[] = [];
  for (let i = 0; i < 80; i++) out.push({ x: 1.9 + r.gauss() * 0.28, y: 3 + r.gauss() * 0.28 });
  for (let i = 0; i < 80; i++) out.push({ x: 3.5 + r.gauss() * 0.28, y: 3 + r.gauss() * 0.28 });
  for (let i = 0; i < 60; i++) out.push({ x: 7.2 + r.gauss() * 1.05, y: 3 + r.gauss() * 1.05 });
  return out;
})();
/** Grupo real de cada punto en DENSIDADES (para medir cuántos quedan bien). */
export const DENS_REAL = DENSIDADES.map((_, i) => (i < 80 ? 0 : i < 160 ? 1 : 2));

/** Old Faithful: duración (x, min) y espera (y, min). */
export const GEISER: Pt[] = FAITHFUL.map(([x, y]) => ({ x, y }));
const media = (v: number[]) => v.reduce((a, b) => a + b, 0) / v.length;
const desvio = (v: number[]) => {
  const m = media(v);
  return Math.sqrt(media(v.map((x) => (x - m) ** 2)));
};
/** Desvío estándar poblacional de cada columna, igual que StandardScaler. */
export const GEISER_SD = { x: desvio(GEISER.map((p) => p.x)), y: desvio(GEISER.map((p) => p.y)) };
export const GEISER_X: [number, number] = [1.4, 5.3];
export const GEISER_Y: [number, number] = [40, 99];

/** Unos pocos puntos para mirar de cerca núcleo, borde y ruido (ilustrativos). */
export const CHICO_X: [number, number] = [0, 10];
export const CHICO_Y: [number, number] = [0, 7];
export const CHICO: Pt[] = (() => {
  const r = rng(11);
  const out: Pt[] = [];
  for (let i = 0; i < 14; i++) out.push({ x: 3.3 + r.gauss() * 0.75, y: 3.6 + r.gauss() * 0.65 });
  for (let i = 0; i < 6; i++) out.push({ x: 4.9 + i * 0.85 + r.gauss() * 0.15, y: 4.1 + i * 0.3 + r.gauss() * 0.2 });
  [[1, 6.2], [8.8, 1.2], [6.6, 1.4], [0.8, 1], [9.2, 6.3]].forEach(([x, y]) => out.push({ x, y }));
  return out;
})();
export const EPS_CHICO = 1.4;
export const MIN_CHICO = 4;
