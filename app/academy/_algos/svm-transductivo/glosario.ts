import type { Glosario } from "@/app/academy/_kit";

/** Términos propios de la lección de SVM transductivo (se suman al glosario base). */
export const GLOSARIO: Glosario = {
  svm: {
    termino: "SVM",
    def: "Máquina de vectores de soporte (SVM, por support vector machine): un clasificador que busca la frontera que separa las clases dejando la calle más ancha posible entre ellas.",
  },
  "svm-transductivo": {
    termino: "SVM transductivo",
    def: "Una SVM que además de las etiquetas mira los casos sin etiqueta y pide que ninguno quede adentro de la calle. Así la frontera pasa por zonas vacías.",
  },
  induccion: {
    termino: "Inducción",
    def: "Sacar de los ejemplos una regla general que sirva para cualquier caso futuro, y después aplicarla.",
  },
  transduccion: {
    termino: "Transducción",
    def: "Etiquetar justamente los casos que tenés a mano, sin construir una regla general para casos futuros.",
    ejemplo: "Etiquetar las 156 noticias de hoy, en lugar de un clasificador para las de mañana.",
  },
  breakeven: {
    termino: "Punto de equilibrio precisión-recall",
    def: "El valor en el que la precisión y el recall de un clasificador se igualan cuando movés su umbral. Un solo número para comparar clasificadores de texto.",
  },
  convexo: {
    termino: "Problema convexo",
    def: "Un problema de optimización con un solo valle: bajando siempre llegás al mejor punto. Si no es convexo, podés quedar atrapado en un valle que no es el más bajo.",
  },
  "baja-densidad": {
    termino: "Supuesto de baja densidad",
    def: "La idea de que la frontera entre clases pasa por una zona donde hay pocos datos.",
  },
  "supuesto-de-cluster": {
    termino: "Supuesto de cluster",
    def: "La idea de que los puntos de un mismo grupo compacto comparten clase, así que la frontera debería pasar por donde hay pocos puntos.",
  },
  kernel: {
    termino: "Kernel",
    def: "Una forma de medir parecido entre dos puntos que le permite a la SVM trazar fronteras curvas como si fueran rectas en un espacio con más columnas.",
  },
};
