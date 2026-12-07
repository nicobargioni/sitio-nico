"use client";

import { CierreCodigo, LeccionRaiz, Objetivos, Puente, Retos } from "@/app/academy/_kit";
import { GLOSARIO } from "./glosario";
import { EscenaCambia, EscenaHistoria, EscenaIntro } from "./escenas-1";
import { EscenaCodicioso, EscenaEpsilon, EscenaThompson, EscenaUcb } from "./escenas-2";
import { EscenaCarrera, EscenaFalla, EscenaTitulares } from "./escenas-3";

const OBJETIVOS = [
  "Explicar qué cambia en el aprendizaje por refuerzo: no hay tabla, el agente fabrica sus propios datos actuando.",
  "Usar el vocabulario base: agente, entorno, acción, recompensa, política y estado.",
  "Describir el dilema de explorar o explotar y medirlo con el arrepentimiento acumulado.",
  "Comparar ε-greedy, UCB y muestreo de Thompson, y decir cuándo conviene cada uno.",
  "Adaptar un bandido a un mundo que cambia con un paso fijo α.",
  "Decidir entre un test A/B y un bandido para probar titulares.",
];

const RETOS = [
  { id: "cien-fichas", t: "Gastar tus 100 fichas perdiendo menos de 8 premios esperados", href: "#jugar" },
  { id: "epsilon-46", t: "Encontrar un ε que pierda menos de 46 premios en 1000 tiradas", href: "#epsilon" },
  { id: "alfa-equilibrio", t: "Encontrar un α que juegue la mejor más del 80 % con cambio y sin cambio", href: "#falla" },
];

const CHECKLIST = [
  "¿La recompensa mide lo que de verdad querés? Si premiás clics, vas a obtener anzuelos.",
  "¿Las opciones cambian con el tiempo? Entonces usá un paso fijo α o una ventana reciente.",
  "¿Cada usuario es distinto? Mirá bandidos contextuales antes de forzar un ganador único.",
  "¿Necesitás una conclusión con significancia para una decisión duradera? Eso es un test A/B, no un bandido.",
  "¿Simulaste antes con tasas parecidas a las tuyas, comparando contra un reparto parejo?",
];

const CODIGO = `import numpy as np

rng = np.random.default_rng(42)
p = np.array([0.25, 0.50, 0.35, 0.60, 0.45])  # ocultas para el agente
T, K = 1000, len(p)

def jugar(politica, eps=0.1):
    n = np.zeros(K); s = np.zeros(K); perdido = 0.0
    for t in range(1, T + 1):
        if politica == "thompson":
            a = np.argmax(rng.beta(1 + s, 1 + n - s))
        elif (n == 0).any():
            a = np.argmin(n)                      # probar cada una
        elif politica == "ucb":
            a = np.argmax(s / n + np.sqrt(2 * np.log(t) / n))
        else:                                     # ε-greedy
            a = rng.integers(K) if rng.random() < eps \\
                else np.argmax(s / n)
        r = rng.random() < p[a]                   # el entorno contesta
        n[a] += 1; s[a] += r
        perdido += p.max() - p[a]                 # arrepentimiento
    return perdido

for pol in ["epsilon", "ucb", "thompson"]:
    print(pol, np.mean([jugar(pol) for _ in range(200)]))`;

export default function BandidosLeccion() {
  return (
    <LeccionRaiz slug="bandidos-multibrazo" glosario={GLOSARIO}>
      <EscenaIntro />

      <Objetivos
        items={OBJETIVOS}
        nota="Bajá despacio: cada párrafo cambia el gráfico. Donde veas un recuadro punteado, tocá el gráfico. Las máquinas y los agentes de esta página juegan de verdad en tu navegador."
      />

      <EscenaCambia />
      <EscenaHistoria />
      <EscenaCodicioso />
      <EscenaEpsilon />
      <EscenaUcb />
      <EscenaThompson />
      <EscenaCarrera />
      <EscenaFalla />
      <EscenaTitulares />

      <CierreCodigo titulo="Antes de soltar un bandido" checklist={CHECKLIST} codigo={CODIGO} />

      <Retos items={RETOS} />

      <Puente>
        En los bandidos hay un solo estado y el premio llega enseguida. Agregale estados (casillas de un mapa, posiciones
        de un juego) y premios que llegan veinte movidas después, y aparece la pregunta de la lección siguiente,
        iteración de valor: ¿cuánto vale estar acá?
      </Puente>
    </LeccionRaiz>
  );
}
