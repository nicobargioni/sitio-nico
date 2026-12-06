import type { Glosario } from "@/app/academy/_kit";

/** Términos propios de la lección de Isolation Forest (se suman al glosario base vía <LeccionRaiz glosario>). */
export const GLOSARIO: Glosario = {
  anomalia: {
    termino: "Anomalía",
    def: "Un caso que no se parece al resto de los datos. Puede ser un error, un fraude o algo nuevo que vale la pena mirar.",
    ejemplo: "Una compra de $ 90.000 a las 3 de la mañana en una cuenta que gasta $ 10.000 al mediodía.",
  },
  "deteccion-de-anomalias": {
    termino: "Detección de anomalías",
    def: "La tarea de encontrar los casos raros dentro de muchos casos normales, casi siempre sin una lista previa de cuáles son raros.",
  },
  "no-supervisado": {
    termino: "Aprendizaje no supervisado",
    def: "Aprender de datos que no traen la respuesta. Nadie le dice al algoritmo cuáles compras eran fraude: tiene que encontrar la estructura solo.",
  },
  fraude: {
    termino: "Fraude",
    def: "Una operación hecha para engañar, como usar una tarjeta robada. Es raro, cambia de forma y casi nunca viene etiquetado a tiempo.",
  },
  aislar: {
    termino: "Aislar",
    def: "Separar un punto de todos los demás con cortes, hasta que quede solo en su pedazo del plano.",
  },
  "corte-aleatorio": {
    termino: "Corte al azar",
    def: "Elegir una columna al azar y un valor al azar entre su mínimo y su máximo, y partir los datos en «menor que» y «mayor o igual que».",
    ejemplo: "«¿Hora < 9,4?»: las compras de antes de las 9:24 van para un lado y el resto para el otro.",
  },
  "arbol-de-aislamiento": {
    termino: "Árbol de aislamiento",
    def: "El árbol que queda al apilar cortes al azar. Cada nodo es una pregunta y cada hoja, un pedazo del plano con pocos puntos.",
  },
  hoja: {
    termino: "Hoja",
    def: "Un extremo del árbol donde ya no se corta más: el punto quedó solo o se llegó a la altura máxima.",
  },
  "largo-del-camino": {
    termino: "Largo del camino, h(x)",
    def: "Cuántas preguntas hay que contestar desde la raíz del árbol hasta la hoja donde cae el punto x. Lo raro tiene caminos cortos.",
    ejemplo: "Si la compra de madrugada queda sola después de 3 cortes, h = 3.",
  },
  "altura-maxima": {
    termino: "Altura máxima",
    def: "Hasta qué profundidad se deja crecer cada árbol. El artículo original usa ⌈log₂ ψ⌉: con 256 puntos, 8 niveles. Lo que sigue junto ahí es normal y no hace falta separarlo.",
  },
  submuestra: {
    termino: "Submuestra (ψ)",
    def: "Los puntos que se usan para armar cada árbol, sacados al azar del total. El artículo original propone 256, aunque tengas medio millón de filas.",
  },
  "camino-promedio": {
    termino: "Camino promedio, E[h(x)]",
    def: "El largo del camino de un punto promediado entre todos los árboles del bosque. Un árbol solo es caprichoso; el promedio es estable.",
  },
  "c-de-n": {
    termino: "c(n)",
    def: "El largo de camino típico en un árbol de n puntos. Sirve de vara para decir si un camino es corto o largo: 3 cortes es poco con 256 puntos y bastante con 8.",
    ejemplo: "c(256) ≈ 10,2.",
  },
  "numero-armonico": {
    termino: "Número armónico",
    def: "La suma 1 + 1/2 + 1/3 + … + 1/i. Crece como el logaritmo de i: H(i) ≈ ln(i) + 0,5772.",
  },
  "puntaje-de-anomalia": {
    termino: "Puntaje de anomalía",
    def: "Un número entre 0 y 1 que resume qué tan rápido se aísla un punto. Cerca de 1, muy raro; bastante por debajo de 0,5, normal.",
  },
  "mapa-de-calor": {
    termino: "Mapa de calor",
    def: "Un dibujo donde cada lugar del plano se pinta según un número. Acá, más coral es más raro.",
  },
  "isolation-forest": {
    termino: "Isolation Forest",
    def: "Bosque de aislamiento: muchos árboles de cortes al azar. Un punto que se aísla en pocos cortes en casi todos los árboles es una anomalía.",
  },
  contaminacion: {
    termino: "Contaminación",
    def: "Qué fracción de los datos esperás que sea rara. Decide dónde poner el umbral: con 3 %, se marcan las 3 compras más raras de cada 100.",
  },
  umbral: {
    termino: "Umbral",
    def: "El valor a partir del cual un puntaje se considera alarma. Moverlo cambia cuántos casos revisás.",
  },
  "falsa-alarma": {
    termino: "Falsa alarma",
    def: "Un caso normal que el sistema marcó como raro. Cada una le cuesta tiempo a quien revisa.",
  },
  auc: {
    termino: "AUC",
    def: "Área bajo la curva ROC (por area under the curve). La probabilidad de que un caso raro elegido al azar tenga más puntaje que uno normal elegido al azar. 1 es perfecto; 0,5, tirar una moneda.",
  },
  enmascaramiento: {
    termino: "Enmascaramiento",
    def: "Cuando hay muchas anomalías parecidas juntas, se protegen entre sí: forman un grupito y cuesta aislarlas. En inglés, masking.",
    ejemplo: "Veinte compras iguales de un mismo ataque parecen un hábito y no un fraude.",
  },
  inundacion: {
    termino: "Inundación",
    def: "Cuando hay normales pegados a una anomalía, hacen falta más cortes para separarla y el puntaje baja. En inglés, swamping.",
  },
  "cortes-paralelos": {
    termino: "Cortes paralelos a los ejes",
    def: "Cortes que siempre son verticales u horizontales porque miran una sola columna por vez. No ven bien los datos que forman una diagonal.",
  },
  "extended-isolation-forest": {
    termino: "Extended Isolation Forest",
    def: "Variante que corta con rectas inclinadas al azar en lugar de verticales u horizontales. Propuesta por Hariri, Carrasco Kind y Brunner (preprint de 2018).",
  },
  "escala-logaritmica": {
    termino: "Escala logarítmica",
    def: "Un eje donde cada paso multiplica en vez de sumar: de 10 a 100 ocupa lo mismo que de 100 a 1.000. Sirve cuando los valores van de muy chicos a enormes.",
  },
  "kdd-cup-99": {
    termino: "KDD Cup 1999",
    def: "Un concurso de 1999 con conexiones de red simuladas, algunas de ellas ataques. Su parte «http» se volvió un banco de prueba clásico para detectar anomalías.",
  },
  densidad: {
    termino: "Densidad",
    def: "Cuántos puntos hay en un pedazo del plano. Muchos métodos antiguos marcan como raro lo que cae en zonas de poca densidad.",
  },
  desbalance: {
    termino: "Clases desbalanceadas",
    def: "Cuando una clase es mucho más chica que la otra, como 4 fraudes cada 1.000 compras. Ahí la exactitud engaña: decir siempre «normal» acierta 99,6 %.",
  },
};
