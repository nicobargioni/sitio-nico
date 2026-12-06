import type { Glosario } from "@/app/academy/_kit";

/** Términos propios de la lección de k vecinos más cercanos (se suman al glosario base vía <LeccionRaiz glosario>). */
export const GLOSARIO: Glosario = {
  knn: {
    termino: "K vecinos más cercanos",
    sigla: "KNN · k-nearest neighbors",
    def: "Para clasificar un caso nuevo, buscás los k casos conocidos más parecidos y elegís la respuesta que más se repite entre ellos.",
    ejemplo: "Si 4 de los 5 socios más parecidos renovaron, predecís que el nuevo también renueva.",
  },
  "voto-mayoritario": {
    termino: "Voto por mayoría",
    def: "Cada vecino vota por su clase y gana la que junta más votos.",
    ejemplo: "Con k = 5: 3 votos cian contra 2 coral, gana cian.",
  },
  "aprendizaje-perezoso": {
    termino: "Aprendizaje perezoso",
    def: "Un modelo que no resume nada al entrenar: guarda todos los ejemplos y hace el trabajo recién cuando le preguntás.",
    ejemplo: "Entrenar KNN es instantáneo; predecir es lo que tarda.",
  },
  "no-parametrico": {
    termino: "Método no paramétrico",
    def: "Un método que no supone de antemano la forma de los datos (una recta, una campana) y deja que los ejemplos mismos dibujen la respuesta.",
  },
  "diagrama-voronoi": {
    termino: "Diagrama de Voronoi",
    def: "La partición del plano en zonas, una por punto, donde cada zona tiene todo lo que queda más cerca de ese punto que de cualquier otro.",
    ejemplo: "Si cada farmacia fuera un punto, su zona sería el barrio para el que es la más cercana.",
  },
  "error-de-bayes": {
    termino: "Error de Bayes",
    def: "El error más chico que puede lograr cualquier regla, aun conociendo perfectamente cómo se generan los datos. Lo que queda es ruido que ninguna regla puede separar.",
    ejemplo: "Si dos grupos se pisan, en la zona compartida siempre vas a errar alguna vez.",
  },
  "distancia-euclidea": {
    termino: "Distancia euclídea",
    def: "La distancia en línea recta, la de la regla. Se calcula con Pitágoras: raíz de la suma de las diferencias al cuadrado.",
    ejemplo: "De (0, 0) a (3, 4) hay √(9 + 16) = 5.",
  },
  "distancia-manhattan": {
    termino: "Distancia Manhattan",
    def: "Medir la distancia como un taxi en una ciudad cuadriculada: sumando lo que te movés en cada dirección.",
    ejemplo: "De la esquina (1, 1) a la (4, 5) hay 3 + 4 = 7 cuadras.",
  },
  metrica: {
    termino: "Métrica de distancia",
    def: "La regla que elegís para medir qué tan lejos está un caso de otro. Cambiarla puede cambiar quiénes son los vecinos.",
  },
  accuracy: {
    termino: "Accuracy (exactitud)",
    def: "La proporción de predicciones correctas sobre el total.",
    ejemplo: "Si de 400 socios acertás 359, la accuracy es 89,75 %.",
  },
  estandarizar: {
    termino: "Estandarizar",
    sigla: "z-score · StandardScaler",
    def: "Pasar cada columna a una escala común: le restás su promedio y la dividís por su desvío estándar. Así todas pesan parecido en una distancia.",
    ejemplo: "Una edad de 57 con promedio 44 y desvío 13 queda en z = 1.",
  },
  "desvio-estandar": {
    termino: "Desvío estándar",
    def: "Cuánto se alejan, en promedio, los valores de una columna de su media. Está en las mismas unidades que la columna.",
    ejemplo: "Edades con desvío de 13 años: la mayoría cae a menos de 13 años del promedio.",
  },
  "maldicion-de-la-dimension": {
    termino: "Maldición de la dimensión",
    def: "Con muchas columnas, el espacio se vuelve tan grande que los puntos quedan todos lejos y a distancias parecidas, y la idea de «vecino» pierde sentido.",
    ejemplo: "Con 100 columnas al azar, el punto más lejano está apenas un tercio más lejos que el más cercano.",
  },
  "kd-tree": {
    termino: "Árbol KD",
    sigla: "KD-tree · k-dimensional tree",
    def: "Un índice que parte el espacio en cajas para no tener que comparar contra todos los puntos al buscar vecinos. Funciona bien con pocas columnas.",
  },
  "busqueda-aproximada": {
    termino: "Búsqueda aproximada de vecinos",
    sigla: "ANN · approximate nearest neighbors",
    def: "Encontrar vecinos muy cercanos, aunque quizás no los exactos, a cambio de buscar cientos de veces más rápido.",
  },
  "base-vectorial": {
    termino: "Base de datos vectorial",
    def: "Una base de datos que guarda listas de números (vectores) y responde «cuáles son los más parecidos a este». Por dentro hace búsqueda de vecinos.",
    ejemplo: "La usan los buscadores de documentos de los asistentes de IA.",
  },
  "leave-one-out": {
    termino: "Dejar uno afuera",
    sigla: "LOO · leave-one-out",
    def: "Medir un modelo prediciendo cada fila con todas las demás, una por vez, y contando cuántas veces acierta.",
    ejemplo: "Con 178 vinos se hacen 178 predicciones, cada una sin mirar al vino que se predice.",
  },
  cultivar: {
    termino: "Cultivar",
    def: "Una variedad de planta seleccionada y mantenida por el cultivo, como una cepa de uva.",
  },
};
