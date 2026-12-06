"use client";

import { CierreCodigo, LeccionRaiz, Objetivos, Puente, Retos } from "@/app/academy/_kit";
import { GLOSARIO } from "./glosario";
import { EscenaArbol, EscenaCortes, EscenaIntro } from "./escenas-1";
import { EscenaBosque, EscenaContaminacion } from "./escenas-2";
import { EscenaFalla, EscenaHttp } from "./escenas-3";

const OBJETIVOS = [
  "Explicar por qué lo raro se aísla con menos cortes al azar que lo común.",
  "Leer un árbol de aislamiento y contar el largo del camino de un punto.",
  "Calcular el puntaje de anomalía y decir qué significa 0,5 y qué significa 0,8.",
  "Elegir la contaminación según cuántos casos puede revisar tu equipo.",
  "Reconocer el enmascaramiento y los cortes rectos, y saber cómo esquivarlos.",
  "Correr un Isolation Forest en scikit-learn y evaluarlo con etiquetas que el modelo nunca vio.",
];

const RETOS = [
  { id: "puntaje-078", t: "Encontrar un lugar del plano con puntaje mayor a 0,78", href: "#bosque" },
  { id: "ocho-de-ocho", t: "Atrapar las 8 compras raras con 2 falsas alarmas o menos", href: "#contaminacion" },
  { id: "auc-1", t: "Llevar el AUC de las conexiones reales a 1,000", href: "#http" },
];

const CHECKLIST = [
  "¿Tenés alguna etiqueta, aunque sean 50 casos revisados a mano? Usalas para medir el AUC o la precision de lo marcado.",
  "¿La contaminación sale de cuántos casos puede revisar tu equipo, y no de un número por defecto?",
  "¿Hay muchas anomalías iguales (un ataque repetido)? Probá submuestras más chicas: el enmascaramiento baja.",
  "¿Tus columnas suben juntas en diagonal? Rotá los datos (PCA) o probá Extended Isolation Forest.",
  "¿Columnas con escalas muy distintas o colas largas? Pasá montos y conteos a logaritmo antes.",
  "¿Lo normal cambia con el tiempo (temporada, aguinaldo)? Reentrená con datos recientes y mirá qué se marca cada semana.",
];

const CODIGO = `from sklearn.datasets import fetch_kddcup99
from sklearn.ensemble import IsolationForest
from sklearn.metrics import roc_auc_score

# KDD Cup 99, parte "http": 567.498 conexiones web, 0,39 % son ataques
d = fetch_kddcup99(subset="http", percent10=False)
X = d.data[:, 1:].astype(float)             # bytes enviados y recibidos (ya en log)
y = (d.target != b"normal.").astype(int)    # la etiqueta sólo se usa para evaluar

modelo = IsolationForest(
    n_estimators=100,        # árboles
    max_samples=256,         # submuestra ψ de cada árbol
    contamination=0.005,     # qué fracción marcar: define el umbral
    random_state=42,
).fit(X)                     # sin y: no supervisado

puntaje = -modelo.score_samples(X)    # más alto = más raro (el s del artículo)
marcadas = modelo.predict(X) == -1    # -1 = anomalía
print("AUC:", round(roc_auc_score(y, puntaje), 4))       # 0.9994
print("marcadas:", marcadas.sum(),                        # 2838
      "| ataques atrapados:", (marcadas & (y == 1)).sum()) # 2206 de 2211`;

export default function IsolationForestLeccion() {
  return (
    <LeccionRaiz slug="isolation-forest" glosario={GLOSARIO}>
      <EscenaIntro />

      <Objetivos
        items={OBJETIVOS}
        nota="Bajá despacio: cada párrafo cambia el gráfico. Donde veas un recuadro punteado, tocá el gráfico."
      />

      <EscenaCortes />
      <EscenaArbol />
      <EscenaBosque />
      <EscenaContaminacion />
      <EscenaFalla />
      <EscenaHttp />

      <CierreCodigo titulo="Antes de creerle a un Isolation Forest" checklist={CHECKLIST} codigo={CODIGO} />

      <Retos items={RETOS} />

      <Puente>
        Isolation Forest busca el caso que no encaja. Si en vez de lo raro querés ver qué cosas aparecen juntas una y otra
        vez, seguí con reglas de asociación. Y si lo que querés es encontrar los grupos de casos parecidos, mirá K-Means y
        DBSCAN, que además marca como ruido lo que no pertenece a ningún grupo.
      </Puente>
    </LeccionRaiz>
  );
}
