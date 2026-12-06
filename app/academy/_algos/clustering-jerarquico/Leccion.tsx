"use client";

import { CierreCodigo, LeccionRaiz, Objetivos, Puente, Retos, Term } from "@/app/academy/_kit";
import { GLOSARIO } from "./glosario";
import { EscenaHistoria, EscenaUnir, EscenaVos } from "./escenas-1";
import { EscenaCortar, EscenaEnlace, EscenaFalla } from "./escenas-2";
import { EscenaZoo } from "./escenas-3";

const OBJETIVOS = [
  "Explicar en una frase cómo arma el árbol el clustering aglomerativo.",
  "Leer un dendrograma: qué grupos une cada rama y a qué distancia.",
  "Cortar el árbol para sacar la cantidad de grupos que te sirve, y buscar el salto más grande.",
  "Elegir entre enlace simple, completo, promedio y Ward sabiendo qué forma de grupo prefiere cada uno.",
  "Desconfiar de un árbol prolijo: datos sin grupos, columnas sin escalar y tablas demasiado grandes.",
  "Correrlo en scikit-learn y medir con el ARI si redescubre grupos conocidos.",
];

const RETOS = [
  { id: "corte-salto", t: "Cortar el árbol de helados en el salto más grande", href: "#jer-cortar" },
  { id: "puente-simple", t: "Mover un solo punto para que el enlace simple encuentre las tres familias", href: "#jer-enlace" },
  { id: "zoo-ari", t: "Llegar a un ARI de 0,8 con los animales del zoológico", href: "#jer-zoo" },
];

const CHECKLIST = [
  "¿Escalaste las columnas? Si una se mide en miles y otra en unidades, la primera decide sola.",
  "¿El dendrograma tiene un salto claro? Si todas las uniones crecen parejo, puede que no haya grupos.",
  "¿Probaste más de un enlace? Si los grupos cambian mucho, ninguno es firme.",
  "¿Elegiste el corte por una razón (el salto, o lo que necesita el negocio) y no por cómo quedan los colores?",
  "¿Cuántas filas tenés? Por encima de unas decenas de miles, la matriz de distancias puede no entrar en memoria.",
  "¿Le mostraste los grupos a alguien que conoce el tema? Que el árbol exista no prueba que los grupos signifiquen algo.",
];

const CODIGO = `import pandas as pd
from sklearn.cluster import AgglomerativeClustering
from sklearn.metrics import adjusted_rand_score
from scipy.cluster.hierarchy import linkage, dendrogram
import matplotlib.pyplot as plt

url = "https://archive.ics.uci.edu/ml/machine-learning-databases/zoo/zoo.data"
cols = ["animal", "pelo", "plumas", "huevos", "leche", "vuela",
        "acuatico", "depredador", "dientes", "columna", "respira",
        "venenoso", "aletas", "patas", "cola", "domestico",
        "tamano_gato", "clase"]
zoo = pd.read_csv(url, names=cols)
X = zoo.drop(columns=["animal", "clase"]).astype(float)
X["patas"] = X["patas"] / 8   # que pese como un rasgo de sí/no

for enlace in ["single", "complete", "average", "ward"]:
    grupos = AgglomerativeClustering(n_clusters=7, linkage=enlace).fit_predict(X)
    print(enlace, round(adjusted_rand_score(zoo["clase"], grupos), 3))

# el árbol entero, para elegir el corte mirando los saltos
Z = linkage(X, method="average")
dendrogram(Z, labels=zoo["animal"].tolist(), orientation="left")
plt.show()`;

export default function ClusteringJerarquicoLeccion() {
  return (
    <LeccionRaiz slug="clustering-jerarquico" glosario={GLOSARIO}>
      <EscenaVos />

      <Objetivos
        items={OBJETIVOS}
        nota="Bajá despacio: cada párrafo cambia el gráfico. Donde veas un recuadro punteado, tocá el gráfico."
      />

      <EscenaHistoria />
      <EscenaUnir />
      <EscenaCortar />
      <EscenaEnlace />
      <EscenaFalla />
      <EscenaZoo />

      <CierreCodigo titulo="Antes de creerle al árbol" checklist={CHECKLIST} codigo={CODIGO} />

      <Retos items={RETOS} />

      <Puente>
        El árbol te deja elegir cuántos grupos después de calcular, pero cada punto termina en algún grupo, aunque esté
        perdido en el medio de la nada, y la memoria crece con el cuadrado de las filas. <Term k="dbscan">DBSCAN</Term>{" "}
        cambia la pregunta: en vez de «¿quién se parece a quién?», pregunta «¿dónde se amontonan los puntos?», y a los que
        quedan sueltos los llama ruido. Es la lección que sigue. Si todavía no la viste, la lección de{" "}
        <Term k="k-means">K-Means</Term> es el otro gran método de grupos, el que necesita saber k de entrada.
      </Puente>
    </LeccionRaiz>
  );
}
