/** Grupos temáticos del índice de conceptos. El orden de este arreglo es el orden de los filtros. */
export const GRUPOS = [
  { id: "fundamentos", nombre: "Fundamentos" },
  { id: "datos", nombre: "Datos y preparación" },
  { id: "optimizacion", nombre: "Entrenamiento y optimización" },
  { id: "evaluacion", nombre: "Evaluación" },
  { id: "supervisado", nombre: "Modelos supervisados" },
  { id: "no-supervisado", nombre: "No supervisado" },
  { id: "probabilidad", nombre: "Probabilidad y estadística" },
  { id: "refuerzo", nombre: "Refuerzo" },
  { id: "aplicaciones", nombre: "Aplicaciones y casos" },
] as const;

export type GrupoId = (typeof GRUPOS)[number]["id"];

const G = (grupo: GrupoId, claves: string) => claves.split(/\s+/).filter(Boolean).map((k) => [k, grupo] as const);

/**
 * Grupo de cada término. Los que no figuran acá toman el grupo del paradigma de la lección que los define
 * (supervisado, no supervisado, refuerzo; "modelos por problema" va a aplicaciones), así una lección nueva entra sola.
 */
export const GRUPO_DE: Record<string, GrupoId> = Object.fromEntries([
  ...G("fundamentos", `modelo variable target etiqueta entrenamiento clasificacion regresion clustering parametro hiperparametro
    aprendizaje-supervisado aprendizaje-no-supervisado no-supervisado no-parametrico aprendizaje-perezoso caja-negra
    modelo-generativo modelo-discriminativo red-neuronal dimension semilla datos-tabulares invierno-de-la-ia sesgo peso coeficiente`),
  ...G("datos", `train-test validacion escalado estandarizar outlier data-leakage valores-faltantes ingenieria-de-variables
    variable-binaria matriz-dispersa bolsa-de-palabras corpus submuestra bootstrap desbalance maldicion-de-la-dimension
    maldicion-dimension transaccion item conjunto-de-items escala-logaritmica histograma mapa-de-calor`),
  ...G("optimizacion", `gradiente descenso-de-gradiente tasa-de-aprendizaje funcion-de-perdida minimos-cuadrados ecuacion-normal
    diverge convergencia minimo-local maximo-local convexa lbfgs adam epoca retropropagacion regla-de-la-cadena
    gradiente-que-se-desvanece parada-temprana regularizacion ridge lasso huber log-loss entropia-cruzada perdida-logistica
    smo dual codicioso voraz inicializacion n-init em paso-e paso-m`),
  ...G("evaluacion", `residuo error mse mae rmse r2 validacion-cruzada leave-one-out sobreajuste subajuste baseline
    matriz-de-confusion precision recall f1 exactitud accuracy falso-positivo falso-negativo falsa-alarma auc calibracion
    calibracion-platt curva-de-aprendizaje silueta inercia metodo-del-codo codo ari bic varianza-alta importancia-mdi
    importancia-permutacion fuera-de-la-bolsa clase-mayoritaria metrica permutacion comparaciones-multiples
    heterocedasticidad separacion-perfecta error-de-bayes umbral`),
  ...G("probabilidad", `probabilidad verosimilitud log-verosimilitud maxima-verosimilitud distribucion-normal correlacion
    causalidad variable-de-confusion todo-lo-demas-constante regresion-a-la-media intervalo-de-confianza varianza
    desvio-estandar media mediana covarianza gaussiana teorema-de-bayes probabilidad-condicional probabilidad-a-priori
    probabilidad-a-posteriori tasa-base cociente-de-verosimilitud independencia independencia-condicional logaritmo
    underflow suavizado-de-laplace chances logit densidad bimodal metodo-de-momentos numero-armonico entropia
    producto-escalar norma logaritmo`),
  ...G("aplicaciones", `spam fraude segmentacion sistema-de-recomendacion analisis-de-canasta venta-cruzada canibalizacion
    punto-de-venta iris kdd-cup-99 geiser dataset-faithful cultivar presion-sistolica taquicardia-sinusal pcm cuantizacion
    taxonomia-numerica base-vectorial busqueda-aproximada deteccion-de-anomalias anomalia`),
]);
