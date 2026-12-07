import type { Glosario } from "@/app/academy/_kit";

/** Términos propios de la lección de propagación de etiquetas (se suman al glosario base). */
export const GLOSARIO: Glosario = {
  "propagacion-de-etiquetas": {
    termino: "Propagación de etiquetas",
    def: "Un método semi-supervisado que une los datos parecidos en una red y deja que las etiquetas conocidas se contagien de vecino en vecino.",
  },
  grafo: {
    termino: "Grafo",
    def: "Un conjunto de puntos (nodos) unidos por líneas (aristas). Sirve para representar quién está conectado con quién.",
    ejemplo: "Una red de amigos: cada persona es un nodo y cada amistad, una arista.",
  },
  arista: {
    termino: "Arista",
    def: "La línea que une dos nodos de un grafo. Puede tener un peso: más alto, más fuerte la conexión.",
  },
  "supuesto-de-suavidad": {
    termino: "Supuesto de suavidad",
    def: "La idea de que dos puntos cercanos, en una zona con muchos datos, tienen la misma etiqueta. Es lo que hace que contagiar tenga sentido.",
  },
  "supuesto-de-cluster": {
    termino: "Supuesto de cluster",
    def: "La idea de que los puntos de un mismo grupo compacto comparten clase, así que la frontera debería pasar por donde hay pocos puntos.",
  },
  transduccion: {
    termino: "Transducción",
    def: "Etiquetar justamente los casos que tenés a mano, sin construir una regla general para casos futuros.",
    ejemplo: "Etiquetar las 180 reseñas de hoy, en lugar de un clasificador para las de mañana.",
  },
  pca: {
    termino: "PCA",
    def: "Análisis de componentes principales (PCA, por principal component analysis): resume muchas columnas en unas pocas que conservan la mayor parte de la variación. Acá se usa sólo para dibujar.",
  },
  "load-digits": {
    termino: "load_digits",
    def: "Un dataset que viene con scikit-learn: 1797 dígitos escritos a mano, cada uno una imagen de 8 × 8 con grises de 0 a 16.",
  },
  "semi-supervisado": {
    termino: "Aprendizaje semi-supervisado",
    def: "Entrenar con unos pocos ejemplos etiquetados y muchos sin etiqueta, usando la forma de los segundos para extender lo que dicen los primeros.",
  },
};
