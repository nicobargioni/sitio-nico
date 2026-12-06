import type { Glosario } from "@/app/academy/_kit";
import { GLOSARIO_ARBOLES } from "../_arboles-comun/glosario";

/** Términos de la lección de gradient boosting (más los comunes de la trilogía). */
export const GLOSARIO: Glosario = {
  ...GLOSARIO_ARBOLES,
  "gradient-boosting": {
    termino: "Gradient boosting",
    def: "Un ensamble de árboles chicos entrenados en fila: cada uno aprende los errores que dejaron los anteriores, y la predicción es la suma de todos.",
  },
  "aprendiz-debil": {
    termino: "Aprendiz débil",
    def: "Un modelo que acierta apenas un poco más que el azar. Solo no sirve de mucho; combinado con otros, sí.",
    ejemplo: "Un árbol de una sola pregunta.",
  },
  xgboost: {
    termino: "XGBoost",
    sigla: "eXtreme Gradient Boosting",
    def: "Una biblioteca de gradient boosting muy rápida y con regularización incorporada, creada por Tianqi Chen. Junto con LightGBM y CatBoost es de lo más usado con datos en tabla.",
  },
  "pseudo-residuo": {
    termino: "Pseudo-residuo",
    def: "Lo que aprende cada árbol en el gradient boosting: el gradiente de la pérdida con el signo cambiado. Con el error al cuadrado coincide con el residuo de siempre.",
  },
  "perdida-logistica": {
    termino: "Pérdida logística",
    sigla: "log loss",
    def: "La forma de medir el error al clasificar con probabilidades: castiga mucho decir «99 % seguro» y equivocarse.",
  },
  "parada-temprana": {
    termino: "Parada temprana",
    sigla: "early stopping",
    def: "Dejar de sumar árboles (o de entrenar) cuando el error en un conjunto de validación deja de bajar, antes de que el modelo empiece a memorizar.",
    ejemplo: "En scikit-learn: HistGradientBoostingRegressor(early_stopping=True).",
  },
  histograma: {
    termino: "Histograma",
    def: "Agrupar los valores de una columna en unos pocos rangos (por ejemplo 255) y contar cuántos casos caen en cada uno. Así el árbol prueba cortes entre rangos y no entre todos los valores.",
  },
};
