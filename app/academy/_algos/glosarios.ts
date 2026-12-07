import type { Glosario } from "@/app/academy/_kit";
import { GLOSARIO as arbolesDeDecision } from "./arboles-de-decision/glosario";
import { GLOSARIO as clusteringJerarquico } from "./clustering-jerarquico/glosario";
import { GLOSARIO as dbscan } from "./dbscan/glosario";
import { GLOSARIO as gradientBoosting } from "./gradient-boosting/glosario";
import { GLOSARIO as isolationForest } from "./isolation-forest/glosario";
import { GLOSARIO as kMeans } from "./k-means/glosario";
import { GLOSARIO as knn } from "./knn/glosario";
import { GLOSARIO as mezclasGaussianas } from "./mezclas-gaussianas/glosario";
import { GLOSARIO as naiveBayes } from "./naive-bayes/glosario";
import { GLOSARIO as perceptronMulticapa } from "./perceptron-multicapa/glosario";
import { GLOSARIO as randomForest } from "./random-forest/glosario";
import { GLOSARIO as reglasDeAsociacion } from "./reglas-de-asociacion/glosario";
import { GLOSARIO as regresionLineal } from "./regresion-lineal/glosario";
import { GLOSARIO as regresionLogistica } from "./regresion-logistica/glosario";
import { GLOSARIO as svm } from "./svm/glosario";
import { GLOSARIO as pca } from "./pca/glosario";
import { GLOSARIO as tSneUmap } from "./t-sne-umap/glosario";
import { GLOSARIO as seriesTemporales } from "./series-temporales/glosario";
import { GLOSARIO as anomaliasEnSeries } from "./anomalias-en-series/glosario";
import { GLOSARIO as bandidosMultibrazo } from "./bandidos-multibrazo/glosario";
import { GLOSARIO as iteracionDeValor } from "./iteracion-de-valor/glosario";
import { GLOSARIO as qLearning } from "./q-learning/glosario";
import { GLOSARIO as sarsa } from "./sarsa/glosario";
import { GLOSARIO as recomendacion } from "./recomendacion/glosario";
import { GLOSARIO as pagerank } from "./pagerank/glosario";
import { GLOSARIO as impactoCausal } from "./impacto-causal/glosario";
import { GLOSARIO as clientes } from "./clientes/glosario";
import { GLOSARIO as autoentrenamiento } from "./autoentrenamiento/glosario";
import { GLOSARIO as propagacionDeEtiquetas } from "./propagacion-de-etiquetas/glosario";
import { GLOSARIO as svmTransductivo } from "./svm-transductivo/glosario";

/**
 * Glosarios propios de cada lección, para el índice de /academy/conceptos.
 * Lo actualiza el INTEGRADOR junto con `lecciones.ts`: un import y una línea por lección (clave = slug de la carpeta).
 * Si te olvidás, el build avisa por consola qué lección tiene glosario y no está acá.
 */
export const GLOSARIOS_LECCIONES: Record<string, Glosario> = {
  "regresion-lineal": regresionLineal,
  "regresion-logistica": regresionLogistica,
  knn,
  "arboles-de-decision": arbolesDeDecision,
  "random-forest": randomForest,
  "gradient-boosting": gradientBoosting,
  svm,
  "naive-bayes": naiveBayes,
  "perceptron-multicapa": perceptronMulticapa,
  "k-means": kMeans,
  "clustering-jerarquico": clusteringJerarquico,
  dbscan,
  "mezclas-gaussianas": mezclasGaussianas,
  "isolation-forest": isolationForest,
  "reglas-de-asociacion": reglasDeAsociacion,
  pca,
  "t-sne-umap": tSneUmap,
  "series-temporales": seriesTemporales,
  "anomalias-en-series": anomaliasEnSeries,
  "bandidos-multibrazo": bandidosMultibrazo,
  "iteracion-de-valor": iteracionDeValor,
  "q-learning": qLearning,
  sarsa,
  recomendacion,
  pagerank,
  "impacto-causal": impactoCausal,
  clientes,
  autoentrenamiento,
  "propagacion-de-etiquetas": propagacionDeEtiquetas,
  "svm-transductivo": svmTransductivo,
};
