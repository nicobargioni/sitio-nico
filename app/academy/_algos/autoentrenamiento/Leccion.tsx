"use client";

import { CierreCodigo, LeccionRaiz, Objetivos, Puente, Retos } from "@/app/academy/_kit";
import { GLOSARIO } from "./glosario";
import { EscenaCiclo, EscenaHistoria, EscenaVos } from "./escenas-1";
import { EscenaConfianza, EscenaUmbral } from "./escenas-2";
import { EscenaCaso, EscenaFalla } from "./escenas-3";

const OBJETIVOS = [
  "Explicar por qué etiquetar es lo caro y qué aportan los datos sin etiqueta.",
  "Describir el ciclo del autoentrenamiento: entrenar, predecir, quedarte con lo seguro y repetir.",
  "Leer la confianza de un modelo y elegir un umbral que no deje pasar errores.",
  "Reconocer el sesgo de confirmación cuando una pseudoetiqueta mal se contagia.",
  "Saber cuándo no conviene: datos sin grupos, etiquetas iniciales dudosas o confianza exagerada.",
  "Usar SelfTrainingClassifier de scikit-learn y medir si de verdad mejoró.",
];

const RETOS = [{ id: "cien-en-3", t: "Llegar a 100 % de acierto en 3 rondas o menos eligiendo el umbral", href: "#auto-umbral" }];

const CHECKLIST = [
  "¿Separaste un grupo de etiquetas reales que el modelo nunca ve, para medir antes y después?",
  "¿Revisaste dos veces las pocas etiquetas iniciales? Un error ahí se multiplica.",
  "¿La confianza de tu modelo es honesta? Mirá si da 99 % lejos de todos los datos.",
  "¿El umbral va con tu modelo? Contá cuántas pseudoetiquetas entran por ronda: ni cero ni todas de golpe.",
  "¿Los datos forman grupos? Si las clases se pisan, el autoentrenamiento puede empeorar.",
  "¿Le ganaste a la línea de base de entrenar sólo con las etiquetas que tenías?",
];

const CODIGO = `import numpy as np
from sklearn.datasets import load_digits
from sklearn.model_selection import train_test_split
from sklearn.semi_supervised import SelfTrainingClassifier
from sklearn.svm import SVC

X, y = load_digits(return_X_y=True)
X = X / 16
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.3,
                                          stratify=y, random_state=0)

# Escondemos el 95 % de las etiquetas de train: -1 = sin etiqueta.
rng = np.random.RandomState(0)
y_semi = y_tr.copy()
y_semi[rng.rand(len(y_tr)) < 0.95] = -1
con = y_semi != -1

svc = lambda: SVC(probability=True, gamma="scale", random_state=0)
solo = svc().fit(X_tr[con], y_semi[con])

# El umbral depende de qué tan confiado es el modelo:
# esta SVM casi nunca pasa 0,75 con pocas etiquetas.
auto = SelfTrainingClassifier(svc(), threshold=0.5, max_iter=10)
auto.fit(X_tr, y_semi)

print("etiquetas reales:", con.sum())                         # 78
print("sólo etiquetados:", round(solo.score(X_te, y_te), 3))  # 0.817
print("autoentrenamiento:", round(auto.score(X_te, y_te), 3)) # 0.904
print("pseudoetiquetas:", (auto.labeled_iter_ > 0).sum())`;

export default function AutoentrenamientoLeccion() {
  return (
    <LeccionRaiz slug="autoentrenamiento" glosario={GLOSARIO}>
      <EscenaVos />

      <Objetivos
        items={OBJETIVOS}
        nota="Bajá despacio: cada párrafo cambia el gráfico. Donde veas un recuadro punteado, tocá el gráfico."
      />

      <EscenaHistoria />
      <EscenaCiclo />
      <EscenaConfianza />
      <EscenaUmbral />
      <EscenaFalla />
      <EscenaCaso />

      <CierreCodigo titulo="Antes de creerle al autoentrenamiento" checklist={CHECKLIST} codigo={CODIGO} />

      <Retos items={RETOS} />

      <Puente>
        El autoentrenamiento se apoya en un modelo cualquiera y en su confianza. La propagación de etiquetas, la siguiente
        lección, se salta el modelo: arma una red de vecinos como la de KNN y deja que las etiquetas se contagien por ella.
        Y el SVM transductivo busca directamente una frontera que pase por donde no hay datos.
      </Puente>
    </LeccionRaiz>
  );
}
