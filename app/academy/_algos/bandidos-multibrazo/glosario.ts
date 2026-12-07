import type { Glosario } from "@/app/academy/_kit";

/** Términos propios de la lección de bandidos multibrazo (se suman al glosario base vía <LeccionRaiz glosario>). */
export const GLOSARIO: Glosario = {
  "aprendizaje-por-refuerzo": {
    termino: "Aprendizaje por refuerzo",
    def: "La familia de algoritmos que aprende actuando: prueba decisiones, recibe premios o castigos y ajusta su forma de decidir para juntar más premio a largo plazo.",
    ejemplo: "Aprender a andar en bicicleta: nadie te da la tabla con las respuestas.",
  },
  "bandido-multibrazo": {
    termino: "Bandido multibrazo",
    def: "El problema de elegir muchas veces entre varias opciones de premio incierto, buscando ganar lo más posible mientras aprendés cuál es la mejor.",
    ejemplo: "Cinco tragamonedas y cien fichas.",
  },
  agente: {
    termino: "Agente",
    def: "Quien toma las decisiones: un programa, un robot o vos frente a las máquinas.",
  },
  entorno: {
    termino: "Entorno",
    def: "Todo lo que responde a las decisiones del agente: el bar con las tragamonedas, la portada con sus lectores.",
  },
  accion: {
    termino: "Acción",
    def: "Cada decisión posible del agente en un momento dado.",
    ejemplo: "Tirar de la máquina C, mostrar el titular B.",
  },
  recompensa: {
    termino: "Recompensa",
    def: "El número que el entorno le devuelve al agente después de cada acción: cuánto le sirvió. Puede ser negativo (un castigo).",
    ejemplo: "1 si la máquina pagó, 0 si no; 1 si el lector hizo clic.",
  },
  politica: {
    termino: "Política",
    def: "La regla con la que el agente decide qué acción tomar. Aprender, en refuerzo, es mejorar la política.",
    ejemplo: "«Nueve de cada diez veces jugá la que mejor viene pagando; una, cualquiera».",
  },
  estado: {
    termino: "Estado",
    def: "La situación en la que está el agente cuando decide. En los bandidos hay uno solo; en un laberinto, cada casilla es un estado.",
  },
  arrepentimiento: {
    termino: "Arrepentimiento",
    sigla: "regret",
    def: "Cuánto premio esperado perdiste por no elegir siempre la mejor opción. Sirve para comparar estrategias: cuanto más bajo, mejor.",
    ejemplo: "Si la mejor máquina paga 60 % y jugaste una de 50 %, esa tirada te costó 0,1 premios esperados.",
  },
  "valor-de-accion": {
    termino: "Valor de una acción",
    sigla: "Q(a)",
    def: "Cuánto premio esperás, en promedio, si tomás esa acción. El agente no lo conoce: lo estima con lo que vio.",
  },
  codicioso: {
    termino: "Estrategia codiciosa",
    sigla: "greedy",
    def: "Elegir siempre lo que hoy parece mejor, sin probar nada más.",
    ejemplo: "Pedir siempre el mismo plato porque la primera vez te gustó.",
  },
  exploracion: {
    termino: "Explorar",
    def: "Elegir una opción que no parece la mejor para aprender más sobre ella.",
    ejemplo: "Probar el restaurante nuevo de la cuadra.",
  },
  explotacion: {
    termino: "Explotar",
    def: "Elegir la opción que hoy parece mejor para aprovechar lo que ya sabés.",
    ejemplo: "Volver a tu restaurante de siempre.",
  },
  "epsilon-greedy": {
    termino: "ε-greedy",
    def: "Jugar la mejor opción conocida casi siempre y, con una probabilidad chica ε, una al azar.",
    ejemplo: "Con ε = 0,1, una de cada diez decisiones es una prueba al azar.",
  },
  ucb: {
    termino: "UCB",
    sigla: "upper confidence bound · cota superior de confianza",
    def: "Sumarle a cada promedio un bono que es grande cuando la opción se probó poco, y jugar la que tenga el techo más alto. Es optimismo ante la duda.",
  },
  "muestreo-de-thompson": {
    termino: "Muestreo de Thompson",
    def: "Guardar una curva de creencia por opción, sacar un número al azar de cada curva y jugar la que sacó el más alto. Cada opción se juega en proporción a la probabilidad de ser la mejor.",
    ejemplo: "Lo propuso William R. Thompson en 1933 para asignar tratamientos.",
  },
  creencia: {
    termino: "Creencia",
    def: "Una curva que dice qué valores te parecen más o menos probables para algo que no conocés. Con datos nuevos, se actualiza.",
    ejemplo: "Antes de jugar, cualquier tasa de premio te parece igual de posible.",
  },
  "distribucion-beta": {
    termino: "Distribución Beta",
    def: "Una familia de curvas entre 0 y 1, ideal para describir lo que creés de una proporción. Con premios y fallos contados, se actualiza sumando.",
    ejemplo: "Beta(1 + 7 premios, 1 + 3 fallos) es una campana alrededor del 70 %.",
  },
  posterior: {
    termino: "Creencia actualizada",
    sigla: "posterior",
    def: "La curva de creencia después de mirar los datos. Combina lo que creías antes con lo que viste.",
  },
  horizonte: {
    termino: "Horizonte",
    def: "Cuántas decisiones vas a tomar en total. Con un horizonte corto conviene explorar menos; con uno largo, explorar al principio rinde.",
  },
  "no-estacionario": {
    termino: "No estacionario",
    def: "Cuando las probabilidades del entorno cambian con el tiempo, así que lo aprendido hace mucho deja de valer.",
    ejemplo: "Un titular que funciona a la mañana y a la tarde ya no.",
  },
  "paso-fijo": {
    termino: "Paso fijo α",
    def: "Corregir la estimación siempre en la misma proporción α del error, en lugar de dividir por la cantidad de veces. Le da más peso a lo reciente.",
  },
  "bandido-contextual": {
    termino: "Bandido contextual",
    def: "Un bandido que antes de elegir mira datos de la situación (quién es el lector, qué hora es) y aprende qué opción conviene en cada caso.",
    ejemplo: "Yahoo! lo usó en 2010 para elegir noticias de su portada.",
  },
  ctr: {
    termino: "Tasa de clics",
    sigla: "CTR · click-through rate",
    def: "Clics dividido veces mostrado.",
    ejemplo: "200 clics en 5000 apariciones son un CTR de 4 %.",
  },
  "test-ab": {
    termino: "Test A/B",
    def: "Mostrar dos versiones a dos grupos parejos de gente durante un tiempo fijo y comparar cuál funcionó mejor.",
  },
  significancia: {
    termino: "Significancia estadística",
    def: "Una medida de cuán improbable sería ver una diferencia así si en realidad las dos versiones fueran iguales. Sirve para no confundir suerte con efecto.",
  },
  "promedio-incremental": {
    termino: "Promedio incremental",
    def: "Actualizar un promedio con cada dato nuevo sin guardar todos los anteriores: le sumás al promedio una fracción del error.",
    ejemplo: "Promedio 0,5 tras 4 tiradas y sale un premio: 0,5 + (1 − 0,5) ÷ 5 = 0,6.",
  },
  "ensayo-clinico": {
    termino: "Ensayo clínico",
    def: "Un estudio en personas para comparar tratamientos. El dilema de los bandidos nació ahí: mientras comparás, alguien recibe el peor.",
  },
};
