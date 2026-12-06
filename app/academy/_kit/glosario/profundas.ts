/**
 * Términos del glosario que tienen página propia en /academy/conceptos/<clave>.
 * Lo usa el globo de <Term> para mostrar "Ver más" (archivo liviano: sólo claves, nada de contenido).
 * El contenido vive en app/academy/conceptos/_datos/profundos-*.ts y TypeScript exige una entrada por clave.
 */
export const CLAVES_PROFUNDAS = [
  // Fundamentos y datos
  "modelo", "variable", "target", "etiqueta", "entrenamiento", "train-test", "validacion-cruzada", "hiperparametro",
  "escalado", "outlier", "data-leakage", "baseline", "clasificacion",
  // Error y optimización
  "regresion", "residuo", "error", "mse", "mae", "rmse", "r2", "peso", "sesgo", "funcion-de-perdida", "gradiente",
  "descenso-de-gradiente", "tasa-de-aprendizaje",
  // Generalización y evaluación de clasificadores
  "sobreajuste", "subajuste", "regularizacion", "matriz-de-confusion", "precision", "recall", "f1", "exactitud",
  "umbral", "frontera-de-decision", "maldicion-de-la-dimension", "sigmoide",
  // Probabilidad, estadística y familias de modelos
  "probabilidad", "verosimilitud", "distribucion-normal", "correlacion", "causalidad", "teorema-de-bayes",
  "clustering", "distancia", "vecino", "centroide", "arbol", "ensamble", "bootstrap",
] as const;

export type ClaveProfunda = (typeof CLAVES_PROFUNDAS)[number];

/**
 * Claves distintas que nombran el mismo concepto (las definió otra lección con otra clave).
 * El índice las muestra como una sola entrada y "Dónde aparece" suma sus usos.
 */
export const ALIAS: Record<string, string> = {
  estandarizar: "escalado",
  accuracy: "exactitud",
  "maldicion-dimension": "maldicion-de-la-dimension",
  "separable-linealmente": "linealmente-separable",
  "entropia-cruzada": "log-loss",
  "diagrama-voronoi": "voronoi",
  "no-supervisado": "aprendizaje-no-supervisado",
};

const SET = new Set<string>(CLAVES_PROFUNDAS);

/** Clave canónica (resuelve alias). */
export function canonica(k: string): string {
  return ALIAS[k] ?? k;
}

/** Ruta de la página profunda de un término, si la tiene. */
export function rutaProfunda(k: string): string | undefined {
  const c = canonica(k);
  return SET.has(c) ? `/academy/conceptos/${c}/` : undefined;
}
