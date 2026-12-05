"use client";

import { CierreCodigo, LeccionRaiz, Objetivos, Puente, Retos } from "@/app/academy/_kit";
import { GLOSARIO } from "./glosario";
import { EscenaCeres, EscenaCuadrado, EscenaIntro, EscenaRecta } from "./escenas-1";
import { EscenaAnscombe, EscenaEntrenamiento, EscenaMetricas } from "./escenas-2";
import { EscenaAire, EscenaCausalidad, EscenaGalton, EscenaRegularizacion, EscenaVariasVariables } from "./escenas-3";

const OBJETIVOS = [
  "Leer y escribir la ecuación de una regresión y explicar qué significa cada parte.",
  "Explicar qué minimiza el modelo y por qué el error se eleva al cuadrado.",
  "Entrenarla de dos formas: con una fórmula y bajando por un paisaje en 3D.",
  "Medir si funciona con MAE, MSE, RMSE y R², y saber cuál usar para qué.",
  "Detectar en un gráfico cuándo la recta te está mintiendo.",
  "Usar Ridge y Lasso para que el modelo no se enamore de variables inútiles.",
];

const RETOS = [
  { id: "mse-cerca", t: "Dejar el MSE a menos de 5 % del mínimo moviendo la recta", href: "#recta" },
  { id: "valle-15", t: "Llegar al fondo del valle en menos de 15 pasos", href: "#entrenar" },
  { id: "r2-03", t: "Bajar el R² de test por debajo de 0,3 con un solo punto", href: "#metricas" },
];

const CHECKLIST = [
  "¿Separaste train y test antes de escalar o limpiar?",
  "¿Le gana al promedio? Es decir, ¿el R² de test es claramente mayor que 0?",
  "¿Train y test dan parecido? Si train es mucho mejor, memorizó.",
  "¿Miraste el gráfico de residuos? ¿Es una nube sin forma?",
  "¿Estás leyendo los coeficientes como asociación y no como causa?",
];

const CODIGO = `from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LinearRegression, Lasso
from sklearn.metrics import mean_absolute_error, r2_score

X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.2,
                                          random_state=42)
scaler = StandardScaler().fit(X_tr)        # sólo con train
X_tr, X_te = scaler.transform(X_tr), scaler.transform(X_te)

for modelo in [LinearRegression(), Lasso(alpha=0.1)]:
    modelo.fit(X_tr, y_tr)
    pred = modelo.predict(X_te)
    print(type(modelo).__name__,
          "MAE", mean_absolute_error(y_te, pred),
          "R²", r2_score(y_te, pred))`;

export default function RegresionLinealLeccion() {
  return (
    <LeccionRaiz slug="regresion-lineal" glosario={GLOSARIO}>
      <EscenaIntro />

      <Objetivos
        items={OBJETIVOS}
        nota="Bajá despacio: cada párrafo cambia el gráfico. Donde veas un recuadro punteado, tocá el gráfico."
      />

      <EscenaCeres />
      <EscenaRecta />
      <EscenaCuadrado />
      <EscenaEntrenamiento />
      <EscenaMetricas />
      <EscenaAnscombe />
      <EscenaVariasVariables />
      <EscenaCausalidad />
      <EscenaRegularizacion />
      <EscenaAire />
      <EscenaGalton />

      <CierreCodigo titulo="Antes de creerle a una regresión" checklist={CHECKLIST} codigo={CODIGO} />

      <Retos items={RETOS} />

      <Puente>
        La regresión lineal es el punto de partida de casi todo lo que sigue en Academy. La regresión logística le pone
        una curva en S para clasificar. Una red neuronal apila muchas regresiones con curvas en el medio. Y el descenso
        de gradiente que viste en 3D es el motor de todas.
      </Puente>
    </LeccionRaiz>
  );
}
