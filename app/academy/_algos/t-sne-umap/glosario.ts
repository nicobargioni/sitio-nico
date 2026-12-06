import type { Glosario } from "@/app/academy/_kit";

/** Términos propios de la lección de t-SNE y UMAP (se suman al glosario base vía <LeccionRaiz glosario>). */
export const GLOSARIO: Glosario = {
  pca: {
    termino: "PCA",
    sigla: "Análisis de componentes principales",
    def: "Un método que busca la sombra recta de los datos que más se desparrama y se queda con sus primeras direcciones.",
  },
  dimension: {
    termino: "Dimensión",
    def: "Cada número independiente que hace falta para ubicar algo. Una columna de la planilla es una dimensión.",
    ejemplo: "Una imagen de 8 × 8 píxeles vive en 64 dimensiones.",
  },
  "reduccion-de-dimensionalidad": {
    termino: "Reducción de dimensionalidad",
    def: "Pasar datos de muchas columnas a pocas, tratando de conservar lo importante. Sirve para dibujar, comprimir o preparar datos para otro modelo.",
  },
  "problema-de-amontonamiento": {
    termino: "Problema de amontonamiento",
    def: "En pocas dimensiones no hay lugar para poner a todos los puntos a la distancia que tenían en muchas: los medio lejanos terminan aplastados contra el centro.",
    ejemplo: "En 10 dimensiones caben 11 puntos todos a la misma distancia; en un plano, sólo 3.",
  },
  "t-de-student": {
    termino: "t de Student",
    def: "Una curva con forma de campana pero con colas mucho más largas: baja despacio, así que valores lejanos siguen teniendo algo de peso.",
  },
  perplejidad: {
    termino: "Perplejidad",
    def: "El número que elegís en t-SNE para decir, más o menos, a cuántos vecinos escucha cada punto.",
    ejemplo: "Con perplejidad 30, cada punto reparte su atención como si tuviera unos 30 vecinos.",
  },
  "divergencia-kl": {
    termino: "Divergencia de Kullback-Leibler (KL)",
    def: "Una medida de cuánto difieren dos repartos de probabilidad. Es 0 si son iguales y crece cuanto más distintos son.",
  },
  iteracion: {
    termino: "Iteración",
    def: "Una vuelta del algoritmo: calcular cuánto conviene mover cada punto y moverlo un poquito.",
  },
  "exageracion-temprana": {
    termino: "Exageración temprana",
    def: "Un truco de t-SNE: al principio multiplica la atracción entre vecinos para que los grupos se formen rápido y sin enredarse.",
  },
  grafo: {
    termino: "Grafo",
    def: "Un conjunto de puntos unidos por líneas. Las líneas marcan qué pares están relacionados y pueden tener distinta fuerza.",
    ejemplo: "Una red de amistades: cada persona es un punto y cada amistad, una línea.",
  },
  "vecinos-conservados": {
    termino: "Vecinos conservados",
    def: "De los k vecinos más cercanos de cada punto en los datos originales, qué parte sigue entre sus k más cercanos en el mapa. Mide qué tan bien el mapa respeta la cercanía.",
  },
  "no-supervisado": {
    termino: "Aprendizaje no supervisado",
    def: "Métodos que buscan estructura en los datos sin que nadie les diga la respuesta correcta: no usan etiquetas.",
  },
  variedad: {
    termino: "Variedad (manifold)",
    def: "Una forma de pocas dimensiones metida dentro de un espacio de muchas, que puede estar curvada o enrollada.",
    ejemplo: "Los dígitos ocupan 64 columnas, pero cambiar un poquito el trazo te mueve por una superficie mucho más chica.",
  },
  inicializacion: {
    termino: "Inicialización",
    def: "Desde dónde arranca un algoritmo que mejora de a pasos. En t-SNE y UMAP, la posición inicial de los puntos en el mapa.",
  },
};
