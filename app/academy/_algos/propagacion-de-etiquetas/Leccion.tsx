"use client";

import { CierreCodigo, LeccionRaiz, Objetivos, Puente, Retos } from "@/app/academy/_kit";
import { GLOSARIO } from "./glosario";
import { EscenaGrafo, EscenaHistoria, EscenaVos } from "./escenas-1";
import { EscenaPintar, EscenaSigma, EscenaTinta } from "./escenas-2";
import { EscenaCaso, EscenaFalla } from "./escenas-3";

const OBJETIVOS = [
  "Explicar por qué dos etiquetas pueden alcanzar si los datos tienen forma.",
  "Armar el grafo de vecinos y elegir k o σ sin romperlo ni mezclar clases.",
  "Seguir paso a paso cómo la tinta se reparte y por qué se estabiliza.",
  "Elegir entre etiquetas fijas (LabelPropagation) y suaves (LabelSpreading) según confíes en ellas.",
  "Reconocer los puentes de ruido y los datos sin estructura, donde propagar empeora.",
  "Correr las dos variantes de scikit-learn y compararlas con una línea de base honesta.",
];

const RETOS = [{ id: "tres-mal", t: "Llegar a 100 % de acierto sin borrar las tres etiquetas equivocadas", href: "#prop-pintar" }];

const CHECKLIST = [
  "¿Escalaste las columnas? El grafo depende de las distancias.",
  "¿El grafo tiene pedazos sueltos sin ninguna etiqueta? Esos puntos quedan sin respuesta.",
  "¿Probaste varios k (o σ) y miraste si el acierto cambia mucho? Si cambia, el resultado es frágil.",
  "¿Guardaste etiquetas reales fuera del ajuste para medir, y le ganaste a copiar la etiqueta más cercana?",
  "¿Tus etiquetas pueden tener errores? Entonces LabelSpreading con α alto.",
  "¿Revisaste a mano los casos con la tinta más repartida?",
];

const CODIGO = `import numpy as np
from sklearn.datasets import load_digits
from sklearn.neighbors import KNeighborsClassifier
from sklearn.semi_supervised import LabelPropagation, LabelSpreading

X, y = load_digits(return_X_y=True)
X = X / 16

# Escondemos el 98 % de las etiquetas: -1 = sin etiqueta.
rng = np.random.RandomState(0)
oculto = rng.rand(len(y)) < 0.98
y_semi = y.copy()
y_semi[oculto] = -1
print("etiquetas:", (~oculto).sum())                      # 41

# Línea de base: 1 vecino usando sólo las etiquetas que hay.
base = KNeighborsClassifier(1).fit(X[~oculto], y[~oculto])
print("1 vecino:", round(base.score(X[oculto], y[oculto]), 3))  # 0.813

for modelo in [LabelPropagation(kernel="knn", n_neighbors=7,
                                max_iter=10000),
               LabelSpreading(kernel="knn", n_neighbors=7, alpha=0.2)]:
    modelo.fit(X, y_semi)
    pred = modelo.transduction_[oculto]   # las etiquetas que propagó
    print(type(modelo).__name__, round((pred == y[oculto]).mean(), 3))
# LabelPropagation 0.891 · LabelSpreading 0.865

# Las más dudosas: poca tinta para la clase ganadora. Revisalas a mano.
dudas = np.argsort(modelo.label_distributions_.max(axis=1))[:10]
print("revisar:", dudas)`;

export default function PropagacionLeccion() {
  return (
    <LeccionRaiz slug="propagacion-de-etiquetas" glosario={GLOSARIO}>
      <EscenaVos />

      <Objetivos
        items={OBJETIVOS}
        nota="Bajá despacio: cada párrafo cambia el gráfico. Donde veas un recuadro punteado, tocá el gráfico."
      />

      <EscenaHistoria />
      <EscenaGrafo />
      <EscenaTinta />
      <EscenaSigma />
      <EscenaPintar />
      <EscenaFalla />
      <EscenaCaso />

      <CierreCodigo titulo="Antes de creerle a la propagación" checklist={CHECKLIST} codigo={CODIGO} />

      <Retos items={RETOS} />

      <Puente>
        La propagación toma de KNN la idea de vecindario y de DBSCAN la de seguir caminos por zonas densas. El autoentrenamiento
        llega a algo parecido con rondas de un modelo cualquiera. Y el SVM transductivo, la lección que sigue, mira lo mismo
        desde el otro lado: en vez de contagiar por donde hay datos, busca una frontera que pase por donde no los hay.
      </Puente>
    </LeccionRaiz>
  );
}
