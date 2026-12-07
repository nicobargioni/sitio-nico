import type { Glosario } from "@/app/academy/_kit";
import { GLOSARIO_RL } from "../_rl-comun/glosario";

/** Términos de la lección de SARSA: los de refuerzo compartidos más los propios. */
export const GLOSARIO: Glosario = {
  ...GLOSARIO_RL,
  sarsa: {
    termino: "SARSA",
    sigla: "State, Action, Reward, State, Action",
    def: "Variante de Q-Learning que, para corregir un casillero, usa el valor de la acción que el agente de verdad va a hacer en el paso siguiente, exploración incluida.",
  },
  "q-learning": {
    termino: "Q-Learning",
    def: "Algoritmo que aprende una tabla con el valor de cada acción en cada estado, corrigiendo con el mejor valor posible del estado siguiente, aunque el agente no vaya a elegirlo.",
  },
  "expected-sarsa": {
    termino: "Expected SARSA",
    def: "Variante de SARSA que, en lugar de usar la acción sorteada, usa el promedio de lo que valdría cada acción pesado por la probabilidad de elegirla. Sacude menos la tabla.",
  },
  acantilado: {
    termino: "Acantilado",
    sigla: "cliff walking",
    def: "Un mundo de prueba clásico del libro de Sutton y Barto: una grilla de 4 × 12 con un borde por el que caerse cuesta 100 puntos.",
  },
};
