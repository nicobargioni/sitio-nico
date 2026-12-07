import type { Glosario } from "@/app/academy/_kit";

/** Términos propios de la lección de iteración de valor (se suman al glosario base vía <LeccionRaiz glosario>). */
export const GLOSARIO: Glosario = {
  "aprendizaje-por-refuerzo": {
    termino: "Aprendizaje por refuerzo",
    def: "La familia de algoritmos que aprende actuando: prueba decisiones, recibe premios o castigos y ajusta su forma de decidir para juntar más premio a largo plazo.",
  },
  agente: {
    termino: "Agente",
    def: "Quien toma las decisiones: un programa, un robot, el cadete del mapa.",
  },
  entorno: {
    termino: "Entorno",
    def: "Todo lo que responde a las decisiones del agente: la ciudad, el lago congelado, un juego.",
  },
  estado: {
    termino: "Estado",
    def: "La situación en la que está el agente cuando decide. En una grilla, cada casilla es un estado.",
  },
  accion: {
    termino: "Acción",
    def: "Cada decisión posible del agente en un estado.",
    ejemplo: "Arriba, derecha, abajo o izquierda.",
  },
  transicion: {
    termino: "Transición",
    sigla: "P(s′ | s, a)",
    def: "La regla que dice a qué estado vas a parar si en el estado s hacés la acción a. Puede ser con azar.",
    ejemplo: "Con lluvia: 80 % adonde querías, 10 % a cada costado.",
  },
  recompensa: {
    termino: "Recompensa",
    def: "El número que el entorno le da al agente después de cada paso. Puede ser negativo (un castigo).",
    ejemplo: "+1 al entregar, −1 al caer en un pozo, 0 en el resto.",
  },
  episodio: {
    termino: "Episodio",
    def: "Una partida completa: desde la salida hasta que el agente llega a un estado final.",
  },
  "estado-terminal": {
    termino: "Estado terminal",
    def: "Un estado que termina el episodio, como la meta o un pozo. Después de entrar ahí no hay más decisiones.",
  },
  mdp: {
    termino: "Proceso de decisión de Markov",
    sigla: "MDP · Markov decision process",
    def: "La forma matemática de un problema de refuerzo: estados, acciones, transiciones, recompensas y un descuento. «De Markov» significa que el futuro depende sólo del estado actual.",
  },
  retorno: {
    termino: "Retorno",
    def: "La suma de todas las recompensas que vienen, cada una descontada según cuánto falta para cobrarla.",
    ejemplo: "Con γ = 0,9 y un +1 dentro de 3 pasos: 0,9² = 0,81.",
  },
  descuento: {
    termino: "Factor de descuento",
    sigla: "γ · gamma",
    def: "Un número entre 0 y 1 que achica los premios lejanos: cada paso de espera multiplica el premio por γ. Cerca de 0, el agente es impaciente; cerca de 1, paciente.",
  },
  valor: {
    termino: "Valor de un estado",
    sigla: "V(s)",
    def: "El retorno que esperás obtener si arrancás en ese estado y jugás lo mejor posible. Resume premio, distancia y riesgo en un solo número.",
  },
  "valor-de-accion": {
    termino: "Valor de una acción",
    sigla: "Q(s, a)",
    def: "El retorno que esperás si en el estado s hacés la acción a y después jugás lo mejor posible.",
  },
  politica: {
    termino: "Política",
    sigla: "π",
    def: "La regla que dice qué acción tomar en cada estado. En una grilla, una flecha por casilla.",
  },
  "politica-codiciosa": {
    termino: "Política codiciosa respecto de V",
    def: "Elegir en cada estado la acción con mayor Q, calculada con los valores V. Si V es el correcto, esa política es la mejor posible.",
  },
  "programacion-dinamica": {
    termino: "Programación dinámica",
    def: "Resolver un problema grande partiéndolo en subproblemas que se repiten y reutilizando sus soluciones. El nombre lo eligió Richard Bellman en los años 50.",
  },
  "principio-de-optimalidad": {
    termino: "Principio de optimalidad",
    def: "Un camino óptimo está hecho de tramos óptimos: decidas lo que decidas ahora, desde donde caigas tenés que seguir jugando lo mejor posible.",
  },
  "ecuacion-de-bellman": {
    termino: "Ecuación de Bellman",
    def: "El valor de un estado es el de su mejor acción: premio inmediato más el valor descontado de adonde podés caer, promediado según las probabilidades.",
  },
  "iteracion-de-valor": {
    termino: "Iteración de valor",
    def: "Arrancar con todos los valores en cero y aplicar la ecuación de Bellman a todos los estados, una y otra vez, hasta que dejen de cambiar.",
  },
  barrido: {
    termino: "Barrido",
    def: "Una pasada de la ecuación de Bellman por todos los estados.",
  },
  convergencia: {
    termino: "Convergencia",
    def: "Cuando los números dejan de cambiar de una vuelta a la siguiente (o cambian menos que un umbral chico).",
  },
  estocastico: {
    termino: "Estocástico",
    def: "Con azar: la misma acción en el mismo estado no siempre da el mismo resultado.",
    ejemplo: "Una bici que a veces patina.",
  },
  "maldicion-de-la-dimensionalidad": {
    termino: "Maldición de la dimensionalidad",
    def: "Cuando cada variable nueva multiplica la cantidad de casos posibles, y recorrerlos todos se vuelve imposible.",
    ejemplo: "Un cadete en 100 casillas son 100 estados; con otros tres autos moviéndose, cien millones.",
  },
  "modelo-del-entorno": {
    termino: "Modelo del entorno",
    def: "Saber de antemano las transiciones y las recompensas: qué pasa si hacés cada cosa en cada lugar.",
  },
  "q-learning": {
    termino: "Q-Learning",
    def: "Un algoritmo de refuerzo que aprende los valores Q probando, sin conocer el modelo del entorno. Es la lección que sigue.",
  },
  gymnasium: {
    termino: "gymnasium",
    def: "Una biblioteca de Python con entornos estándar para probar algoritmos de refuerzo, mantenida por la Fundación Farama. Es la sucesora de OpenAI Gym.",
  },
  "probabilidad-de-exito": {
    termino: "Probabilidad de llegar",
    def: "Con γ = 1 y un premio de 1 sólo en la meta, el valor de un estado es la probabilidad de llegar a la meta desde ahí.",
  },
  "simulacion-monte-carlo": {
    termino: "Simulación",
    def: "Repetir muchas veces un experimento con azar y contar cuántas veces pasa algo, para estimar su probabilidad.",
  },
};
