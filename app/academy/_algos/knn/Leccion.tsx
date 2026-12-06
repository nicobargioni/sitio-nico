"use client";

import { CierreCodigo, LeccionRaiz, Objetivos, Puente, Retos } from "@/app/academy/_kit";
import { GLOSARIO } from "./glosario";
import { EscenaDistancia, EscenaHistoria, EscenaVos } from "./escenas-1";
import { EscenaDimension, EscenaEscalar, EscenaK } from "./escenas-2";
import { EscenaVinos } from "./escenas-3";

const OBJETIVOS = [
  "Explicar en una frase cómo decide KNN y por qué no tiene fórmula que aprender.",
  "Calcular una distancia euclídea y una Manhattan, y saber cuándo cambian los vecinos.",
  "Elegir k mirando la curva de error: ni tan chico que memorice, ni tan grande que no vea nada.",
  "Detectar cuándo una columna en miles aplasta a las demás, y arreglarlo estandarizando.",
  "Reconocer por qué con muchas columnas «vecino» deja de significar algo.",
  "Entrenar y ajustar KNN en sklearn con un Pipeline y validación cruzada.",
];

const RETOS = [
  { id: "metrica-cambia", t: "Encontrar un lugar donde cambiar de métrica cambie 2 vecinos", href: "#knn-distancia" },
  { id: "k-mejor", t: "Dar con el k que más acierta con socios nuevos", href: "#knn-k" },
  { id: "vino-90", t: "Llegar a 90 % de aciertos con los vinos", href: "#knn-vinos" },
];

const CHECKLIST = [
  "¿Estandarizaste las columnas, con la media y el desvío sacados sólo de entrenamiento?",
  "¿Elegiste k con validación cruzada y no mirando el test?",
  "¿Le gana a predecir siempre la clase más común?",
  "¿Sacaste las columnas que no aportan? Cada una suma ruido a la distancia.",
  "¿Una clase es mucho más común que las otras? Probá weights='distance' o mirá precision y recall por clase.",
  "¿Cuánto tarda cada predicción con todos tus datos? KNN compara contra cada fila guardada.",
];

const CODIGO = `from sklearn.datasets import load_wine
from sklearn.model_selection import train_test_split, GridSearchCV
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.neighbors import KNeighborsClassifier

X, y = load_wine(return_X_y=True)
X_tr, X_te, y_tr, y_te = train_test_split(
    X, y, test_size=0.25, stratify=y, random_state=42)

modelo = make_pipeline(StandardScaler(), KNeighborsClassifier())
grilla = {
    "kneighborsclassifier__n_neighbors": range(1, 32, 2),
    "kneighborsclassifier__weights": ["uniform", "distance"],
    "kneighborsclassifier__p": [1, 2],   # Manhattan o euclídea
}
busqueda = GridSearchCV(modelo, grilla, cv=5).fit(X_tr, y_tr)

print(busqueda.best_params_)
print("accuracy en test:", busqueda.score(X_te, y_te))`;

export default function KnnLeccion() {
  return (
    <LeccionRaiz slug="knn" glosario={GLOSARIO}>
      <EscenaVos />

      <Objetivos
        items={OBJETIVOS}
        nota="Bajá despacio: cada párrafo cambia el gráfico. Donde veas un recuadro punteado, tocá el gráfico."
      />

      <EscenaHistoria />
      <EscenaDistancia />
      <EscenaK />
      <EscenaEscalar />
      <EscenaDimension />
      <EscenaVinos />

      <CierreCodigo titulo="Antes de creerle a KNN" checklist={CHECKLIST} codigo={CODIGO} />

      <Retos items={RETOS} />

      <Puente>
        KNN guarda todos los ejemplos y los consulta a todos en cada pregunta. Las máquinas de vectores de soporte hacen lo
        contrario: se quedan sólo con los pocos puntos que están pegados a la frontera y trazan la línea más ancha posible
        entre las clases. Es la lección que sigue.
      </Puente>
    </LeccionRaiz>
  );
}
