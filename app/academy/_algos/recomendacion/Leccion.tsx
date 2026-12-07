"use client";

import Link from "next/link";
import { CierreCodigo, LeccionRaiz, Objetivos, Puente, Retos } from "@/app/academy/_kit";
import { GLOSARIO } from "./glosario";
import { EscenaHistoria, EscenaMatriz, EscenaPopularidad, EscenaVos } from "./escenas-1";
import { EscenaFactorizar, EscenaItems, EscenaMapa, EscenaUsuarios } from "./escenas-2";
import { EscenaBurbuja, EscenaEvaluar, EscenaFrio, EscenaMovieLens } from "./escenas-3";

const OBJETIVOS = [
  "Explicar qué es una matriz de valoraciones y por qué recomendar es llenar sus huecos.",
  "Armar la vara mínima: popularidad con un promedio suavizado que no se deja engañar por dos votos.",
  "Predecir una nota con vecinos de usuarios y con vecinos de ítems, y saber cuál escala mejor.",
  "Leer una factorización de matrices como un mapa de gustos donde recomendar es un producto punto.",
  "Reconocer el arranque en frío y la burbuja de filtro, y qué se hace con cada uno.",
  "Evaluar con precision@k y recall@k, y comparar siempre contra popularidad y sesgos.",
];

const RETOS = [
  { id: "rec-animacion", t: "Puntuar películas hasta que tu recomendación n.º 1 sea de animación", href: "#rec-vos" },
  { id: "rec-doc-fuera", t: "Sacar al documental de tu primo del podio con el promedio suavizado", href: "#rec-popularidad" },
  { id: "rec-entrenar", t: "Entrenar el mapa de gustos hasta la última época", href: "#rec-factorizar" },
  { id: "rec-mezcla", t: "Ubicarte en el mapa para tener un top 3 con dos géneros", href: "#rec-mapa" },
  { id: "rec-diversa", t: "Armar una lista con 3 géneros sin bajar de 4,4 de nota promedio", href: "#rec-burbuja" },
];

const CHECKLIST = [
  "¿Le gana a la popularidad y a «sólo sesgos»? Si no, no hay modelo.",
  "¿Separaste el examen por persona o por tiempo, sin que se filtren notas del futuro al entrenamiento?",
  "¿Mediste el ranking (precision@k, recall@k) además del error de la nota?",
  "¿Qué le mostrás a alguien sin historial y cómo entra un producto o una nota nueva?",
  "¿Cuán diversa es la lista? ¿Cuánto del catálogo aparece alguna vez en una recomendación?",
  "¿Lo probaste con un test A/B antes de anunciar que funciona?",
];

const CODIGO = `# pip install scikit-surprise
from collections import defaultdict
from surprise import Dataset, SVD, BaselineOnly, accuracy
from surprise.model_selection import cross_validate, train_test_split

datos = Dataset.load_builtin("ml-100k")       # MovieLens 100K

# 1. Error de la nota: comparar contra la vara mínima
for algo in [BaselineOnly(), SVD(n_factors=50, random_state=0)]:
    r = cross_validate(algo, datos, measures=["RMSE"], cv=5)
    print(type(algo).__name__, r["test_rmse"].mean())

# 2. Ranking: precision@10 con "bueno" = nota >= 4
train, test = train_test_split(datos, test_size=0.2, random_state=0)
modelo = SVD(n_factors=50, random_state=0).fit(train)
por_persona = defaultdict(list)
for p in modelo.test(test):
    por_persona[p.uid].append((p.est, p.r_ui))

precisiones = []
for notas in por_persona.values():
    top = sorted(notas, reverse=True)[:10]
    precisiones.append(sum(real >= 4 for _, real in top) / len(top))
print("precision@10:", sum(precisiones) / len(precisiones))`;

export default function RecomendacionLeccion() {
  return (
    <LeccionRaiz slug="recomendacion" glosario={GLOSARIO}>
      <EscenaVos />

      <Objetivos
        items={OBJETIVOS}
        nota="Bajá despacio: cada párrafo cambia el gráfico. Donde veas un recuadro punteado, tocá el gráfico."
      />

      <EscenaHistoria />
      <EscenaMatriz />
      <EscenaPopularidad />
      <EscenaUsuarios />
      <EscenaItems />
      <EscenaFactorizar />
      <EscenaMapa />
      <EscenaFrio />
      <EscenaBurbuja />
      <EscenaEvaluar />
      <EscenaMovieLens />

      <CierreCodigo titulo="Antes de creerle a un recomendador" checklist={CHECKLIST} codigo={CODIGO} />

      <Retos items={RETOS} />

      <Puente>
        Acá la pregunta era qué le gusta a una persona. En{" "}
        <Link href="/academy/modelos-por-problema/pagerank" className="text-cyan hover:underline">
          grafos y PageRank
        </Link>{" "}
        la pregunta cambia a qué página importa más, mirando quién enlaza a quién. Es el mismo tipo de dato, una red de
        relaciones, y el mismo truco de dejar que la estructura hable sola.
      </Puente>
    </LeccionRaiz>
  );
}
