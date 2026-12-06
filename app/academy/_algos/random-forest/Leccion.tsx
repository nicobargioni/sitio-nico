"use client";

import Link from "next/link";
import { CierreCodigo, LeccionRaiz, Objetivos, Puente, Retos } from "@/app/academy/_kit";
import { GLOSARIO } from "./glosario";
import { EscenaBootstrap, EscenaIntro, EscenaMultitud } from "./escenas-1";
import { EscenaImportancia, EscenaVariables, EscenaVotacion } from "./escenas-2";
import { EscenaCasoReal, EscenaLimites } from "./escenas-3";

const OBJETIVOS = [
  "Explicar por qué muchos árboles distintos se equivocan menos que uno solo.",
  "Armar una muestra bootstrap y usar los casos que quedan afuera para medir.",
  "Elegir max_features sabiendo qué cambia: fuerza de cada árbol contra parecido entre árboles.",
  "Leer la importancia de variables y no caer en la trampa de las columnas con muchos valores.",
  "Saber qué no arregla un bosque: extrapolar y explicarse en voz alta.",
];

const RETOS = [{ id: "empate", t: "Encontrar una dirección donde el bosque quede empatado", href: "#votacion" }];

const CHECKLIST = [
  "¿Lo comparaste contra un modelo simple (una regresión lineal o logística)? A veces gana el simple.",
  "¿Miraste el puntaje fuera de la bolsa (oob_score=True) y el de test? Si difieren mucho, algo se filtró.",
  "¿Pusiste suficientes árboles? Si la curva de acierto contra n_estimators todavía sube, sumá más.",
  "¿Vas a leer importancias? Usá permutación en test y revisá columnas correlacionadas.",
  "¿Los datos nuevos pueden salir del rango de los de entrenamiento? El bosque no extrapola.",
];

const CODIGO = `from sklearn.datasets import load_breast_cancer
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.inspection import permutation_importance

X, y = load_breast_cancer(return_X_y=True, as_frame=True)
X_tr, X_te, y_tr, y_te = train_test_split(
    X, y, test_size=0.25, random_state=42, stratify=y)

bosque = RandomForestClassifier(
    n_estimators=300,        # árboles: más no sobreajusta
    max_features="sqrt",     # columnas sorteadas por corte
    oob_score=True,          # medir con lo que quedó afuera
    n_jobs=-1, random_state=0)
bosque.fit(X_tr, y_tr)
print("OOB:", bosque.oob_score_, "test:", bosque.score(X_te, y_te))

imp = permutation_importance(bosque, X_te, y_te,
                             n_repeats=10, random_state=0)
for i in imp.importances_mean.argsort()[::-1][:5]:
    print(X.columns[i], round(imp.importances_mean[i], 3))`;

export default function RandomForestLeccion() {
  return (
    <LeccionRaiz slug="random-forest" glosario={GLOSARIO}>
      <EscenaIntro />

      <Objetivos
        items={OBJETIVOS}
        nota="Esta lección sigue a la de árboles de decisión, pero se entiende sola. Donde veas un recuadro punteado, tocá el gráfico."
      />

      <EscenaMultitud />
      <EscenaBootstrap />
      <EscenaVariables />
      <EscenaVotacion />
      <EscenaImportancia />
      <EscenaLimites />
      <EscenaCasoReal />

      <CierreCodigo titulo="Antes de creerle a un bosque" checklist={CHECKLIST} codigo={CODIGO} />

      <Retos items={RETOS} />

      <Puente>
        El bosque pone a los árboles a votar en paralelo, cada uno por su cuenta. La próxima lección,{" "}
        <Link href="/academy/supervisado/gradient-boosting" className="text-cyan hover:underline">
          gradient boosting
        </Link>
        , los pone en fila: cada árbol chico mira dónde se equivocaron los anteriores y corrige sólo eso. Si te perdiste la
        base, está en{" "}
        <Link href="/academy/supervisado/arboles-de-decision" className="text-cyan hover:underline">
          árboles de decisión
        </Link>
        .
      </Puente>
    </LeccionRaiz>
  );
}
