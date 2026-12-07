"use client";

import Link from "next/link";
import { CierreCodigo, LeccionRaiz, Objetivos, Puente, Retos } from "@/app/academy/_kit";
import { GLOSARIO } from "./glosario";
import { EscenaCensura, EscenaIntro, EscenaUmbral } from "./escenas-1";
import { EscenaGrupos, EscenaKM, EscenaRFM } from "./escenas-2";
import { EscenaBGNBD, EscenaCLV, EscenaFalla, EscenaTelco } from "./escenas-3";

const OBJETIVOS = [
  "Explicar por qué un abandono mensual chico se come la mitad de la cartera en un año.",
  "Elegir a quién contactar con un umbral que sale del costo de cada error.",
  "Construir una curva de Kaplan-Meier sin tirar a los clientes que siguen activos.",
  "Comparar dos planes con log-rank y leer la razón de riesgo de un modelo de Cox.",
  "Segmentar con RFM y calcular cuánto vale un cliente (CLV) y cuánto gastar para retenerlo.",
  "Distinguir «quién se va» de «a quién le cambia la decisión mi llamada».",
];

const RETOS = [
  { id: "umbral-optimo", t: "Dejar la ganancia de la campaña a menos de 3 % del máximo", href: "#umbral" },
  { id: "clv-1000", t: "Que un cliente de US$ 30 por mes valga más de US$ 1.000", href: "#clv" },
  { id: "mediana-telco", t: "Encontrar el mes en que se fue la mitad de los clientes mes a mes en IBM Telco", href: "#telco" },
];

const CHECKLIST = [
  "¿Definiste qué es «irse» antes de mirar? En negocios sin contrato, la definición cambia todas las cifras.",
  "¿Usaste a los clientes activos como censurados en lugar de ignorarlos o darlos por perdidos?",
  "¿El umbral para contactar sale del costo de la acción y del valor del cliente, y no del 50 % de costumbre?",
  "Si usás Cox, ¿revisaste que el riesgo sea proporcional (por ejemplo, sin saltos en las renovaciones)?",
  "¿El CLV usa la retención real por antigüedad o una tasa constante que lo infla?",
  "Antes de escalar una campaña de retención, ¿la probaste contra un grupo sorteado sin contactar?",
];

const CODIGO = `import pandas as pd
from lifelines import KaplanMeierFitter, CoxPHFitter
from lifelines.statistics import logrank_test

df = pd.read_csv("Telco-Customer-Churn.csv")
df["se_fue"] = (df["Churn"] == "Yes").astype(int)

# 1) Kaplan-Meier por tipo de contrato (los activos quedan censurados)
km = KaplanMeierFitter()
for contrato, g in df.groupby("Contract"):
    km.fit(g["tenure"], g["se_fue"], label=contrato)
    print(contrato, "mediana:", km.median_survival_time_)

# 2) ¿Son distintas? Log-rank
a = df[df.Contract == "Month-to-month"]
b = df[df.Contract == "Two year"]
print(logrank_test(a.tenure, b.tenure, a.se_fue, b.se_fue).p_value)

# 3) Cox: razón de riesgo por variable
X = pd.get_dummies(df[["tenure", "se_fue", "Contract", "MonthlyCharges"]],
                   drop_first=True, dtype=float)
cox = CoxPHFitter().fit(X, "tenure", "se_fue")
cox.print_summary()          # exp(coef) = razón de riesgo
cox.check_assumptions(X)     # ¿riesgos proporcionales?

# 4) Tienda sin contrato: BG/NBD + Gamma-Gamma -> CLV
from lifetimes import BetaGeoFitter, GammaGammaFitter
from lifetimes.utils import summary_data_from_transaction_data
# compras: columnas cliente, fecha, monto (ej. Online Retail de UCI)
rfm = summary_data_from_transaction_data(
    compras, "cliente", "fecha", monetary_value_col="monto")
bg = BetaGeoFitter().fit(rfm.frequency, rfm.recency, rfm.T)
rfm["p_vivo"] = bg.conditional_probability_alive(
    rfm.frequency, rfm.recency, rfm.T)
rep = rfm[rfm.frequency > 0]
gg = GammaGammaFitter().fit(rep.frequency, rep.monetary_value)
rep["clv"] = gg.customer_lifetime_value(
    bg, rep.frequency, rep.recency, rep.T, rep.monetary_value,
    time=12, discount_rate=0.01)   # 12 meses, 1 % mensual`;

export default function ClientesLeccion() {
  return (
    <LeccionRaiz slug="clientes" glosario={GLOSARIO}>
      <EscenaIntro />

      <Objetivos items={OBJETIVOS} nota="Bajá despacio: cada párrafo cambia el gráfico. Donde veas un recuadro punteado, tocá el gráfico." />

      <EscenaUmbral />
      <EscenaCensura />
      <EscenaKM />
      <EscenaGrupos />
      <EscenaRFM />
      <EscenaCLV />
      <EscenaBGNBD />
      <EscenaFalla />
      <EscenaTelco />

      <CierreCodigo titulo="Antes de creerle a un número de abandono" checklist={CHECKLIST} codigo={CODIGO} />

      <Retos items={RETOS} />

      <Puente>
        Quién se va es un problema de clasificación; cuándo, de supervivencia; cuánto vale, de CLV; y si tu campaña sirve,
        de impacto causal: medila con un test A/B como en{" "}
        <Link href="/academy/modelos-por-problema/impacto-causal" className="text-cyan hover:underline">
          la lección de impacto causal
        </Link>
        . Si tenés una PyME y querés aplicar esto a tus clientes, así lo trabajo en{" "}
        <Link href="/soluciones/retencion-de-clientes" className="text-cyan hover:underline">
          retención de clientes
        </Link>
        .
      </Puente>
    </LeccionRaiz>
  );
}
