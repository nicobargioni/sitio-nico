"use client";

import { CierreCodigo, LeccionRaiz, Objetivos, Puente, Retos } from "@/app/academy/_kit";
import { GLOSARIO } from "./glosario";
import { EscenaIntro, EscenaNeurona, EscenaRosenblatt, EscenaXor } from "./escenas-1";
import { EscenaActivaciones, EscenaCapaOculta, EscenaEntrenar, EscenaRetro } from "./escenas-2";
import { EscenaCasoReal, EscenaSobreajuste, EscenaSuperficie } from "./escenas-3";

const OBJETIVOS = [
  "Explicar por qué una neurona sola es una regresión logística y por qué su frontera siempre es recta.",
  "Mostrar con el XOR qué problemas no se resuelven con una recta y cómo los resuelve una capa oculta.",
  "Contar cómo aprende una red: propagación hacia adelante, retropropagación y descenso de gradiente.",
  "Elegir una función de activación y explicar el problema del gradiente que se desvanece.",
  "Detectar el sobreajuste y frenarlo con alpha y parada temprana.",
  "Entrenar un MLPClassifier o MLPRegressor en scikit-learn sin caer en las trampas típicas.",
];

const RETOS = [
  { id: "neurona-a-mano", t: "Ajustar la neurona a mano hasta una pérdida de 0,35 o menos", href: "#neurona" },
  { id: "espiral", t: "Bajar la pérdida de la espiral por debajo de 0,1", href: "#entrenar" },
  { id: "test-85", t: "Llegar al 85 % en test con 64 neuronas sin que memorice", href: "#sobreajuste" },
];

const CHECKLIST = [
  "¿Escalaste las variables (StandardScaler) ajustando el escalador sólo con train?",
  "¿Probaste antes un modelo simple? Si una regresión logística o lineal da casi lo mismo, quedate con ella.",
  "¿Train y test dan parecido? Si train es mucho mejor, subí alpha o activá early_stopping.",
  "¿Probaste varias semillas (random_state)? Si el resultado cambia mucho, la diferencia con otro modelo puede ser azar.",
  "¿La diferencia con otros modelos es más grande que lo que mueve un solo caso de test?",
];

const CODIGO = `from sklearn.model_selection import train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.neural_network import MLPClassifier, MLPRegressor
from sklearn.linear_model import LogisticRegression

X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.2,
                                          stratify=y, random_state=42)

base = make_pipeline(StandardScaler(), LogisticRegression())
red = make_pipeline(
    StandardScaler(),                     # se ajusta sólo con train
    MLPClassifier(hidden_layer_sizes=(16,),  # 1 capa oculta de 16
                  activation="relu",
                  alpha=1e-3,             # regularización L2
                  early_stopping=True,    # aparta 10 % para validar
                  max_iter=2000,
                  random_state=42))

for nombre, m in [("logística", base), ("red", red)]:
    m.fit(X_tr, y_tr)
    print(nombre, "train", m.score(X_tr, y_tr),
          "test", m.score(X_te, y_te))

# Para predecir un número: MLPRegressor con los mismos parámetros
# (y score devuelve el R²).`;

export default function PerceptronMulticapaLeccion() {
  return (
    <LeccionRaiz slug="perceptron-multicapa" glosario={GLOSARIO}>
      <EscenaIntro />

      <Objetivos
        items={OBJETIVOS}
        nota="Bajá despacio: cada párrafo cambia el gráfico. Donde veas un recuadro punteado, tocá el gráfico. Las redes de esta página se entrenan de verdad en tu navegador."
      />

      <EscenaRosenblatt />
      <EscenaNeurona />
      <EscenaXor />
      <EscenaCapaOculta />
      <EscenaEntrenar />
      <EscenaActivaciones />
      <EscenaRetro />
      <EscenaSuperficie />
      <EscenaSobreajuste />
      <EscenaCasoReal />

      <CierreCodigo titulo="Antes de creerle a una red" checklist={CHECKLIST} codigo={CODIGO} />

      <Retos items={RETOS} />

      <Puente>
        Una neurona es una regresión logística y el motor es el descenso de gradiente de la regresión lineal: el perceptrón
        multicapa los apila. Si querés otra forma de curvar fronteras sin capas, mirá las máquinas de vectores de soporte.
        Y si tus datos son una tabla, compará siempre con gradient boosting antes de quedarte con la red.
      </Puente>
    </LeccionRaiz>
  );
}
