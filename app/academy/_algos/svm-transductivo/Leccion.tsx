"use client";

import { CierreCodigo, LeccionRaiz, Objetivos, Puente, Retos } from "@/app/academy/_kit";
import { GLOSARIO } from "./glosario";
import { EscenaCalle, EscenaHistoria, EscenaVos } from "./escenas-1";
import { EscenaDensidad, EscenaEntrenar } from "./escenas-2";
import { EscenaCaso, EscenaFalla } from "./escenas-3";

const OBJETIVOS = [
  "Explicar qué cambia entre inducción y transducción, y cuándo conviene la segunda.",
  "Leer la fórmula del SVM transductivo: la multa por cada caso sin etiqueta dentro de la calle.",
  "Seguir el entrenamiento de Joachims: etiquetas provisorias, intercambios de a pares y peso creciente.",
  "Reconocer el supuesto de baja densidad y predecir cuándo el método empeora.",
  "Desconfiar de la proporción de clases que le pasás, porque la va a cumplir.",
  "Armar un SVM transductivo propio sobre scikit-learn, que no lo trae.",
];

const RETOS = [{ id: "proporcion", t: "Llegar a 97 % diciéndole una proporción distinta de 50 %", href: "#tsvm-falla" }];

const CHECKLIST = [
  "¿Hay un hueco entre las clases? Mirá una proyección de los datos o el histograma del puntaje.",
  "¿De dónde sale la proporción de clases que le pasás? Con pocas etiquetas, buscala en otra fuente.",
  "¿Escalaste las columnas antes, como en cualquier SVM?",
  "¿Guardaste etiquetas reales fuera del ajuste y le ganaste a la SVM común con las mismas etiquetas?",
  "¿Corriste con varios puntos de partida? Si el resultado cambia mucho, desconfiá.",
  "¿Necesitás predecir casos nuevos después? Entonces volvé a entrenar con ellos o usá la recta final con cuidado.",
];

const CODIGO = `import numpy as np
from sklearn.datasets import load_digits
from sklearn.svm import SVC

def svm_transductivo(X_l, y_l, X_u, C=1.0, C_u=1.0, frac_pos=None):
    """SVM transductivo al estilo Joachims (1999). y_l en {-1, +1}.
    scikit-learn no lo trae: lo armamos con SVC y pesos por muestra."""
    svm = SVC(kernel="linear", C=C).fit(X_l, y_l)
    if frac_pos is None:                      # proporción de las leídas
        frac_pos = np.mean(y_l == 1)
    n_pos = int(round(frac_pos * len(X_u)))
    # 1) etiquetas provisorias respetando la proporción
    orden = np.argsort(-svm.decision_function(X_u))
    y_u = -np.ones(len(X_u))
    y_u[orden[:n_pos]] = 1
    X = np.vstack([X_l, X_u])
    peso = 1e-5                               # 2) las provisorias casi no pesan
    while True:
        for _ in range(500):                  # tope: puede quedar dando vueltas
            w = np.r_[np.ones(len(X_l)), np.full(len(X_u), peso / C)]
            svm = SVC(kernel="linear", C=C).fit(X, np.r_[y_l, y_u],
                                                 sample_weight=w)
            xi = np.maximum(0, 1 - y_u * svm.decision_function(X_u))
            pos = np.where((y_u > 0) & (xi > 0))[0]
            neg = np.where((y_u < 0) & (xi > 0))[0]
            if len(pos) == 0 or len(neg) == 0:
                break
            i, j = pos[np.argmax(xi[pos])], neg[np.argmax(xi[neg])]
            if xi[i] + xi[j] <= 2:            # 3) dar vuelta un par equivocado
                break
            y_u[i], y_u[j] = -1, 1
        if peso >= C_u:
            return svm, y_u
        peso = min(2 * peso, C_u)             # 4) apretar de a poco

X, y = load_digits(return_X_y=True)
m = (y == 3) | (y == 8)
X, y = X[m] / 16, np.where(y[m] == 3, 1, -1)
rng = np.random.RandomState(1)
leidas = np.r_[rng.choice(np.where(y == 1)[0], 1),
               rng.choice(np.where(y == -1)[0], 1)]
resto = np.setdiff1d(np.arange(len(y)), leidas)

comun = SVC(kernel="linear").fit(X[leidas], y[leidas])
print("SVM común:", round(comun.score(X[resto], y[resto]), 3))   # 0.656
modelo, y_u = svm_transductivo(X[leidas], y[leidas], X[resto],
                               frac_pos=0.5)
print("transductivo:", round(np.mean(y_u == y[resto]), 3))  # 0.966`;

export default function SvmTransductivoLeccion() {
  return (
    <LeccionRaiz slug="svm-transductivo" glosario={GLOSARIO}>
      <EscenaVos />

      <Objetivos
        items={OBJETIVOS}
        nota="Bajá despacio: cada párrafo cambia el gráfico. Donde veas un recuadro punteado, tocá el gráfico."
      />

      <EscenaHistoria />
      <EscenaCalle />
      <EscenaEntrenar />
      <EscenaDensidad />
      <EscenaFalla />
      <EscenaCaso />

      <CierreCodigo titulo="Antes de creerle a un SVM transductivo" checklist={CHECKLIST} codigo={CODIGO} />

      <Retos items={RETOS} />

      <Puente>
        Si la calle y los vectores de soporte te quedaron flojos, la lección de SVM los arma desde cero. El autoentrenamiento
        y la propagación de etiquetas usan la misma apuesta por otros caminos: el primero confía en las respuestas seguras de
        un modelo, la segunda contagia etiquetas por un grafo de vecinos. Y DBSCAN, sin ninguna etiqueta, busca justamente las
        zonas densas que acá la frontera evita cortar.
      </Puente>
    </LeccionRaiz>
  );
}
