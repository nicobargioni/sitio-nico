import type { Glosario } from "@/app/academy/_kit";

/** Términos propios de la lección del perceptrón multicapa (se suman al glosario base vía <LeccionRaiz glosario>). */
export const GLOSARIO: Glosario = {
  neurona: {
    termino: "Neurona artificial",
    def: "Una cuenta chiquita: multiplica cada entrada por un peso, suma todo más un sesgo y pasa el resultado por una curva que decide cuánto se “prende”.",
    ejemplo: "Riego × 0,4 + sol × 0,9 − 0,3, y después la curva en S.",
  },
  perceptron: {
    termino: "Perceptrón",
    def: "La primera neurona artificial que aprendía de ejemplos, propuesta por Frank Rosenblatt en 1958. Responde sí o no según de qué lado de una recta cae el caso.",
  },
  "perceptron-multicapa": {
    termino: "Perceptrón multicapa",
    sigla: "MLP · multilayer perceptron",
    def: "Varias capas de neuronas conectadas una detrás de otra: las del medio inventan rasgos nuevos y la última decide con ellos.",
    ejemplo: "MLPClassifier y MLPRegressor en scikit-learn.",
  },
  "red-neuronal": {
    termino: "Red neuronal",
    def: "Un modelo hecho de muchas neuronas artificiales conectadas en capas. El perceptrón multicapa es la forma más simple.",
  },
  "regresion-logistica": {
    termino: "Regresión logística",
    def: "Una regresión lineal cuyo resultado pasa por una curva en S para convertirse en una probabilidad entre 0 y 1. Se usa para clasificar.",
    ejemplo: "Probabilidad de que un cliente se dé de baja según sus meses de antigüedad.",
  },
  "suma-ponderada": {
    termino: "Suma ponderada",
    def: "Sumar las entradas dándole a cada una su importancia: cada una se multiplica por su peso antes de sumar.",
    ejemplo: "Una nota final donde el parcial vale el doble que el trabajo práctico.",
  },
  "funcion-de-activacion": {
    termino: "Función de activación",
    def: "La curva por la que pasa la suma ponderada de cada neurona. Es lo que dobla las rectas: sin ella, apilar capas no agrega nada.",
  },
  sigmoide: {
    termino: "Sigmoide",
    def: "La curva en S que convierte cualquier número en un valor entre 0 y 1. Muy negativo da casi 0; muy positivo, casi 1; cero da 0,5.",
  },
  tanh: {
    termino: "Tangente hiperbólica",
    sigla: "tanh",
    def: "Una curva en S como la sigmoide, pero que va de −1 a 1 y está centrada en cero.",
  },
  relu: {
    termino: "ReLU",
    sigla: "rectified linear unit · unidad lineal rectificada",
    def: "La activación más usada hoy: si el número es negativo devuelve 0 y si es positivo lo deja pasar igual.",
    ejemplo: "ReLU(−3) = 0 y ReLU(2) = 2.",
  },
  "funcion-escalon": {
    termino: "Función escalón",
    def: "Una activación de todo o nada: devuelve 1 si la suma pasa un umbral y 0 si no. La usaba el perceptrón original.",
  },
  "capa-oculta": {
    termino: "Capa oculta",
    def: "Las neuronas que están entre la entrada y la salida. Nadie les dice qué calcular: aprenden solas rasgos útiles para la decisión final.",
  },
  "separable-linealmente": {
    termino: "Separable linealmente",
    def: "Cuando existe una recta (o un plano, con más variables) que deja todos los casos de una clase de un lado y los de la otra del otro.",
  },
  xor: {
    termino: "XOR (o exclusivo)",
    def: "La regla “uno o el otro, pero no los dos”. Da sí cuando las dos entradas son distintas y no cuando son iguales.",
    ejemplo: "La luz de una escalera con dos llaves: cambia cada vez que tocás cualquiera de las dos.",
  },
  "invierno-de-la-ia": {
    termino: "Invierno de la IA",
    def: "Los períodos en que las expectativas sobre la inteligencia artificial se derrumbaron y la plata para investigar se cortó.",
  },
  retropropagacion: {
    termino: "Retropropagación",
    sigla: "backpropagation",
    def: "La forma eficiente de calcular cuánto contribuyó cada peso al error: se arranca por la salida y la culpa se reparte hacia atrás, capa por capa.",
  },
  "regla-de-la-cadena": {
    termino: "Regla de la cadena",
    def: "La regla del cálculo para efectos encadenados: si A mueve a B y B mueve a C, el efecto de A sobre C es el producto de los dos efectos.",
    ejemplo: "Si cada grado sube 2 helados y cada helado deja 3 pesos, cada grado deja 6 pesos.",
  },
  "entropia-cruzada": {
    termino: "Pérdida logarítmica",
    sigla: "log-loss · entropía cruzada",
    def: "La forma de medir el error cuando el modelo da probabilidades: castiga muy fuerte estar seguro y equivocado.",
    ejemplo: "Decir 99 % de lluvia en un día de sol cuesta mucho más que decir 60 %.",
  },
  epoca: {
    termino: "Época",
    def: "Una pasada completa por todos los datos de entrenamiento. Una red suele necesitar cientos o miles.",
  },
  adam: {
    termino: "Adam",
    def: "Una versión del descenso de gradiente que recuerda la dirección de los pasos anteriores y ajusta el largo del paso para cada peso. Es el que usa scikit-learn por defecto.",
  },
  "gradiente-que-se-desvanece": {
    termino: "Gradiente que se desvanece",
    def: "Cuando la señal de error se achica tanto al viajar hacia atrás por muchas capas que las primeras casi no aprenden.",
  },
  "aproximador-universal": {
    termino: "Aproximador universal",
    def: "Un resultado matemático: una red con una sola capa oculta y suficientes neuronas puede imitar cualquier forma razonable tan de cerca como quieras.",
  },
  alpha: {
    termino: "alpha (en MLP)",
    def: "El nombre que le da scikit-learn a la fuerza de la regularización: cuánto se castiga tener pesos grandes. Más alpha, frontera más suave.",
  },
  "parada-temprana": {
    termino: "Parada temprana",
    sigla: "early stopping",
    def: "Cortar el entrenamiento cuando el error sobre datos apartados deja de bajar, antes de que la red empiece a memorizar.",
  },
  validacion: {
    termino: "Conjunto de validación",
    def: "Un pedazo de los datos que el modelo no usa para aprender y que sirve para elegir sus ajustes. El test queda guardado hasta el final.",
  },
  "minimo-local": {
    termino: "Mínimo local",
    def: "Un pozo del paisaje del error que no es el más hondo. En una red el paisaje tiene muchos, y cada arranque al azar puede caer en uno distinto.",
  },
  semilla: {
    termino: "Semilla",
    def: "El número con el que arranca el generador de azar. Misma semilla, mismos pesos iniciales y mismo resultado.",
    ejemplo: "random_state=42 en scikit-learn.",
  },
  accuracy: {
    termino: "Accuracy (exactitud)",
    def: "La proporción de casos que el modelo clasificó bien.",
    ejemplo: "27 aciertos sobre 31 pacientes es una accuracy de 0,871.",
  },
  "caja-negra": {
    termino: "Caja negra",
    def: "Un modelo que da buenas respuestas pero cuyo razonamiento no se puede leer de forma directa.",
  },
  "datos-tabulares": {
    termino: "Datos tabulares",
    def: "Datos en forma de tabla, una fila por caso y una columna por variable, como una planilla.",
  },
};
