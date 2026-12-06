"use client";

import { CierreCodigo, LeccionRaiz, Objetivos, Puente, Retos } from "@/app/academy/_kit";
import { GLOSARIO } from "./glosario";
import { EscenaApertura, EscenaHistoria, EscenaMargen } from "./escenas-1";
import { EscenaC, EscenaKernel, EscenaRBF } from "./escenas-2";
import { EscenaCaso, EscenaFallas } from "./escenas-3";

const OBJETIVOS = [
  "Explicar por qué, entre muchas rectas que separan, la SVM elige la de margen más ancho.",
  "Señalar los vectores de soporte y anticipar qué pasa si movés un punto.",
  "Ajustar C para decidir cuántos errores aceptar a cambio de una calle más ancha.",
  "Contar con un dibujo en 3D cómo el truco del kernel convierte una recta en una curva.",
  "Elegir γ sin caer en una frontera demasiado rígida ni en islas que memorizan.",
  "Entrenar una SVM con scikit-learn sin olvidarte de escalar ni de calibrar.",
];

const RETOS = [
  { id: "c-ancho", t: "Conseguir 94,5 % en test con una calle de más de 3 de ancho", href: "#svm-c" },
  { id: "rbf-pocos", t: "Llegar a 95 % en test con 10 vectores de soporte o menos", href: "#svm-rbf" },
  { id: "cancer-fn", t: "95 % en test con 3 tumores malignos sin detectar o menos", href: "#svm-caso" },
];

const CHECKLIST = [
  "¿Escalaste las columnas, y el escalado se ajustó sólo con train (adentro de un Pipeline)?",
  "¿Elegiste C (y γ, si usás RBF) con validación cruzada y no mirando el test?",
  "¿Le gana con claridad a la línea de base, por ejemplo a decir siempre la clase más común?",
  "¿Cuántos puntos son vectores de soporte? Si son casi todos, está memorizando o el problema no se separa.",
  "Si vas a usar el puntaje como probabilidad, ¿lo calibraste (probability=True o CalibratedClassifierCV)?",
  "¿Miraste el error que más cuesta (por ejemplo, los falsos negativos) y no sólo la exactitud?",
];

const CODIGO = `from sklearn.datasets import load_breast_cancer
from sklearn.model_selection import train_test_split, GridSearchCV
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.svm import SVC
from sklearn.metrics import classification_report

X, y = load_breast_cancer(return_X_y=True)
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.25,
                                          stratify=y, random_state=42)

# El escalado va adentro del pipeline: se ajusta sólo con train.
modelo = make_pipeline(StandardScaler(), SVC())
grilla = {"svc__kernel": ["linear", "rbf"],
          "svc__C": [0.1, 1, 10, 100],
          "svc__gamma": ["scale", 0.01, 0.1]}
busqueda = GridSearchCV(modelo, grilla, cv=5).fit(X_tr, y_tr)

print(busqueda.best_params_)
print(classification_report(y_te, busqueda.predict(X_te),
                            target_names=["maligno", "benigno"]))`;

export default function SvmLeccion() {
  return (
    <LeccionRaiz slug="svm" glosario={GLOSARIO}>
      <EscenaApertura />

      <Objetivos
        items={OBJETIVOS}
        nota="Bajá despacio: cada párrafo cambia el gráfico. Donde veas un recuadro punteado, tocá el gráfico."
      />

      <EscenaHistoria />
      <EscenaMargen />
      <EscenaC />
      <EscenaKernel />
      <EscenaRBF />
      <EscenaFallas />
      <EscenaCaso />

      <CierreCodigo titulo="Antes de creerle a una SVM" checklist={CHECKLIST} codigo={CODIGO} />

      <Retos items={RETOS} />

      <Puente>
        La SVM busca una sola frontera y la empuja lejos de todos. El perceptrón multicapa también parte de rectas, pero en
        lugar de un kernel fijo apila capas que aprenden solas qué columnas nuevas
        construir. Y si te quedaste con ganas de probabilidades de verdad, Naive Bayes las da desde el principio.
      </Puente>
    </LeccionRaiz>
  );
}
