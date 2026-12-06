"use client";

import Link from "next/link";
import { CierreCodigo, LeccionRaiz, Objetivos, Puente, Retos } from "@/app/academy/_kit";
import { GLOSARIO } from "./glosario";
import { EscenaCart, EscenaImpureza, EscenaIntro } from "./escenas-1";
import { EscenaCrecer, EscenaProfundidad, EscenaRegresion } from "./escenas-2";
import { EscenaCasoReal, EscenaLimites } from "./escenas-3";

const OBJETIVOS = [
  "Leer un árbol de decisión como una lista de reglas de sí o no.",
  "Explicar cómo elige cada pregunta: el corte que más baja la impureza (Gini o entropía).",
  "Ver cómo la partición recursiva convierte el plano en rectángulos.",
  "Elegir la profundidad para que no se aprenda los datos de memoria.",
  "Usar un árbol para predecir números y saber por qué no extrapola.",
  "Reconocer sus dos debilidades: fronteras en escalera e inestabilidad.",
];

const RETOS = [
  { id: "corte-optimo", t: "Encontrar el mejor primer corte de todos a mano", href: "#impureza" },
  { id: "prof-justa", t: "Dejar el árbol en la profundidad con más aciertos en socios nuevos", href: "#profundidad" },
];

const CHECKLIST = [
  "¿Mediste en datos que el árbol no vio? Los aciertos de entrenamiento siempre suben con la profundidad.",
  "¿Elegiste max_depth y min_samples_leaf con validación cruzada y no mirando el test?",
  "¿Las clases están desbalanceadas? Mirá recall y precision además de la exactitud.",
  "¿Probaste entrenar con otra semilla o con otra muestra? Si la raíz cambia, no saques conclusiones de una regla puntual.",
  "¿Vas a predecir fuera del rango de los datos? Un árbol responde con la hoja del borde.",
];

const CODIGO = `from sklearn.datasets import load_breast_cancer
from sklearn.model_selection import train_test_split, GridSearchCV
from sklearn.tree import DecisionTreeClassifier, export_text

X, y = load_breast_cancer(return_X_y=True, as_frame=True)
X_tr, X_te, y_tr, y_te = train_test_split(
    X, y, test_size=0.25, random_state=42, stratify=y)

busqueda = GridSearchCV(
    DecisionTreeClassifier(random_state=0),
    {"max_depth": [2, 3, 4, 5, None],
     "min_samples_leaf": [1, 5, 10]},
    cv=5)                      # elige con validación cruzada
busqueda.fit(X_tr, y_tr)

arbol = busqueda.best_estimator_
print(busqueda.best_params_, "test:", arbol.score(X_te, y_te))
print(export_text(arbol, feature_names=list(X.columns)))`;

export default function ArbolesLeccion() {
  return (
    <LeccionRaiz slug="arboles-de-decision" glosario={GLOSARIO}>
      <EscenaIntro />

      <Objetivos
        items={OBJETIVOS}
        nota="Bajá despacio: cada párrafo cambia el gráfico. Donde veas un recuadro punteado, tocá el gráfico."
      />

      <EscenaCart />
      <EscenaImpureza />
      <EscenaCrecer />
      <EscenaProfundidad />
      <EscenaRegresion />
      <EscenaLimites />
      <EscenaCasoReal />

      <CierreCodigo titulo="Antes de creerle a un árbol" checklist={CHECKLIST} codigo={CODIGO} />

      <Retos items={RETOS} />

      <Puente>
        Un árbol solo se lee fácil pero cambia con cada muestra. La próxima lección,{" "}
        <Link href="/academy/supervisado/random-forest" className="text-cyan hover:underline">
          random forest
        </Link>
        , hace crecer cientos de árboles distintos a propósito y los pone a votar. Después,{" "}
        <Link href="/academy/supervisado/gradient-boosting" className="text-cyan hover:underline">
          gradient boosting
        </Link>{" "}
        los pone en fila para que cada uno corrija los residuos del anterior.
      </Puente>
    </LeccionRaiz>
  );
}
