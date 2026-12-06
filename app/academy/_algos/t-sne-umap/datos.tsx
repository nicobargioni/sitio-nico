"use client";

/** Datos compartidos por las escenas: los 600 dígitos, sus distancias, el mapa de PCA y el dibujo de un mapa de dígitos. */

import { TSNE, digitos, dist2, matrizP, pca2 } from "./math";
import { encuadre, type Mapa } from "./vivo";

export const DIG = digitos();
export const N_DIG = DIG.X.length;
/** Distancias al cuadrado entre los 600 dígitos en 64 dimensiones (se calculan la primera vez que hacen falta). */
let dDig: Float64Array | null = null;
export const distDigitos = () => (dDig ??= dist2(DIG.X));
let pDig: Float64Array | null = null;
const pDigitos = () => (pDig ??= matrizP(distDigitos(), N_DIG, 30));
export const PCA_DIG: Mapa = pca2(DIG.X);
/** t-SNE de los dígitos con perplejidad 30, arrancando desde el mapa de PCA. */
export const CLAVE_TSNE_DIG = "digitos-30";
export const crearTsneDigitos = () => new TSNE(pDigitos(), N_DIG, 7, undefined, PCA_DIG);

export const COLORES_DIGITO = ["#0891b2", "#f0521f", "#16a34a", "#7c3aed", "#b45309", "#db2777", "#0a0a0a", "#2563eb", "#65a30d", "#64748b"];

/** Mapa de los dígitos: cada uno dibujado con su número y su color. `res` resalta un número (−1: todos). */
export function MapaDigitos({ Y, w, h, top, res = -1 }: { Y: Mapa; w: number; h: number; top: number; res?: number }) {
  const s = encuadre(Y, w, h, { L: 14, R: 14, T: top, B: 14 });
  return (
    <g style={{ fontFamily: "var(--font-geist-mono), monospace" }}>
      {Y.map((p, i) => {
        const d = DIG.y[i];
        const on = res < 0 || res === d;
        return (
          <text key={i} x={s.x(p[0])} y={s.y(p[1]) + 4} textAnchor="middle" fontSize={12} fontWeight={700} fill={on ? COLORES_DIGITO[d] : "#d6d9de"}>
            {d}
          </text>
        );
      })}
    </g>
  );
}
