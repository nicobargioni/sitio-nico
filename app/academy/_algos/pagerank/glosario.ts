import type { Glosario } from "@/app/academy/_kit";

/** Términos propios de la lección de grafos y PageRank (se suman al glosario base vía <LeccionRaiz glosario>). */
export const GLOSARIO: Glosario = {
  grafo: {
    termino: "Grafo",
    def: "Un conjunto de puntos (nodos) unidos por flechas o líneas (aristas). Sirve para dibujar cualquier red: páginas y enlaces, personas y amistades, rutas y ciudades.",
    ejemplo: "Tu sitio es un grafo: cada página es un nodo y cada enlace es una flecha.",
  },
  nodo: {
    termino: "Nodo",
    def: "Cada punto de un grafo. En la web, una página.",
  },
  arista: {
    termino: "Arista (enlace)",
    def: "La conexión entre dos nodos. Si tiene dirección (de A hacia B) se dibuja como flecha.",
    ejemplo: "Un enlace desde la portada a una nota es una arista que va de la portada a la nota.",
  },
  "grafo-dirigido": {
    termino: "Grafo dirigido",
    def: "Un grafo donde las conexiones tienen sentido: que A enlace a B no quiere decir que B enlace a A.",
  },
  pagerank: {
    termino: "PageRank",
    def: "Un puntaje de importancia para cada página que depende de cuántas páginas la enlazan y de qué tan importantes son esas páginas. Todos los puntajes suman 1.",
    ejemplo: "Un enlace desde la portada de un diario grande vale más que diez enlaces desde blogs abandonados.",
  },
  backlink: {
    termino: "Backlink (enlace entrante)",
    def: "Un enlace que llega a tu página desde otra. El nombre del primer buscador de Brin y Page, BackRub, venía de ahí.",
  },
  "grado-entrada": {
    termino: "Grado de entrada",
    def: "La cantidad de enlaces que llegan a un nodo. Contarlos es la forma más simple, y más fácil de engañar, de medir importancia.",
    ejemplo: "Si tres páginas enlazan a tu nota, su grado de entrada es 3.",
  },
  "grado-salida": {
    termino: "Grado de salida",
    def: "La cantidad de enlaces que salen de una página. En PageRank, el voto de una página se divide en partes iguales entre todos sus enlaces de salida.",
  },
  "surfista-aleatorio": {
    termino: "Surfista aleatorio",
    def: "Un navegante imaginario que hace clic en enlaces al azar y, cada tanto, se aburre y salta a una página cualquiera. El PageRank de una página es la fracción del tiempo que pasa en ella.",
  },
  teletransporte: {
    termino: "Salto aleatorio (teletransporte)",
    def: "El momento en que el surfista deja de seguir enlaces y aparece en una página elegida al azar, como quien escribe otra dirección en el navegador.",
  },
  "factor-amortiguacion": {
    termino: "Factor de amortiguación",
    sigla: "d · damping factor",
    def: "La probabilidad de que el surfista siga un enlace en vez de saltar al azar. Brin y Page usaban d = 0,85: 85 clics de cada 100 siguen un enlace.",
  },
  "pagina-colgante": {
    termino: "Página colgante",
    sigla: "dangling node",
    def: "Una página sin enlaces de salida. El surfista que llega no tiene adónde seguir, y su PageRank se pierde si no se reparte entre todas.",
    ejemplo: "Un PDF o una imagen enlazados desde tu sitio suelen ser colgantes.",
  },
  "trampa-de-arana": {
    termino: "Trampa (spider trap)",
    def: "Un grupo de páginas que se enlazan entre sí y no tienen salida hacia el resto. Sin saltos aleatorios, el surfista queda encerrado y toda la importancia termina ahí.",
  },
  "cadena-de-markov": {
    termino: "Cadena de Márkov",
    def: "Un proceso que salta entre estados y donde el próximo paso depende sólo de dónde estás ahora, no de cómo llegaste.",
    ejemplo: "El surfista elige el próximo enlace mirando sólo la página en la que está.",
  },
  "distribucion-estacionaria": {
    termino: "Distribución estacionaria",
    def: "El reparto de tiempo entre estados que ya no cambia aunque el proceso siga andando. En PageRank, es el propio ranking.",
  },
  "matriz-de-transicion": {
    termino: "Matriz de transición",
    def: "Una tabla que dice, para cada página, con qué probabilidad el surfista pasa a cada otra. Cada columna suma 1.",
  },
  "vector-propio": {
    termino: "Vector propio",
    def: "Un vector que, al multiplicarlo por una matriz, queda igual (o sólo cambia de tamaño). El PageRank es el vector propio principal de la matriz de la web.",
  },
  "iteracion-de-potencias": {
    termino: "Iteración de potencias",
    sigla: "power iteration",
    def: "Calcular PageRank repartiendo los puntajes por los enlaces una y otra vez, hasta que dejan de cambiar.",
  },
  convergencia: {
    termino: "Convergencia",
    def: "Cuando una cuenta repetida deja de cambiar de una vuelta a la siguiente, o cambia menos que un umbral que elegiste.",
  },
  tolerancia: {
    termino: "Tolerancia",
    def: "El cambio máximo entre dos vueltas que aceptás para decir «ya está». Más chica, más vueltas.",
    ejemplo: "Con tolerancia 0,0001 cortás cuando los puntajes se mueven menos de una diezmilésima en total.",
  },
  "analisis-de-citas": {
    termino: "Análisis de citas",
    def: "Medir la importancia de un artículo científico por quién lo cita. Eugene Garfield lo desarrolló en los años cincuenta; PageRank lo lleva a la web.",
  },
  "granja-de-enlaces": {
    termino: "Granja de enlaces",
    sigla: "link farm",
    def: "Un montón de páginas creadas sólo para enlazarse entre sí y a una página objetivo, para inflarle el PageRank.",
  },
  nofollow: {
    termino: "Atributo nofollow",
    sigla: "rel=\"nofollow\"",
    def: "Una marca en un enlace que le pide al buscador que no lo cuente como voto. Google lo propuso en enero de 2005 contra el spam en comentarios de blogs.",
  },
  "enlazado-interno": {
    termino: "Enlazado interno",
    def: "Los enlaces entre páginas de tu propio sitio: menú, migas de pan, «notas relacionadas», enlaces dentro del texto. Deciden cómo se reparte la autoridad adentro del sitio.",
  },
  "autoridad-de-pagina": {
    termino: "Autoridad de página",
    def: "Forma de hablar en SEO de cuánto peso le da un buscador a una página por los enlaces que recibe. PageRank es la versión con fórmula.",
  },
  "pagina-pilar": {
    termino: "Página pilar",
    def: "Una página larga y central sobre un tema, a la que enlazan las notas más específicas del mismo tema.",
    ejemplo: "Una «Guía para empezar a correr» que reciben enlaces de diez notas de running.",
  },
  "menu-global": {
    termino: "Menú global",
    def: "Los enlaces que aparecen en todas las páginas del sitio (encabezado, pie). Le dan un voto a cada destino desde cada página.",
  },
  "pagerank-personalizado": {
    termino: "PageRank personalizado",
    def: "PageRank donde el salto aleatorio no cae en cualquier página sino en las que le interesan a alguien. Sirve para recomendar: lo que queda arriba es lo cercano a sus gustos.",
  },
  "anchor-text": {
    termino: "Texto ancla",
    sigla: "anchor text",
    def: "Las palabras clicables de un enlace. Google las usó desde el principio para saber de qué trata la página de destino.",
  },
  "senal-de-ranking": {
    termino: "Señal de ranking",
    def: "Cualquier dato que un buscador usa para ordenar resultados: el texto, los enlaces, la velocidad, si responde lo que buscaste. PageRank es una entre cientos.",
  },
  normalizar: {
    termino: "Normalizar",
    def: "Dividir todos los valores por su suma para que sumen 1 y se puedan leer como porcentajes.",
  },
};
