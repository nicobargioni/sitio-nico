"use client";

import { CierreCodigo, LeccionRaiz, Objetivos, Puente, Retos, Term } from "@/app/academy/_kit";
import { GLOSARIO } from "./glosario";
import { EscenaDescuento, EscenaIntro, EscenaVocabulario } from "./escenas-1";
import { EscenaBarridos, EscenaBellman, EscenaPolitica } from "./escenas-2";
import { EscenaEditor, EscenaFalla, EscenaFrozen, EscenaTerreno } from "./escenas-3";

const OBJETIVOS = [
  "Describir un problema de refuerzo con estados, acciones, transiciones, recompensas y descuento (un MDP).",
  "Explicar por qué la recompensa que llega tarde obliga a pensar en el valor de cada estado.",
  "Elegir γ sabiendo qué cambia entre un agente miope y uno paciente.",
  "Escribir la ecuación de Bellman y correr iteración de valor hasta que converja.",
  "Sacar la política de los valores y anticipar cómo cambia cuando el mundo resbala.",
  "Reconocer los dos límites del método: demasiados estados y la necesidad de conocer las reglas.",
];

const RETOS = [
  { id: "gamma-giro", t: "Dar vuelta la flecha de salida hacia el premio grande moviendo γ", href: "#politica" },
  { id: "laberinto-14", t: "Armar un laberinto donde el cadete necesite 14 pasos o más", href: "#editor" },
];

const CHECKLIST = [
  "¿Conocés de verdad las transiciones y las recompensas? Si las estimaste, el resultado hereda ese error.",
  "¿Los estados entran en memoria? Contalos antes: cada variable nueva los multiplica.",
  "¿Elegiste γ por el problema (cuánto importa el futuro) y no por costumbre?",
  "¿Paraste cuando el cambio máximo Δ bajó de un umbral, y no después de un número fijo de vueltas?",
  "¿Simulaste la política resultante en el entorno para ver si se comporta como dicen los valores?",
];

const CODIGO = `import numpy as np
import gymnasium as gym

env = gym.make("FrozenLake-v1", is_slippery=True)
P = env.unwrapped.P           # P[s][a] = [(prob, s2, r, terminó), ...]
nS, nA = env.observation_space.n, env.action_space.n
gamma, tol = 0.99, 1e-8

V = np.zeros(nS)
while True:                   # iteración de valor
    Q = np.array([[sum(p * (r + gamma * V[s2] * (not fin))
                       for p, s2, r, fin in P[s][a])
                   for a in range(nA)] for s in range(nS)])
    V_nuevo = Q.max(axis=1)
    delta = np.abs(V_nuevo - V).max()
    V = V_nuevo
    if delta < tol:
        break

politica = Q.argmax(axis=1)   # 0 izq · 1 abajo · 2 der · 3 arriba
print(V.reshape(4, 4).round(2))

exitos = 0                    # probar la política en el entorno
for ep in range(1000):
    s, _ = env.reset(seed=ep)
    fin = cortado = False
    while not (fin or cortado):
        s, r, fin, cortado, _ = env.step(int(politica[s]))
    exitos += r
print("llega el", exitos / 10, "%")`;

export default function IteracionDeValorLeccion() {
  return (
    <LeccionRaiz slug="iteracion-de-valor" glosario={GLOSARIO}>
      <EscenaIntro />

      <Objetivos
        items={OBJETIVOS}
        nota="Bajá despacio: cada párrafo cambia el gráfico. Donde veas un recuadro punteado, tocá el gráfico. Todos los valores se calculan en tu navegador."
      />

      <EscenaVocabulario />
      <EscenaDescuento />
      <EscenaBellman />
      <EscenaBarridos />
      <EscenaPolitica />
      <EscenaEditor />
      <EscenaTerreno />
      <EscenaFalla />
      <EscenaFrozen />

      <CierreCodigo titulo="Antes de creerle a una iteración de valor" checklist={CHECKLIST} codigo={CODIGO} />

      <Retos items={RETOS} />

      <Puente>
        Todo esta lección supuso algo enorme: que conocés las reglas del juego, la P y la R. ¿Y si no las conocés? ¿Si
        el cadete no sabe dónde están los pozos ni cuánto patina, y sólo puede salir a la calle y ver qué pasa? Esa es
        la pregunta de <Term k="q-learning">Q-Learning</Term>: aprender los valores Q a prueba y error, una movida por
        vez, sin mapa.
      </Puente>
    </LeccionRaiz>
  );
}
