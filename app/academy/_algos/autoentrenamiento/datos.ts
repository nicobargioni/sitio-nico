/**
 * Datos de la lección de autoentrenamiento. Todo sale de rng con semilla fija (ver _semi-comun/math.ts).
 * Medialunas: 200 placas ilustrativas, 6 revisadas. Clasificador por cercanía con h = 0,3 y voto de «no sé» κ = 0,05.
 */
import { SIN, aV, autoentrenar, lunas, matrizD2, nubes, parzen, type Pt } from "../_semi-comun/math";
import { rejilla } from "../_semi-comun/dibujo";

export const H = 0.3;
export const KAPPA = 0.05;
export const BOX: [number, number, number, number] = [-3.4, 3.4, -2.3, 2.3];

export const LUNAS: Pt[] = lunas(100, 0.06, 5);
export const N = LUNAS.length;
export const D_LUNAS = matrizD2(aV(LUNAS));
export const VERDAD = LUNAS.map((p) => p.c);

const cerca = (pts: Pt[], c: number, t: [number, number]) => {
  let b = -1;
  pts.forEach((p, i) => {
    if (p.c !== c) return;
    if (b < 0 || (p.x - t[0]) ** 2 + (p.y - t[1]) ** 2 < (pts[b].x - t[0]) ** 2 + (pts[b].y - t[1]) ** 2) b = i;
  });
  return b;
};

/** Las 6 placas que revisó la médica: 3 de cada clase, en el medio de cada medialuna. */
export const SEMILLAS: [number, number][] = [
  ...([[-1.4, 1.0], [-0.6, 1.5], [0.2, 1.3]] as [number, number][]).map((t) => [cerca(LUNAS, 0, t), 0] as [number, number]),
  ...([[0.2, -1.3], [1, -1.5], [1.4, -1.0]] as [number, number][]).map((t) => [cerca(LUNAS, 1, t), 1] as [number, number]),
];
export const SET_SEMILLAS = new Set(SEMILLAS.map((s) => s[0]));

export const rondas = (sem: [number, number][], tau: number, pts = LUNAS, D = D_LUNAS, maxRondas = 40) =>
  autoentrenar(D, pts.length, sem, pts.map((p) => p.c), 2, H, tau, maxRondas, KAPPA);

/** Confianza del clasificador en un punto cualquiera del plano, entrenado con `lab`. */
export function confEn(x: number, y: number, lab: ArrayLike<number>, pts = LUNAS) {
  const idx: number[] = [];
  const ly: number[] = [];
  for (let i = 0; i < pts.length; i++)
    if (lab[i] !== SIN) {
      idx.push(i);
      ly.push(lab[i]);
    }
  return parzen((j) => (pts[j].x - x) ** 2 + (pts[j].y - y) ** 2, idx, ly, 2, H, KAPPA);
}

/** Rejilla del mapa de decisión: clase ganadora y confianza en cada celda. */
export function mapaDe(lab: ArrayLike<number>, pts = LUNAS) {
  return rejilla((x, y) => {
    const p = confEn(x, y, lab, pts);
    const c = p[1] > p[0] ? 1 : 0;
    return [c, p[c]];
  }, BOX);
}

export function labDe(sem: [number, number][], n = N) {
  const l = new Int8Array(n).fill(SIN);
  for (const [i, c] of sem) l[i] = c;
  return l;
}

/* ───── Datos sin estructura: dos nubes que se pisan ───── */

export const PISADAS: Pt[] = nubes(100, -0.6, 5, 0.5);
export const D_PISADAS = matrizD2(aV(PISADAS));
export const SEM_PISADAS: [number, number][] = [
  [cerca(PISADAS, 1, [-1, 0.6]), 1],
  [cerca(PISADAS, 1, [0.3, 1.0]), 1],
  [cerca(PISADAS, 1, [1.4, 1.4]), 1],
  [cerca(PISADAS, 0, [1, -0.6]), 0],
  [cerca(PISADAS, 0, [-0.3, -1]), 0],
  [cerca(PISADAS, 0, [-1.4, -1.4]), 0],
];
