"use client";

import { CierreCodigo, LeccionRaiz, Objetivos, Puente, Retos } from "@/app/academy/_kit";
import { GLOSARIO } from "./glosario";
import { EscenaCampana, EscenaPearson, EscenaVos } from "./escenas-1";
import { EscenaEM, EscenaMontanas, EscenaVsKMeans } from "./escenas-2";
import { EscenaBic, EscenaFalla, EscenaGeiser } from "./escenas-3";

const OBJETIVOS = [
  "Explicar qué cambia cuando los datos no traen la respuesta, y cómo juzgar un agrupamiento sin ella.",
  "Leer una mezcla gaussiana: centros, formas (covarianzas) y pesos de cada campana.",
  "Calcular la probabilidad de que un punto sea de cada grupo, en lugar de asignarlo a uno solo.",
  "Seguir el algoritmo EM paso a paso y saber por qué la verosimilitud nunca baja.",
  "Elegir cuántas campanas usar con el BIC y qué tipo de covarianza permitir.",
  "Reconocer cuándo conviene una mezcla en lugar de K-Means, y cuándo ninguno de los dos.",
];

const RETOS = [
  { id: "calce-pearson", t: "Calzar la mezcla de los cangrejos con menos de 8 % de área sin coincidir", href: "#gmm-pearson" },
  { id: "em-diez", t: "Llevar EM a la mejor log-verosimilitud en 10 pasos M o menos", href: "#gmm-em" },
  { id: "bic-minimo", t: "Encontrar el tipo de covarianza y el k con el BIC más bajo", href: "#gmm-bic" },
  { id: "geiser-duda", t: "Encontrar una erupción que el modelo no sepa ubicar (40-60 %)", href: "#gmm-geiser" },
];

const CHECKLIST = [
  "¿Probaste varios arranques (n_init > 1)? Una sola corrida puede quedar en una cima falsa.",
  "¿Elegiste la cantidad de campanas con el BIC y no mirando cuál «se ve mejor»?",
  "¿Algún peso quedó casi en cero o alguna campana quedó finita como una aguja? Eso suele ser un colapso: descartalo y ajustá de nuevo.",
  "¿Cuántos puntos quedan en duda (probabilidad máxima menor a 0,9)? Si son muchos, los grupos se pisan.",
  "¿Los grupos tienen sentido para alguien que conoce el problema? El BIC no lo sabe.",
  "Con diag o spherical, ¿pusiste las columnas en la misma escala antes de ajustar?",
];

const CODIGO = `import statsmodels.api as sm
from sklearn.mixture import GaussianMixture

# Old Faithful: duración (min) y espera hasta la siguiente (min)
X = sm.datasets.get_rdataset("faithful").data.values

# ¿Cuántas campanas? El BIC más bajo gana
for k in range(1, 6):
    gm = GaussianMixture(k, covariance_type="full",
                         n_init=5, random_state=0).fit(X)
    print(k, round(gm.bic(X), 1))

gm = GaussianMixture(2, n_init=5, random_state=0).fit(X)
print(gm.weights_)          # ≈ [0.36, 0.64]
print(gm.means_)            # ≈ [[2.04, 54.5], [4.29, 80.0]]

prob = gm.predict_proba(X)  # pertenencia blanda
print((prob.max(axis=1) < 0.9).sum(), "erupciones en duda")
rareza = gm.score_samples(X)  # log-densidad: lo más bajo es lo raro`;

export default function MezclasGaussianasLeccion() {
  return (
    <LeccionRaiz slug="mezclas-gaussianas" glosario={GLOSARIO}>
      <EscenaVos />

      <Objetivos
        items={OBJETIVOS}
        nota="Bajá despacio: cada párrafo cambia el gráfico. Donde veas un recuadro punteado, tocá el gráfico."
      />

      <EscenaPearson />
      <EscenaCampana />
      <EscenaEM />
      <EscenaVsKMeans />
      <EscenaMontanas />
      <EscenaBic />
      <EscenaFalla />
      <EscenaGeiser />

      <CierreCodigo titulo="Antes de creerle a una mezcla" checklist={CHECKLIST} codigo={CODIGO} />

      <Retos items={RETOS} />

      <Puente>
        La mezcla gaussiana supone que cada grupo es una campana. Cuando los grupos tienen formas libres, como las
        medialunas, DBSCAN los encuentra siguiendo dónde se amontonan los puntos, y de paso marca como ruido a los que
        quedan sueltos. Es la lección que sigue.
      </Puente>
    </LeccionRaiz>
  );
}
