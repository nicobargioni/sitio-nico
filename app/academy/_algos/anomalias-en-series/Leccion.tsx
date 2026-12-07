"use client";

import Link from "next/link";
import { CierreCodigo, LeccionRaiz, Objetivos, Puente, Retos } from "@/app/academy/_kit";
import { GLOSARIO } from "./glosario";
import { EscenaBanda, EscenaDomingo, EscenaIntro } from "./escenas-1";
import { EscenaFeriados, EscenaRobusta, EscenaUmbral } from "./escenas-2";
import { EscenaCambio, EscenaMuchas, EscenaTaxis } from "./escenas-3";

const OBJETIVOS = [
  "Calcular lo esperable para cada día con el mismo día de semanas anteriores, y medir cuánto se alejó.",
  "Pasar ese residuo a un puntaje z con mediana y MAD, y explicar por qué no conviene el promedio.",
  "Elegir un umbral sabiendo cuántas falsas alarmas y cuántas alertas perdidas te cuesta.",
  "Enseñarle al detector los feriados para que deje de avisar lo que el calendario ya sabía.",
  "Detectar un cambio de nivel lento con CUSUM y fechar el punto de cambio.",
  "Correr el método en Python sobre datos reales del Numenta Anomaly Benchmark.",
];

const RETOS = [
  { id: "feriados-cero", t: "Atrapar las 6 anomalías sin ninguna falsa alarma", href: "#feriados" },
  { id: "cusum-3-dias", t: "Que CUSUM avise del cambio en 3 días o menos, sin falsas alarmas antes", href: "#cambio" },
  { id: "nab-limpio", t: "Atrapar 4 ventanas del NAB sin falsas alarmas", href: "#taxis" },
];

const CHECKLIST = [
  "¿Lo esperado sale del mismo día de la semana (y, si hay, del mismo momento del año), y no del promedio de toda la serie?",
  "¿Medís el ruido con mediana y MAD, para que los días raros no inflen la banda ni dejen eco?",
  "¿El detector conoce los feriados y los excluye de las semanas de referencia?",
  "¿El umbral sale de cuántos avisos puede atender tu equipo, medido con días que ya revisaste a mano?",
  "¿Además de días sueltos, vigilás cambios de nivel lentos con CUSUM o una búsqueda de punto de cambio?",
  "Si vigilás muchas series, ¿contaste cuántas falsas alarmas por día vas a tener, y mirás primero la medición cuando suenan todas juntas?",
];

const CODIGO = `import numpy as np
import pandas as pd

URL = ("https://raw.githubusercontent.com/numenta/NAB/master/"
       "data/realKnownCause/nyc_taxi.csv")
taxi = pd.read_csv(URL, parse_dates=["timestamp"], index_col="timestamp")
dia = taxi["value"].resample("D").sum()          # 215 días

log = np.log(dia)
refs = pd.concat([log.shift(7 * k) for k in range(1, 5)], axis=1)
esperado = refs.median(axis=1, skipna=False)     # mismo día, 4 semanas
r = (log - esperado).dropna()                    # residuo en logaritmo

mad = 1.4826 * (r - r.median()).abs().median()   # ruido típico robusto
z = (r - r.median()) / mad

alarmas = z[z.abs() > 5]
print(list(alarmas.index.date))
# 27 y 28 nov, 25 a 27 dic, 2 ene, 26 y 27 ene: 4 de 5 ventanas

# Alternativa con STL robusto (statsmodels):
# from statsmodels.tsa.seasonal import STL
# resto = STL(log, period=7, robust=True).fit().resid`;

export default function AnomaliasEnSeriesLeccion() {
  return (
    <LeccionRaiz slug="anomalias-en-series" glosario={GLOSARIO}>
      <EscenaIntro />

      <Objetivos
        items={OBJETIVOS}
        nota="Bajá despacio: cada párrafo cambia el gráfico. Donde veas un recuadro punteado, tocá el gráfico."
      />

      <EscenaDomingo />
      <EscenaBanda />
      <EscenaUmbral />
      <EscenaRobusta />
      <EscenaFeriados />
      <EscenaCambio />
      <EscenaMuchas />
      <EscenaTaxis />

      <CierreCodigo titulo="Antes de creerle a una alarma" checklist={CHECKLIST} codigo={CODIGO} />

      <Retos items={RETOS} />

      <Puente>
        Para saber qué es raro, primero hay que saber qué es esperable: eso es un pronóstico. Si querés armar uno mejor
        que «el mismo día de las semanas anteriores», seguí con{" "}
        <Link href="/academy/modelos-por-problema/series-temporales" className="text-cyan hover:underline">
          series temporales y pronóstico
        </Link>
        . Y si lo raro aparece en la combinación de columnas (una compra con un monto y una hora que no
        cuadran), mirá{" "}
        <Link href="/academy/no-supervisado/isolation-forest" className="text-cyan hover:underline">
          Isolation Forest
        </Link>
        .
        <br />
        <br />
        Si querés esto aplicado a tu negocio, con tus ventas, tu tráfico o tus pedidos, mirá{" "}
        <Link href="/soluciones/deteccion-de-anomalias" className="text-cyan hover:underline">
          detección de anomalías
        </Link>
        .
      </Puente>
    </LeccionRaiz>
  );
}
