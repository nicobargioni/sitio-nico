import type { Glosario } from "@/app/academy/_kit";

/** Términos propios de la lección de Naive Bayes (se suman al glosario base vía <LeccionRaiz glosario>). */
export const GLOSARIO: Glosario = {
  spam: {
    termino: "Spam",
    def: "Mensaje no pedido que llega en masa, casi siempre para vender algo o engañarte.",
    ejemplo: "«Ganaste un premio, llamá ya para reclamarlo».",
  },
  "probabilidad-condicional": {
    termino: "Probabilidad condicional",
    def: "La probabilidad de algo cuando ya sabés que pasó otra cosa. Se escribe P(A | B) y se lee «probabilidad de A dado B».",
    ejemplo: "P(spam | dice “free”): de los mensajes que dicen “free”, qué parte es spam.",
  },
  "teorema-de-bayes": {
    termino: "Teorema de Bayes",
    def: "La regla para dar vuelta una probabilidad condicional: de «qué tan seguido aparece esta palabra en el spam» a «qué tan probable es que este mensaje sea spam si tiene la palabra».",
    ejemplo: "P(spam | palabra) = P(palabra | spam) · P(spam) / P(palabra).",
  },
  "probabilidad-a-priori": {
    termino: "Probabilidad a priori",
    def: "Lo que creés antes de mirar la evidencia. En un filtro de spam, la proporción de spam que llega en general.",
    ejemplo: "Si 13 de cada 100 SMS son spam, el a priori es 13 %.",
  },
  "probabilidad-a-posteriori": {
    termino: "Probabilidad a posteriori",
    def: "Lo que creés después de mirar la evidencia: el a priori corregido por lo que viste.",
    ejemplo: "Antes de leerlo, 13 % de chances de spam; después de ver “prize”, casi 99 %.",
  },
  "tasa-base": {
    termino: "Tasa base",
    def: "Qué tan común es algo en general, antes de cualquier prueba. Olvidarla es el error más clásico al razonar con probabilidades.",
    ejemplo: "Un test muy bueno para una enfermedad rarísima igual da muchos positivos falsos.",
  },
  "cociente-de-verosimilitud": {
    termino: "Cociente de verosimilitud",
    def: "Cuántas veces más probable es ver una evidencia si la hipótesis es cierta que si no. Mayor que 1 empuja hacia la hipótesis; menor que 1, en contra.",
    ejemplo: "“free” aparece 18 veces más seguido en spam que en mensajes legítimos.",
  },
  "independencia-condicional": {
    termino: "Independencia condicional",
    def: "Dos cosas son independientes dado un grupo si, dentro de ese grupo, saber una no te dice nada de la otra. Es el supuesto «ingenuo» de Naive Bayes.",
    ejemplo: "Suponer que, entre los spam, que diga “prize” no cambia las chances de que diga “claim”. En la realidad suelen venir juntas.",
  },
  "bolsa-de-palabras": {
    termino: "Bolsa de palabras",
    def: "Representar un texto sólo por qué palabras tiene (y cuántas veces), sin importar el orden.",
    ejemplo: "«call me now» y «now call me» son la misma bolsa.",
  },
  "suavizado-de-laplace": {
    termino: "Suavizado de Laplace",
    def: "Sumar un conteo chiquito (α, casi siempre 1) a cada palabra en cada clase, para que ninguna probabilidad quede en cero exacto.",
    ejemplo: "“lol” nunca apareció en spam: con α = 1 se cuenta como si hubiera aparecido una vez.",
  },
  logaritmo: {
    termino: "Logaritmo",
    def: "La operación que convierte multiplicaciones en sumas: el logaritmo de un producto es la suma de los logaritmos.",
    ejemplo: "Multiplicar por 10, por 10 y por 10 equivale a sumar 1 + 1 + 1 en logaritmos de base 10.",
  },
  underflow: {
    termino: "Underflow",
    sigla: "desbordamiento por abajo",
    def: "Cuando un número es tan chico que la computadora no lo puede guardar y lo redondea a cero.",
    ejemplo: "Multiplicar 400 probabilidades de 0,01 da 10⁻⁸⁰⁰: para la computadora, 0.",
  },
  calibracion: {
    termino: "Calibración",
    def: "Un modelo está calibrado si sus probabilidades se cumplen: de los casos a los que les da 80 %, 8 de cada 10 son positivos de verdad.",
    ejemplo: "Un pronóstico que dice 30 % de lluvia está calibrado si llueve más o menos uno de cada tres días con ese pronóstico.",
  },
  "naive-bayes-multinomial": {
    termino: "Naive Bayes multinomial",
    def: "La versión para textos: cuenta cuántas veces aparece cada palabra y multiplica una probabilidad por cada aparición.",
    ejemplo: "MultinomialNB() en scikit-learn.",
  },
  "naive-bayes-gaussiano": {
    termino: "Naive Bayes gaussiano",
    def: "La versión para columnas numéricas: supone que, dentro de cada clase, cada variable sigue una campana propia, sin relación con las otras.",
    ejemplo: "GaussianNB() en scikit-learn.",
  },
  "modelo-generativo": {
    termino: "Modelo generativo",
    def: "Un modelo que aprende cómo son los datos de cada clase (cómo se escribe un spam típico) y después pregunta de qué clase es más probable que venga un caso nuevo.",
    ejemplo: "Naive Bayes.",
  },
  "modelo-discriminativo": {
    termino: "Modelo discriminativo",
    def: "Un modelo que aprende directo dónde está la frontera entre clases, sin intentar describir cómo es cada una.",
    ejemplo: "La regresión logística.",
  },
  "regresion-logistica": {
    termino: "Regresión logística",
    def: "Un clasificador que suma variables con pesos y pasa el resultado por una curva en S para dar una probabilidad entre 0 y 1.",
  },
  "curva-de-aprendizaje": {
    termino: "Curva de aprendizaje",
    def: "Un gráfico de qué tan bien anda un modelo según cuántos ejemplos de entrenamiento vio.",
  },
  exactitud: {
    termino: "Exactitud (accuracy)",
    def: "La proporción de casos que el modelo clasificó bien, sin distinguir tipos de error. Engaña cuando una clase es mucho más común que la otra.",
    ejemplo: "Un filtro que nunca marca nada como spam acierta 87 % en este corpus.",
  },
  "falso-positivo": {
    termino: "Falso positivo",
    def: "Un caso que el modelo marcó como positivo y no lo era. En spam: un mensaje legítimo que fue a la carpeta de spam.",
  },
  "falso-negativo": {
    termino: "Falso negativo",
    def: "Un caso positivo que el modelo dejó pasar. En spam: un spam que llegó a tu bandeja.",
  },
  corpus: {
    termino: "Corpus",
    def: "Una colección grande de textos reunida para estudiarla o entrenar modelos.",
  },
};
