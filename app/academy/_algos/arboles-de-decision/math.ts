/** Datos y árboles precalculados de la lección de árboles de decisión. Todo con semilla fija. */

import { crecer, exactitud, podar, predecir, type Dato, type Nodo } from "../_arboles-comun/arbol";
import { examen, gimnasio, helado } from "../_arboles-comun/datos";

/** 70 socios del año pasado (entrenamiento) y 500 socios nuevos para medir (test). */
export const GIM = gimnasio(70, 11);
export const GIM_TEST = gimnasio(500, 99);
export const GIM_FULL = crecer(GIM, {});

/** Exactitud en train y test de los árboles del gimnasio podados a cada profundidad 1…10. */
export const CURVA_PROF = Array.from({ length: 10 }, (_, k) => {
  const t = podar(GIM_FULL, k + 1);
  return { d: k + 1, tr: exactitud(GIM, (f) => predecir(t, f)), te: exactitud(GIM_TEST, (f) => predecir(t, f)) };
});
export const MEJOR_PROF = CURVA_PROF.reduce((a, b) => (b.te > a.te + 1e-9 ? b : a)).d;

/** Exactitud de la regla de un solo corte "renueva si viene más de `thr` veces". */
export function aciertosCorte(ds: Dato[], j: number, thr: number) {
  let ok = 0;
  for (const d of ds) if ((d.f[j] > thr ? 1 : 0) === d.c) ok++;
  return ok;
}

/** Árbol del infarto de CART (Breiman y otros, 1984): presión sistólica mínima, edad y taquicardia sinusal. */
export const INFARTO: Nodo = {
  id: 0,
  depth: 0,
  n: 215,
  value: 0.5,
  imp: 0,
  feat: 0,
  thr: 91,
  left: { id: 1, depth: 1, n: 0, value: 0, imp: 0 },
  right: {
    id: 2,
    depth: 1,
    n: 0,
    value: 0.5,
    imp: 0,
    feat: 1,
    thr: 62.5,
    left: { id: 3, depth: 2, n: 0, value: 1, imp: 0 },
    right: {
      id: 4,
      depth: 2,
      n: 0,
      value: 0.5,
      imp: 0,
      feat: 2,
      thr: 0.5,
      left: { id: 5, depth: 3, n: 0, value: 1, imp: 0 },
      right: { id: 6, depth: 3, n: 0, value: 0, imp: 0 },
    },
  },
};

/** Sábados de verano: temperatura → kilos de helado. */
export const HELADO = helado(40, 21);

/** Alumnos: horas de estudio y de práctica; aprueban si la suma pasa de 10. */
export const EXAMEN = examen(90, 3);
export const EXAMEN_TEST = examen(600, 77);
/** Sólo 40 alumnos: con pocos datos, el árbol cambia mucho si cambia la muestra. */
export const EXAMEN_CHICO = examen(40, 3);

/** Submuestra del 90 % con semilla k (para ver cuánto cambia el árbol con pocos datos distintos). */
export function submuestra(ds: Dato[], k: number) {
  let s = (k * 2654435761) >>> 0;
  const keep: Dato[] = [];
  ds.forEach((d) => {
    s = (s * 1664525 + 1013904223) >>> 0;
    if (s / 4294967296 > 0.12) keep.push(d);
  });
  return keep;
}
