import type { Glosario } from "@/app/academy/_kit";

/** Términos propios de la lección de DBSCAN (se suman al glosario base vía <LeccionRaiz glosario>). */
export const GLOSARIO: Glosario = {
  dbscan: {
    termino: "DBSCAN",
    sigla: "density-based spatial clustering of applications with noise",
    def: "Un algoritmo que arma grupos donde los puntos están amontonados y deja afuera, como ruido, los que quedan aislados.",
    ejemplo: "En un mapa de pedidos, encuentra los barrios con muchos pedidos sin que le digas cuántos son.",
  },
  densidad: {
    termino: "Densidad",
    def: "Cuántos puntos hay en un espacio de cierto tamaño. Alta densidad es muchos puntos apretados.",
    ejemplo: "20 pedidos en una cuadra es más denso que 20 pedidos en todo un barrio.",
  },
  epsilon: {
    termino: "Radio ε (épsilon)",
    sigla: "eps en sklearn",
    def: "El tamaño del círculo que DBSCAN dibuja alrededor de cada punto para contar a sus vecinos.",
    ejemplo: "Con ε = 700 metros, cuentan como vecinos los pedidos a 700 metros o menos.",
  },
  minpts: {
    termino: "minPts",
    sigla: "min_samples en sklearn",
    def: "La cantidad mínima de puntos (contando al propio punto) que tiene que haber dentro del círculo para decir que esa zona es densa.",
    ejemplo: "Con minPts = 5, un pedido con otros 4 a menos de ε ya está en zona densa.",
  },
  vecindario: {
    termino: "Vecindario ε",
    def: "Todos los puntos que caen dentro del círculo de radio ε alrededor de un punto, incluido él mismo.",
  },
  "punto-nucleo": {
    termino: "Punto núcleo",
    def: "Un punto que tiene al menos minPts puntos dentro de su círculo. Es el corazón de un grupo y el único que lo hace crecer.",
  },
  "punto-borde": {
    termino: "Punto de borde",
    def: "Un punto con pocos vecinos propios, pero que cae dentro del círculo de algún núcleo. Entra al grupo y no lo hace crecer.",
  },
  ruido: {
    termino: "Ruido",
    def: "Los puntos que no son núcleo ni están cerca de uno. DBSCAN no los mete en ningún grupo y les pone la etiqueta −1.",
    ejemplo: "Un pedido aislado en una zona donde casi nadie pide.",
  },
  "alcanzable-por-densidad": {
    termino: "Alcanzable por densidad",
    def: "Un punto es alcanzable desde otro si podés ir de uno al otro saltando de núcleo en núcleo, cada salto de largo ε o menos.",
    ejemplo: "Como pasar un mensaje de mano en mano: sólo pasa por quien tiene gente cerca.",
  },
  "conectado-por-densidad": {
    termino: "Conectado por densidad",
    def: "Dos puntos están conectados si los dos son alcanzables desde un mismo núcleo. Un grupo de DBSCAN es un conjunto de puntos conectados así.",
  },
  "k-means": {
    termino: "K-Means",
    def: "Un algoritmo que reparte los puntos en k grupos, cada uno alrededor de un centro, moviendo los centros hasta que queden en el medio de su grupo.",
  },
  centroide: {
    termino: "Centroide",
    def: "El punto promedio de un grupo: el promedio de cada coordenada.",
    ejemplo: "El centroide de (0, 0), (2, 0) y (1, 3) es (1, 1).",
  },
  "forma-convexa": {
    termino: "Forma convexa",
    def: "Una forma sin entradas: si unís dos puntos de adentro con una recta, la recta no sale de la forma. Un círculo es convexo; una medialuna, no.",
  },
  "media-luna": {
    termino: "Medias lunas",
    sigla: "make_moons en sklearn",
    def: "Un conjunto de prueba con dos arcos encastrados como dos medialunas. Sirve para ver qué algoritmos siguen formas curvas.",
  },
  "k-distancia": {
    termino: "k-distancia",
    def: "La distancia de un punto a su k-ésimo vecino más cercano. Es chica en zonas densas y grande en zonas vacías.",
    ejemplo: "Si tu cuarto pedido más cercano está a 400 metros, tu 4-distancia es 400 metros.",
  },
  "grafico-k-distancias": {
    termino: "Gráfico de k-distancias",
    def: "Las k-distancias de todos los puntos ordenadas de mayor a menor. Donde la curva se dobla está el ε que separa los grupos del ruido.",
  },
  codo: {
    termino: "Codo",
    def: "El punto donde una curva cambia de golpe de pendiente. Se usa como regla práctica para elegir un valor.",
  },
  "hdbscan": {
    termino: "HDBSCAN",
    def: "Una versión jerárquica de DBSCAN que prueba muchos ε a la vez y se queda con los grupos más estables. Maneja grupos de densidades distintas.",
  },
  optics: {
    termino: "OPTICS",
    def: "Un pariente de DBSCAN que ordena los puntos según su densidad y te deja ver, en un solo gráfico, qué grupos aparecen con cada ε.",
  },
  "maldicion-dimension": {
    termino: "Maldición de la dimensión",
    def: "Con muchas columnas, todos los puntos quedan casi a la misma distancia entre sí, y «cerca» y «lejos» dejan de distinguirse.",
  },
  estandarizar: {
    termino: "Estandarizar",
    sigla: "z-score · StandardScaler",
    def: "Pasar cada columna a una escala común: le restás su promedio y la dividís por su desvío estándar. Así todas pesan parecido en una distancia.",
  },
  "desvio-estandar": {
    termino: "Desvío estándar",
    def: "Cuánto se alejan, en promedio, los valores de una columna de su promedio. Mide la dispersión en las mismas unidades que los datos.",
  },
  "geiser": {
    termino: "Old Faithful",
    def: "Un géiser del parque Yellowstone, en Estados Unidos, famoso por lo regular de sus erupciones. Sus datos son un clásico de la estadística.",
  },
  "dataset-faithful": {
    termino: "Dataset faithful",
    def: "Una tabla de 272 erupciones del Old Faithful que viene con R: cuánto duró cada erupción y cuánto hubo que esperar a la siguiente, en minutos.",
  },
  bimodal: {
    termino: "Bimodal",
    def: "Una distribución con dos montañas: los valores se juntan alrededor de dos centros distintos.",
    ejemplo: "Las esperas del géiser se juntan cerca de 55 y cerca de 80 minutos.",
  },
  "busqueda-en-anchura": {
    termino: "Búsqueda en anchura",
    def: "Recorrer algo por capas: primero todo lo que está a un paso, después todo lo que está a dos, y así.",
  },
};
