"use client";

import { CierreCodigo, LeccionRaiz, Objetivos, Puente, Retos } from "@/app/academy/_kit";
import { GLOSARIO } from "./glosario";
import { EscenaAlgoritmo, EscenaLloyd, EscenaVos } from "./escenas-1";
import { EscenaInicio, EscenaK } from "./escenas-2";
import { EscenaFallas, EscenaIris } from "./escenas-3";

const OBJETIVOS = [
  "Explicar qué cambia cuando los datos no traen la respuesta, y qué podés medir en su lugar.",
  "Correr K-Means a mano: asignar cada punto a su centro y mover cada centro al promedio.",
  "Reconocer un mínimo local y evitarlo con k-means++ y varias corridas.",
  "Elegir k con el codo y la silueta, sabiendo qué miden y qué no.",
  "Anticipar dónde falla: formas no redondas, tamaños distintos, unidades mezcladas y datos sin grupos.",
  "Agrupar un dataset real en sklearn y chequear si los grupos significan algo.",
];

const RETOS = [
  { id: "inercia-cerca", t: "Dejar la inercia a menos de 5 % de la mejor moviendo los centros a mano", href: "#km-vos" },
  { id: "minimo-malo", t: "Encontrar un inicio al azar que quede atascado en un mínimo local", href: "#km-inicio" },
  { id: "silueta-negativa", t: "Encontrar un punto con silueta negativa", href: "#km-k" },
  { id: "escala-100", t: "Arreglar el caso de las unidades hasta 100 % de acuerdo", href: "#km-falla" },
];

const CHECKLIST = [
  "¿Estandarizaste las columnas? Si una está en miles y otra en unidades, la grande decide sola.",
  "¿Corriste varias veces (n_init) con k-means++? Una sola corrida puede quedar en un mínimo local.",
  "¿Elegiste k mirando el codo y la silueta, y también lo que vas a hacer con los grupos?",
  "¿Los grupos tienen forma más o menos redonda y tamaños parecidos? Si no, probá mezclas gaussianas o DBSCAN.",
  "¿Probaste con datos al azar? Si la silueta sale parecida, tus grupos pueden no existir.",
  "¿Alguien que conoce el tema miró los grupos y les encontró sentido?",
];

const CODIGO = `from sklearn.datasets import load_iris
from sklearn.cluster import KMeans
from sklearn.metrics import silhouette_score

X = load_iris().data[:, 2:4]          # largo y ancho del pétalo (cm)

for k in range(2, 7):
    km = KMeans(n_clusters=k, init="k-means++", n_init=10,
                random_state=42).fit(X)
    print(k, "inercia", round(km.inertia_, 1),
          "silueta", round(silhouette_score(X, km.labels_), 3))

km = KMeans(n_clusters=3, n_init=10, random_state=42).fit(X)
print(km.cluster_centers_)            # un centro por grupo
print(km.predict([[4.5, 1.5]]))       # grupo de una flor nueva

# Con columnas en unidades distintas, estandarizá primero:
# make_pipeline(StandardScaler(), KMeans(n_clusters=3, n_init=10))`;

export default function KMeansLeccion() {
  return (
    <LeccionRaiz slug="k-means" glosario={GLOSARIO}>
      <EscenaVos />

      <Objetivos
        items={OBJETIVOS}
        nota="Bajá despacio: cada párrafo cambia el gráfico. Donde veas un recuadro punteado, tocá el gráfico."
      />

      <EscenaLloyd />
      <EscenaAlgoritmo />
      <EscenaInicio />
      <EscenaK />
      <EscenaFallas />
      <EscenaIris />

      <CierreCodigo titulo="Antes de creerle a K-Means" checklist={CHECKLIST} codigo={CODIGO} />

      <Retos items={RETOS} />

      <Puente>
        K-Means pone cada punto en un solo grupo y dibuja bordes rectos. Las mezclas gaussianas aflojan las dos cosas: cada
        grupo es una campana con forma de elipse y cada punto pertenece a todos con distinta probabilidad, como «70 % de
        este, 30 % de aquel». Es la lección que sigue.
      </Puente>
    </LeccionRaiz>
  );
}
