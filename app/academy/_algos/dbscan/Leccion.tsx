"use client";

import { CierreCodigo, LeccionRaiz, Objetivos, Puente, Retos } from "@/app/academy/_kit";
import { GLOSARIO } from "./glosario";
import { EscenaCrece, EscenaHistoria, EscenaNucleo, EscenaVos } from "./escenas-1";
import { EscenaEps, EscenaLab } from "./escenas-2";
import { EscenaFalla, EscenaGeiser } from "./escenas-3";

const OBJETIVOS = [
  "Explicar con un círculo y un número mínimo cómo decide DBSCAN qué zona es densa.",
  "Clasificar cualquier punto como núcleo, borde o ruido.",
  "Seguir paso a paso cómo crece un grupo saltando de núcleo en núcleo.",
  "Elegir ε mirando el codo del gráfico de k-distancias.",
  "Reconocer cuándo DBSCAN no sirve: densidades distintas, columnas sin escalar, muchas dimensiones.",
  "Correr DBSCAN en sklearn y leer qué puntos dejó como ruido.",
];

const RETOS = [
  { id: "lunas-limpias", t: "Separar las dos lunas con menos de 5 % de ruido", href: "#dbscan-lab" },
  { id: "eps-codo", t: "Ubicar ε en el codo para que salgan exactamente dos grupos", href: "#dbscan-eps" },
  { id: "geiser", t: "Dejar el géiser en dos grupos con como mucho una erupción de ruido", href: "#dbscan-geiser" },
];

const CHECKLIST = [
  "¿Estandarizaste las columnas antes? ε es un círculo y mide todas las columnas con la misma vara.",
  "¿Elegiste ε mirando el gráfico de k-distancias, con k = min_samples − 1, y no probando hasta que te guste?",
  "¿Cuánto ruido quedó? Si es más de un tercio, ε es chico o los datos no tienen grupos densos.",
  "¿Los grupos tienen densidades muy distintas? Probá HDBSCAN u OPTICS.",
  "¿Miraste los puntos de ruido uno por uno? A veces son errores de carga, a veces son lo más interesante.",
  "¿Tenés muchas columnas? Reducí dimensiones antes (por ejemplo con PCA) o desconfiá de las distancias.",
];

const CODIGO = `import numpy as np
import pandas as pd
from sklearn.preprocessing import StandardScaler
from sklearn.neighbors import NearestNeighbors
from sklearn.cluster import DBSCAN

url = ("https://vincentarelbundock.github.io/Rdatasets"
       "/csv/datasets/faithful.csv")
X = pd.read_csv(url)[["eruptions", "waiting"]].values
Z = StandardScaler().fit_transform(X)

# Gráfico de k-distancias: el vecino 0 es el propio punto
min_samples = 4
dist, _ = NearestNeighbors(n_neighbors=min_samples).fit(Z).kneighbors(Z)
k_dist = np.sort(dist[:, -1])[::-1]
print(k_dist[:10])          # buscá dónde se aplana

etiquetas = DBSCAN(eps=0.3, min_samples=min_samples).fit_predict(Z)
print("grupos:", etiquetas.max() + 1)          # 3
print("ruido:", (etiquetas == -1).sum())       # 3
print(np.bincount(etiquetas[etiquetas >= 0]))  # [168  96   5]`;

export default function DbscanLeccion() {
  return (
    <LeccionRaiz slug="dbscan" glosario={GLOSARIO}>
      <EscenaVos />

      <Objetivos
        items={OBJETIVOS}
        nota="Bajá despacio: cada párrafo cambia el gráfico. Donde veas un recuadro punteado, tocá el gráfico."
      />

      <EscenaHistoria />
      <EscenaNucleo />
      <EscenaCrece />
      <EscenaLab />
      <EscenaEps />
      <EscenaFalla />
      <EscenaGeiser />

      <CierreCodigo titulo="Antes de creerle a DBSCAN" checklist={CHECKLIST} codigo={CODIGO} />

      <Retos items={RETOS} />

      <Puente>
        DBSCAN dice «este punto es de este grupo» o «este punto es ruido», sin grises. Las mezclas gaussianas, la lección que
        sigue, piensan cada grupo como una campana y te dan para cada punto una probabilidad de pertenecer a cada uno. Venís
        de la lección de K-Means y la de clustering jerárquico: con DBSCAN ya tenés las tres formas clásicas de agrupar, por
        centros, por árbol y por densidad.
      </Puente>
    </LeccionRaiz>
  );
}
