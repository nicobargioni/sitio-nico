import type { Glosario } from "./tipos";

/** Términos transversales de ML clásico. Las lecciones suman los suyos con <GlosarioProvider extra={...}>. */
export const GLOSARIO_BASE: Glosario = {
  modelo: {
    termino: "Modelo",
    def: "Una regla aprendida de los datos que, a partir de lo que sabés de un caso, te da una estimación de lo que no sabés.",
    ejemplo: "Con los metros cuadrados y el barrio de un departamento, el modelo estima su precio.",
  },
  variable: {
    termino: "Variable (feature)",
    def: "Una columna de datos que el modelo mira para hacer su estimación. Cada fila es un caso y cada variable es un dato de ese caso.",
    ejemplo: "Para predecir el precio de un departamento, los metros cuadrados y la cantidad de ambientes son variables.",
  },
  target: {
    termino: "Target (objetivo)",
    def: "Lo que querés predecir. En los datos de práctica ya viene la respuesta, y el modelo aprende a acercarse a ella.",
    ejemplo: "Si querés estimar cuántos helados vas a vender según la temperatura, el target es la cantidad de helados.",
  },
  etiqueta: {
    termino: "Etiqueta",
    def: "La respuesta correcta que acompaña a cada caso de los datos de práctica, sobre todo cuando es una categoría.",
    ejemplo: "Cada mail de la bandeja marcado como “spam” o “no spam” tiene su etiqueta.",
  },
  entrenamiento: {
    termino: "Entrenamiento",
    def: "La etapa en la que el modelo mira muchos ejemplos con su respuesta y va ajustando su regla para equivocarse lo menos posible.",
    ejemplo: "Le mostrás mil mails ya marcados como spam o no, y el modelo aprende qué rasgos los distinguen.",
  },
  "train-test": {
    termino: "Train y test",
    def: "Separar los datos en dos partes: una para que el modelo aprenda (train) y otra que guardás aparte para tomarle examen (test).",
    ejemplo: "Usás el 80% de los departamentos para entrenar y el 20% restante para ver si acierta precios que nunca vio.",
  },
  "validacion-cruzada": {
    termino: "Validación cruzada",
    def: "Repetir el examen varias veces cambiando qué parte de los datos queda afuera, y promediar los resultados para no depender de la suerte de un solo corte.",
    ejemplo: "Partís los datos en 5 pedazos y cada pedazo funciona una vez como examen mientras los otros 4 entrenan.",
  },
  residuo: {
    termino: "Residuo",
    def: "La diferencia entre el valor real y lo que predijo el modelo para un caso. Positivo si el modelo se quedó corto, negativo si se pasó.",
    ejemplo: "Si vendiste 120 helados y el modelo predijo 100, el residuo es 20.",
  },
  error: {
    termino: "Error",
    def: "Cuánto se equivoca el modelo. Puede ser el de un solo caso o un resumen de todos los casos juntos.",
    ejemplo: "Si el departamento costaba 100 mil dólares y el modelo dijo 90 mil, se equivocó en 10 mil.",
  },
  mse: {
    termino: "Error cuadrático medio",
    sigla: "MSE · mean squared error",
    def: "El promedio de los errores elevados al cuadrado. Al elevar al cuadrado, los errores grandes pesan mucho más que los chicos.",
    ejemplo: "Errores de 1, 2 y 3 helados dan un MSE de (1 + 4 + 9) / 3 ≈ 4,67.",
  },
  mae: {
    termino: "Error absoluto medio",
    sigla: "MAE · mean absolute error",
    def: "El promedio de los errores sin importar el signo. Te dice, en las mismas unidades del dato, cuánto te equivocás en un caso típico.",
    ejemplo: "Errores de +1, −2 y +3 helados dan un MAE de (1 + 2 + 3) / 3 = 2 helados.",
  },
  rmse: {
    termino: "Raíz del error cuadrático medio",
    sigla: "RMSE · root mean squared error",
    def: "La raíz cuadrada del MSE. Vuelve a las unidades del dato, pero sigue castigando más los errores grandes.",
    ejemplo: "Si el MSE de tus predicciones de precio es 400 (en miles de dólares al cuadrado), el RMSE es 20 mil dólares.",
  },
  r2: {
    termino: "R² (coeficiente de determinación)",
    def: "Compara tu modelo contra predecir siempre el promedio. 1 es perfecto, 0 es igual que usar el promedio, y puede dar negativo si tu modelo es peor que eso.",
    ejemplo: "Un R² de 0,8 en ventas de helado quiere decir que el modelo se equivoca bastante menos que decir siempre “el promedio del mes”.",
  },
  peso: {
    termino: "Peso (pendiente)",
    def: "En una recta, cuánto cambia la predicción por cada unidad más de la variable. Si es negativo, la predicción baja cuando la variable sube.",
    ejemplo: "Un peso de 10 quiere decir que cada grado más de temperatura suma 10 helados vendidos.",
  },
  sesgo: {
    termino: "Sesgo (ordenada al origen)",
    def: "En la recta ŷ = w·x + b, es b: lo que predice el modelo cuando la variable vale 0. En estadística “sesgo” también nombra un error sistemático, que es otra cosa.",
    ejemplo: "Si b = 30, a 0 grados el modelo predice 30 helados vendidos.",
  },
  gradiente: {
    termino: "Gradiente",
    def: "La flecha que indica hacia dónde y con qué fuerza crece el error si movés un poco cada perilla del modelo. Ir en sentido contrario lo achica.",
    ejemplo: "Es como sentir con los pies para qué lado sube una ladera en la niebla: para bajar, caminás para el otro lado.",
  },
  "descenso-de-gradiente": {
    termino: "Descenso de gradiente",
    def: "Una forma de entrenar a pasos: mirás hacia dónde baja el error, corrés un poquito las perillas del modelo en esa dirección, y repetís hasta que casi no mejora.",
    ejemplo: "Como bajar una montaña con niebla dando pasos cortos siempre cuesta abajo.",
  },
  "tasa-de-aprendizaje": {
    termino: "Tasa de aprendizaje",
    def: "El largo de cada paso al entrenar. Si es muy grande, el modelo se pasa de largo y rebota; si es muy chica, tarda una eternidad.",
    ejemplo: "Bajando la montaña: pasos gigantes te hacen saltar de una ladera a la otra; pasos de hormiga no te dejan llegar nunca.",
  },
  "funcion-de-perdida": {
    termino: "Función de pérdida",
    def: "La regla que convierte los errores del modelo en un solo número que querés lo más bajo posible. Es el puntaje que guía el entrenamiento.",
    ejemplo: "El MSE es una pérdida común para predecir precios: cuanto más chico, mejor ajusta el modelo.",
  },
  sobreajuste: {
    termino: "Sobreajuste",
    def: "Cuando el modelo se aprende de memoria los datos de práctica, ruido incluido, y después falla con casos nuevos.",
    ejemplo: "Como el alumno que memoriza las respuestas del simulacro y se traba en cuanto le cambian una pregunta.",
  },
  subajuste: {
    termino: "Subajuste",
    def: "Cuando el modelo es demasiado simple para captar el patrón y se equivoca mucho incluso con los datos de práctica.",
    ejemplo: "Predecir el precio de cualquier departamento con un solo número, sin mirar metros ni barrio.",
  },
  regularizacion: {
    termino: "Regularización",
    def: "Una penalización que se suma al entrenamiento para que el modelo no se vuelva demasiado complicado. Ayuda a evitar el sobreajuste.",
    ejemplo: "Es como cobrarle al modelo una multa por cada variable a la que le da demasiada importancia.",
  },
  hiperparametro: {
    termino: "Hiperparámetro",
    def: "Una perilla que elegís vos antes de entrenar, en lugar de que el modelo la aprenda de los datos.",
    ejemplo: "Cuántos vecinos mirar para clasificar un mail, o qué tan profundo puede crecer un árbol de decisión.",
  },
  escalado: {
    termino: "Escalado (estandarización)",
    def: "Llevar las variables a una escala comparable para que ninguna domine solo por tener números más grandes. Por ejemplo, restar el promedio y dividir por la desviación.",
    ejemplo: "Los metros cuadrados van de 30 a 300 y los ambientes de 1 a 5: después de escalar, los dos quedan en rangos parecidos.",
  },
  outlier: {
    termino: "Outlier (valor atípico)",
    def: "Un dato que queda muy lejos del resto. Puede ser un error de carga o un caso real pero raro, y puede tirar de las predicciones.",
    ejemplo: "En un barrio donde los departamentos valen alrededor de 100 mil dólares, uno publicado a 2 millones.",
  },
  verosimilitud: {
    termino: "Verosimilitud",
    def: "Qué tan creíbles son los datos que observaste si suponés que cierta explicación es la correcta. Entre varias explicaciones, preferís la que los hace más creíbles.",
    ejemplo: "Si salieron 9 caras en 10 tiros, una moneda cargada hacia cara hace ese resultado mucho más verosímil que una moneda pareja.",
  },
  "distribucion-normal": {
    termino: "Distribución normal",
    def: "La forma de campana que aparece cuando la mayoría de los valores se juntan cerca del promedio y los extremos son cada vez más raros, igual de raros para los dos lados.",
    ejemplo: "Las alturas de los adultos: la mayoría ronda el promedio y muy pocos son altísimos o bajísimos.",
  },
  correlacion: {
    termino: "Correlación",
    def: "Qué tan juntas se mueven dos variables. Va de −1 a 1: cerca de 1 suben juntas, cerca de −1 una sube cuando la otra baja, cerca de 0 no siguen una recta.",
    ejemplo: "La altura de los padres y la de sus hijos tienen correlación positiva: padres más altos suelen tener hijos más altos.",
  },
  causalidad: {
    termino: "Causalidad",
    def: "Cuando cambiar una cosa provoca el cambio de la otra. Que dos cosas se muevan juntas no alcanza para decir que una causa la otra.",
    ejemplo: "Las ventas de helado y los golpes de calor suben juntos en verano, pero el helado no causa golpes de calor: los dos dependen del calor.",
  },
  probabilidad: {
    termino: "Probabilidad",
    def: "Un número entre 0 y 1 que mide qué tan esperable es que algo pase. 0 es imposible, 1 es seguro.",
    ejemplo: "Si 30 de cada 100 mails que te llegan son spam, la probabilidad de que el próximo lo sea es 0,3.",
  },
  clasificacion: {
    termino: "Clasificación",
    def: "Predecir a qué categoría pertenece un caso, eligiendo entre opciones fijas.",
    ejemplo: "Decidir si un mail es spam o no spam.",
  },
  regresion: {
    termino: "Regresión",
    def: "Predecir un número que puede tomar muchos valores, en lugar de una categoría.",
    ejemplo: "Estimar el precio de un departamento en dólares.",
  },
  clustering: {
    termino: "Clustering (agrupamiento)",
    def: "Armar grupos de casos parecidos entre sí sin tener una respuesta correcta de antemano. Los datos se ordenan solos por similitud.",
    ejemplo: "Agrupar a los clientes de una heladería según qué y cuándo compran, sin decirle al modelo qué grupos buscar.",
  },
  distancia: {
    termino: "Distancia",
    def: "Un número que mide qué tan distintos son dos casos según sus variables. Cuanto más chico, más se parecen.",
    ejemplo: "Un departamento de 50 m² y 2 ambientes está más cerca de uno de 55 m² y 2 ambientes que de uno de 200 m² y 5.",
  },
  vecino: {
    termino: "Vecino más cercano",
    def: "El caso de los datos conocidos que más se parece al que querés predecir. Podés copiar su respuesta o la de varios vecinos juntos.",
    ejemplo: "Para tasar un departamento, mirás los 5 más parecidos que ya se vendieron y promediás sus precios.",
  },
  arbol: {
    termino: "Árbol de decisión",
    def: "Un modelo que predice haciendo una serie de preguntas de sí o no, una detrás de otra, hasta llegar a una respuesta.",
    ejemplo: "¿Hace más de 25 grados? Sí. ¿Es fin de semana? Sí. Entonces se venden muchos helados.",
  },
  ensamble: {
    termino: "Ensamble",
    def: "Juntar varios modelos y combinar sus respuestas, votando o promediando. Juntos suelen equivocarse menos que cada uno por separado.",
    ejemplo: "Cien árboles de decisión opinan si un mail es spam y gana la respuesta más votada.",
  },
  "frontera-de-decision": {
    termino: "Frontera de decisión",
    def: "La línea imaginaria que separa las zonas donde el modelo responde una categoría u otra. Si un caso cae de un lado, es una clase; del otro, la otra.",
    ejemplo: "En un gráfico de mails según cantidad de links y de palabras sospechosas, la frontera separa lo que el modelo llama spam de lo que no.",
  },
  "matriz-de-confusion": {
    termino: "Matriz de confusión",
    def: "Una tabla que cruza lo que era en realidad con lo que dijo el modelo, para ver en qué acierta y en qué se confunde.",
    ejemplo: "De 100 mails de spam, el detector marcó 90 como spam y dejó pasar 10 a la bandeja de entrada.",
  },
  precision: {
    termino: "Precision (precisión)",
    def: "De todos los casos que el modelo marcó como positivos, qué parte lo era de verdad. Mide cuánto le podés creer cuando dice “sí”.",
    ejemplo: "Si el detector manda 50 mails a spam y 45 lo eran, la precisión es 45/50 = 0,9.",
  },
  recall: {
    termino: "Recall (exhaustividad o sensibilidad)",
    def: "De todos los casos positivos que había, qué parte encontró el modelo. Mide cuántos se le escapan.",
    ejemplo: "Si había 60 personas enfermas y el test médico detectó 54, el recall es 54/60 = 0,9.",
  },
  f1: {
    termino: "F1",
    def: "Un solo número que combina precisión y recall. Solo sale alto si los dos son altos: si uno es bajo, el F1 también baja.",
    ejemplo: "Un detector de spam con precisión 0,9 y recall 0,5 tiene un F1 de alrededor de 0,64.",
  },
  "data-leakage": {
    termino: "Fuga de datos (data leakage)",
    def: "Cuando durante el entrenamiento el modelo ve información que no va a tener en la vida real, o que viene del examen. Parece excelente y después falla.",
    ejemplo: "Predecir si un cliente va a darse de baja usando la columna “fecha de baja”: acierta todo, pero esa fecha no existe antes de que se vaya.",
  },
  baseline: {
    termino: "Baseline (regla simple)",
    def: "La regla más simple contra la que comparás un modelo. Si el modelo no le gana, no vale la pena.",
    ejemplo: "Predecir siempre el precio promedio del barrio, o decir que ningún mail es spam.",
  },
};
