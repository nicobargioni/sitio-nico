"use client";

import { CierreCodigo, LeccionRaiz, Objetivos, Puente, Retos } from "@/app/academy/_kit";
import { GLOSARIO } from "./glosario";
import { EscenaHistoria, EscenaIntro, EscenaTabla } from "./escenas-1";
import { EscenaExplorar, EscenaLaboratorio, EscenaRegla } from "./escenas-2";
import { EscenaCaso, EscenaFalla } from "./escenas-3";

const OBJETIVOS = [
  "Explicar qué es aprender sin modelo y en qué se diferencia de iteración de valor.",
  "Leer una tabla Q y sacar de ella la política: qué hacer en cada estado.",
  "Hacer a mano la cuenta de la regla de Q-Learning y decir qué papel juegan α y γ.",
  "Elegir cuánto explorar con ε-greedy y explicar por qué Q-Learning aprende aunque explore al azar.",
  "Reconocer cuándo la tabla no alcanza y por qué ahí entran las redes neuronales.",
  "Entrenar y evaluar un agente en FrozenLake con numpy y Gymnasium sin engañarte con una sola semilla.",
];

const RETOS = [
  { id: "lago-a-mano", t: "Cruzar el lago resbaloso a mano hasta la meta", href: "#lago" },
  { id: "valor-al-inicio", t: "Hacer que el valor de la meta llegue hasta la casilla de inicio", href: "#regla" },
  { id: "lab-60", t: "Llegar al 60 % con la política codiciosa en el laboratorio", href: "#laboratorio" },
];

const CHECKLIST = [
  "¿Comparaste contra un agente al azar? En FrozenLake resbaloso, el azar llega al 1 %; cualquier cosa tiene que ganarle por mucho.",
  "¿Evaluaste la política sin explorar (ε = 0) y en muchas partidas nuevas, no con la curva de entrenamiento?",
  "¿Corriste varias semillas y reportaste el promedio y el rango? Una sola corrida puede dar 7 % o 73 %.",
  "¿Distinguiste terminated (el juego terminó) de truncated (se cortó por tiempo) al calcular el objetivo?",
  "¿Tu tabla entra en memoria y cada casillero se visita muchas veces? Si no, la tabla no es la herramienta.",
];

const CODIGO = `import numpy as np
import gymnasium as gym

env = gym.make("FrozenLake-v1", map_name="4x4", is_slippery=True)
rng = np.random.default_rng(42)
Q = np.zeros((env.observation_space.n, env.action_space.n))
alpha, gamma, eps = 0.1, 0.99, 1.0

def elegir(s):
    if rng.random() < eps:                       # explorar
        return int(env.action_space.sample())
    return int(rng.choice(np.flatnonzero(Q[s] == Q[s].max())))  # mejor, empates al azar

env.action_space.seed(42)
for ep in range(20_000):
    s, _ = env.reset(seed=42 if ep == 0 else None)
    terminado = truncado = False
    while not (terminado or truncado):
        a = elegir(s)
        s2, r, terminado, truncado, _ = env.step(a)
        futuro = 0.0 if terminado else Q[s2].max()   # truncado: el futuro sigue
        Q[s, a] += alpha * (r + gamma * futuro - Q[s, a])
        s = s2
    eps = max(0.05, eps * 0.9995)

# Evaluar sin explorar, en partidas nuevas
exitos = 0
for _ in range(1000):
    s, _ = env.reset()
    terminado = truncado = False
    while not (terminado or truncado):
        s, r, terminado, truncado, _ = env.step(int(Q[s].argmax()))
    exitos += r > 0
print("éxito:", exitos / 1000)   # repetilo con varias semillas`;

export default function QLearningLeccion() {
  return (
    <LeccionRaiz slug="q-learning" glosario={GLOSARIO}>
      <EscenaIntro />

      <Objetivos
        items={OBJETIVOS}
        nota="Bajá despacio: cada párrafo cambia el gráfico. Donde veas un recuadro punteado, tocá el gráfico. Todos los agentes de esta página aprenden de verdad en tu navegador."
      />

      <EscenaHistoria />
      <EscenaTabla />
      <EscenaRegla />
      <EscenaExplorar />
      <EscenaLaboratorio />
      <EscenaFalla />
      <EscenaCaso />

      <CierreCodigo titulo="Antes de creerle a un agente" checklist={CHECKLIST} codigo={CODIGO} />

      <Retos items={RETOS} />

      <Puente>
        Q-Learning aprende la mejor jugada aunque mientras tanto explore al azar, y por eso a veces aprende caminos que,
        explorando, son peligrosos. La próxima lección, SARSA, cambia una sola palabra de la regla para que el agente
        aprenda de lo que hace de verdad. Y si te quedó la duda de qué pasa cuando la tabla no entra, la respuesta es la
        Deep Q-Network: la misma regla con una red neuronal en lugar de la planilla.
      </Puente>
    </LeccionRaiz>
  );
}
