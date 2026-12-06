import type { Glosario } from "@/app/academy/_kit";
import { GLOSARIO_ARBOLES } from "../_arboles-comun/glosario";

/** Términos de la lección de random forest (más los comunes de la trilogía). */
export const GLOSARIO: Glosario = {
  ...GLOSARIO_ARBOLES,
  "random-forest": {
    termino: "Random forest",
    sigla: "bosque aleatorio",
    def: "Un ensamble de muchos árboles de decisión, cada uno entrenado con un sorteo de las filas y mirando columnas sorteadas en cada corte. La respuesta es el promedio de todos.",
  },
  mediana: {
    termino: "Mediana",
    def: "El valor del medio cuando ordenás todos los datos de menor a mayor. A diferencia del promedio, no se mueve por unos pocos valores extremos.",
    ejemplo: "De 3, 5 y 100, la mediana es 5 y el promedio 36.",
  },
  bagging: {
    termino: "Bagging",
    sigla: "bootstrap aggregating",
    def: "Entrenar el mismo modelo muchas veces, cada una con un sorteo bootstrap distinto de los datos, y promediar las respuestas. Lo propuso Leo Breiman en 1996.",
  },
  "fuera-de-la-bolsa": {
    termino: "Fuera de la bolsa",
    sigla: "OOB · out of bag",
    def: "Los casos que no salieron en el sorteo de un árbol. Como ese árbol no los vio, sirven para medirlo sin separar un conjunto de test.",
    ejemplo: "En scikit-learn: RandomForestClassifier(oob_score=True).",
  },
  "max-features": {
    termino: "max_features",
    def: "Cuántas columnas sortea el árbol para elegir cada corte. Menos columnas hacen árboles más distintos entre sí y más flojos de a uno.",
    ejemplo: "Con 16 columnas y max_features=\"sqrt\", cada corte elige entre 4.",
  },
  "importancia-mdi": {
    termino: "Importancia por caída de impureza",
    sigla: "MDI · mean decrease in impurity",
    def: "Cuánto bajó la impureza cada columna, sumando todos sus cortes en todos los árboles. Es rápida, pero infla las columnas con muchos valores distintos.",
  },
  "importancia-permutacion": {
    termino: "Importancia por permutación",
    def: "Mezclar al azar los valores de una columna en los datos de test y medir cuánto empeora el modelo. Si no empeora, el modelo no la necesitaba.",
  },
};
