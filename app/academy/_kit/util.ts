/** Utilidades numéricas y de color compartidas por las lecciones. */

/** Número con coma decimal argentina; nunca muestra "-0". */
export const fmt = (n: number, d = 1) => {
  if (!Number.isFinite(n)) return "—";
  const s = n.toLocaleString("es-AR", { minimumFractionDigits: d, maximumFractionDigits: d });
  return /^-0(,0*)?$/.test(s) ? s.slice(1) : s;
};

export const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

/** Mezcla dos colores hex (#rrggbb) en proporción k ∈ [0, 1]. */
export function mix(a: string, b: string, k: number) {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `rgb(${pa.map((v, i) => Math.round(lerp(v, pb[i], k))).join(",")})`;
}

/** Colores del sitio en hex, para SVG y three (que no leen variables CSS). */
export const CYAN = "#0891b2";
export const CORAL = "#f0521f";
export const INK = "#0a0a0a";

/**
 * Generador pseudoaleatorio con semilla fija (congruencial lineal). Mismo `seed`, mismos datos
 * en cada carga: así el texto puede citar números que el lector va a ver.
 */
export function rng(seed: number) {
  let s = seed >>> 0;
  const next = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
  /** Normal estándar (Box-Muller). */
  const gauss = () => {
    let u = 0;
    let v = 0;
    while (!u) u = next();
    while (!v) v = next();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  };
  return { next, gauss };
}
