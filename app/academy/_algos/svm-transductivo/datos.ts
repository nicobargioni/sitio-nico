/**
 * Datos de la lección de SVM transductivo. Todo con semilla fija (ver _semi-comun/math.ts).
 * Dos nubes alargadas de 80 noticias ilustrativas cada una, con un pasillo vacío entre ellas, y 4 leídas.
 */
import { DIG_X, DIG_Y, aV, decision, nubes, semillasDigitos, tsvm, type FotoTsvm, type Lin, type Pt, type V } from "../_semi-comun/math";

export const BOX: [number, number, number, number] = [-4.3, 4.5, -3.1, 3.3];
export const C = 10;
export const CU = 1;

const cerca = (pts: Pt[], c: number, t: [number, number]) => {
  let b = -1;
  pts.forEach((p, i) => {
    if (p.c !== c) return;
    if (b < 0 || (p.x - t[0]) ** 2 + (p.y - t[1]) ** 2 < (pts[b].x - t[0]) ** 2 + (pts[b].y - t[1]) ** 2) b = i;
  });
  return b;
};

export type Escenario = { pts: Pt[]; X: V[]; L: number[]; U: number[]; yl: number[]; setL: Set<number> };

/** Arma el escenario: nubes con pasillo `hueco` y 4 etiquetas puestas en las puntas (lo que confunde a la SVM común). */
export function escenario(hueco: number): Escenario {
  const pts = nubes(80, hueco, 2);
  const X = aV(pts);
  const L = [cerca(pts, 1, [-2.0, -0.07]), cerca(pts, 1, [-1.18, 0.5]), cerca(pts, 0, [2.0, 0.07]), cerca(pts, 0, [1.18, -0.5])];
  const setL = new Set(L);
  const U = pts.map((_, i) => i).filter((i) => !setL.has(i));
  return { pts, X, L, U, yl: L.map((i) => (pts[i].c ? 1 : -1)), setL };
}

export const E = escenario(1);

export const correr = (e: Escenario, cu = CU, frac = 0.5) => tsvm(e.L.map((i) => e.X[i]), e.yl, e.U.map((i) => e.X[i]), C, cu, frac);

/** Aciertos de una recta sobre los no etiquetados. */
export const acc = (e: Escenario, m: Lin) => e.U.filter((i) => (decision(m, e.X[i]) > 0 ? 1 : 0) === e.pts[i].c).length / e.U.length;
/** Cuántos no etiquetados quedan dentro de la calle (|f| < 1). */
export const dentro = (e: Escenario, m: Lin) => e.U.filter((i) => Math.abs(decision(m, e.X[i])) < 1).length;

export const FOTOS: FotoTsvm[] = correr(E);
export const SVM4 = FOTOS[0].m;
export const FINAL = FOTOS[FOTOS.length - 1].m;

/* ───── Dígitos reales: 3 contra 8 y 1 contra 8 ───── */

export type ResDig = { f0: number[]; f1: number[]; yu: number[]; acc0: number; acc1: number; nL: number };
const cacheDig = new Map<string, ResDig>();

/** SVM con `porClase` etiquetas por dígito contra SVM transductivo, sobre las imágenes de los dos dígitos (semilla 1). */
export function digitos(a: number, b: number, porClase: number): ResDig {
  const key = `${a}-${b}-${porClase}`;
  const hit = cacheDig.get(key);
  if (hit) return hit;
  const idx = DIG_Y.map((_, i) => i).filter((i) => DIG_Y[i] === a || DIG_Y[i] === b);
  const yb = idx.map((i) => (DIG_Y[i] === a ? 1 : 0));
  const sem = semillasDigitos(porClase, 1, yb, 2);
  const Li = sem.map((q) => q[0]);
  const setL = new Set(Li);
  const Ui = idx.map((_, k) => k).filter((k) => !setL.has(k));
  const F = tsvm(
    Li.map((k) => DIG_X[idx[k]]),
    Li.map((k) => (yb[k] ? 1 : -1)),
    Ui.map((k) => DIG_X[idx[k]]),
    1,
    1,
    0.5,
  );
  const m0 = F[0].m;
  const m1 = F[F.length - 1].m;
  const f0 = Ui.map((k) => decision(m0, DIG_X[idx[k]]));
  const f1 = Ui.map((k) => decision(m1, DIG_X[idx[k]]));
  const yu = Ui.map((k) => yb[k]);
  const ac = (f: number[]) => f.filter((v, j) => (v > 0 ? 1 : 0) === yu[j]).length / yu.length;
  const out = { f0, f1, yu, acc0: ac(f0), acc1: ac(f1), nL: Li.length };
  cacheDig.set(key, out);
  return out;
}
