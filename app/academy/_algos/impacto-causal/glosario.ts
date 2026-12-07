import type { Glosario } from "@/app/academy/_kit";

/** Términos propios de la lección de impacto causal y tests A/B (se suman al glosario base). */
export const GLOSARIO: Glosario = {
  estacionalidad: {
    termino: "Estacionalidad",
    def: "Un patrón que se repite en el calendario: cada año, cada semana o cada día, en la misma época, la serie sube o baja.",
    ejemplo: "Las búsquedas de «protector solar» suben todos los veranos.",
  },
  "efecto-causal": {
    termino: "Efecto causal",
    def: "La diferencia entre lo que pasó con tu cambio y lo que habría pasado sin él, en las mismas personas y el mismo momento.",
  },
  contrafactual: {
    termino: "Contrafactual",
    def: "Lo que habría pasado si no hubieras hecho el cambio. Nunca se observa: se estima con un grupo de comparación o un pronóstico.",
    ejemplo: "Los clics que habrían tenido tus notas con los títulos viejos.",
  },
  "hipotesis-nula": {
    termino: "Hipótesis nula",
    def: "La suposición de que no hay ningún efecto: los dos grupos son iguales y cualquier diferencia es azar. El test mide qué tan raro sería tu dato si fuera cierta.",
  },
  "p-valor": {
    termino: "p-valor",
    def: "La probabilidad de ver una diferencia igual o mayor que la tuya si en realidad no hubiera ninguna. Chico quiere decir «sería raro que fuera azar».",
    ejemplo: "p = 0,01: con versiones iguales, una diferencia así sale 1 vez cada 100 tests.",
  },
  "ensayo-aleatorizado": {
    termino: "Ensayo controlado aleatorizado",
    sigla: "RCT · randomized controlled trial",
    def: "Un experimento donde el azar decide quién recibe el tratamiento y quién no. Así los dos grupos quedan parecidos en todo, incluso en lo que nadie midió.",
  },
  "test-ab": {
    termino: "Test A/B",
    def: "Un ensayo aleatorizado en un producto digital: a cada usuario le toca al azar la versión A o la B y se compara una métrica.",
    ejemplo: "La mitad ve el botón verde y la otra mitad el azul.",
  },
  ctr: {
    termino: "Tasa de clics",
    sigla: "CTR · click-through rate",
    def: "De cada 100 personas que ven un enlace, cuántas hacen clic.",
    ejemplo: "1.000 impresiones en Google y 40 clics: CTR de 4 %.",
  },
  "error-estandar": {
    termino: "Error estándar",
    def: "Cuánto se movería un número calculado con una muestra si repitieras la medición con otra gente. Baja con la raíz del tamaño de la muestra.",
  },
  "prueba-z": {
    termino: "Prueba z",
    def: "Un test que divide la diferencia observada por su error estándar. Si el resultado (z) está lejos de 0, la diferencia es difícil de explicar por azar.",
    ejemplo: "|z| > 1,96 equivale a p < 0,05.",
  },
  significancia: {
    termino: "Nivel de significancia",
    sigla: "α · alfa",
    def: "El umbral de p-valor desde el cual declarás ganador. Es la tasa de falsos ganadores que aceptás cuando no hay diferencia real.",
    ejemplo: "α = 0,05: 1 de cada 20 tests sin diferencia va a dar un ganador falso.",
  },
  "error-tipo-1": {
    termino: "Error de tipo I",
    def: "Declarar que hay efecto cuando no lo hay: un falso positivo.",
  },
  "error-tipo-2": {
    termino: "Error de tipo II",
    def: "No detectar un efecto que sí existe: un falso negativo. Pasa sobre todo con muestras chicas.",
  },
  "test-aa": {
    termino: "Test A/A",
    def: "Un test donde las dos versiones son idénticas. Sirve para comprobar que la herramienta no inventa diferencias.",
  },
  peeking: {
    termino: "Mirar antes de tiempo",
    sigla: "peeking",
    def: "Revisar el p-valor muchas veces durante el test y frenar apenas da significativo. Multiplica los falsos ganadores.",
  },
  potencia: {
    termino: "Potencia",
    def: "La probabilidad de que el test detecte una mejora que de verdad existe, de un tamaño dado. Lo habitual es pedir 80 %.",
  },
  "efecto-minimo": {
    termino: "Efecto mínimo detectable",
    sigla: "MDE · minimum detectable effect",
    def: "La mejora más chica que tu test está diseñado para encontrar. Cuanto más chica, más gente necesitás.",
  },
  confusor: {
    termino: "Confusor",
    def: "Una tercera cosa que coincide con tu cambio y también afecta el resultado, y hace parecer que tu cambio causó algo.",
    ejemplo: "Cambiaste los títulos justo cuando empezaba la temporada alta.",
  },
  "grupo-control": {
    termino: "Grupo de control",
    def: "Casos que no reciben el cambio y sirven de comparación. Tienen que parecerse lo más posible a los que sí lo reciben.",
  },
  "diferencias-en-diferencias": {
    termino: "Diferencias en diferencias",
    sigla: "DiD · difference-in-differences",
    def: "Comparar cuánto cambió el grupo tratado con cuánto cambió el grupo de control en el mismo período. Lo que comparten se cancela.",
  },
  "tendencias-paralelas": {
    termino: "Tendencias paralelas",
    def: "El supuesto de diferencias en diferencias: sin el cambio, los dos grupos se habrían movido igual. Se revisa mirando el período anterior.",
  },
  "test-placebo": {
    termino: "Test placebo",
    def: "Correr el mismo análisis en una fecha o un grupo donde no pasó nada. Si encuentra un efecto, el método no es confiable.",
  },
  "comparaciones-multiples": {
    termino: "Comparaciones múltiples",
    def: "Hacer muchos tests a la vez. Cuantos más hacés, más probable es que alguno dé significativo por azar.",
    ejemplo: "Con 20 variantes iguales, 64 % de chance de algún falso ganador.",
  },
  "efecto-novedad": {
    termino: "Efecto novedad",
    def: "La gente reacciona a algo porque es nuevo, y el efecto se apaga con las semanas. Un test corto lo confunde con una mejora real.",
  },
};
