/**
 * Catálogo de Academy: paradigmas de machine learning clásico y sus algoritmos.
 * `ready: true` = tiene página interactiva propia (registrada con una línea en app/academy/_algos/lecciones.ts; la integra el integrador, ver ACADEMY-FORMATO.md).
 * Los que están en false se listan como "en preparación" y no generan ruta.
 */

export type Algo = {
  slug: string;
  name: string;
  /** Una línea: qué hace, en lenguaje común. */
  short: string;
  /** La pregunta concreta que responde. */
  question: string;
  ready: boolean;
};

export type Paradigm = {
  slug: string;
  name: string;
  tagline: string;
  /** Explicación de 2-3 frases para la página del paradigma. */
  intro: string;
  /** Analogía cotidiana. */
  analogy: string;
  color: "cyan" | "coral" | "violet" | "emerald";
  algos: Algo[];
};

export const paradigms: Paradigm[] = [
  {
    slug: "supervisado",
    name: "Aprendizaje supervisado",
    tagline: "Aprender de ejemplos que ya traen la respuesta.",
    intro:
      "Le das al algoritmo una tabla donde cada fila ya tiene la respuesta correcta (el precio de la casa, si el cliente se fue) y aprende a reproducirla para casos nuevos. Si la respuesta es un número, es regresión. Si es una categoría, es clasificación.",
    analogy: "Como estudiar con un libro de ejercicios resueltos: mirás muchos ejemplos con su solución hasta que podés resolver uno nuevo solo.",
    color: "cyan",
    algos: [
      { slug: "regresion-lineal", name: "Regresión lineal", short: "La recta que mejor pasa entre los puntos.", question: "¿Cuánto va a valer?", ready: true },
      { slug: "regresion-logistica", name: "Regresión logística", short: "Una probabilidad entre 0 y 1, cortada en un umbral.", question: "¿Sí o no?", ready: false },
      { slug: "knn", name: "K vecinos más cercanos", short: "Mirá a los k casos más parecidos y votá.", question: "¿A quién se parece?", ready: false },
      { slug: "arboles-de-decision", name: "Árboles de decisión", short: "Una cadena de preguntas de sí o no.", question: "¿Qué reglas separan los casos?", ready: false },
      { slug: "random-forest", name: "Random forest", short: "Cientos de árboles distintos votando.", question: "¿Qué dice la mayoría?", ready: false },
      { slug: "gradient-boosting", name: "Gradient boosting (XGBoost)", short: "Árboles en fila: cada uno corrige al anterior.", question: "¿Dónde se equivocó el modelo anterior?", ready: false },
      { slug: "svm", name: "Máquinas de vectores de soporte", short: "La frontera con el margen más ancho posible.", question: "¿Dónde trazo la línea más segura?", ready: false },
      { slug: "naive-bayes", name: "Naive Bayes", short: "Probabilidades combinadas, asumiendo independencia.", question: "¿Qué es más probable dada la evidencia?", ready: false },
      { slug: "perceptron-multicapa", name: "Perceptrón multicapa", short: "Capas de neuronas simples que aprenden formas curvas.", question: "¿Y si la frontera no es recta?", ready: false },
    ],
  },
  {
    slug: "no-supervisado",
    name: "Aprendizaje no supervisado",
    tagline: "Encontrar estructura cuando nadie te dio la respuesta.",
    intro:
      "Los datos no traen etiqueta. El algoritmo busca por su cuenta grupos de casos parecidos, una forma más simple de representar muchas columnas, o casos que no encajan con el resto.",
    analogy: "Como ordenar una caja de fotos viejas sin saber quién es quién: las agrupás por parecido hasta que aparecen las familias.",
    color: "coral",
    algos: [
      { slug: "k-means", name: "K-Means", short: "k centros que se mueven hasta quedar en el medio de su grupo.", question: "¿Qué grupos hay?", ready: false },
      { slug: "clustering-jerarquico", name: "Clustering jerárquico", short: "Unir de a pares hasta formar un árbol de grupos.", question: "¿Cómo se anidan los grupos?", ready: false },
      { slug: "dbscan", name: "DBSCAN", short: "Grupos por densidad, con forma libre y detección de ruido.", question: "¿Dónde se amontonan los puntos?", ready: false },
      { slug: "mezclas-gaussianas", name: "Mezclas gaussianas", short: "Grupos como campanas que se superponen.", question: "¿Con qué probabilidad es de cada grupo?", ready: false },
      { slug: "pca", name: "PCA", short: "Rotar los datos para quedarte con las direcciones que más varían.", question: "¿Cómo resumo 50 columnas en 2?", ready: false },
      { slug: "t-sne-umap", name: "t-SNE y UMAP", short: "Mapas 2D que respetan quién es vecino de quién.", question: "¿Cómo dibujo datos de muchas dimensiones?", ready: false },
      { slug: "isolation-forest", name: "Isolation Forest", short: "Lo raro se aísla con pocos cortes.", question: "¿Qué caso no encaja?", ready: false },
      { slug: "reglas-de-asociacion", name: "Reglas de asociación (Apriori)", short: "Qué cosas aparecen juntas más de lo esperable.", question: "¿Quién compra pan, compra también…?", ready: false },
    ],
  },
  {
    slug: "semi-supervisado",
    name: "Aprendizaje semi-supervisado",
    tagline: "Pocas etiquetas, muchos datos: aprovechar los dos.",
    intro:
      "Etiquetar cuesta caro (un médico revisando placas, una persona leyendo reseñas). El semi-supervisado entrena con un puñado de casos etiquetados y usa la forma de todos los demás para extender esas etiquetas.",
    analogy: "Como aprender un idioma con un diccionario chico y muchas películas sin subtítulos: lo poco que sabés te ayuda a deducir el resto por contexto.",
    color: "violet",
    algos: [
      { slug: "autoentrenamiento", name: "Autoentrenamiento", short: "El modelo etiqueta lo que tiene claro y se reentrena con eso.", question: "¿Puedo confiar en mis propias predicciones?", ready: false },
      { slug: "propagacion-de-etiquetas", name: "Propagación de etiquetas", short: "Las etiquetas se contagian a los vecinos por un grafo.", question: "¿Qué etiqueta tienen mis vecinos?", ready: false },
      { slug: "svm-transductivo", name: "SVM transductivo", short: "La frontera que además evita cortar zonas densas sin etiquetar.", question: "¿Por dónde pasa la frontera si miro todos los datos?", ready: false },
    ],
  },
  {
    slug: "refuerzo",
    name: "Aprendizaje por refuerzo",
    tagline: "Aprender probando, con premios y castigos.",
    intro:
      "No hay tabla con respuestas. Un agente toma decisiones en un entorno, recibe una recompensa (o un castigo) y ajusta su estrategia para juntar la mayor recompensa posible a largo plazo.",
    analogy: "Como aprender a andar en bicicleta: nadie te da la fórmula, probás, te caés, y cada intento corrige al siguiente.",
    color: "emerald",
    algos: [
      { slug: "bandidos-multibrazo", name: "Bandidos multibrazo", short: "Explorar opciones nuevas o explotar la mejor conocida.", question: "¿Pruebo algo nuevo o voy a lo seguro?", ready: false },
      { slug: "iteracion-de-valor", name: "Iteración de valor", short: "Calcular cuánto vale cada estado si conozco las reglas del juego.", question: "¿Cuánto vale estar acá?", ready: false },
      { slug: "q-learning", name: "Q-Learning", short: "Una tabla de cuánto conviene cada acción, aprendida a prueba y error.", question: "¿Qué hago en esta situación?", ready: false },
      { slug: "sarsa", name: "SARSA", short: "Como Q-Learning, pero aprende de lo que realmente hace.", question: "¿Y si explorar tiene costo?", ready: false },
    ],
  },
];

export function getParadigm(slug: string) {
  return paradigms.find((p) => p.slug === slug);
}

export function getAlgo(paradigm: string, algo: string) {
  const p = getParadigm(paradigm);
  const a = p?.algos.find((x) => x.slug === algo);
  return p && a ? { paradigm: p, algo: a } : undefined;
}

export const colorVar: Record<Paradigm["color"], string> = {
  cyan: "#0891b2",
  coral: "#f0521f",
  violet: "#7c3aed",
  emerald: "#059669",
};
