import type { Profundos } from "./tipos";

/*
 * Datos compartidos por los ejemplos de esta tanda (ilustrativos, cuentas verificadas):
 * una heladería anota cinco días de temperatura y kilos vendidos, y un modelo predice ŷ = 3·x − 20.
 *   temperatura x:   21  23  28  32  34
 *   kilos reales y:  40  55  60  75  90   (promedio 64)
 *   predicción ŷ:    43  49  64  76  82
 *   residuo y − ŷ:   −3   6  −4  −1   8
 * MAE = 4,4 · MSE = 25,2 · RMSE ≈ 5,02 · R² ≈ 0,914 (suma de cuadrados contra el promedio = 1470)
 */

export const PROFUNDOS_B: Profundos<
  | "regresion"
  | "residuo"
  | "error"
  | "mse"
  | "mae"
  | "rmse"
  | "r2"
  | "peso"
  | "sesgo"
  | "funcion-de-perdida"
  | "gradiente"
  | "descenso-de-gradiente"
  | "tasa-de-aprendizaje"
> = {
  regresion: {
    descripcion:
      "Qué es la regresión en machine learning: predecir un número, como un precio o unas ventas. Cómo se distingue de la clasificación, con un ejemplo.",
    queEs: [
      "Todos los días hacés regresiones a ojo. Cuando calculás cuánto vas a gastar de luz este mes mirando el anterior, o cuánto vale un departamento según los metros, estás prediciendo un número a partir de otros datos. En machine learning, regresión es el nombre de esa tarea: el resultado que querés adivinar es una cantidad que puede tomar muchos valores, como pesos, kilos, grados o minutos.",
      "La diferencia con la clasificación está en la respuesta. Clasificar es elegir entre categorías (spam o no spam, perro o gato). En una regresión la respuesta vive sobre una recta numérica: si el modelo dice 70 kilos y la realidad fue 75, se equivocó por 5, y equivocarse por 5 es mejor que equivocarse por 20. Esa idea de «cuánto le erré» es la que después miden el MAE, el MSE y el R².",
      "El ejemplo más conocido es la regresión lineal, que dibuja una recta entre los puntos, pero hay muchas otras: árboles de regresión, bosques aleatorios, redes neuronales. Todas comparten la misma pregunta y difieren en la forma de la curva que aprenden. Ojo con el nombre: la regresión logística, pese a llamarse así, se usa para clasificar.",
    ],
    porQue: [
      "Saber que tu problema es de regresión te dice qué modelos probar y, sobre todo, cómo vas a medir si funciona. Si en realidad necesitás una decisión de sí o no, conviene plantearlo como clasificación desde el principio; si necesitás un monto, un plazo o una cantidad, va regresión, y las métricas pasan a ser distancias entre lo predicho y lo real.",
    ],
    ejemplo: {
      titulo: "Kilos de helado según la temperatura",
      parrafos: [
        "Una heladería anotó cinco días: a 21, 23, 28, 32 y 34 grados vendió 40, 55, 60, 75 y 90 kilos. Un modelo de regresión ajustó la recta ŷ = 3·x − 20, donde x es la temperatura y ŷ (se lee «y sombrero») la predicción en kilos.",
        "Para mañana anuncian 30 grados: el modelo predice 3·30 − 20 = 70 kilos. La respuesta es un número que podría haber sido 68 o 71,5. Si la pregunta fuera «¿vamos a vender más de 60 kilos, sí o no?», el mismo problema pasaría a ser una clasificación.",
      ],
    },
    errorComun: [
      "Confundir el nombre con la tarea. La regresión logística clasifica, y un modelo que predice números enteros chicos (cantidad de hijos, estrellas de una reseña) a veces conviene tratarlo como clasificación. Antes de elegir el modelo, preguntate qué forma tiene la respuesta que necesitás y qué cuesta equivocarse por poco o por mucho.",
    ],
    relacionados: ["clasificacion", "residuo", "mse", "r2", "minimos-cuadrados", "regresion-logistica"],
  },

  residuo: {
    descripcion:
      "Qué es un residuo: la diferencia entre el valor real y la predicción del modelo en cada caso. Cómo leer su signo y para qué sirve mirarlos.",
    queEs: [
      "Si apostaste que ibas a vender 50 kilos de helado y vendiste 55, te quedaste corto por 5. Ese 5 es un residuo: lo que sobra entre lo que pasó y lo que el modelo predijo para un caso puntual. Cada fila de tus datos tiene el suyo, así que un modelo con cien casos deja cien residuos.",
      "La cuenta es real menos predicho. Si el residuo es positivo, el modelo se quedó corto (la realidad fue más alta); si es negativo, se pasó; si es cero, acertó justo. El signo importa: guarda la dirección del error, y esa dirección es la que te permite ver si el modelo se equivoca siempre para el mismo lado.",
      "Los residuos son la materia prima de casi todas las métricas de error. El error absoluto medio (MAE) promedia sus valores sin signo, el error cuadrático medio (MSE) promedia sus cuadrados, y el R² los compara contra los de una predicción tonta. También son la pista principal para diagnosticar un modelo: si los graficás y ves un patrón, hay algo que el modelo no capturó.",
    ],
    porQue: [
      "Una métrica resume todo en un número y esconde la forma del error. Mirando los residuos uno por uno descubrís cosas que el promedio tapa: que el modelo falla siempre en los días de más calor, que subestima los departamentos caros, o que un solo caso raro concentra casi todo el error. Esa lectura te dice qué variable agregar o qué dato revisar.",
    ],
    ejemplo: {
      titulo: "Cinco días en la heladería",
      parrafos: [
        "El modelo ŷ = 3·x − 20 predijo 43, 49, 64, 76 y 82 kilos para cinco días en los que se vendieron 40, 55, 60, 75 y 90. Los residuos (real menos predicho) son −3, 6, −4, −1 y 8.",
        "Tres son negativos y chicos: ahí el modelo se pasó un poco. Los dos positivos son los más grandes, y uno de ellos es el día de más calor (34 grados, residuo 8). Sumados dan 6, apenas por encima de cero. Con cinco días no alcanza para concluir nada, pero si en un año entero los días calurosos siguieran dando residuos positivos, la recta estaría quedándose corta justo cuando más se vende.",
      ],
    },
    errorComun: [
      "Mirar sólo que los residuos sumen cerca de cero y quedarse tranquilo. Una recta ajustada por mínimos cuadrados con ordenada al origen da residuos que suman exactamente cero aunque el modelo sea malo: errores grandes para arriba se compensan con errores grandes para abajo. Para juzgar el tamaño del error usá el MAE o el RMSE, y para ver patrones graficá los residuos contra cada variable.",
    ],
    formula: {
      expresion: "eᵢ = yᵢ − ŷᵢ",
      simbolos: [
        ["eᵢ", "el residuo del caso número i"],
        ["yᵢ", "el valor real de ese caso"],
        ["ŷᵢ", "lo que predijo el modelo para ese caso"],
      ],
      lectura: "El residuo de cada caso es lo que pasó menos lo que el modelo dijo que iba a pasar.",
    },
    relacionados: ["error", "mae", "mse", "r2", "outlier", "heterocedasticidad"],
  },

  error: {
    descripcion:
      "Qué es el error de un modelo: cuánto se equivoca en un caso o en promedio. Cómo pasar del error de cada caso a una métrica que resuma todo.",
    queEs: [
      "Cualquier pronóstico falla un poco. El del clima dijo 25 grados e hizo 22; la app dijo que llegabas en 15 minutos y tardaste 20. Ese desvío entre lo que se predijo y lo que pasó es el error. En machine learning la palabra se usa en dos escalas, y conviene tener claro en cuál estás.",
      "La primera escala es la de un solo caso: para un departamento puntual, el modelo dijo 90 mil dólares y valía 100 mil, entonces erró por 10 mil. Cuando ese error se calcula como real menos predicho, con signo, se llama residuo. La segunda escala es un resumen de todos los casos juntos: el promedio de los errores sin signo, el promedio de sus cuadrados, o alguna otra cuenta que convierte cien errores en un solo número.",
      "Esos resúmenes son las métricas de error: el error absoluto medio (MAE), el error cuadrático medio (MSE), su raíz (RMSE) y el R², entre otras. Cada una pesa distinto los errores grandes y los chicos. Cuando alguien te dice «el modelo tiene un error de 5», la primera pregunta es cuál de todas estas cuentas hizo y sobre qué datos.",
    ],
    porQue: [
      "El error es lo único que te permite comparar modelos con objetividad. También te dice si el modelo sirve para el uso que querés: errar por 5 kilos en una heladería que vende 60 es tolerable, y errar por 5 minutos en el horario de un tren puede ser inaceptable. El número sólo cobra sentido al lado de lo que cuesta equivocarse en tu caso.",
    ],
    ejemplo: {
      titulo: "Del error de cada día al error del modelo",
      parrafos: [
        "En cinco días una heladería vendió 40, 55, 60, 75 y 90 kilos, y un modelo había predicho 43, 49, 64, 76 y 82. Los errores de cada día, sin signo, son 3, 6, 4, 1 y 8 kilos.",
        "Sumados dan 22, y divididos por los 5 días dan 4,4 kilos: ese es el error absoluto medio, la manera más directa de decir «en un día típico el modelo le erra por unos 4 kilos». Si en vez de promediar los errores promediás sus cuadrados (9, 36, 16, 1 y 64), da 25,2: otra métrica, otro número, con los mismos cinco errores de base.",
      ],
    },
    errorComun: [
      "Medir el error sobre los mismos datos con los que se entrenó el modelo. Ese error sale optimista, porque el modelo ya vio esas respuestas, y un modelo que memorizó todo puede dar error casi cero ahí y fallar mucho con casos nuevos. El error que importa se mide sobre datos que el modelo no vio durante el entrenamiento, por ejemplo con una partición de entrenamiento y prueba.",
    ],
    relacionados: ["residuo", "mae", "mse", "funcion-de-perdida", "train-test", "sobreajuste"],
  },

  mse: {
    descripcion:
      "Qué es el error cuadrático medio (MSE): el promedio de los errores al cuadrado. Por qué castiga los errores grandes y cuándo conviene usarlo.",
    queEs: [
      "Imaginá que tenés que elegir entre dos pronosticadores. Uno se equivoca siempre un poquito; el otro acierta casi siempre, pero de vez en cuando le erra por muchísimo. Si los errores grandes te salen caros, preferís al primero. El error cuadrático medio (MSE, por mean squared error) es una métrica pensada para esa preferencia: hace que un error grande cuente mucho más que varios chicos.",
      "La cuenta tiene tres pasos. Para cada caso calculás el residuo (real menos predicho), lo elevás al cuadrado y al final promediás todos esos cuadrados. Elevar al cuadrado borra el signo, porque errar por −4 o por 4 da 16, y además agranda desproporcionadamente los errores grandes: un error de 2 aporta 4, pero uno de 10 aporta 100.",
      "Hay un detalle de unidades. Si predecís kilos, el MSE queda en kilos al cuadrado, que no se interpreta a simple vista. Por eso, para reportar, se suele usar su raíz, el RMSE, que vuelve a kilos. El MSE se queda como la función de pérdida favorita para entrenar, porque es suave y fácil de derivar, y eso lo hace cómodo para el descenso de gradiente.",
    ],
    porQue: [
      "Es la pérdida que minimiza la regresión lineal clásica (los mínimos cuadrados) y la que usan por defecto muchísimos modelos. Elegirlo es una decisión: le estás diciendo al modelo que evitar errores grandes importa más que reducir los chicos. Si tus datos tienen casos raros que no te importan tanto, esa decisión puede jugarte en contra.",
    ],
    ejemplo: {
      titulo: "Los cinco días de la heladería",
      parrafos: [
        "Un modelo predijo 43, 49, 64, 76 y 82 kilos para días en que se vendieron 40, 55, 60, 75 y 90. Los residuos son −3, 6, −4, −1 y 8; al cuadrado, 9, 36, 16, 1 y 64. Suman 126, y divididos por 5 dan un MSE de 25,2 kilos al cuadrado.",
        "Mirá cuánto pesa el último día: su error de 8 aporta 64 de los 126, más de la mitad, siendo uno de cinco. Si ese día el error hubiera sido 20 en vez de 8, el MSE saltaría de 25,2 a 92,4, casi cuatro veces más. El error absoluto medio, con el mismo cambio, pasaría de 4,4 a 6,8.",
      ],
    },
    errorComun: [
      "Reportar el MSE como si estuviera en las unidades del dato. Un MSE de 25,2 no quiere decir que el modelo erre por 25 kilos: está en kilos al cuadrado. Para comunicar cuánto se equivoca el modelo, sacale la raíz (RMSE ≈ 5 kilos) o usá el MAE.",
      "El otro tropiezo es usarlo con datos que tienen valores atípicos (outliers) sin revisarlos: un par de casos raros pueden dominar el MSE y arrastrar el modelo hacia ellos.",
    ],
    formula: {
      expresion: "MSE = (1/n) · Σ (yᵢ − ŷᵢ)²",
      simbolos: [
        ["n", "la cantidad de casos"],
        ["Σ", "sumar sobre todos los casos, de i = 1 hasta n"],
        ["yᵢ", "el valor real del caso i"],
        ["ŷᵢ", "la predicción del modelo para el caso i"],
      ],
      lectura: "Para cada caso, restá real menos predicho, elevalo al cuadrado, sumá todo y dividí por la cantidad de casos.",
    },
    relacionados: ["rmse", "mae", "r2", "residuo", "funcion-de-perdida", "minimos-cuadrados"],
  },

  mae: {
    descripcion:
      "Qué es el error absoluto medio (MAE): cuánto se equivoca un modelo en un caso típico, en las mismas unidades del dato. Ejemplo y comparación con el MSE.",
    queEs: [
      "Si te preguntan «¿por cuánto le erra tu modelo, más o menos?», la respuesta más honesta suele ser el error absoluto medio (MAE, por mean absolute error). Es la cuenta que harías a mano: tomás cuánto se equivocó el modelo en cada caso, sin importar si se pasó o se quedó corto, y sacás el promedio.",
      "Valor absoluto quiere decir quitarle el signo: errar por −4 y por 4 cuentan igual, 4. Eso evita que los errores para arriba y para abajo se cancelen entre sí. El resultado queda en las mismas unidades que lo que predecís: si son kilos, el MAE está en kilos; si son dólares, en dólares. Por eso se le puede explicar a cualquiera.",
      "A diferencia del error cuadrático medio (MSE), el MAE trata a todos los errores en proporción a su tamaño: un error de 10 pesa el doble que uno de 5, y no cuatro veces más. Eso lo hace menos sensible a casos raros. Tiene un costo técnico: en el cero la cuenta tiene una punta, y para entrenar con descenso de gradiente es menos cómodo que el MSE.",
    ],
    porQue: [
      "Es la métrica que mejor traduce el error a algo que una persona pueda usar para decidir: «el pronóstico de ventas falla por unos 4 kilos por día» se entiende sin saber estadística. Además, cuando tus datos tienen valores atípicos que no querés que dominen la evaluación, el MAE te da una lectura más estable que el MSE.",
    ],
    ejemplo: {
      titulo: "Los mismos cinco días",
      parrafos: [
        "Ventas reales: 40, 55, 60, 75 y 90 kilos. Predicciones: 43, 49, 64, 76 y 82. Los residuos son −3, 6, −4, −1 y 8; sin signo, 3, 6, 4, 1 y 8. Suman 22, y divididos por 5 dan un MAE de 4,4 kilos.",
        "Con los mismos datos, el MSE da 25,2 kilos al cuadrado y su raíz, el RMSE, unos 5,02 kilos. El RMSE sale más alto que el MAE porque el día con error 8 pesa más en él. Si ese error hubiera sido 20, el MAE subiría a 6,8 (un 55% más) y el MSE a 92,4 (casi cuatro veces más).",
      ],
    },
    errorComun: [
      "Comparar el MAE de un modelo con el MSE o el RMSE de otro como si fueran la misma vara. Son cuentas distintas sobre los mismos errores y siempre se cumple que el RMSE es mayor o igual que el MAE. Para comparar modelos, usá la misma métrica en todos y sobre los mismos datos de prueba.",
    ],
    formula: {
      expresion: "MAE = (1/n) · Σ |yᵢ − ŷᵢ|",
      simbolos: [
        ["n", "la cantidad de casos"],
        ["Σ", "sumar sobre todos los casos"],
        ["|…|", "valor absoluto: el número sin signo"],
        ["yᵢ", "el valor real del caso i"],
        ["ŷᵢ", "la predicción del modelo para el caso i"],
      ],
      lectura: "Para cada caso, mirá por cuánto le erró el modelo sin importar el signo, y promediá.",
    },
    relacionados: ["mse", "rmse", "residuo", "outlier", "huber", "error"],
  },

  rmse: {
    descripcion:
      "Qué es la raíz del error cuadrático medio (RMSE): el MSE llevado a las unidades del dato. Cómo leerlo y en qué se diferencia del MAE.",
    queEs: [
      "El error cuadrático medio (MSE) tiene una virtud y un problema. La virtud es que castiga fuerte los errores grandes; el problema es que queda en unidades al cuadrado, como kilos al cuadrado o dólares al cuadrado, que nadie sabe imaginar. La raíz del error cuadrático medio (RMSE, por root mean squared error) resuelve el problema y conserva la virtud.",
      "La cuenta es la del MSE más un paso: residuos al cuadrado, promedio, y al final la raíz cuadrada. La raíz devuelve el resultado a las unidades del dato, así que un RMSE de 5 en un modelo de kilos se lee como «unos 5 kilos». Como los cuadrados se calcularon antes de promediar, los errores grandes siguen pesando más que en el error absoluto medio (MAE).",
      "Por eso el RMSE siempre da mayor o igual que el MAE sobre los mismos datos, y la distancia entre los dos te dice algo. Si son casi iguales, los errores tienen tamaños parecidos; si el RMSE es bastante más grande, hay unos pocos errores grandes que se llevan el promedio. En la práctica conviene calcular siempre los dos y mirar esa diferencia antes de quedarte con uno solo.",
    ],
    porQue: [
      "Es la métrica más reportada en problemas de regresión porque combina dos cosas que querés a la vez: un número interpretable y una evaluación que no perdona los errores grandes. Mirarlo junto al MAE es una forma barata de detectar si tu modelo tiene días catastróficos escondidos detrás de un promedio aceptable.",
    ],
    ejemplo: {
      titulo: "Cinco días, tres métricas",
      parrafos: [
        "Con ventas reales de 40, 55, 60, 75 y 90 kilos y predicciones de 43, 49, 64, 76 y 82, los residuos al cuadrado son 9, 36, 16, 1 y 64. Su promedio, el MSE, es 25,2. La raíz de 25,2 es aproximadamente 5,02: el RMSE es de unos 5 kilos.",
        "El MAE de los mismos días es 4,4 kilos. El RMSE queda un 14% arriba porque el error de 8 kilos del último día pesa más al elevarlo al cuadrado. Si todos los errores hubieran sido de 4,4 kilos exactos, los dos darían 4,4.",
      ],
    },
    errorComun: [
      "Leer el RMSE como «el error típico de un caso» en el mismo sentido que el MAE. El RMSE está inflado por los errores grandes, así que en un modelo con un par de fallas enormes puede ser bastante mayor que lo que le erra la mayoría de los casos. Si querés contar el error de un caso típico, reportá el MAE; si querés que se note cuando hay fallas grandes, el RMSE, y mejor los dos juntos.",
    ],
    formula: {
      expresion: "RMSE = √[ (1/n) · Σ (yᵢ − ŷᵢ)² ]",
      simbolos: [
        ["√", "raíz cuadrada"],
        ["n", "la cantidad de casos"],
        ["Σ", "sumar sobre todos los casos"],
        ["yᵢ", "el valor real del caso i"],
        ["ŷᵢ", "la predicción del modelo para el caso i"],
      ],
      lectura: "Calculá el MSE (promedio de los errores al cuadrado) y sacale la raíz para volver a las unidades del dato.",
    },
    relacionados: ["mse", "mae", "r2", "residuo", "outlier"],
  },

  r2: {
    descripcion:
      "Qué es el R² o coeficiente de determinación: compara tu modelo contra predecir siempre el promedio. Cómo leer 1, 0 y valores negativos.",
    queEs: [
      "Decir que un modelo erra por 5 kilos no alcanza para saber si es bueno: depende de cuánto varían las ventas. El R², o coeficiente de determinación, responde otra pregunta: ¿cuánto mejor es tu modelo que la estrategia más perezosa posible, que es predecir siempre el promedio? Esa estrategia es la línea de base contra la que se mide.",
      "La cuenta compara dos sumas de errores al cuadrado. Una es la de tu modelo. La otra es la que tendrías si para cada caso dijeras el promedio de todos. Si tu modelo achica esos errores casi a cero, el R² se acerca a 1. Si erra lo mismo que el promedio, da 0. Si erra más que el promedio, da negativo, y eso puede pasar al evaluar sobre datos nuevos.",
      "Una forma habitual de leerlo es como la proporción de la variación de los datos que el modelo explica. Un R² de 0,9 quiere decir que de todo lo que suben y bajan las ventas, el modelo acompaña alrededor del 90%. El número no tiene unidades, por eso sirve para comparar problemas distintos.",
    ],
    porQue: [
      "El R² te pone en contexto un error que en kilos o dólares no dice mucho por sí solo. Si da cerca de cero, tu modelo no aporta frente a usar el promedio y conviene revisar las variables antes de complicar el algoritmo. Si da negativo en los datos de prueba, el modelo está empeorando las cosas.",
    ],
    ejemplo: {
      titulo: "La heladería contra el promedio",
      parrafos: [
        "En cinco días se vendieron 40, 55, 60, 75 y 90 kilos: el promedio es 64. Si dijeras siempre 64, errarías por −24, −9, −4, 11 y 26; al cuadrado, 576, 81, 16, 121 y 676, que suman 1470.",
        "El modelo predijo 43, 49, 64, 76 y 82, con residuos −3, 6, −4, −1 y 8, cuyos cuadrados suman 126. El R² es 1 − 126/1470 ≈ 0,914: el modelo se saca de encima más del 91% del error que tendrías usando el promedio. Un modelo que predijera 90 los cinco días sumaría bastante más de 1470 y daría un R² negativo.",
      ],
    },
    errorComun: [
      "Creer que un R² alto garantiza un buen modelo. Sumar variables, aunque sean ruido, nunca baja el R² sobre los datos de entrenamiento, y un modelo sobreajustado puede tener R² cercano a 1 ahí y fallar con datos nuevos. Medilo sobre datos que el modelo no vio, y acompañalo con una métrica en unidades (MAE o RMSE) para saber si el error que queda es tolerable para tu uso.",
    ],
    formula: {
      expresion: "R² = 1 − Σ (yᵢ − ŷᵢ)² / Σ (yᵢ − ȳ)²",
      simbolos: [
        ["yᵢ", "el valor real del caso i"],
        ["ŷᵢ", "la predicción del modelo para el caso i"],
        ["ȳ", "el promedio de todos los valores reales (se lee «y barra»)"],
        ["Σ", "sumar sobre todos los casos"],
      ],
      lectura: "Uno menos la proporción entre el error al cuadrado de tu modelo y el error al cuadrado de predecir siempre el promedio.",
    },
    relacionados: ["mse", "rmse", "baseline", "sobreajuste", "residuo", "correlacion"],
  },

  peso: {
    descripcion:
      "Qué es un peso en un modelo: cuánto cambia la predicción por cada unidad más de una variable. Cómo leerlo en una recta y por qué depende de la escala.",
    queEs: [
      "Si cada grado más de temperatura te hace vender 3 kilos más de helado, ese 3 es el peso de la temperatura. Un peso dice cuánto se mueve la predicción cuando una variable sube una unidad. En una recta es la pendiente: qué tan empinada está. Si el peso fuera 10, la misma subida de un grado sumaría 10 kilos, y la recta se vería mucho más parada en el gráfico.",
      "En la recta ŷ = w·x + b, el peso es w. Si es positivo, la predicción sube cuando x sube; si es negativo, baja; si es cero, la variable no influye. Con varias variables, el modelo tiene un peso para cada una (ŷ = w₁·x₁ + w₂·x₂ + … + b) y cada peso se lee manteniendo las demás variables fijas.",
      "Los pesos son lo que el modelo aprende. Entrenar una regresión lineal es buscar los valores de w (y del sesgo b) que hacen más chico el error. Son perillas: el algoritmo las va girando hasta que la recta pasa lo más cerca posible de los datos. La misma palabra se usa en redes neuronales, donde hay miles o millones de pesos.",
    ],
    porQue: [
      "Leer los pesos te dice qué aprendió el modelo y te permite chequearlo contra el sentido común. Si en un modelo de alquileres el peso de los metros cuadrados sale negativo, algo anda mal: datos mezclados, una variable que se superpone con otra o un error de carga. Un peso también se traduce a decisiones concretas, como cuánto stock extra pedir por cada grado de calor pronosticado.",
    ],
    ejemplo: {
      titulo: "Tres kilos por grado",
      parrafos: [
        "En la heladería, el modelo aprendió ŷ = 3·x − 20, con x en grados y ŷ en kilos. El peso es 3: entre un día de 25 grados y uno de 26, la predicción pasa de 55 a 58 kilos.",
        "El peso depende de la unidad. Si medís la temperatura en grados Fahrenheit, un grado Fahrenheit equivale a 5/9 de grado Celsius, y el peso pasa a ser 3 · 5/9 ≈ 1,67 kilos por grado Fahrenheit. La relación entre calor y helado es la misma; cambió la regla con la que medís.",
      ],
    },
    errorComun: [
      "Comparar pesos de variables medidas en escalas distintas para decidir cuál importa más. En un modelo de alquileres, un peso de 0,5 para «metros cuadrados» y uno de 50 para «cantidad de ambientes» no quiere decir que los ambientes importen cien veces más: un ambiente es una unidad mucho más grande que un metro. Para comparar, escalá las variables antes de entrenar o medí la importancia de otra forma.",
    ],
    formula: {
      expresion: "ŷ = w·x + b",
      simbolos: [
        ["ŷ", "la predicción"],
        ["w", "el peso: cuánto cambia ŷ por cada unidad más de x"],
        ["x", "la variable de entrada"],
        ["b", "el sesgo u ordenada al origen"],
      ],
      lectura: "La predicción es el peso por la variable, más una base fija.",
    },
    relacionados: ["sesgo", "coeficiente", "escalado", "descenso-de-gradiente", "regularizacion", "todo-lo-demas-constante"],
  },

  sesgo: {
    descripcion:
      "Qué es el sesgo u ordenada al origen (b en ŷ = w·x + b): lo que predice el modelo cuando la variable vale cero. Para qué sirve y cómo leerlo.",
    queEs: [
      "Pensá en un taxi: pagás una bajada de bandera fija y después un monto por cada cuadra. Esa bajada de bandera es lo que pagás aunque el auto no se mueva. En un modelo lineal, el sesgo cumple ese papel: es la parte de la predicción que no depende de las variables. Las variables suman o restan a partir de ahí, como las cuadras se suman a la bajada de bandera.",
      "En la recta ŷ = w·x + b, el sesgo es b, también llamado ordenada al origen o intercepto. Es lo que predice el modelo cuando x vale 0, y en el gráfico es la altura a la que la recta cruza el eje vertical. El peso w decide qué tan inclinada está la recta; el sesgo la sube o la baja entera sin cambiarle la inclinación.",
      "Sin sesgo, la recta estaría obligada a pasar por el punto (0, 0), y muchas relaciones reales no lo hacen. Por eso los modelos lineales lo incluyen casi siempre, y el entrenamiento lo ajusta igual que a los pesos. En redes neuronales cada neurona también tiene su propio sesgo, con la misma función.",
    ],
    porQue: [
      "El sesgo es lo que permite que la recta se acomode a la altura de los datos. Sin él, el modelo tendría que torcer la pendiente para compensar y erraría más. Leerlo también ayuda a interpretar: en el taxi es la bajada de bandera, en un modelo de costos es el costo fijo.",
    ],
    ejemplo: {
      titulo: "Un sesgo que no se puede leer literal",
      parrafos: [
        "En la heladería, el modelo ŷ = 3·x − 20 tiene sesgo b = −20. Tomado al pie de la letra, a 0 grados vendería −20 kilos, cosa imposible.",
        "Pasa porque los datos van de 21 a 34 grados y el sesgo sale de prolongar la recta hasta un lugar donde no hay datos. Dentro del rango sí funciona: a 21 grados da 3·21 − 20 = 43 kilos, cerca de los 40 reales. El sesgo cumple su tarea, que es ubicar la recta a la altura correcta donde están los datos, aunque su valor en x = 0 no tenga sentido.",
      ],
    },
    errorComun: [
      "Confundirlo con el otro sentido de «sesgo». En estadística y en machine learning, sesgo también nombra un error sistemático: un modelo sesgado se equivoca siempre para el mismo lado, como una recta que no puede seguir una curva (eso se llama subajuste). En inglés los dos se dicen bias. El sesgo de esta página es un número del modelo, b, que el entrenamiento ajusta; el otro es una falla del modelo. Por el contexto se distingue: si aparece en una fórmula junto a los pesos, es la ordenada al origen.",
      "El otro error es interpretar b literalmente cuando x = 0 queda lejos de los datos, como en el ejemplo de los −20 kilos.",
    ],
    formula: {
      expresion: "ŷ = w·x + b",
      simbolos: [
        ["ŷ", "la predicción"],
        ["w", "el peso o pendiente"],
        ["x", "la variable de entrada"],
        ["b", "el sesgo: lo que vale ŷ cuando x = 0"],
      ],
      lectura: "La predicción es el peso por la variable, más el sesgo, que es el punto de partida cuando la variable vale cero.",
    },
    relacionados: ["peso", "coeficiente", "subajuste", "extrapolar", "regresion"],
  },

  "funcion-de-perdida": {
    descripcion:
      "Qué es una función de pérdida: la regla que resume los errores de un modelo en un número a minimizar. Cómo elegirla cambia lo que aprende el modelo.",
    queEs: [
      "Para mejorar en algo necesitás un puntaje. Un arquero cuenta goles recibidos; un kiosco mira la plata que quedó en la caja. Un modelo necesita lo mismo: un número que diga qué tan mal le está yendo, para poder bajarlo. La función de pérdida es la regla que convierte todos los errores del modelo en ese único número.",
      "Durante el entrenamiento, el algoritmo prueba valores para los pesos del modelo, calcula la pérdida y los ajusta para que baje. Cuanto más chica, mejor ajusta a los datos de entrenamiento. Hay muchas pérdidas posibles: el error cuadrático medio (MSE) promedia los errores al cuadrado, el error absoluto medio (MAE) los promedia sin signo, y para clasificar se usa la pérdida logarítmica (log loss), que castiga estar muy seguro y equivocarse.",
      "La pérdida define qué quiere decir «equivocarse» para el modelo. Si castiga fuerte los errores grandes, el modelo va a hacer lo posible por evitarlos, aunque eso le cueste errar un poco más en los casos comunes. Si los trata a todos por igual, va a priorizar acertar en la mayoría. Hay pérdidas intermedias, como la de Huber, que se comportan como el MSE con errores chicos y como el MAE con errores grandes.",
    ],
    porQue: [
      "El modelo optimiza exactamente lo que le pedís, y nada más. Si la pérdida no refleja lo que te importa en el negocio, el modelo puede ser «óptimo» y aun así no servirte. Elegir la pérdida es una de las pocas decisiones en las que vos le decís al modelo qué errores te duelen más.",
    ],
    ejemplo: {
      titulo: "Dos modelos, dos ganadores",
      parrafos: [
        "En cinco días de heladería, el modelo A erra por −3, 6, −4, −1 y 8 kilos. El modelo B acierta justo cuatro días y erra por 15 kilos el quinto.",
        "Con el MAE como pérdida, A da 22/5 = 4,4 y B da 15/5 = 3: gana B. Con el MSE, A da (9 + 36 + 16 + 1 + 64)/5 = 25,2 y B da 225/5 = 45: gana A. Los errores son los mismos; cambió la regla con la que se cuentan, y con ella cambió el modelo que un entrenamiento elegiría.",
      ],
    },
    errorComun: [
      "Confundir la función de pérdida con la métrica con la que evaluás. Se entrena con una pérdida que sea cómoda de optimizar (el MSE es suave y fácil de derivar) y se reporta con la métrica que entiende quien decide (por ejemplo, el MAE en kilos). Pueden coincidir o no; lo que conviene es elegir las dos a propósito y chequear que el modelo que baja la pérdida también mejora la métrica que te importa.",
    ],
    formula: {
      expresion: "L(w, b) = (1/n) · Σ ℓ(yᵢ, ŷᵢ)",
      simbolos: [
        ["L", "la pérdida total, que depende de los pesos w y el sesgo b del modelo"],
        ["ℓ", "la pérdida de un solo caso, por ejemplo (yᵢ − ŷᵢ)² para el MSE"],
        ["n", "la cantidad de casos"],
        ["yᵢ, ŷᵢ", "el valor real y la predicción del caso i"],
      ],
      lectura: "La pérdida total es el promedio de lo que pierde el modelo en cada caso, y cambia según qué pesos tenga.",
    },
    relacionados: ["mse", "mae", "log-loss", "huber", "gradiente", "descenso-de-gradiente"],
  },

  gradiente: {
    descripcion:
      "Qué es el gradiente: la dirección en la que más crece el error si movés los pesos del modelo. Cómo se calcula y por qué guía el entrenamiento.",
    queEs: [
      "Imaginá que estás en una ladera con niebla y no ves nada. Igual podés sentir con los pies para qué lado sube el terreno y qué tan empinado está. El gradiente es eso para un modelo: la flecha que indica hacia dónde y con qué fuerza crece el error si movés un poquito cada perilla.",
      "Las perillas son los parámetros del modelo, como los pesos y el sesgo. Para cada una, el gradiente trae un número, la derivada parcial: cuánto cambia la pérdida si esa perilla sola se mueve un poquito. Un número positivo quiere decir que subir la perilla aumenta el error; uno negativo, que subirla lo baja. El tamaño indica cuán sensible es el error a esa perilla.",
      "Juntando esos números tenés una flecha con tantas direcciones como parámetros. La flecha apunta cuesta arriba, hacia donde la pérdida crece más rápido. Para entrenar se camina en sentido contrario: eso es el descenso de gradiente. En modelos grandes, con miles de pesos, el gradiente se calcula con un procedimiento llamado retropropagación, que recorre la red de atrás para adelante y obtiene todas las derivadas en una sola pasada.",
    ],
    porQue: [
      "Sin gradiente, ajustar un modelo con muchos parámetros sería probar combinaciones a ciegas. El gradiente te dice, desde donde estás parado, qué perillas tocar y para qué lado, con una sola cuenta. Es lo que hace posible entrenar desde una regresión lineal hasta una red neuronal con millones de pesos.",
    ],
    ejemplo: {
      titulo: "Hacia dónde mover la recta de la heladería",
      parrafos: [
        "El modelo ŷ = 3·x − 20 tiene, sobre los cinco días de datos, un error cuadrático medio (MSE) de 25,2. El gradiente en ese punto da −81,2 para el peso w y −2,4 para el sesgo b. Los dos son negativos: subir cualquiera de las dos perillas baja el error.",
        "El peso es mucho más sensible. Si subís w de 3 a 3,01, el MSE baja a unos 24,47; si en cambio subís b de −20 a −19,9 (un paso diez veces más grande), baja sólo a 24,97. Pasa porque w se multiplica por temperaturas de entre 21 y 34 grados, y un cambio chico en w mueve mucho todas las predicciones.",
      ],
    },
    errorComun: [
      "Pensar que el gradiente apunta al mínimo del error. Apunta hacia donde la pérdida crece más rápido desde el punto donde estás, y vale sólo para pasos chicos: es información local. Por eso el entrenamiento da muchos pasos cortos recalculando el gradiente cada vez, en lugar de un solo salto largo en esa dirección.",
    ],
    formula: {
      expresion: "∇L = (∂L/∂w, ∂L/∂b)",
      simbolos: [
        ["∇L", "el gradiente de la pérdida (∇ se lee «nabla»)"],
        ["∂L/∂w", "cuánto cambia la pérdida si movés un poquito sólo el peso w"],
        ["∂L/∂b", "cuánto cambia la pérdida si movés un poquito sólo el sesgo b"],
      ],
      lectura: "El gradiente junta, para cada perilla del modelo, cuánto sube el error si la movés un poquito.",
    },
    relacionados: ["descenso-de-gradiente", "funcion-de-perdida", "tasa-de-aprendizaje", "retropropagacion", "peso", "minimo-local"],
  },

  "descenso-de-gradiente": {
    descripcion:
      "Qué es el descenso de gradiente: el método que entrena modelos a pasos, moviendo los pesos hacia donde baja el error. Cómo funciona, con números.",
    queEs: [
      "Estás arriba de un cerro, con niebla, y querés llegar al valle. No ves el camino, pero sentís con los pies para dónde baja el terreno. Das un paso corto en esa dirección, volvés a sentir, das otro. El descenso de gradiente entrena modelos así: a pasos, siempre cuesta abajo en el error.",
      "Cada vuelta tiene tres partes. Primero calcula la pérdida, el número que mide cuánto se equivoca el modelo. Después calcula el gradiente, que indica para qué lado crece esa pérdida si mueve cada peso. Por último corre cada peso un poquito en sentido contrario. El tamaño de ese poquito lo fija la tasa de aprendizaje. Repite hasta que la pérdida casi no baja más.",
      "Hay variantes según cuántos datos usa en cada paso. La versión completa mira todos los casos; la estocástica mira uno solo, y la de minilotes, un grupo chico. Las dos últimas son más ruidosas pero mucho más rápidas con datos grandes, y son las que entrenan las redes neuronales. Optimizadores como Adam son descenso de gradiente con ajustes para elegir mejor el tamaño de cada paso.",
    ],
    porQue: [
      "Para casi cualquier modelo no hay una fórmula que te dé los mejores pesos de una, o la hay pero es carísima de calcular con muchos datos. El descenso de gradiente funciona igual en todos los casos en que podés calcular el gradiente, y por eso es el motor de entrenamiento de la mayor parte del machine learning moderno.",
    ],
    ejemplo: {
      titulo: "Encontrar el mejor número fijo",
      parrafos: [
        "Tomá un modelo mínimo para la heladería: predecir siempre el mismo número b, sin mirar la temperatura. Las ventas fueron 40, 55, 60, 75 y 90 kilos (promedio 64) y la pérdida es el error cuadrático medio. Para este caso el gradiente da 2·(b − 64): si b está por debajo del promedio, es negativo y el paso empuja b para arriba.",
        "Arrancás en b = 40, con pérdida 870. El gradiente es 2·(40 − 64) = −48; con una tasa de aprendizaje de 0,1, el paso es 0,1 · 48 = 4,8 y b pasa a 44,8, con pérdida 662,64. Los siguientes pasos dan 48,64 y 51,71, con pérdidas 529,93 y 444,99. Cada paso cierra el 20% de la distancia que falta hasta 64, que es donde la pérdida llega a su mínimo de 294.",
      ],
    },
    errorComun: [
      "Olvidarse de escalar las variables. Si una variable va de 0 a 1 y otra de 0 a 100.000, la pérdida forma un valle larguísimo y angosto: el gradiente apunta casi siempre hacia las paredes y el método zigzaguea en lugar de bajar. Llevar todas las variables a escalas parecidas antes de entrenar hace que el descenso sea mucho más rápido y estable.",
    ],
    formula: {
      expresion: "w ← w − η · ∂L/∂w",
      simbolos: [
        ["w", "un peso del modelo (lo mismo se hace con el sesgo b)"],
        ["←", "se reemplaza por"],
        ["η", "la tasa de aprendizaje (letra griega eta): el largo del paso"],
        ["∂L/∂w", "la parte del gradiente que corresponde a ese peso"],
      ],
      lectura: "En cada paso, a cada peso le restás un poquito de su gradiente, para moverlo hacia donde el error baja.",
    },
    relacionados: ["gradiente", "tasa-de-aprendizaje", "funcion-de-perdida", "escalado", "convergencia", "minimo-local"],
  },

  "tasa-de-aprendizaje": {
    descripcion:
      "Qué es la tasa de aprendizaje: el largo de cada paso del descenso de gradiente. Qué pasa si es muy grande o muy chica, con un ejemplo numérico.",
    queEs: [
      "Bajando un cerro con niebla, el largo de tus pasos decide mucho. Con pasos de hormiga no llegás nunca; con saltos gigantes podés pasarte del valle y terminar en la ladera de enfrente, más arriba que antes. La tasa de aprendizaje es el largo de esos pasos cuando un modelo se entrena con descenso de gradiente.",
      "En cada paso, el algoritmo calcula el gradiente, la flecha que dice hacia dónde crece el error, y mueve los pesos en sentido contrario. La tasa de aprendizaje, que suele escribirse η (eta), es el número que multiplica esa flecha. Con η chica, cada paso es prudente y el entrenamiento es lento; con η grande, cada paso es largo y el entrenamiento puede rebotar de un lado al otro o directamente divergir, con el error creciendo sin parar.",
      "No la aprende el modelo: la elegís vos antes de entrenar, por eso es un hiperparámetro. Los valores típicos van de 0,1 a 0,0001, según el modelo y la escala de los datos. Muchos entrenamientos la achican a medida que avanzan, para dar pasos largos al principio y finos cerca del mínimo. Elegirla bien suele requerir probar unos pocos valores y comparar cómo baja la pérdida con cada uno.",
    ],
    porQue: [
      "Es el hiperparámetro que más rápido rompe un entrenamiento. Si ves que la pérdida sube, oscila o da valores enormes, lo primero que conviene revisar es la tasa. Si la pérdida baja pero tarda horas en moverse, probablemente sea demasiado chica.",
    ],
    ejemplo: {
      titulo: "Cinco tasas para el mismo problema",
      parrafos: [
        "El modelo predice siempre un número fijo b para ventas de 40, 55, 60, 75 y 90 kilos. El mejor b es el promedio, 64, y el gradiente vale 2·(b − 64). Arrancando en b = 40, cada paso multiplica la distancia que falta hasta 64 por (1 − 2·η).",
        "Con η = 0,01, la distancia se achica sólo un 2% por paso: después de 10 pasos b recién llega a 44,4. Con η = 0,1, se achica un 20% por paso: 44,8, 48,64, 51,71. Con η = 0,5, el factor es cero y b salta a 64 en un paso (una casualidad de este caso tan simple). Con η = 1, b rebota para siempre entre 40 y 88. Con η = 1,1 diverge: 92,8, 29,44, 105,47, cada vez más lejos.",
      ],
    },
    errorComun: [
      "Copiar la tasa de aprendizaje de un tutorial sin mirar la curva de la pérdida. La tasa correcta depende de la escala de tus datos y del modelo, y un mismo valor puede andar bien en un problema y divergir en otro. Graficá la pérdida en cada paso de las primeras vueltas: si baja de forma pareja vas bien, si sube o zigzaguea achicá la tasa, y si casi no se mueve, agrandala.",
    ],
    formula: {
      expresion: "w ← w − η · ∂L/∂w",
      simbolos: [
        ["η", "la tasa de aprendizaje"],
        ["w", "un peso del modelo"],
        ["∂L/∂w", "cuánto crece la pérdida si subís un poquito ese peso"],
      ],
      lectura: "Cada paso mueve el peso en contra del gradiente, y la tasa de aprendizaje decide qué tan largo es ese movimiento.",
    },
    relacionados: ["descenso-de-gradiente", "gradiente", "hiperparametro", "diverge", "convergencia", "adam"],
  },
};
