"use client";

import { CierreCodigo, LeccionRaiz, Objetivos, Puente, Retos } from "@/app/academy/_kit";
import { GLOSARIO } from "./glosario";
import { EscenaDiferencia, EscenaHistoria, EscenaIntro } from "./escenas-1";
import { EscenaCarrera, EscenaEpsilon } from "./escenas-2";
import { EscenaCaso, EscenaCuando, EscenaFalla } from "./escenas-3";

const OBJETIVOS = [
  "Escribir la regla de SARSA y señalar la única diferencia con la de Q-Learning.",
  "Explicar qué significa aprender sobre la política y fuera de ella, con el ejemplo del acantilado.",
  "Predecir qué ruta aprende cada uno según cuánto explora.",
  "Elegir entre SARSA y Q-Learning según si equivocarse cuesta caro o si querés aprender de datos ajenos.",
  "Reconocer cuándo la prudencia de SARSA se vuelve un costo.",
  "Entrenar y comparar los dos en CliffWalking con numpy y Gymnasium.",
];

const RETOS = [
  { id: "ruta-segura", t: "Elegir la ruta con mejor promedio cuando caminás distraído", href: "#acantilado" },
  { id: "mismo-camino", t: "Lograr que Q-Learning y SARSA aprendan la misma ruta", href: "#epsilon" },
  { id: "ventaja-100", t: "Encontrar un ε donde SARSA le saque 100 puntos de ventaja a Q-Learning", href: "#falla" },
];

const CHECKLIST = [
  "¿Las caídas durante el entrenamiento cuestan algo real? Si no (simulación), Q-Learning te da la mejor ruta.",
  "¿Vas a seguir explorando cuando lo uses? Entonces la política que te importa es la de SARSA.",
  "¿Evaluaste la política sin explorar? La de SARSA puede ser más larga, o incluso trabarse.",
  "¿Comparaste con la misma semilla, los mismos α, γ y ε, y varias semillas? Si no, la diferencia puede ser azar.",
  "¿Necesitás aprender de datos que juntó otro? SARSA no puede: hace falta un método fuera de política.",
];

const CODIGO = `import numpy as np
import gymnasium as gym

def entrenar(algo, semilla, episodios=500, alpha=0.5, gamma=1.0, eps=0.1):
    env = gym.make("CliffWalking-v1")
    rng = np.random.default_rng(semilla)
    Q = np.zeros((env.observation_space.n, env.action_space.n))

    def elegir(s):
        if rng.random() < eps:
            return int(rng.integers(env.action_space.n))
        return int(rng.choice(np.flatnonzero(Q[s] == Q[s].max())))

    recompensas = []
    for ep in range(episodios):
        s, _ = env.reset(seed=semilla if ep == 0 else None)
        a = elegir(s)
        total, terminado, truncado = 0, False, False
        while not (terminado or truncado):
            s2, r, terminado, truncado, _ = env.step(a)
            a2 = elegir(s2)                       # la acción que de verdad va a hacer
            if terminado:
                futuro = 0.0
            elif algo == "sarsa":
                futuro = Q[s2, a2]                # SARSA: lo que va a hacer
            else:
                futuro = Q[s2].max()              # Q-Learning: lo mejor posible
            Q[s, a] += alpha * (r + gamma * futuro - Q[s, a])
            s, a, total = s2, a2, total + r
        recompensas.append(total)
    return Q, recompensas

for algo in ["q", "sarsa"]:
    medias = [np.mean(entrenar(algo, s)[1][-100:]) for s in range(10)]
    print(algo, "media últimos 100:", round(np.mean(medias), 1))`;

export default function SarsaLeccion() {
  return (
    <LeccionRaiz slug="sarsa" glosario={GLOSARIO}>
      <EscenaIntro />

      <Objetivos
        items={OBJETIVOS}
        nota="Bajá despacio: cada párrafo cambia el gráfico. Donde veas un recuadro punteado, tocá el gráfico. Los dos agentes aprenden de verdad en tu navegador."
      />

      <EscenaHistoria />
      <EscenaDiferencia />
      <EscenaCarrera />
      <EscenaEpsilon />
      <EscenaCuando />
      <EscenaFalla />
      <EscenaCaso />

      <CierreCodigo titulo="Antes de elegir entre SARSA y Q-Learning" checklist={CHECKLIST} codigo={CODIGO} />

      <Retos items={RETOS} />

      <Puente>
        Con SARSA cerrás los métodos de tabla del aprendizaje por refuerzo: Q-Learning aprende la mejor jugada, SARSA la
        mejor jugada para cómo jugás. Lo que sigue fuera de Academy clásico es cambiar la tabla por una red neuronal: la
        Deep Q-Network de Atari es Q-Learning con esa red, y su memoria de jugadas viejas sólo funciona porque Q-Learning
        aprende fuera de política. Si te salteaste la anterior, volvé a Q-Learning para ver la regla desde cero.
      </Puente>
    </LeccionRaiz>
  );
}
