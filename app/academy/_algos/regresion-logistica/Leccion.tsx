"use client";

import { CierreCodigo, LeccionRaiz, Objetivos, Puente, Retos } from "@/app/academy/_kit";
import { GLOSARIO } from "./glosario";
import { EscenaHistoria, EscenaIntro, EscenaRecta, EscenaSigmoide } from "./escenas-1";
import { EscenaEntrenar, EscenaPerdida, EscenaUmbral } from "./escenas-2";
import { EscenaCancer, EscenaFalla, EscenaFrontera } from "./escenas-3";

const OBJETIVOS = [
  "Explicar por qué una recta no sirve para responder sí o no.",
  "Leer la curva S y decir qué hacen el peso y el sesgo.",
  "Traducir un peso a «cada unidad multiplica las chances por tanto».",
  "Explicar por qué se entrena con log-loss y no con el error al cuadrado.",
  "Elegir un umbral mirando la matriz de confusión, la precision y el recall.",
  "Reconocer cuándo la frontera recta no alcanza y cómo arreglarlo.",
];

const RETOS = [
  { id: "pocos-pasos", t: "Llegar al fondo de la log-loss en 6 pasos o menos", href: "#entrenar" },
  { id: "precision-100", t: "Precision de 100 % con recall de al menos 60 %", href: "#umbral" },
  { id: "cancer-20", t: "Dejar menos de 20 tumores malignos sin detectar", href: "#cancer" },
];

const CHECKLIST = [
  "¿Mediste contra el baseline de decir siempre la clase más común? Con clases desbalanceadas, 90 % de acierto puede no valer nada.",
  "¿Elegiste el umbral según el costo de cada error, con datos de validación, y no por costumbre en 50 %?",
  "¿Escalaste las variables (con lo aprendido sólo en train) antes de comparar pesos o regularizar?",
  "¿Miraste si la frontera recta alcanza o hace falta crear variables (o usar otro modelo)?",
  "Si vas a usar las probabilidades como tales, ¿comprobaste la calibración?",
];

const CODIGO = `from sklearn.datasets import load_breast_cancer
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import make_pipeline
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import confusion_matrix, precision_score, recall_score

X, y = load_breast_cancer(return_X_y=True)
y = 1 - y                      # 1 = maligno
X_tr, X_te, y_tr, y_te = train_test_split(
    X, y, test_size=0.2, random_state=42, stratify=y)

modelo = make_pipeline(StandardScaler(), LogisticRegression(C=1.0))
modelo.fit(X_tr, y_tr)

p = modelo.predict_proba(X_te)[:, 1]   # probabilidad de maligno
for umbral in [0.5, 0.3]:
    pred = (p >= umbral).astype(int)
    print(umbral, confusion_matrix(y_te, pred).ravel(),
          "precision", precision_score(y_te, pred),
          "recall", recall_score(y_te, pred))`;

export default function RegresionLogisticaLeccion() {
  return (
    <LeccionRaiz slug="regresion-logistica" glosario={GLOSARIO}>
      <EscenaIntro />

      <Objetivos
        items={OBJETIVOS}
        nota="Bajá despacio: cada párrafo cambia el gráfico. Donde veas un recuadro punteado, tocá el gráfico."
      />

      <EscenaHistoria />
      <EscenaRecta />
      <EscenaSigmoide />
      <EscenaPerdida />
      <EscenaEntrenar />
      <EscenaUmbral />
      <EscenaFrontera />
      <EscenaFalla />
      <EscenaCancer />

      <CierreCodigo titulo="Antes de creerle a una regresión logística" checklist={CHECKLIST} codigo={CODIGO} />

      <Retos items={RETOS} />

      <Puente>
        La regresión logística es una recta metida en una curva S. Naive Bayes llega a probabilidades parecidas por otro
        camino: contando cuántas veces aparece cada pista en cada clase. Y si apilás muchas logísticas en capas, tenés un
        perceptrón multicapa, que puede dibujar fronteras curvas sin que le inventes las variables.
      </Puente>
    </LeccionRaiz>
  );
}
