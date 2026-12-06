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
  color: "cyan" | "coral" | "violet" | "emerald" | "amber";
  /** "paradigma" = uno de los cuatro tipos de aprendizaje; "problema" = modelos aplicados organizados por problema. */
  kind?: "paradigma" | "problema";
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
      { slug: "regresion-logistica", name: "Regresión logística", short: "Una probabilidad entre 0 y 1, cortada en un umbral.", question: "¿Sí o no?", ready: true },
      { slug: "knn", name: "K vecinos más cercanos", short: "Mirá a los k casos más parecidos y votá.", question: "¿A quién se parece?", ready: true },
      { slug: "arboles-de-decision", name: "Árboles de decisión", short: "Una cadena de preguntas de sí o no.", question: "¿Qué reglas separan los casos?", ready: true },
      { slug: "random-forest", name: "Random forest", short: "Cientos de árboles distintos votando.", question: "¿Qué dice la mayoría?", ready: true },
      { slug: "gradient-boosting", name: "Gradient boosting (XGBoost)", short: "Árboles en fila: cada uno corrige al anterior.", question: "¿Dónde se equivocó el modelo anterior?", ready: true },
      { slug: "svm", name: "Máquinas de vectores de soporte", short: "La frontera con el margen más ancho posible.", question: "¿Dónde trazo la línea más segura?", ready: true },
      { slug: "naive-bayes", name: "Naive Bayes", short: "Probabilidades combinadas, asumiendo independencia.", question: "¿Qué es más probable dada la evidencia?", ready: true },
      { slug: "perceptron-multicapa", name: "Perceptrón multicapa", short: "Capas de neuronas simples que aprenden formas curvas.", question: "¿Y si la frontera no es recta?", ready: true },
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
      { slug: "k-means", name: "K-Means", short: "k centros que se mueven hasta quedar en el medio de su grupo.", question: "¿Qué grupos hay?", ready: true },
      { slug: "clustering-jerarquico", name: "Clustering jerárquico", short: "Unir de a pares hasta formar un árbol de grupos.", question: "¿Cómo se anidan los grupos?", ready: true },
      { slug: "dbscan", name: "DBSCAN", short: "Grupos por densidad, con forma libre y detección de ruido.", question: "¿Dónde se amontonan los puntos?", ready: true },
      { slug: "mezclas-gaussianas", name: "Mezclas gaussianas", short: "Grupos como campanas que se superponen.", question: "¿Con qué probabilidad es de cada grupo?", ready: true },
      { slug: "pca", name: "PCA", short: "Rotar los datos para quedarte con las direcciones que más varían.", question: "¿Cómo resumo 50 columnas en 2?", ready: false },
      { slug: "t-sne-umap", name: "t-SNE y UMAP", short: "Mapas 2D que respetan quién es vecino de quién.", question: "¿Cómo dibujo datos de muchas dimensiones?", ready: false },
      { slug: "isolation-forest", name: "Isolation Forest", short: "Lo raro se aísla con pocos cortes.", question: "¿Qué caso no encaja?", ready: true },
      { slug: "reglas-de-asociacion", name: "Reglas de asociación (Apriori)", short: "Qué cosas aparecen juntas más de lo esperable.", question: "¿Quién compra pan, compra también…?", ready: true },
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
  {
    slug: "modelos-por-problema",
    name: "Modelos por problema",
    kind: "problema",
    tagline: "Pronosticar, recomendar, medir impacto: los problemas que aparecen en un negocio real.",
    intro:
      "Acá no hay algoritmos nuevos. Hay problemas con una forma particular (el tiempo, la relación entre usuarios y productos, la pregunta por la causa) que usan los algoritmos clásicos con ajustes propios y se evalúan distinto. Son los que más aparecen en medios, ecommerce y marketing.",
    analogy: "Como pasar de aprender herramientas a armar muebles: el martillo y el serrucho son los mismos, lo que cambia es el plano.",
    color: "amber",
    algos: [
      { slug: "series-temporales", name: "Series temporales y pronóstico", short: "Predecir el próximo valor de algo que cambia con el tiempo: ventas, tráfico, demanda.", question: "¿Cuánto vamos a vender el mes que viene?", ready: false },
      { slug: "anomalias-en-series", name: "Anomalías en series", short: "Separar tendencia, estacionalidad y lo raro para saber cuándo preocuparse.", question: "¿Esta caída es normal o es un problema?", ready: false },
      { slug: "impacto-causal", name: "Impacto causal y tests A/B", short: "Medir si un cambio funcionó o si fue la temporada.", question: "¿Funcionó el cambio o fue casualidad?", ready: false },
      { slug: "clientes", name: "Clientes: abandono, supervivencia y valor", short: "Quién se va a ir, cuándo, y cuánto vale cada cliente en total.", question: "¿A quién conviene retener?", ready: false },
      { slug: "recomendacion", name: "Sistemas de recomendación", short: "Sugerir lo próximo a partir de lo que hicieron vos y gente parecida.", question: "¿Qué le muestro a esta persona?", ready: false },
      { slug: "pagerank", name: "Grafos y PageRank", short: "La importancia de una página según quién la enlaza.", question: "¿Qué página importa más?", ready: false },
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
  amber: "#d97706",
};
