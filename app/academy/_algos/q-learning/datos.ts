/**
 * Datos de la lección de Q-Learning, todos calculados en el navegador con semillas fijas.
 * El texto cita estos números: son los que el lector ve en los gráficos.
 */

import { Agente, evaluar, lago, valorOptimo, type Opciones } from "../_rl-comun/mundos";

export const LAGO = lago(false);
export const LAGO_RESB = lago(true);

/* Tabla de la escena 3: hielo firme, γ = 0,9. */
export const TABLA_EPISODIOS = 600;
const tabla = new Agente(LAGO, { algo: "q", alpha: 1, gamma: 0.9, eps: 0.5 }, 3);
tabla.episodiosN(TABLA_EPISODIOS);
export const TABLA_ENTRENADA = tabla.Q.slice();
const OPT = valorOptimo(LAGO, 0.9);
/** Mayor diferencia entre la tabla aprendida y la de iteración de valor (casillas jugables). */
export const OPTIMO_TABLA = (() => {
  let d = 0;
  LAGO.celdas.forEach((c, s) => {
    if (c !== "F" && c !== "S") return;
    for (let a = 0; a < 4; a++) d = Math.max(d, Math.abs(OPT[s * 4 + a] - TABLA_ENTRENADA[s * 4 + a]));
  });
  return d;
})();

/* Política de la escena 1: hielo resbaloso, muchos intentos. */
export const RESB_EPISODIOS = 20000;
const resb = new Agente(LAGO_RESB, { algo: "q", alpha: 0.05, gamma: 0.99, eps: 0.3 }, 5);
resb.episodiosN(RESB_EPISODIOS);
export const POLITICA_RESB = resb.Q.slice();
export const EXITO_RESB = evaluar(LAGO_RESB, POLITICA_RESB, 2000, 77).exito;

/** Lo mejor posible en el lago resbaloso (política de iteración de valor con γ = 0,99), evaluado 2000 veces. */
export const OPTIMO_RESB = evaluar(LAGO_RESB, valorOptimo(LAGO_RESB, 0.99, 800), 2000, 77).exito;

/* Escena de exploración: tres valores de ε, mismo lago resbaloso, misma semilla. */
export const EXP_EPISODIOS = 3000;
export const EXP_BASE: Omit<Opciones, "eps"> = { algo: "q", alpha: 0.1, gamma: 0.99 };
export const EXP_EPS = [0.1, 0, 1] as const;
export const EXP_RES = EXP_EPS.map((eps) => {
  const a = new Agente(LAGO_RESB, { ...EXP_BASE, eps }, 21);
  a.episodiosN(EXP_EPISODIOS);
  const ent = a.exitos.slice(-500).reduce((x, y) => x + y, 0) / 500;
  return { eps, entrenando: ent, codiciosa: evaluar(LAGO_RESB, a.Q, 2000, 77).exito };
});

/* Mi trabajo práctico (Python, gymnasium 1.3, numpy): α = 0,1, γ = 0,95, ε de 1 a 0,05 multiplicando por 0,9995, 30 000 episodios. */
export const TP_PY = {
  semillas: [42, 0, 1, 2, 3],
  exito: [0.244, 0.069, 0.733, 0.528, 0.627],
  azar: 0.01,
  optimo: 0.73,
};
export const TP_OPC: Opciones = { algo: "q", alpha: 0.1, gamma: 0.95, eps: 1, epsDecay: 0.9995, epsMin: 0.05 };
export const TP_EPISODIOS = 30000;
