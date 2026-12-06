import type { Glosario } from "@/app/academy/_kit";

/** Términos que comparten las tres lecciones de árboles (cada una suma los suyos encima). */
export const GLOSARIO_ARBOLES: Glosario = {
  nodo: {
    termino: "Nodo",
    def: "Cada punto del árbol donde se hace una pregunta. Los casos entran por arriba y, según la respuesta, siguen por una rama o por la otra.",
  },
  raiz: {
    termino: "Raíz",
    def: "El primer nodo del árbol, el de arriba de todo. Su pregunta es la que más ordena los datos de entrada.",
  },
  hoja: {
    termino: "Hoja",
    def: "Un final del árbol: ahí ya no hay más preguntas y sale la respuesta.",
    ejemplo: "«Renueva con 93 % de probabilidad» o «vende unos 80 kilos».",
  },
  umbral: {
    termino: "Umbral",
    def: "El número de corte de una pregunta. De un lado quedan los casos con valor menor o igual y del otro, los mayores.",
    ejemplo: "En «¿visitas ≤ 5,5?», el umbral es 5,5.",
  },
  impureza: {
    termino: "Impureza",
    def: "Qué tan mezcladas están las clases en un grupo. Un grupo donde todos son iguales tiene impureza cero.",
  },
  gini: {
    termino: "Índice de Gini",
    def: "Una medida de impureza: la probabilidad de que dos casos sacados al azar del grupo sean de clases distintas. Va de 0 (grupo puro) a 0,5 (mitad y mitad, con dos clases).",
  },
  entropia: {
    termino: "Entropía",
    def: "Otra medida de impureza, que viene de la teoría de la información: cuántas preguntas de sí o no harían falta, en promedio, para adivinar la clase de un caso del grupo. Va de 0 a 1 con dos clases.",
  },
  "profundidad-maxima": {
    termino: "Profundidad máxima",
    sigla: "max_depth",
    def: "Cuántas preguntas seguidas puede hacer el árbol como mucho, desde la raíz hasta una hoja. Es el freno más usado contra el sobreajuste.",
  },
  exactitud: {
    termino: "Exactitud",
    sigla: "accuracy",
    def: "El porcentaje de casos que el modelo clasifica bien. Engaña cuando una clase es mucho más común que la otra.",
    ejemplo: "Si el 95 % de los mails no es spam, decir siempre «no es spam» da 95 % de exactitud sin servir para nada.",
  },
  "arbol-de-regresion": {
    termino: "Árbol de regresión",
    def: "Un árbol de decisión que predice un número: cada hoja devuelve el promedio de los casos de entrenamiento que cayeron en ella.",
  },
  extrapolar: {
    termino: "Extrapolar",
    def: "Predecir para valores fuera del rango que el modelo vio al entrenar. Los árboles no pueden: más allá del último dato, repiten la respuesta de la hoja del borde.",
  },
  bootstrap: {
    termino: "Bootstrap",
    def: "Armar una muestra nueva del mismo tamaño sacando casos al azar de los datos originales con reposición: algunos salen repetidos y otros no salen.",
    ejemplo: "Bradley Efron lo propuso en 1979 para medir la incertidumbre de una estimación sin fórmulas.",
  },
  "datos-tabulares": {
    termino: "Datos tabulares",
    def: "Datos en forma de tabla: una fila por caso y una columna por variable, con mezcla de números y categorías. Lo que sale de un Excel o de una base de datos.",
  },
  interaccion: {
    termino: "Interacción",
    def: "Cuando el efecto de una variable depende del valor de otra.",
    ejemplo: "Una promo nocturna que sólo funciona con los clientes jóvenes: la hora importa distinto según la edad.",
  },
  "clase-mayoritaria": {
    termino: "Clase mayoritaria",
    def: "La categoría más común entre los casos de un grupo. Es lo que responde una hoja de un árbol de clasificación.",
  },
  "varianza-alta": {
    termino: "Varianza alta",
    def: "Cuando un modelo cambia mucho si le cambiás un poco los datos de entrenamiento. Sus predicciones dependen demasiado de la muestra que le tocó.",
  },
  tocon: {
    termino: "Tocón",
    sigla: "stump",
    def: "Un árbol de una sola pregunta: una raíz y dos hojas. Solo es débil, pero sirve como pieza de un ensamble.",
  },
};
