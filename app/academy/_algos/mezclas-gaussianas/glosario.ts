import type { Glosario } from "@/app/academy/_kit";

/** Términos propios de la lección de mezclas gaussianas (se suman al glosario base vía <LeccionRaiz glosario>). */
export const GLOSARIO: Glosario = {
  "no-supervisado": {
    termino: "Aprendizaje no supervisado",
    def: "Aprender de datos que no traen la respuesta. Nadie le dice al algoritmo qué grupo es cada caso: tiene que encontrar la estructura solo.",
    ejemplo: "Agrupar compras sin saber de antemano qué tipos de cliente existen.",
  },
  "mezcla-gaussiana": {
    termino: "Mezcla gaussiana",
    def: "Un modelo que explica los datos como la suma de varias campanas, cada una con su centro, su forma y su peso.",
    ejemplo: "Las compras de una tienda como una campana de mediodía más una campana de noche.",
  },
  componente: {
    termino: "Componente",
    def: "Cada una de las campanas que forman la mezcla. En la práctica, cada componente es un grupo.",
  },
  gaussiana: {
    termino: "Gaussiana en dos dimensiones",
    def: "La campana de siempre, pero sobre un plano: una montaña con forma de elipse vista desde arriba. La deciden su centro y su covarianza.",
  },
  media: {
    termino: "Media",
    def: "El centro de la campana: el promedio de los puntos que le pertenecen.",
  },
  covarianza: {
    termino: "Covarianza",
    def: "Los números que dicen qué tan ancha es la campana en cada dirección y si está inclinada. En 2D son tres: el ancho en x, el ancho en y y cuánto se mueven juntos.",
    ejemplo: "Si al subir la hora sube el monto, la covarianza es positiva y la elipse se inclina hacia arriba.",
  },
  "desvio-estandar": {
    termino: "Desvío estándar",
    def: "Cuánto se alejan los datos de su promedio, en las mismas unidades que los datos. La raíz cuadrada de la varianza.",
  },
  "peso-de-mezcla": {
    termino: "Peso de la mezcla",
    def: "Qué fracción de los datos le toca a cada componente. Los pesos suman 1.",
    ejemplo: "Peso 0,6 para el mediodía: 6 de cada 10 compras son de ese grupo.",
  },
  "pertenencia-blanda": {
    termino: "Pertenencia blanda",
    def: "Cada punto pertenece a todos los grupos en alguna proporción, en lugar de a uno solo.",
    ejemplo: "Una compra a las 17 h: 60 % mediodía y 40 % noche.",
  },
  "asignacion-dura": {
    termino: "Asignación dura",
    def: "Cada punto va a un único grupo, sin matices. Es lo que hace K-Means.",
  },
  responsabilidad: {
    termino: "Responsabilidad",
    def: "La probabilidad de que un punto venga de cierta componente, dado dónde cayó. Las responsabilidades de un punto suman 1.",
  },
  densidad: {
    termino: "Densidad",
    def: "Qué tan apretados se espera que caigan los puntos en cada lugar. Donde la densidad es alta, la montaña es alta.",
  },
  histograma: {
    termino: "Histograma",
    def: "Un gráfico de barras que cuenta cuántos datos caen en cada tramo de valores.",
  },
  bimodal: {
    termino: "Bimodal",
    def: "Una distribución con dos jorobas: dos valores alrededor de los cuales se amontonan los datos.",
  },
  "metodo-de-momentos": {
    termino: "Método de momentos",
    def: "Elegir los parámetros para que el modelo tenga el mismo promedio, la misma dispersión, la misma asimetría (y así) que los datos.",
  },
  em: {
    termino: "EM (expectation-maximization)",
    def: "El algoritmo que ajusta una mezcla repitiendo dos pasos: estimar de quién es cada punto y, con eso, recalcular las campanas.",
  },
  "paso-e": {
    termino: "Paso E",
    def: "Con las campanas actuales, calcular para cada punto la probabilidad de venir de cada una (sus responsabilidades).",
  },
  "paso-m": {
    termino: "Paso M",
    def: "Con las responsabilidades, recalcular cada campana: su centro, su forma y su peso, como promedios ponderados.",
  },
  "log-verosimilitud": {
    termino: "Log-verosimilitud",
    def: "El logaritmo de la probabilidad que el modelo le da a los datos. Más alta, mejor explica los datos el modelo. EM nunca la hace bajar.",
  },
  convergencia: {
    termino: "Convergencia",
    def: "Cuando seguir iterando ya no cambia casi nada y el algoritmo se detiene.",
  },
  "maximo-local": {
    termino: "Máximo local",
    def: "Una cima que no es la más alta: desde ahí cualquier paso chico empeora, pero hay una solución mejor en otro lado.",
    ejemplo: "Subir un cerro en la niebla y creer que es el pico más alto de la sierra.",
  },
  inicializacion: {
    termino: "Inicialización",
    def: "Dónde arrancan las campanas antes del primer paso. Cambia a qué solución llega el algoritmo.",
  },
  "k-means": {
    termino: "K-Means",
    def: "El algoritmo de agrupamiento que pone k centros y le asigna cada punto al más cercano, moviendo los centros hasta que se quedan quietos.",
  },
  centroide: {
    termino: "Centroide",
    def: "El punto promedio de un grupo: su centro de gravedad.",
  },
  bic: {
    termino: "BIC (criterio de información bayesiano)",
    def: "Un puntaje para comparar modelos: premia explicar bien los datos y castiga tener muchos parámetros. Más chico es mejor.",
  },
  parametro: {
    termino: "Parámetro",
    def: "Cada número que el modelo ajusta con los datos. Una campana 2D completa tiene 5 (2 del centro y 3 de la forma), más su peso.",
  },
  "tipo-de-covarianza": {
    termino: "Tipo de covarianza",
    def: "Qué formas le dejás tomar a cada campana: full (cualquier elipse), diag (elipses derechas, sin inclinar) o spherical (círculos).",
  },
  colapso: {
    termino: "Colapso de una componente",
    def: "Cuando una campana se encoge sobre un solo punto hasta volverse una aguja infinitamente alta. La verosimilitud sube sin techo y el modelo no sirve.",
  },
  "reg-covar": {
    termino: "reg_covar",
    def: "Un número chiquito que sklearn le suma al ancho de cada campana para que ninguna pueda encogerse hasta cero.",
  },
  "n-init": {
    termino: "n_init",
    def: "Cuántas veces arranca el algoritmo desde lugares distintos. Se queda con la mejor corrida.",
  },
  "maldicion-de-la-dimension": {
    termino: "Maldición de la dimensión",
    def: "Con muchas columnas, la cantidad de cosas para estimar crece mucho más rápido que los datos que tenés para estimarlas.",
  },
  anomalia: {
    termino: "Anomalía",
    def: "Un caso que cae donde el modelo espera muy pocos puntos: densidad bajísima.",
  },
};
