"use client";

import Link from "next/link";
import { CierreCodigo, LeccionRaiz, Objetivos, Puente, Retos } from "@/app/academy/_kit";
import { GLOSARIO } from "./glosario";
import { EscenaHistoria, EscenaIntro, EscenaResiduos } from "./escenas-1";
import { EscenaGradiente, EscenaInteraccion, EscenaLaboratorio } from "./escenas-2";
import { EscenaCasoReal, EscenaLimites } from "./escenas-3";

const OBJETIVOS = [
  "Explicar el boosting como árboles en fila que aprenden los residuos de los anteriores.",
  "Escribir la regla Fₘ = Fₘ₋₁ + ν·hₘ y decir qué hace cada parte.",
  "Entender por qué el residuo es un gradiente y elegir la pérdida según tus datos.",
  "Ajustar tasa de aprendizaje, cantidad de árboles y profundidad, con parada temprana.",
  "Reconocer cuándo una regresión lineal le gana y por qué no extrapola.",
];

const RETOS = [{ id: "test-95", t: "Dejar el error de test del laboratorio por debajo de 95", href: "#laboratorio" }];

const CHECKLIST = [
  "¿Lo comparaste con una regresión lineal y con un random forest? Si no gana claro, quedate con el más simple.",
  "¿Frenaste con parada temprana sobre un conjunto de validación, sin mirar el test?",
  "¿Probaste una tasa de aprendizaje chica (0,05–0,1) con más árboles?",
  "¿Tus datos tienen valores raros? Considerá la pérdida absoluta o Huber.",
  "¿Alguna columna se conoce recién después del resultado? El boosting encuentra cualquier fuga de datos.",
];

const CODIGO = `from sklearn.datasets import fetch_california_housing
from sklearn.model_selection import train_test_split
from sklearn.ensemble import HistGradientBoostingRegressor
from sklearn.metrics import mean_absolute_error, r2_score

X, y = fetch_california_housing(return_X_y=True)
X_tr, X_te, y_tr, y_te = train_test_split(
    X, y, test_size=0.2, random_state=42)

modelo = HistGradientBoostingRegressor(
    learning_rate=0.1,        # ν: largo de cada paso
    max_iter=1000,            # tope de árboles
    max_depth=6,              # tamaño de cada árbol
    early_stopping=True,      # frena con una validación interna
    validation_fraction=0.1,
    random_state=0)
modelo.fit(X_tr, y_tr)
pred = modelo.predict(X_te)
print("árboles usados:", modelo.n_iter_)
print("R²", r2_score(y_te, pred),
      "MAE (USD)", mean_absolute_error(y_te, pred) * 100_000)`;

export default function GradientBoostingLeccion() {
  return (
    <LeccionRaiz slug="gradient-boosting" glosario={GLOSARIO}>
      <EscenaIntro />

      <Objetivos
        items={OBJETIVOS}
        nota="Cierra la trilogía de árboles, pero se entiende sola. Donde veas un recuadro punteado, tocá el gráfico."
      />

      <EscenaHistoria />
      <EscenaResiduos />
      <EscenaGradiente />
      <EscenaLaboratorio />
      <EscenaInteraccion />
      <EscenaLimites />
      <EscenaCasoReal />

      <CierreCodigo titulo="Antes de creerle a un boosting" checklist={CHECKLIST} codigo={CODIGO} />

      <Retos items={RETOS} />

      <Puente>
        Con esto cerrás la trilogía: un{" "}
        <Link href="/academy/supervisado/arboles-de-decision" className="text-cyan hover:underline">
          árbol
        </Link>{" "}
        que se lee, un{" "}
        <Link href="/academy/supervisado/random-forest" className="text-cyan hover:underline">
          bosque
        </Link>{" "}
        que vota y una fila que corrige. La idea de bajar un error a pasos chicos siguiendo el gradiente vuelve en las redes
        neuronales: el perceptrón multicapa entrena exactamente así, ajustando pesos en lugar de sumar árboles.
      </Puente>
    </LeccionRaiz>
  );
}
