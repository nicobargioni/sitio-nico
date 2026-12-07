"use client";

import Link from "next/link";
import { CierreCodigo, LeccionRaiz, Objetivos, Puente, Retos } from "@/app/academy/_kit";
import { GLOSARIO } from "./glosario";
import { EscenaIntro, EscenaPiezas, EscenaSuavizado, EscenaVara, RETO_HOLT } from "./escenas-1";
import { EscenaCalendario, EscenaRezagos, EscenaValidacion } from "./escenas-2";
import { EscenaAerolineas, EscenaFalla, EscenaIntervalos } from "./escenas-3";

const OBJETIVOS = [
  "Separar una serie en tendencia, estacionalidad y resto, y leer cada pieza.",
  "Armar reglas simples (la semana pasada, el año pasado) y usarlas como vara.",
  "Explicar el suavizado exponencial, Holt-Winters y ARIMA sin fórmulas de memoria.",
  "Pasar el calendario a columnas para que un modelo de machine learning lo entienda.",
  "Validar separando por fecha y reconocer la fuga de datos típica de las series.",
  "Dar un pronóstico con su intervalo y saber cuándo el pasado dejó de valer.",
];

const RETOS = [
  RETO_HOLT,
  { id: "calendario-140", t: "Con variables de calendario, bajar el error de 140 clics por día", href: "#calendario" },
  { id: "aire-5", t: "Con Holt-Winters, pronosticar 1959-1960 con menos de 5 % de MAPE", href: "#aerolineas" },
];

const CHECKLIST = [
  "¿Le gana a la regla ingenua estacional (la semana pasada, el año pasado) en el mismo período?",
  "¿Validaste por fecha, con varias fechas de corte, y nunca mezclando días al azar?",
  "¿Ninguna columna usa información que no tendrías el día del pronóstico?",
  "¿El pronóstico viene con intervalo, y la cobertura en el pasado se parece a la prometida?",
  "¿Pasó algo que cambie las reglas (un update, una migración, una campaña)? Marcalo o entrená desde ahí.",
  "¿La ola crece con la serie? Trabajá en logaritmo.",
];

const CODIGO = `import pandas as pd, numpy as np
from statsmodels.tsa.holtwinters import ExponentialSmoothing
from statsmodels.tsa.statespace.sarimax import SARIMAX

url = ("https://raw.githubusercontent.com/vincentarelbundock/"
       "Rdatasets/master/csv/datasets/AirPassengers.csv")
y = pd.Series(pd.read_csv(url)["value"].values,
              index=pd.date_range("1949-01", periods=144, freq="MS"))
train, test = y[:"1958"], y["1959":]          # separar por fecha
mape = lambda p: np.mean(np.abs(test - p) / test) * 100

vara = np.tile(train[-12:].values, 2)          # repetir el último año
print("regla", mape(vara))                      # 15,5 %

hw = ExponentialSmoothing(train, trend="add", seasonal="mul",
                          seasonal_periods=12).fit()
print("Holt-Winters", mape(hw.forecast(24)))    # 6,4 %

aero = SARIMAX(np.log(train), order=(0, 1, 1),
               seasonal_order=(0, 1, 1, 12)).fit(disp=False)
f = aero.get_forecast(24)
print("SARIMA", mape(np.exp(f.predicted_mean)))  # 8,5 %
banda = np.exp(f.conf_int(alpha=0.2))           # intervalo del 80 %`;

export default function SeriesTemporalesLeccion() {
  return (
    <LeccionRaiz slug="series-temporales" glosario={GLOSARIO}>
      <EscenaIntro />

      <Objetivos
        items={OBJETIVOS}
        nota="Bajá despacio: cada párrafo cambia el gráfico. Donde veas un recuadro punteado, tocá el gráfico."
      />

      <EscenaPiezas />
      <EscenaVara />
      <EscenaSuavizado />
      <EscenaRezagos />
      <EscenaCalendario />
      <EscenaValidacion />
      <EscenaIntervalos />
      <EscenaFalla />
      <EscenaAerolineas />

      <CierreCodigo titulo="Antes de creerle a un pronóstico" checklist={CHECKLIST} codigo={CODIGO} />

      <Retos items={RETOS} />

      <Puente>
        Un pronóstico también sirve para lo contrario: saber cuándo lo que pasó se salió de lo esperable. Eso es la
        siguiente lección, <Link href="/academy/modelos-por-problema/anomalias-en-series" className="underline hover:text-cyan">anomalías en series</Link>. Las piezas que usaste acá vienen de{" "}
        <Link href="/academy/supervisado/regresion-lineal" className="underline hover:text-cyan">regresión lineal</Link> y{" "}
        <Link href="/academy/supervisado/gradient-boosting" className="underline hover:text-cyan">gradient boosting</Link>. Y si querés esto aplicado
        a las ventas o la demanda de tu negocio, mirá <Link href="/soluciones/prediccion-de-demanda" className="underline hover:text-cyan">predicción de demanda</Link>.
      </Puente>
    </LeccionRaiz>
  );
}
