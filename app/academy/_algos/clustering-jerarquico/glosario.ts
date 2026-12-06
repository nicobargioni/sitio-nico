import type { Glosario } from "@/app/academy/_kit";

/** Términos propios de la lección de clustering jerárquico (se suman al glosario base vía <LeccionRaiz glosario>). */
export const GLOSARIO: Glosario = {
  "clustering-jerarquico": {
    termino: "Clustering jerárquico",
    def: "Agrupar armando un árbol de parecidos: desde cada caso solo hasta todos juntos. De ese árbol salen grupos anidados para cualquier cantidad que elijas.",
    ejemplo: "Las secciones de una carta de helados, que se pueden partir en 2, 3 o 4 sin rehacer nada.",
  },
  aglomerativo: {
    termino: "Clustering aglomerativo",
    def: "La versión que arranca con cada caso como un grupo y va uniendo de a dos los grupos más cercanos hasta que queda uno.",
  },
  divisivo: {
    termino: "Clustering divisivo",
    def: "La versión al revés: arranca con todo en un grupo y lo va partiendo. Es menos usada porque hay muchas más formas de partir que de unir.",
  },
  dendrograma: {
    termino: "Dendrograma",
    def: "El árbol que dibuja las uniones: cada rama junta dos grupos y su largo marca a qué distancia se unieron.",
    ejemplo: "Como un árbol genealógico, donde las ramas cortas unen a los parientes más cercanos.",
  },
  "distancia-euclidea": {
    termino: "Distancia euclídea",
    def: "La distancia en línea recta, la de la regla. Se calcula con Pitágoras: raíz de la suma de las diferencias al cuadrado.",
    ejemplo: "De (0, 0) a (3, 4) hay √(9 + 16) = 5.",
  },
  "coeficiente-de-coincidencia": {
    termino: "Coeficiente de coincidencia",
    def: "La proporción de rasgos en los que dos casos dan la misma respuesta (los dos sí o los dos no).",
    ejemplo: "Pato y pingüino coinciden en 7 de 8 rasgos: 0,875.",
  },
  "taxonomia-numerica": {
    termino: "Taxonomía numérica",
    def: "Clasificar seres vivos midiendo y contando muchos rasgos con el mismo peso, en lugar de elegir a ojo unos pocos rasgos importantes.",
  },
  enlace: {
    termino: "Enlace (linkage)",
    def: "La regla que define la distancia entre dos grupos a partir de las distancias entre sus puntos. Cambiarla cambia el árbol.",
  },
  "enlace-simple": {
    termino: "Enlace simple",
    sigla: "single linkage",
    def: "La distancia entre dos grupos es la del par de puntos más cercano entre ellos.",
    ejemplo: "Dos barrios están «cerca» si hay al menos una casa de cada uno pegada a la otra.",
  },
  "enlace-completo": {
    termino: "Enlace completo",
    sigla: "complete linkage",
    def: "La distancia entre dos grupos es la del par de puntos más lejano entre ellos.",
  },
  "enlace-promedio": {
    termino: "Enlace promedio",
    sigla: "average linkage · UPGMA",
    def: "La distancia entre dos grupos es el promedio de las distancias entre todos los pares de puntos, uno de cada grupo.",
  },
  ward: {
    termino: "Método de Ward",
    def: "Une el par de grupos que menos aumenta la suma de cuadrados dentro de los grupos. Tiende a formar grupos compactos y de tamaño parecido.",
  },
  "suma-de-cuadrados": {
    termino: "Suma de cuadrados dentro de los grupos",
    def: "Para cada punto, la distancia a su centro de grupo elevada al cuadrado, y todo sumado. Cuanto más chica, más apretados están los grupos.",
  },
  centroide: {
    termino: "Centroide",
    def: "El punto promedio de un grupo: el promedio de cada columna.",
    ejemplo: "El centroide de (1, 2) y (3, 4) es (2, 3).",
  },
  "efecto-cadena": {
    termino: "Efecto cadena",
    def: "Cuando el enlace simple une dos grupos distintos porque hay una fila de puntos sueltos que hace de puente entre ellos.",
  },
  salto: {
    termino: "Salto en el dendrograma",
    def: "La diferencia de altura entre dos uniones seguidas. Un salto grande sugiere un buen lugar para cortar el árbol.",
  },
  "umbral-de-distancia": {
    termino: "Umbral de distancia",
    sigla: "distance_threshold",
    def: "La altura a la que cortás el dendrograma: las uniones por encima de ese valor no se hacen.",
  },
  "matriz-de-distancias": {
    termino: "Matriz de distancias",
    def: "Una tabla con la distancia entre cada par de casos. Con n casos tiene n·(n − 1)/2 valores distintos.",
    ejemplo: "Con 4 casos: 6 distancias. Con 1000: casi medio millón.",
  },
  "complejidad-cuadratica": {
    termino: "Complejidad cuadrática",
    sigla: "O(n²)",
    def: "Cuando el costo crece con el cuadrado de la cantidad de datos: el doble de filas, cuatro veces más memoria o tiempo.",
  },
  voraz: {
    termino: "Algoritmo voraz",
    sigla: "greedy",
    def: "Un algoritmo que en cada paso toma la mejor decisión del momento y nunca vuelve atrás, aunque eso le cueste después.",
  },
  "variable-binaria": {
    termino: "Variable binaria",
    def: "Una columna que sólo vale 0 o 1: sí o no.",
    ejemplo: "¿Tiene plumas? 1 para el pato, 0 para el león.",
  },
  ari: {
    termino: "Índice de Rand ajustado",
    sigla: "ARI · adjusted Rand index",
    def: "Mide cuánto se parecen dos formas de agrupar los mismos casos, mirando cada par: si los dos los ponen juntos o los dos separados. Vale 1 si coinciden del todo y cerca de 0 si el parecido es el del azar.",
  },
  "k-means": {
    termino: "K-Means",
    def: "Un método de clustering que elige k centros y los mueve hasta que cada uno queda en el medio de los puntos que tiene más cerca. Hay que decirle k de entrada.",
  },
  dbscan: {
    termino: "DBSCAN",
    def: "Un método de clustering que arma grupos donde los puntos están amontonados y marca como ruido a los que quedan sueltos. Encuentra grupos de cualquier forma.",
  },
};
