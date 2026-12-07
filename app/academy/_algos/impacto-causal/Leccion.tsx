"use client";

import { CierreCodigo, LeccionRaiz, Objetivos, Puente, Retos } from "@/app/academy/_kit";
import { GLOSARIO } from "./glosario";
import { EscenaAB, EscenaHistoria, EscenaIntro } from "./escenas-1";
import { EscenaConfusores, EscenaEspiar, EscenaPotencia } from "./escenas-2";
import { EscenaContrafactual, EscenaCookie, EscenaDiD, EscenaFalla } from "./escenas-3";

const OBJETIVOS = [
  "Explicar por qué comparar antes contra después no mide el efecto de un cambio.",
  "Leer un test A/B: qué es el p-valor y qué no dice.",
  "Calcular cuánta gente necesita un test antes de empezarlo.",
  "Evitar el error de mirar el resultado todos los días.",
  "Medir un cambio sin sorteo con un grupo de control: diferencias en diferencias y contrafactual.",
  "Desconfiar con criterio: comparaciones múltiples, novedad y placebos.",
];

const RETOS = [
  { id: "ganador-falso", t: "Frenar un test A/A justo en un ganador falso", href: "#espiar" },
  { id: "potencia-80", t: "Llegar a 80 % de potencia para una mejora de 10 % o menos", href: "#potencia" },
  { id: "cookie-minimo", t: "En Cookie Cats, encontrar la fracción mínima de jugadores que sigue dando p < 0,05", href: "#cookie" },
];

const CHECKLIST = [
  "¿Hay un grupo de comparación? Sin control (sorteado o elegido), un antes/después mezcla tu cambio con la temporada.",
  "¿Decidiste antes de empezar la métrica principal, el efecto mínimo y el tamaño de muestra?",
  "¿Esperaste a juntar esa muestra, en semanas completas, sin frenar en el primer p < 0,05?",
  "Si probaste muchas variantes o métricas, ¿corregiste el umbral (por ejemplo, Bonferroni)?",
  "Sin sorteo: ¿el control se movía en paralelo antes del cambio? ¿Corriste un placebo en una fecha sin cambios?",
  "¿Anotaste qué más pasó esas semanas (actualizaciones de Google, notas virales, caídas)?",
];

const CODIGO = `# 1) Test A/B: Cookie Cats (retención a 7 días)
import pandas as pd
from statsmodels.stats.proportion import proportions_ztest
from statsmodels.stats.power import NormalIndPower
from statsmodels.stats.proportion import proportion_effectsize

df = pd.read_csv("cookie_cats.csv")
g = df.groupby("version")["retention_7"].agg(["sum", "count"])
z, p = proportions_ztest(g["sum"], g["count"])
print(g["sum"] / g["count"], "z =", z, "p =", p)

# 2) Tamaño de muestra antes de empezar: 4 % -> 4,4 %
h = proportion_effectsize(0.044, 0.04)
n = NormalIndPower().solve_power(h, alpha=0.05, power=0.8)
print("visitas por versión:", round(n))

# 3) Diferencias en diferencias con una regresión
import numpy as np
import statsmodels.formula.api as smf
# sem: columnas clics, tratada (0/1), despues (0/1)
sem["log_clics"] = np.log(sem["clics"])
m = smf.ols("log_clics ~ tratada * despues", data=sem).fit()
print(m.params["tratada:despues"])   # efecto en logaritmos

# 4) Contrafactual con una serie de control
# pip install tfcausalimpact
from causalimpact import CausalImpact
datos = serie[["tus_notas", "control"]]   # la primera es la tratada
ci = CausalImpact(datos, pre_period=[0, 63], post_period=[64, 75])
print(ci.summary())`;

export default function ImpactoCausalLeccion() {
  return (
    <LeccionRaiz slug="impacto-causal" glosario={GLOSARIO}>
      <EscenaIntro />

      <Objetivos items={OBJETIVOS} nota="Bajá despacio: cada párrafo cambia el gráfico. Donde veas un recuadro punteado, tocá el gráfico." />

      <EscenaHistoria />
      <EscenaAB />
      <EscenaEspiar />
      <EscenaPotencia />
      <EscenaConfusores />
      <EscenaDiD />
      <EscenaContrafactual />
      <EscenaFalla />
      <EscenaCookie />

      <CierreCodigo titulo="Antes de creerle a un «subió por el cambio»" checklist={CHECKLIST} codigo={CODIGO} />

      <Retos items={RETOS} />

      <Puente>
        Un test A/B es la forma más limpia de responder «¿funcionó?», y el contrafactual con una serie de control es el plan
        B cuando no se puede sortear. Ese pronóstico es una serie temporal: la lección de series temporales muestra cómo
        armarlo con tendencia y estacionalidad propias. Y si lo que querés medir es una campaña para que los clientes no se
        vayan, la lección de clientes arranca justo ahí.
      </Puente>
    </LeccionRaiz>
  );
}
