/**
 * Datos de la lección de propagación de etiquetas. Todo con semilla fija (ver _semi-comun/math.ts).
 * Anillos: 180 reseñas ilustrativas (70 adentro, 110 afuera) y 2 leídas.
 */
import { CORAL, CYAN, rng } from "@/app/academy/_kit/util";
import { aV, anillos, matrizD2, nubes, type Grafo, type Pt } from "../_semi-comun/math";

export const BOX: [number, number, number, number] = [-3.3, 3.3, -3.3, 3.3];
export const ANILLOS: Pt[] = anillos(70, 110, 0.14, 4);
export const N = ANILLOS.length;
export const D_AN = matrizD2(aV(ANILLOS));

/** Las dos reseñas leídas: la de más a la derecha del anillo de adentro (cian) y la de más a la izquierda del de afuera (coral). */
export const DOS: [number, number][] = (() => {
  let a = -1;
  let b = -1;
  ANILLOS.forEach((p, i) => {
    if (p.c === 1 && (a < 0 || p.x > ANILLOS[a].x)) a = i;
    if (p.c === 0 && (b < 0 || p.x < ANILLOS[b].x)) b = i;
  });
  return [
    [a, 1],
    [b, 0],
  ];
})();

/** 20 reseñas leídas (una de cada 9) con 3 etiquetas equivocadas a propósito. */
export const VEINTE: [number, number][] = (() => {
  const s: [number, number][] = [];
  for (let i = 0; i < N; i += 9) s.push([i, ANILLOS[i].c]);
  return s.map(([i, c], k) => [i, [1, 4, 7].includes(k) ? 1 - c : c] as [number, number]);
})();

/** Ocho puntos de ruido que unen los dos anillos como un puente. */
export const CON_PUENTE: Pt[] = (() => {
  const r = rng(9);
  const b = [...ANILLOS];
  for (let i = 0; i < 8; i++) {
    const rad = 1.15 + i * 0.15;
    const t = 0.25 + r.gauss() * 0.04;
    b.push({ x: rad * Math.cos(t), y: rad * Math.sin(t), c: rad < 1.7 ? 1 : 0 });
  }
  return b;
})();
export const D_PUENTE = matrizD2(aV(CON_PUENTE));

/** Dos nubes que se pisan (sin estructura) y 6 etiquetas. */
export const PISADAS: Pt[] = nubes(100, -0.6, 5, 0.5);
export const D_PIS = matrizD2(aV(PISADAS));
const cerca = (pts: Pt[], c: number, t: [number, number]) => {
  let b = -1;
  pts.forEach((p, i) => {
    if (p.c !== c) return;
    if (b < 0 || (p.x - t[0]) ** 2 + (p.y - t[1]) ** 2 < (pts[b].x - t[0]) ** 2 + (pts[b].y - t[1]) ** 2) b = i;
  });
  return b;
};
export const SEM_PIS: [number, number][] = [
  [cerca(PISADAS, 1, [-1, 0.6]), 1],
  [cerca(PISADAS, 1, [0.3, 1.0]), 1],
  [cerca(PISADAS, 1, [1.4, 1.4]), 1],
  [cerca(PISADAS, 0, [1, -0.6]), 0],
  [cerca(PISADAS, 0, [-0.3, -1]), 0],
  [cerca(PISADAS, 0, [-1.4, -1.4]), 0],
];

/** Grafo chico para la historia: dos grupos de 5 unidos por una sola arista. */
export const CHICO_POS: [number, number][] = [
  [1, 3],
  [2, 4.6],
  [2, 1.4],
  [3.3, 3.8],
  [3.3, 2.2],
  [6.7, 3.8],
  [6.7, 2.2],
  [8, 4.6],
  [8, 1.4],
  [9, 3],
];
const ARISTAS: [number, number][] = [
  [0, 1],
  [0, 2],
  [1, 3],
  [2, 4],
  [3, 4],
  [1, 2],
  [3, 5],
  [5, 6],
  [5, 7],
  [6, 8],
  [7, 9],
  [8, 9],
  [7, 8],
];
export const CHICO_ARISTAS = ARISTAS;
export const CHICO: Grafo = (() => {
  const nb: number[][] = CHICO_POS.map(() => []);
  for (const [a, b] of ARISTAS) {
    nb[a].push(b);
    nb[b].push(a);
  }
  return { nb, wt: nb.map((l) => l.map(() => 1)) };
})();

/* ───── Color de la tinta ───── */

const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const C0 = hex(CORAL);
const C1 = hex(CYAN);
const G = [185, 190, 198];
/**
 * Color de un punto según cuánta tinta coral (f0) y cian (f1) tiene. Sin tinta: gris.
 * Toma el color de la clase ganadora, más apagado cuanto más pareja está la mezcla y cuanto menos tinta llegó.
 */
export function tinta(f0: number, f1: number, satura = 5) {
  const s = f0 + f1;
  if (s < 1e-9) return `rgb(${G.join(",")})`;
  const p = Math.max(f0, f1) / s;
  const win = f1 > f0 ? C1 : C0;
  const k = Math.min(1, s * satura) * (0.45 + 0.55 * (p - 0.5) * 2);
  return `rgb(${win.map((v, i) => Math.round(G[i] + (v - G[i]) * k)).join(",")})`;
}
