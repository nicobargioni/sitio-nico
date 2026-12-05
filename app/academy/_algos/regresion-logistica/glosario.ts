import type { Glosario } from "@/app/academy/_kit";

/** Términos propios de la lección de regresión logística (se suman al glosario base vía <LeccionRaiz glosario>). */
export const GLOSARIO: Glosario = {
  "regresion-logistica": {
    termino: "Regresión logística",
    def: "Un modelo que, en lugar de predecir un número cualquiera, predice la probabilidad de que algo sea sí. Pasa una recta por una curva en S.",
    ejemplo: "Probabilidad de que un mail sea spam, de que un cliente se dé de baja o de que un alumno apruebe.",
  },
  sigmoide: {
    termino: "Sigmoide",
    sigla: "σ(z) = 1 / (1 + e^(−z))",
    def: "La función con forma de S que convierte cualquier número en un valor entre 0 y 1. Números muy negativos dan casi 0; muy positivos, casi 1.",
    ejemplo: "σ(0) = 0,5; σ(2) ≈ 0,88; σ(−2) ≈ 0,12.",
  },
  chances: {
    termino: "Chances (odds)",
    def: "Cuántas veces más probable es que pase algo frente a que no pase: p / (1 − p).",
    ejemplo: "Una probabilidad de 80 % son chances de 4 a 1.",
  },
  logit: {
    termino: "Logit",
    def: "El logaritmo de las chances. Es la cuenta que endereza la curva S y la convierte en una recta.",
    ejemplo: "Con p = 0,5 las chances son 1 a 1 y el logit es 0.",
  },
  "log-loss": {
    termino: "Pérdida logarítmica (log-loss)",
    sigla: "también entropía cruzada binaria",
    def: "La forma de medir el error de una probabilidad: −log de la probabilidad que el modelo le dio a lo que de verdad pasó. Castiga muchísimo equivocarse muy seguro.",
    ejemplo: "Darle 90 % a lo que pasó cuesta 0,11; darle 1 % cuesta 4,6.",
  },
  convexa: {
    termino: "Función convexa",
    def: "Una función con forma de cuenco: tiene un solo fondo, así que bajando siempre llegás al mismo lugar.",
    ejemplo: "Una parábola que abre hacia arriba es convexa.",
  },
  "maxima-verosimilitud": {
    termino: "Máxima verosimilitud",
    def: "Elegir los parámetros que hacen más probables los datos que observaste. Para la logística, es lo mismo que minimizar la log-loss.",
  },
  lbfgs: {
    termino: "L-BFGS",
    sigla: "limited-memory Broyden–Fletcher–Goldfarb–Shanno",
    def: "Un método para bajar por la pérdida que, además de la pendiente, estima la curvatura del terreno. Llega al fondo en muchos menos pasos que el descenso de gradiente común.",
  },
  umbral: {
    termino: "Umbral",
    def: "La probabilidad a partir de la cual el modelo dice que sí. Por defecto 50 %, pero se elige según cuánto cuesta cada error.",
    ejemplo: "Un filtro de spam puede pedir 95 % para no mandar a la papelera un mail importante.",
  },
  "falso-positivo": {
    termino: "Falso positivo",
    def: "Cuando el modelo dice que sí y en realidad era no.",
    ejemplo: "Una alarma que suena sin que haya ladrón.",
  },
  "falso-negativo": {
    termino: "Falso negativo",
    def: "Cuando el modelo dice que no y en realidad era sí.",
    ejemplo: "Un test que da negativo a alguien que sí tiene la enfermedad.",
  },
  hiperplano: {
    termino: "Hiperplano",
    def: "La versión de una recta (en 2 variables) o de un plano (en 3) cuando hay muchas variables. Divide el espacio en dos lados.",
  },
  "ingenieria-de-variables": {
    termino: "Ingeniería de variables",
    def: "Crear columnas nuevas a partir de las que tenés para que el modelo pueda ver una forma que solo no ve.",
    ejemplo: "Agregar el cuadrado de la distancia al centro para que una frontera recta pase a ser un círculo.",
  },
  "separacion-perfecta": {
    termino: "Separación perfecta",
    def: "Cuando existe un corte que separa las dos clases sin ningún error. La logística sin freno empina la curva para siempre y los pesos crecen sin límite.",
  },
  calibracion: {
    termino: "Calibración",
    def: "Que las probabilidades del modelo coincidan con lo que pasa: de los casos a los que les da 70 %, cerca de 7 de cada 10 tienen que ser sí.",
  },
};
