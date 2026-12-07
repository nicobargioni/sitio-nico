import type { Glosario } from "@/app/academy/_kit";

/** Términos de aprendizaje por refuerzo que comparten Q-Learning y SARSA. Cada lección los suma a su glosario. */
export const GLOSARIO_RL: Glosario = {
  agente: {
    termino: "Agente",
    def: "El que decide: mira dónde está, elige qué hacer y aprende de lo que le pasa.",
    ejemplo: "El robot que cruza el lago.",
  },
  entorno: {
    termino: "Entorno",
    def: "Todo lo que no es el agente: el mundo que responde a cada acción con una situación nueva y una recompensa.",
    ejemplo: "El lago, con su hielo resbaloso y sus agujeros.",
  },
  estado: {
    termino: "Estado",
    def: "La foto de la situación que el agente usa para decidir.",
    ejemplo: "En el lago de 4 × 4, la casilla donde está el robot: hay 16 estados.",
  },
  accion: {
    termino: "Acción",
    def: "Cada una de las cosas que el agente puede hacer en un estado.",
    ejemplo: "Moverse a la izquierda, abajo, a la derecha o arriba.",
  },
  recompensa: {
    termino: "Recompensa",
    def: "El número que el entorno devuelve después de cada acción: positivo es premio, negativo es castigo.",
    ejemplo: "1 al llegar a la meta y 0 en cualquier otro paso.",
  },
  retorno: {
    termino: "Retorno",
    def: "La suma de todas las recompensas que vienen desde ahora, con las lejanas achicadas por el factor de descuento.",
  },
  episodio: {
    termino: "Episodio",
    def: "Un intento completo, desde el inicio hasta que el juego termina o se corta por tiempo.",
    ejemplo: "Una partida: el robot sale, y cae a un agujero o llega a la meta.",
  },
  politica: {
    termino: "Política",
    def: "La regla del agente para elegir: en cada estado, qué acción toma.",
    ejemplo: "«En la casilla de arriba a la izquierda, ir abajo».",
  },
  "politica-codiciosa": {
    termino: "Política codiciosa",
    sigla: "greedy",
    def: "Elegir siempre la acción con el valor más alto de la tabla, sin explorar nunca.",
  },
  "valor-q": {
    termino: "Valor Q",
    sigla: "Q(s, a) · quality",
    def: "Cuánta recompensa espera juntar el agente si en el estado s hace la acción a y de ahí en adelante juega lo mejor que sabe.",
  },
  "tabla-q": {
    termino: "Tabla Q",
    def: "Una planilla con una fila por estado y una columna por acción. Cada celda guarda un valor Q.",
    ejemplo: "El lago de 4 × 4 tiene 16 estados × 4 acciones = 64 celdas.",
  },
  "factor-de-descuento": {
    termino: "Factor de descuento",
    sigla: "γ · gamma",
    def: "Cuánto vale una recompensa futura comparada con una de ahora. Con γ = 0,9, un premio a un paso vale el 90 %, a dos pasos el 81 %.",
    ejemplo: "Preferir $100 hoy a $100 dentro de un año.",
  },
  exploracion: {
    termino: "Exploración",
    def: "Probar una acción que todavía no sabés si conviene, para aprender algo nuevo.",
  },
  explotacion: {
    termino: "Explotación",
    def: "Hacer lo que hoy creés que es lo mejor, para cobrar lo que ya aprendiste.",
  },
  "epsilon-greedy": {
    termino: "ε-greedy",
    sigla: "epsilon-codicioso",
    def: "La regla más simple para repartir exploración y explotación: con probabilidad ε elegís una acción al azar; el resto de las veces, la mejor de la tabla.",
    ejemplo: "Con ε = 0,1, una de cada diez veces probás algo al azar.",
  },
  "diferencia-temporal": {
    termino: "Diferencia temporal",
    sigla: "TD · temporal difference",
    def: "Aprender de la diferencia entre lo que esperabas y lo que pasó un paso después, sin esperar a que termine el episodio.",
  },
  "error-td": {
    termino: "Error de diferencia temporal",
    sigla: "error TD",
    def: "La sorpresa de un paso: lo que ahora creés que vale la jugada (recompensa + futuro descontado) menos lo que creías antes.",
  },
  "ecuacion-de-bellman": {
    termino: "Ecuación de Bellman",
    def: "La idea de que el valor de estar acá es la recompensa de este paso más el valor (descontado) de donde caés después. Richard Bellman la formuló en los años 50.",
  },
  "iteracion-de-valor": {
    termino: "Iteración de valor",
    def: "Calcular cuánto vale cada estado aplicando la ecuación de Bellman una y otra vez. Necesita conocer las reglas del juego.",
  },
  "modelo-del-entorno": {
    termino: "Modelo del entorno",
    def: "Las reglas del juego escritas: a dónde podés ir desde cada estado con cada acción, con qué probabilidad y con qué recompensa.",
  },
  "sin-modelo": {
    termino: "Aprendizaje sin modelo",
    sigla: "model-free",
    def: "Aprender qué conviene hacer sin conocer las reglas del juego, sólo probando y mirando qué pasa.",
  },
  mdp: {
    termino: "Proceso de decisión de Markov",
    sigla: "MDP · Markov decision process",
    def: "La forma matemática de un problema de refuerzo: estados, acciones, probabilidades de pasar de uno a otro y recompensas. Lo que viene sólo depende de dónde estás ahora.",
  },
  estocastico: {
    termino: "Estocástico",
    def: "Que tiene azar: la misma acción en el mismo estado no siempre da el mismo resultado.",
    ejemplo: "En el hielo, querés ir a la derecha y a veces resbalás hacia abajo.",
  },
  semilla: {
    termino: "Semilla",
    def: "El número que fija la secuencia de azar de una corrida. Misma semilla, mismos resultados; otra semilla, otra historia.",
  },
  "off-policy": {
    termino: "Fuera de política",
    sigla: "off-policy",
    def: "Aprender el valor de una política distinta de la que usás para moverte. Q-Learning aprende la codiciosa mientras explora.",
  },
  "on-policy": {
    termino: "Sobre la política",
    sigla: "on-policy",
    def: "Aprender el valor de la misma política que usás para moverte, con su exploración incluida. Es lo que hace SARSA.",
  },
  truncado: {
    termino: "Episodio truncado",
    def: "Un episodio que se corta por tiempo y no porque el juego terminó. El futuro todavía existía: no hay que tratarlo como un final.",
  },
  convergencia: {
    termino: "Convergencia",
    def: "Cuando los valores dejan de cambiar porque ya llegaron a su número final.",
  },
  dqn: {
    termino: "Deep Q-Network",
    sigla: "DQN",
    def: "Q-Learning donde la tabla se reemplaza por una red neuronal que estima el valor Q a partir del estado, aunque haya millones de estados posibles.",
  },
  "red-neuronal": {
    termino: "Red neuronal",
    def: "Un modelo hecho de muchas neuronas artificiales en capas, capaz de aprender relaciones complicadas entre entradas y salidas.",
  },
  "maldicion-dimensionalidad": {
    termino: "Maldición de la dimensionalidad",
    def: "Cada variable nueva multiplica la cantidad de casos posibles. Con pocas variables, la tabla ya no entra en ninguna memoria.",
  },
  gymnasium: {
    termino: "Gymnasium",
    def: "Biblioteca de Python con entornos de refuerzo listos para usar (FrozenLake, CliffWalking, Atari). Es la continuación de OpenAI Gym.",
  },
  "repeticion-de-experiencias": {
    termino: "Repetición de experiencias",
    sigla: "experience replay",
    def: "Guardar las jugadas pasadas en una memoria y volver a aprender de ellas mezcladas al azar. Sólo funciona bien con métodos fuera de política.",
  },
};
