import type { Glosario } from "@/app/academy/_kit";

/** Términos propios del trío de semi-supervisado que usa esta lección (se suman al glosario base). */
export const GLOSARIO: Glosario = {
  supervisado: {
    termino: "Aprendizaje supervisado",
    def: "Entrenar un modelo con ejemplos que ya traen la respuesta correcta (la etiqueta) para que aprenda a darla en casos nuevos.",
    ejemplo: "Mil placas, cada una con el diagnóstico de una médica.",
  },
  "semi-supervisado": {
    termino: "Aprendizaje semi-supervisado",
    def: "Entrenar con unos pocos ejemplos etiquetados y muchos sin etiqueta, usando la forma de los segundos para extender lo que dicen los primeros.",
    ejemplo: "6 placas revisadas por la médica y 194 que nadie miró.",
  },
  "dato-sin-etiqueta": {
    termino: "Dato sin etiqueta",
    def: "Un caso del que tenés las medidas pero no la respuesta. En scikit-learn se marca con −1 en la columna de la etiqueta.",
    ejemplo: "Una reseña que nadie leyó para decir si es positiva o negativa.",
  },
  desambiguacion: {
    termino: "Desambiguación",
    def: "Decidir cuál de los significados posibles de una palabra es el que se usa en una oración concreta.",
    ejemplo: "«Banco» de plaza o banco de dinero.",
  },
  colocacion: {
    termino: "Colocación",
    def: "Una palabra que suele aparecer junto a otra. Las colocaciones dan pistas del sentido.",
    ejemplo: "«Manufacturing plant» casi siempre es una fábrica.",
  },
  confianza: {
    termino: "Confianza",
    def: "Qué tan seguro está el modelo de su respuesta, como un número entre 0 y 1. No es lo mismo que acertar: un modelo puede estar muy seguro y equivocado.",
  },
  umbral: {
    termino: "Umbral de confianza",
    def: "La confianza mínima que tiene que tener una predicción para aceptarla como pseudoetiqueta.",
    ejemplo: "Con umbral 0,9, sólo entran las respuestas de las que el modelo está 90 % seguro o más.",
  },
  autoentrenamiento: {
    termino: "Autoentrenamiento",
    def: "Entrenar, predecir los casos sin etiqueta, quedarte con las respuestas más seguras como si fueran etiquetas y volver a entrenar, en rondas. En inglés, self-training.",
  },
  pseudoetiqueta: {
    termino: "Pseudoetiqueta",
    def: "Una etiqueta que puso el modelo, no una persona, y que se usa para seguir entrenando como si fuera verdadera.",
  },
  "ventana-de-parzen": {
    termino: "Ventanas de Parzen",
    def: "Un clasificador donde cada ejemplo etiquetado vota por su clase con un peso que cae como una campana a medida que te alejás de él.",
    ejemplo: "Una placa a 0,1 de distancia pesa casi 1; una a 1 de distancia, casi nada.",
  },
  "sesgo-de-confirmacion": {
    termino: "Sesgo de confirmación",
    def: "Cuando el modelo entrena con sus propios errores, se vuelve más seguro de ellos y los repite en los vecinos.",
    ejemplo: "Una pseudoetiqueta mal en una punta termina pintando media medialuna del color equivocado.",
  },
  "supuesto-de-cluster": {
    termino: "Supuesto de cluster",
    def: "La idea de que los puntos que forman un mismo grupo compacto tienen la misma clase, así que la frontera debería pasar por donde hay pocos puntos.",
  },
  "load-digits": {
    termino: "load_digits",
    def: "Un dataset que viene con scikit-learn: 1797 dígitos escritos a mano, cada uno una imagen de 8 × 8 con grises de 0 a 16.",
  },
};
