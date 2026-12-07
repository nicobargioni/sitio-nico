import type { Glosario } from "@/app/academy/_kit";

/** Términos propios de la lección de series temporales y pronóstico. */
export const GLOSARIO: Glosario = {
  pronostico: {
    termino: "Pronóstico",
    def: "Una estimación de los valores futuros de algo que se mide en el tiempo, hecha con lo que se sabe hoy.",
    ejemplo: "Cuántos clics va a traer Google cada día de diciembre.",
  },
  "serie-temporal": {
    termino: "Serie temporal",
    def: "Una lista de mediciones ordenadas por fecha, tomadas cada tanto tiempo fijo: cada día, cada semana, cada mes.",
    ejemplo: "Los clics diarios de Search Console o las ventas mensuales de una heladería.",
  },
  tendencia: {
    termino: "Tendencia",
    def: "La dirección de fondo de la serie cuando le sacás las olas y el ruido: si sube, baja o se mantiene.",
    ejemplo: "Un sitio que gana 1,6 clics por día, todos los días.",
  },
  estacionalidad: {
    termino: "Estacionalidad",
    def: "Un patrón que se repite con el calendario: cada semana, cada año, cada día a la misma hora.",
    ejemplo: "Las recetas se buscan más los domingos y en diciembre.",
  },
  resto: {
    termino: "Resto (o residuo de la descomposición)",
    def: "Lo que queda de la serie después de restarle la tendencia y la estacionalidad: el ruido de cada día.",
  },
  descomposicion: {
    termino: "Descomposición",
    def: "Separar una serie en tendencia, estacionalidad y resto, para mirar y modelar cada pieza por separado.",
  },
  stl: {
    termino: "STL",
    sigla: "Seasonal-Trend decomposition using Loess",
    def: "Un método para descomponer una serie usando promedios locales que se adaptan. Tiene una versión robusta que no se deja arrastrar por días raros.",
    ejemplo: "Cleveland, Cleveland, McRae y Terpenning lo publicaron en 1990.",
  },
  "regla-ingenua": {
    termino: "Regla ingenua",
    sigla: "naive forecast",
    def: "Pronosticar que el futuro va a ser igual al último valor observado. Es la vara mínima.",
  },
  "naive-estacional": {
    termino: "Regla ingenua estacional",
    sigla: "seasonal naive",
    def: "Pronosticar que cada día va a ser igual al mismo día de la temporada anterior: el lunes como el lunes pasado.",
  },
  "suavizado-exponencial": {
    termino: "Suavizado exponencial",
    def: "Estimar el nivel de una serie como un promedio donde cada dato pesa menos cuanto más viejo es, y los pesos bajan de forma exponencial.",
  },
  alfa: {
    termino: "α (alfa)",
    def: "En el suavizado exponencial, cuánto pesa el dato nuevo frente a lo que ya sabías. Cerca de 0 casi no reacciona; cerca de 1 copia el último valor.",
  },
  "holt-winters": {
    termino: "Holt-Winters",
    def: "Suavizado exponencial con tres piezas que se actualizan con cada dato: el nivel, la tendencia y la estacionalidad.",
    ejemplo: "Holt propuso el nivel con tendencia en 1957; Winters sumó la estación en 1960.",
  },
  autocorrelacion: {
    termino: "Autocorrelación",
    def: "La correlación entre una serie y la misma serie corrida unos pasos. Dice cuánto se parece hoy a ayer, o a hace una semana.",
  },
  rezago: {
    termino: "Rezago",
    sigla: "lag",
    def: "Cuántos pasos hacia atrás mirás. El rezago 7 de un dato diario es el mismo día de la semana anterior.",
  },
  diferenciar: {
    termino: "Diferenciar",
    def: "Reemplazar cada valor por cuánto cambió respecto del anterior (o del de hace una temporada). Saca la tendencia y deja ver la estructura fina.",
    ejemplo: "Hoy 4.500 clics, ayer 4.300: la diferencia es 200.",
  },
  estacionaria: {
    termino: "Serie estacionaria",
    def: "Una serie cuyo promedio y variabilidad no cambian con el tiempo. Muchos modelos clásicos necesitan llevar la serie a esa forma antes de ajustarse.",
  },
  arima: {
    termino: "ARIMA",
    sigla: "AutoRegressive Integrated Moving Average",
    def: "Un modelo que predice con los valores anteriores (AR), después de diferenciar la serie (I), y corrigiendo con los errores anteriores (MA).",
    ejemplo: "Lo popularizaron Box y Jenkins en su libro de 1970.",
  },
  sarima: {
    termino: "SARIMA",
    def: "ARIMA con términos estacionales: además de mirar ayer, mira el mismo día de la temporada anterior.",
  },
  "variables-de-calendario": {
    termino: "Variables de calendario",
    def: "Columnas que salen de la fecha y se conocen de antemano: día de la semana, mes, si es feriado, días para Navidad.",
  },
  fourier: {
    termino: "Senos y cosenos (términos de Fourier)",
    def: "Curvas suaves que se repiten con un período fijo. Sumadas con distintos pesos pueden dibujar casi cualquier ola anual o semanal.",
  },
  prophet: {
    termino: "Prophet",
    def: "Una librería de pronóstico que Facebook liberó en febrero de 2017. Suma tendencia, olas con senos y cosenos y efectos de feriados.",
  },
  "gradient-boosting": {
    termino: "Gradient boosting",
    def: "Muchos árboles de decisión chicos en fila, donde cada uno corrige los errores de los anteriores. Tiene su propia lección en Academy.",
  },
  lightgbm: {
    termino: "LightGBM",
    def: "Una implementación muy rápida de gradient boosting, creada en Microsoft. Es la más usada en competencias de pronóstico con tablas.",
  },
  "validacion-temporal": {
    termino: "Validación temporal",
    def: "Medir un modelo entrenando con el pasado y evaluando en fechas posteriores, nunca mezclando días al azar.",
  },
  backtesting: {
    termino: "Backtesting",
    def: "Repetir la validación temporal varias veces moviendo la fecha de corte hacia adelante, y promediar los errores.",
    ejemplo: "TimeSeriesSplit de scikit-learn arma esas particiones.",
  },
  "intervalo-de-pronostico": {
    termino: "Intervalo de pronóstico",
    def: "Un rango donde esperás que caiga el valor futuro con cierta probabilidad, por ejemplo 80 %. Es distinto del intervalo de confianza de un parámetro.",
  },
  horizonte: {
    termino: "Horizonte",
    def: "Cuán lejos en el futuro está el valor que pronosticás. Mañana es horizonte 1; dentro de una semana, horizonte 7.",
  },
  cobertura: {
    termino: "Cobertura",
    def: "Qué proporción de los valores reales cayó dentro de los intervalos. Un intervalo del 80 % bien calibrado cubre cerca del 80 %.",
  },
  "cambio-de-regimen": {
    termino: "Cambio de régimen",
    def: "Cuando la serie pasa a comportarse distinto a partir de un momento: otro nivel, otra tendencia, otra ola.",
    ejemplo: "Un update de Google que baja el tráfico de un sitio desde un martes.",
  },
  "competencia-m": {
    termino: "Competencias M",
    def: "Concursos de pronóstico que organiza Spyros Makridakis desde 1982, con miles de series reales y reglas públicas.",
  },
  multiplicativa: {
    termino: "Estacionalidad multiplicativa",
    def: "Cuando la ola es un porcentaje del nivel: si la serie se duplica, la ola también.",
    ejemplo: "Julio con 20 % más pasajeros que el promedio del año, sea cual sea el año.",
  },
  "escala-logaritmica": {
    termino: "Escala logarítmica",
    def: "Un eje donde cada salto igual representa multiplicar por lo mismo. Convierte crecimientos porcentuales en líneas rectas y olas multiplicativas en olas de ancho fijo.",
  },
  mape: {
    termino: "MAPE",
    sigla: "mean absolute percentage error",
    def: "El error absoluto medio expresado como porcentaje del valor real. Permite comparar series de tamaños distintos.",
    ejemplo: "Pronosticar 90 cuando fue 100 es un 10 % de error.",
  },
};
