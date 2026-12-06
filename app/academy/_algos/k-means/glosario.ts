import type { Glosario } from "@/app/academy/_kit";

/** Términos propios de la lección de K-Means (se suman al glosario base vía <LeccionRaiz glosario>). */
export const GLOSARIO: Glosario = {
  "aprendizaje-no-supervisado": {
    termino: "Aprendizaje no supervisado",
    def: "Aprender de datos que no traen la respuesta. El algoritmo busca estructura por su cuenta: grupos, resúmenes o casos raros.",
    ejemplo: "Agrupar clientes por cómo compran sin que nadie te diga de antemano qué tipos de cliente hay.",
  },
  "aprendizaje-supervisado": {
    termino: "Aprendizaje supervisado",
    def: "Aprender de ejemplos que traen la respuesta correcta (la etiqueta), para después predecirla en casos nuevos.",
    ejemplo: "Mails ya marcados como spam o no spam para entrenar un filtro.",
  },
  segmentacion: {
    termino: "Segmentación",
    def: "Partir a tus clientes (o usuarios, o productos) en grupos parecidos entre sí para tratarlos distinto.",
    ejemplo: "Compradores frecuentes de ticket bajo, ocasionales de ticket alto, y el resto.",
  },
  "k-means": {
    termino: "K-Means",
    def: "Algoritmo que reparte los datos en k grupos buscando k centros que dejen a cada punto lo más cerca posible del suyo.",
    ejemplo: "KMeans(n_clusters=3) en sklearn.",
  },
  centroide: {
    termino: "Centroide",
    def: "El centro de un grupo: el promedio de todos sus puntos, columna por columna.",
    ejemplo: "Si un grupo tiene clientes con 2, 4 y 6 compras, su centroide en esa columna es 4.",
  },
  inercia: {
    termino: "Inercia",
    def: "La suma de las distancias al cuadrado de cada punto a su centro. Es lo que K-Means intenta achicar: grupos apretados, inercia chica.",
    ejemplo: "En sklearn queda guardada en modelo.inertia_.",
  },
  voronoi: {
    termino: "Diagrama de Voronoi",
    def: "Partir el plano en zonas, una por centro, donde cada zona tiene todos los lugares que están más cerca de ese centro que de cualquier otro.",
    ejemplo: "El mapa de qué farmacia te queda más cerca desde cada esquina de la ciudad.",
  },
  pcm: {
    termino: "Modulación por impulsos codificados (PCM)",
    def: "Forma de convertir una señal continua, como la voz, en números: se mide muchas veces por segundo y cada medida se redondea a un nivel.",
    ejemplo: "Un CD de música guarda el sonido así, con 44.100 medidas por segundo.",
  },
  cuantizacion: {
    termino: "Cuantización",
    def: "Redondear valores continuos a unos pocos valores permitidos. Se pierde detalle a cambio de guardar o mandar menos información.",
    ejemplo: "Reducir una foto de millones de colores a una paleta de 16.",
  },
  "distancia-euclidea": {
    termino: "Distancia euclídea",
    def: "La distancia en línea recta entre dos puntos, la de la regla. Se calcula con Pitágoras: raíz de la suma de las diferencias al cuadrado.",
    ejemplo: "De (0, 0) a (3, 4) hay 5.",
  },
  convergencia: {
    termino: "Convergencia",
    def: "El momento en que un algoritmo que repite pasos deja de cambiar: otra vuelta da el mismo resultado.",
    ejemplo: "K-Means converge cuando ningún punto cambia de grupo.",
  },
  "minimo-local": {
    termino: "Mínimo local",
    def: "Un pozo que no es el más hondo: desde ahí cualquier paso chico empeora, pero en otro lado hay una solución mejor.",
    ejemplo: "Bajar una montaña en la niebla y quedar en un hoyo a mitad de ladera.",
  },
  "k-means-pp": {
    termino: "k-means++",
    def: "Forma de elegir los centros iniciales de K-Means: el primero al azar y cada siguiente con más chance cuanto más lejos esté de los ya elegidos.",
    ejemplo: "Es lo que usa sklearn por defecto (init='k-means++').",
  },
  semilla: {
    termino: "Semilla",
    def: "El número con el que arranca un generador de azar. Misma semilla, mismos números «al azar»: así un resultado se puede repetir.",
    ejemplo: "random_state=42 en sklearn.",
  },
  "n-init": {
    termino: "n_init",
    def: "Cuántas veces corre K-Means desde inicios distintos. Se queda con la corrida de menor inercia.",
    ejemplo: "n_init=10 corre diez veces y devuelve la mejor.",
  },
  "metodo-del-codo": {
    termino: "Método del codo",
    def: "Graficar la inercia para cada k y elegir el punto donde la curva deja de bajar en picada y se aplana.",
    ejemplo: "Si de 3 a 4 grupos la inercia cae a la mitad y de 4 a 5 casi no cambia, el codo está en 4.",
  },
  silueta: {
    termino: "Silueta",
    def: "Nota de −1 a 1 para cada punto: compara qué tan cerca está de su grupo con qué tan cerca está del grupo vecino. El promedio califica todo el agrupamiento.",
    ejemplo: "silhouette_score(X, etiquetas) en sklearn.",
  },
  "grupo-esferico": {
    termino: "Grupo esférico",
    def: "Un grupo más o menos redondo y del mismo ancho en todas las direcciones. Es la forma que K-Means da por supuesta.",
    ejemplo: "Una mancha de tinta redonda; una franja larga no lo es.",
  },
  "mezcla-gaussiana": {
    termino: "Mezcla gaussiana",
    def: "Modelo que describe los datos como varias campanas superpuestas, cada una con su centro, su forma de elipse y su peso.",
    ejemplo: "GaussianMixture(n_components=2) en sklearn.",
  },
  "k-medoids": {
    termino: "K-Medoids",
    def: "Pariente de K-Means que usa como centro de cada grupo uno de sus puntos reales, el más central. Un dato raro lo mueve menos.",
  },
  iris: {
    termino: "Dataset Iris",
    def: "Tabla clásica con 150 flores de tres especies de iris y cuatro medidas de sus pétalos y sépalos. Se usa para probar algoritmos desde 1936.",
    ejemplo: "from sklearn.datasets import load_iris",
  },
};
