import type { Glosario } from "@/app/academy/_kit";

/** Términos propios de la lección de clientes: abandono, supervivencia y valor de vida. */
export const GLOSARIO: Glosario = {
  churn: {
    termino: "Tasa de abandono",
    sigla: "churn",
    def: "La proporción de clientes que se van en un período.",
    ejemplo: "De 2.000 suscriptores, 120 se dan de baja en el mes: churn mensual de 6 %.",
  },
  retencion: {
    termino: "Retención",
    def: "La proporción de clientes que siguen después de un período. Es 1 menos el abandono.",
  },
  supervivencia: {
    termino: "Análisis de supervivencia",
    def: "La parte de la estadística que estudia cuánto tarda en pasar algo (que un cliente se vaya, que una máquina falle), aunque para algunos todavía no haya pasado.",
  },
  umbral: {
    termino: "Umbral",
    def: "La probabilidad a partir de la cual actuás. Por defecto 50 %, pero el mejor sale de cuánto cuesta cada error.",
  },
  "falso-positivo": {
    termino: "Falso positivo",
    def: "Cuando el modelo dice que sí y en realidad era no. Acá: llamar con un descuento a alguien que se iba a quedar igual.",
  },
  censura: {
    termino: "Censura",
    def: "Cuando todavía no sabés cuándo va a terminar algo: sólo que duró por lo menos hasta hoy. Los clientes activos están censurados.",
    ejemplo: "Un cliente que lleva 22 meses y sigue: su vida es «22 o más».",
  },
  "kaplan-meier": {
    termino: "Estimador de Kaplan-Meier",
    def: "La forma de dibujar la probabilidad de seguir en el tiempo usando a los que se fueron y también a los que siguen activos, mientras los observaste.",
  },
  "en-riesgo": {
    termino: "En riesgo",
    def: "Los que todavía pueden irse en un momento dado: no se fueron y siguen bajo observación.",
  },
  "vida-mediana": {
    termino: "Vida mediana",
    def: "El momento en que se fue la mitad de los clientes. En una curva de supervivencia, donde cruza el 50 %.",
  },
  "log-rank": {
    termino: "Test log-rank",
    def: "Un test para saber si dos curvas de supervivencia son distintas o la diferencia puede ser azar. Compara, en cada momento, las bajas vistas con las esperadas.",
  },
  "modelo-de-cox": {
    termino: "Modelo de Cox",
    sigla: "riesgos proporcionales de Cox",
    def: "Una regresión para tiempos de supervivencia: cada variable multiplica el riesgo de irse por un factor fijo, en todos los momentos.",
  },
  "riesgo-instantaneo": {
    termino: "Riesgo (hazard)",
    def: "La probabilidad de irse justo en este momento, entre los que llegaron hasta acá.",
    ejemplo: "De los que llegan al mes 12, el 25 % no renueva: riesgo de 25 % en el mes 12.",
  },
  "razon-de-riesgo": {
    termino: "Razón de riesgo",
    sigla: "HR · hazard ratio",
    def: "Cuántas veces más riesgo de irse tiene un grupo que otro. 2 es el doble; 1, igual.",
  },
  rfm: {
    termino: "RFM",
    sigla: "recencia, frecuencia, monto",
    def: "Segmentar clientes con tres datos de su historia de compras: hace cuánto compraron, cuántas veces y cuánto gastaron.",
  },
  recencia: {
    termino: "Recencia",
    def: "Cuánto tiempo pasó desde la última compra. Cuanto más chica, más «vivo» parece el cliente.",
  },
  segmentacion: {
    termino: "Segmentación",
    def: "Dividir a los clientes en grupos que conviene tratar distinto.",
  },
  clv: {
    termino: "Valor de vida del cliente",
    sigla: "CLV · customer lifetime value",
    def: "El margen total que esperás que te deje un cliente durante todo el tiempo que siga siendo cliente, traído a valor de hoy.",
  },
  "tasa-de-descuento": {
    termino: "Tasa de descuento",
    def: "Cuánto menos vale un peso o un dólar futuro comparado con uno de hoy. Con 1 % mensual, US$ 100 dentro de un mes valen hoy US$ 99.",
  },
  cac: {
    termino: "Costo de adquisición",
    sigla: "CAC · customer acquisition cost",
    def: "Lo que gastás, en promedio, para conseguir un cliente nuevo: publicidad, ventas, descuentos de bienvenida.",
  },
  "bg-nbd": {
    termino: "BG/NBD",
    sigla: "beta-geométrica / binomial negativa",
    def: "Un modelo para tiendas sin suscripción: supone que cada cliente compra a su ritmo mientras está activo y que después de cada compra puede irse para siempre sin avisar.",
  },
  "probabilidad-vivo": {
    termino: "Probabilidad de seguir vivo",
    def: "En un negocio sin contrato, la probabilidad de que un cliente todavía sea cliente aunque hace un tiempo que no compra.",
  },
  uplift: {
    termino: "Uplift",
    def: "Cuánto cambia la conducta de un cliente por tu acción: la diferencia entre lo que hace si lo contactás y lo que haría si no.",
    ejemplo: "Un cliente con uplift alto se queda sólo si lo llamás.",
  },
};
