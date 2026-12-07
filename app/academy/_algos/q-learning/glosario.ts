import type { Glosario } from "@/app/academy/_kit";
import { GLOSARIO_RL } from "../_rl-comun/glosario";

/** Términos de la lección de Q-Learning: los de refuerzo compartidos más los propios. */
export const GLOSARIO: Glosario = {
  ...GLOSARIO_RL,
  "q-learning": {
    termino: "Q-Learning",
    def: "Algoritmo que aprende una tabla con el valor de cada acción en cada estado, a prueba y error, corrigiendo un casillero por paso con la recompensa y el mejor valor del estado siguiente.",
  },
  frozenlake: {
    termino: "FrozenLake",
    def: "Un juego de Gymnasium: cruzar un lago congelado de 4 × 4 casillas sin caer en los agujeros. Con hielo resbaloso, la acción sale como querías una vez de cada tres.",
  },
};
