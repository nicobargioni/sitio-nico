import type { Glosario } from "@/app/academy/_kit";

/** Términos propios de la lección de regresión lineal (se suman al glosario base vía <LeccionRaiz glosario>). */
export const GLOSARIO: Glosario = {
  "minimos-cuadrados": {
    termino: "Mínimos cuadrados",
    def: "La regla para elegir la recta: de todas las posibles, quedate con la que deja más chica la suma de los errores elevados al cuadrado.",
    ejemplo: "Gauss la usó en 1801 para recalcular la órbita de Ceres con pocas mediciones.",
  },
  huber: {
    termino: "Pérdida de Huber",
    def: "Una forma de medir el error que eleva al cuadrado los errores chicos y cuenta los grandes sin elevarlos, así un dato raro no tuerce toda la recta.",
  },
  "ecuacion-normal": {
    termino: "Ecuación normal",
    def: "La fórmula que da de una sola vez los mejores pesos de una regresión lineal, sin tanteo. Sale de buscar dónde el error deja de bajar.",
    ejemplo: "Es lo que hace LinearRegression().fit() por dentro.",
  },
  diverge: {
    termino: "Divergir",
    def: "Cuando el entrenamiento, en lugar de acercarse a la respuesta, se aleja cada vez más hasta que los números explotan.",
    ejemplo: "Pasa si cada paso del descenso es tan largo que salta al otro lado del valle y queda más arriba.",
  },
  varianza: {
    termino: "Varianza",
    def: "Cuánto se desparraman los datos alrededor de su promedio. Es el promedio de las distancias al promedio, elevadas al cuadrado.",
    ejemplo: "Las temperaturas de un mes estable tienen varianza chica; las de un mes loco, grande.",
  },
  heterocedasticidad: {
    termino: "Heterocedasticidad",
    def: "Cuando el tamaño del error cambia según la zona: chico para valores bajos y grande para valores altos, o al revés.",
    ejemplo: "Predecir el gasto de una familia: entre los que gastan poco la recta acierta cerca; entre los que gastan mucho, le erra por bastante más.",
  },
  "intervalo-de-confianza": {
    termino: "Intervalo de confianza",
    def: "Un rango alrededor de una estimación que dice entre qué valores es razonable que esté el número real, con cierta seguridad (por ejemplo, 95 %).",
    ejemplo: "La recta estima 80 kilos para el sábado, con un intervalo de 70 a 90 kilos al 95 %.",
  },
  coeficiente: {
    termino: "Coeficiente",
    def: "El número que acompaña a cada variable en la ecuación: cuánto cambia la predicción cuando esa variable sube una unidad.",
    ejemplo: "Si el coeficiente de los m² es 2, cada metro cuadrado de más suma 2 mil dólares al precio estimado.",
  },
  "todo-lo-demas-constante": {
    termino: "Manteniendo todo lo demás constante",
    def: "La forma correcta de leer un coeficiente: el efecto de una variable comparando casos que son iguales en todas las demás.",
    ejemplo: "Dos departamentos de la misma antigüedad que difieren en 10 m².",
  },
  "variable-de-confusion": {
    termino: "Variable de confusión",
    def: "Una tercera variable que mueve a otras dos a la vez y hace que parezcan relacionadas entre sí.",
    ejemplo: "El calor sube las ventas de helado y los ahogamientos: el helado no causa ahogamientos.",
  },
  ridge: {
    termino: "Ridge",
    def: "Regresión lineal con un costo extra por coeficientes grandes, medido con sus cuadrados. Los achica a todos juntos, pero ninguno llega a cero.",
  },
  lasso: {
    termino: "Lasso",
    def: "Regresión lineal con un costo extra medido con el tamaño sin signo de cada coeficiente. Lleva a cero exacto los que no aportan, así elige variables.",
  },
  "valores-faltantes": {
    termino: "Valores faltantes",
    def: "Celdas de la tabla donde no hay dato. A veces vienen vacías y a veces disfrazadas con un número imposible, como −200.",
    ejemplo: "Un sensor que se cortó una hora deja esa medición faltante.",
  },
  "red-neuronal": {
    termino: "Red neuronal",
    def: "Un modelo hecho de muchas regresiones chiquitas en capas, con una curva entre una capa y la siguiente. Así puede seguir relaciones curvas.",
  },
  "regresion-a-la-media": {
    termino: "Regresión a la media",
    def: "Cuando un valor extremo sale en parte por suerte, la medición siguiente tiende a quedar más cerca del promedio.",
    ejemplo: "Padres muy altos tienen hijos altos, pero en promedio menos altos que ellos.",
  },
};
