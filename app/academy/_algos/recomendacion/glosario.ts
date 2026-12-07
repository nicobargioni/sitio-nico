import type { Glosario } from "@/app/academy/_kit";

/** Términos propios de la lección de sistemas de recomendación (se suman al glosario base vía <LeccionRaiz glosario>). */
export const GLOSARIO: Glosario = {
  "sistema-de-recomendacion": {
    termino: "Sistema de recomendación",
    def: "Un programa que elige, entre muchas opciones, cuáles mostrarle a cada persona según lo que hizo ella y lo que hicieron otras.",
    ejemplo: "El bloque «te puede interesar» al pie de una nota, o «otros clientes también compraron» en una tienda.",
  },
  "filtrado-colaborativo": {
    termino: "Filtrado colaborativo",
    def: "Recomendar usando sólo lo que hicieron muchas personas, sin saber nada del contenido: si gente parecida a vos disfrutó algo, probablemente vos también.",
    ejemplo: "Nadie le dijo a la máquina que Shrek es animación; lo deduce de quiénes la puntuaron.",
  },
  "matriz-de-valoraciones": {
    termino: "Matriz de valoraciones",
    def: "La tabla con una fila por persona y una columna por producto, donde cada celda es lo que esa persona opinó de ese producto. Casi todas las celdas están vacías.",
  },
  dispersion: {
    termino: "Matriz dispersa",
    sigla: "sparsity",
    def: "Una tabla donde la enorme mayoría de las celdas no tiene dato. En recomendación es lo normal: cada persona ve una parte mínima del catálogo.",
    ejemplo: "En el concurso de Netflix faltaba el 98,8 % de las celdas.",
  },
  "feedback-explicito": {
    termino: "Feedback explícito",
    def: "Cuando la persona te dice qué le pareció algo de forma directa: estrellas, un pulgar arriba, una reseña.",
  },
  "feedback-implicito": {
    termino: "Feedback implícito",
    def: "Lo que deducís de lo que la persona hace sin que te lo diga: clics, minutos de lectura, compras, reproducciones completas.",
    ejemplo: "Un lector que terminó la nota y abrió otra del mismo autor dejó feedback implícito.",
  },
  popularidad: {
    termino: "Recomendación por popularidad",
    def: "Mostrarle a todo el mundo lo mismo: lo más visto o lo mejor puntuado. Es la regla más simple y la primera vara contra la que se compara cualquier otra.",
  },
  "promedio-suavizado": {
    termino: "Promedio suavizado",
    sigla: "promedio bayesiano",
    def: "Un promedio que arranca con unos votos imaginarios iguales al promedio general, para que dos o tres votos no alcancen para llegar arriba de todo.",
    ejemplo: "Con 5 votos imaginarios de 3,1, una película con dos votos de 5 queda en 3,6 y no en 5.",
  },
  "similitud-coseno": {
    termino: "Similitud coseno",
    def: "Una medida de cuánto apuntan para el mismo lado dos listas de números. Vale 1 si coinciden en todo, 0 si no tienen relación y −1 si son opuestas.",
    ejemplo: "Dos personas que aman la acción y odian el romance tienen similitud cercana a 1.",
  },
  "vecinos-de-usuarios": {
    termino: "Vecinos de usuarios",
    sigla: "user-based collaborative filtering",
    def: "Buscar a las personas que puntuaron parecido a vos y estimar tu nota con un promedio de las suyas, pesado por cuánto se te parecen.",
  },
  "vecinos-de-items": {
    termino: "Vecinos de ítems",
    sigla: "item-to-item collaborative filtering",
    def: "Calcular qué productos se parecen entre sí por quiénes los eligen, y recomendarte los parecidos a los que ya te gustaron.",
    ejemplo: "«Quienes vieron Matrix también puntuaron alto Mad Max».",
  },
  "factorizacion-de-matrices": {
    termino: "Factorización de matrices",
    def: "Resumir la tabla gigante de personas por productos en dos tablas chicas: una con unos pocos números de gusto por persona y otra con los mismos números por producto. Multiplicarlas reconstruye la tabla y llena los huecos.",
  },
  "factor-latente": {
    termino: "Factor latente",
    def: "Un eje de gusto que el modelo descubre solo, sin que nadie lo nombre. Después de entrenar vos lo mirás y descubrís que, por ejemplo, separa la acción del romance.",
  },
  "espacio-latente": {
    termino: "Espacio de gustos",
    sigla: "espacio latente · embedding",
    def: "El mapa donde cada persona y cada producto es un punto, ubicado según sus factores latentes. Lo cercano en el mapa se parece en el gusto.",
  },
  "producto-punto": {
    termino: "Producto punto",
    def: "Multiplicar dos listas número a número y sumar. Da un número grande si las dos flechas apuntan para el mismo lado y son largas, y negativo si apuntan para lados opuestos.",
    ejemplo: "(1, 2) · (3, 1) = 1×3 + 2×1 = 5.",
  },
  "sesgo-de-usuario": {
    termino: "Sesgo de persona y de producto",
    def: "Lo que una persona puntúa de más o de menos en general (hay gente generosa y gente exigente) y lo que un producto recibe de más o de menos en general.",
    ejemplo: "Ana pone en promedio 2,6 estrellas: un 4 de Ana vale más que un 4 de alguien que pone 5 a todo.",
  },
  sgd: {
    termino: "Descenso de gradiente estocástico",
    sigla: "SGD · stochastic gradient descent",
    def: "Entrenar mirando un ejemplo por vez: por cada nota conocida, corregís un poquito los números de esa persona y de esa película para achicar el error.",
  },
  epoca: {
    termino: "Época",
    def: "Una pasada completa del entrenamiento por todos los datos.",
    ejemplo: "Con 206 notas, una época son 206 correcciones chiquitas.",
  },
  "arranque-en-frio": {
    termino: "Arranque en frío",
    sigla: "cold start",
    def: "El problema de recomendarle a alguien nuevo, o de recomendar algo nuevo, cuando todavía no hay historial que mirar.",
    ejemplo: "Una nota publicada hace cinco minutos no tiene lectores; el filtrado colaborativo no la puede recomendar.",
  },
  "filtrado-por-contenido": {
    termino: "Filtrado por contenido",
    def: "Recomendar por las características del producto mismo (género, tema, autor, texto) en lugar de por lo que hicieron otras personas.",
    ejemplo: "Recomendar notas sobre el dólar a quien leyó notas sobre el dólar, aunque nadie más las haya leído.",
  },
  hibrido: {
    termino: "Sistema híbrido",
    def: "Un recomendador que combina filtrado colaborativo con filtrado por contenido, para cubrir los huecos de cada uno.",
  },
  plegar: {
    termino: "Ubicar a alguien nuevo en el mapa",
    sigla: "fold-in",
    def: "Calcular el punto de gustos de una persona nueva a partir de sus pocas notas, dejando quietas las películas que ya estaban en el mapa.",
  },
  "burbuja-de-filtro": {
    termino: "Burbuja de filtro",
    def: "Lo que pasa cuando el recomendador te muestra sólo lo parecido a lo que ya consumiste: tu lista se achica a un tema y nunca descubrís otra cosa.",
  },
  diversidad: {
    termino: "Diversidad",
    def: "Cuán distintos son entre sí los elementos de una misma lista de recomendaciones.",
  },
  serendipia: {
    termino: "Serendipia",
    def: "Encontrar algo que te gusta y que no habrías buscado. Es lo que una buena recomendación agrega por encima de lo obvio.",
  },
  mmr: {
    termino: "Relevancia marginal máxima",
    sigla: "MMR · maximal marginal relevance",
    def: "Una forma de armar la lista de a un lugar por vez, eligiendo lo más relevante pero castigando lo que se parece demasiado a lo que ya pusiste.",
  },
  "precision-at-k": {
    termino: "Precision@k",
    def: "De los primeros k elementos que recomendaste, qué fracción le sirvió a la persona.",
    ejemplo: "Si de tus 10 recomendaciones le gustaron 2, la precision@10 es 0,2.",
  },
  "recall-at-k": {
    termino: "Recall@k",
    def: "De todas las cosas que le iban a gustar a la persona, qué fracción apareció entre tus primeros k.",
    ejemplo: "Si le iban a gustar 4 y 3 estaban en tu top 10, el recall@10 es 0,75.",
  },
  ranking: {
    termino: "Ranking",
    def: "Una lista ordenada de mejor a peor. En recomendación importa más el orden de los primeros lugares que acertar la nota exacta.",
  },
  "test-ab": {
    termino: "Test A/B",
    def: "Mostrarle a un grupo de personas la versión A y a otro grupo la B, al azar, y comparar qué hicieron. Es la prueba definitiva de si un recomendador nuevo sirve.",
  },
  "cola-larga": {
    termino: "Cola larga",
    sigla: "long tail",
    def: "Los miles de productos que casi nadie ve. Juntos suman mucho, pero la regla de popularidad nunca los muestra.",
  },
  "movielens": {
    termino: "MovieLens",
    def: "Un sitio de recomendación de películas del grupo GroupLens (Universidad de Minnesota) que publica sus datos para investigación. Es el conjunto de prueba más usado del tema.",
  },
};
