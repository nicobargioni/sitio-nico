import type { Profundos } from "./tipos";

export const PROFUNDOS_C: Profundos<
  | "sobreajuste"
  | "subajuste"
  | "regularizacion"
  | "matriz-de-confusion"
  | "precision"
  | "recall"
  | "f1"
  | "exactitud"
  | "umbral"
  | "frontera-de-decision"
  | "maldicion-de-la-dimension"
  | "sigmoide"
> = {
  sobreajuste: {
    descripcion:
      "Qué es el sobreajuste en machine learning: el modelo memoriza los datos de práctica, ruido incluido, y falla con casos nuevos. Cómo detectarlo y evitarlo.",
    queEs: [
      "Pensá en el alumno que se prepara para un examen memorizando las respuestas exactas del simulacro. En el simulacro saca 10. El día del examen le cambian los números de un problema y se queda en blanco: nunca entendió el tema, se aprendió las respuestas de memoria. Con los modelos pasa lo mismo, y a ese fenómeno lo llamamos sobreajuste (en inglés, overfitting).",
      "Un modelo aprende mirando datos de entrenamiento: los casos de práctica de los que saca el patrón. Esos datos traen dos cosas mezcladas. Por un lado, el patrón real (los departamentos más grandes se alquilan más caros). Por otro, ruido: casualidades de esa muestra en particular, como un dueño que cobró de más porque tenía apuro. Un modelo sobreajustado tiene tanta libertad que aprende las dos cosas a la vez, y trata el ruido como si fuera regla.",
      "La señal típica es una brecha entre dos errores. El error con los datos de entrenamiento queda muy bajo, casi cero. El error con datos que el modelo nunca vio, los de prueba, queda mucho más alto. Cuanto más grande esa distancia, más memorizó el modelo y menos generalizó, que es la capacidad de acertar con casos nuevos.",
    ],
    porQue: [
      "Un modelo sirve por lo que hace con casos que todavía no existen: el próximo cliente, el próximo mail, el próximo alquiler. Si medís cuánto acierta sólo con los datos con los que lo entrenaste, te llevás una foto demasiado linda y lo ponés a trabajar creyendo que anda bien. El sobreajuste explica por qué vos tenés que separar siempre un pedazo de datos para probar y por qué un modelo más complicado no garantiza un modelo mejor.",
    ],
    ejemplo: {
      titulo: "Tres modelos para alquileres en Córdoba",
      parrafos: [
        "Tenés 100 departamentos alquilados en Córdoba con sus metros, su barrio y su precio mensual. Usás 80 para entrenar y guardás 20 para probar. Comparás tres modelos midiendo por cuánta plata se equivocan en promedio.",
        "Un modelo que responde siempre el precio promedio se equivoca por unos $110.000 con los de entrenamiento y por $112.000 con los de prueba. Una recta que usa metros y barrio se equivoca por $38.000 y $41.000. Un modelo muy flexible, con una curva que pasa por casi todos los puntos, se equivoca por apenas $4.000 con los de entrenamiento y por $97.000 con los de prueba.",
        "El tercero parece el mejor si mirás sólo el primer número, pero con casos nuevos se equivoca más del doble que la recta. La brecha entre $4.000 y $97.000 es el sobreajuste a la vista.",
      ],
    },
    errorComun: [
      "El error más frecuente es evaluar el modelo con los mismos datos con los que lo entrenaste y festejar un acierto altísimo. Ese número mide memoria. Para evitarlo, separá desde el principio un conjunto de prueba que el modelo no toque hasta el final, o usá validación cruzada, que repite esa separación varias veces con pedazos distintos. Si el error de prueba es mucho peor que el de entrenamiento, simplificá el modelo, juntá más datos o sumá regularización.",
    ],
    relacionados: ["subajuste", "regularizacion", "train-test", "validacion-cruzada", "ruido", "curva-de-aprendizaje"],
  },

  subajuste: {
    descripcion:
      "Qué es el subajuste: un modelo tan simple que no capta el patrón y se equivoca mucho incluso con los datos de práctica. Cómo reconocerlo y corregirlo.",
    queEs: [
      "Imaginá que alguien te pregunta cuánto cuesta alquilar un departamento y vos respondés siempre lo mismo, sin preguntar metros ni barrio. A veces le pegás, la mayoría de las veces no. Tu regla es demasiado pobre para la situación. A eso le decimos subajuste (en inglés, underfitting): el modelo es tan simple que ni siquiera capta el patrón que está en los datos.",
      "La diferencia con el sobreajuste está en dónde aparece el error. En el sobreajuste, el modelo acierta mucho con los datos de entrenamiento (los casos de práctica) y falla con los nuevos. En el subajuste, falla con los dos por igual: el error de entrenamiento y el de prueba son parecidos y los dos son altos. El modelo no memorizó nada, tampoco aprendió.",
      "En la jerga, decimos que un modelo subajustado tiene sesgo alto: arrastra un error sistemático que viene de sus supuestos. Si usás una recta para algo que en realidad sube y después baja, la recta nunca va a poder seguir esa forma, por más datos que le des.",
    ],
    porQue: [
      "Reconocer el subajuste te cambia la estrategia. Si el modelo falla parejo en entrenamiento y en prueba, juntar más datos casi no ayuda, porque el problema está en lo que el modelo puede representar. Ahí lo que funciona es darle más capacidad, sumar variables que expliquen mejor el fenómeno o bajar la regularización si la tenías muy alta.",
    ],
    ejemplo: {
      titulo: "El promedio como única respuesta",
      parrafos: [
        "Con los mismos 100 departamentos de Córdoba (80 para entrenar y 20 para probar), un modelo que siempre responde el precio promedio, $450.000, se equivoca en promedio por $110.000 con los de entrenamiento y por $112.000 con los de prueba.",
        "Los dos errores son casi iguales y los dos son altos. Esa combinación es la firma del subajuste. Cuando sumás metros y barrio con una recta, los errores bajan a $38.000 y $41.000: la recta captó un patrón que el promedio no veía.",
      ],
    },
    errorComun: [
      "Un error común es ver un error de entrenamiento bajo y de prueba parecido y concluir que todo anda bien, sin comparar contra nada. Errores parejos indican que no hay sobreajuste, pero pueden ser parejos y malos. Para salir de la duda, compará siempre contra un baseline, un modelo trivial como el promedio, y preguntate si un modelo con más información le gana por bastante.",
    ],
    relacionados: ["sobreajuste", "sesgo", "baseline", "regularizacion", "modelo"],
  },

  regularizacion: {
    descripcion:
      "Qué es la regularización: una penalización que evita que el modelo se vuelva demasiado complicado y memorice ruido. Ridge, lasso y cómo elegir su fuerza.",
    queEs: [
      "Pensá en alguien que arma un presupuesto y tiene que justificar cada gasto extra. Si un gasto no se justifica bien, lo saca. La regularización le aplica esa misma regla a un modelo: cada vez que el modelo quiere darle mucha importancia a una variable, paga una multa. Así sólo se anima a usar pesos grandes cuando la mejora en los datos lo vale.",
      "Técnicamente, el entrenamiento busca los pesos (los números que dicen cuánto influye cada variable) que hacen más chico el error. Con regularización, a ese error le sumás un término extra que crece con el tamaño de los pesos. El modelo ahora minimiza las dos cosas juntas: equivocarse poco y mantener los pesos chicos. Un número que vos elegís, que solemos llamar lambda (λ), regula cuánto pesa la multa.",
      "Hay dos versiones clásicas. Ridge suma los pesos al cuadrado y los achica a todos de manera pareja. Lasso suma sus valores absolutos y tiene un efecto curioso: deja varios pesos exactamente en cero, o sea que además elige qué variables usar.",
    ],
    porQue: [
      "La regularización es la herramienta principal contra el sobreajuste cuando tenés muchas variables y pocos datos. Te permite usar un modelo con capacidad de sobra sin que memorice el ruido. Y como λ es un hiperparámetro (un valor que vos fijás antes de entrenar), elegirlo bien con validación cruzada es una de las decisiones que más cambian el resultado final.",
    ],
    ejemplo: {
      titulo: "Cuarenta variables para predecir alquileres",
      parrafos: [
        "Volvés a los 100 departamentos de Córdoba, ahora con 40 variables por departamento: metros, barrio, piso, cochera, antigüedad, balcón y muchas más. Sin regularización, el modelo se equivoca en promedio por $12.000 con los de entrenamiento y por $68.000 con los de prueba. Memorizó.",
        "Con una regularización moderada, el error de entrenamiento sube a $25.000 y el de prueba baja a $39.000. Perdiste acierto en los datos de práctica y ganaste mucho en los nuevos. Con una regularización exagerada, los pesos quedan casi en cero y el modelo se equivoca por $105.000 y $108.000: caíste en subajuste.",
        "El punto bueno queda en el medio. Vos lo encontrás probando varios valores de λ y quedándote con el que da menor error en validación.",
      ],
    },
    errorComun: [
      "Un tropiezo muy frecuente es regularizar sin escalar antes las variables. La multa depende del tamaño de los pesos, y el tamaño de un peso depende de la unidad de la variable: un peso sobre metros cuadrados y otro sobre kilómetros al centro no son comparables. Si no llevás todas las variables a una escala parecida, la regularización castiga de más a unas y de menos a otras. Escalá primero y regularizá después.",
    ],
    formula: {
      expresion: "Pérdida = (1/n) · Σ (yᵢ − ŷᵢ)² + λ · Σ wⱼ²",
      simbolos: [
        ["n", "cantidad de casos de entrenamiento"],
        ["yᵢ", "el valor real del caso i"],
        ["ŷᵢ", "lo que predijo el modelo para el caso i"],
        ["λ", "la fuerza de la multa; cero es sin regularizar"],
        ["wⱼ", "el peso de la variable j"],
      ],
      lectura:
        "La pérdida es el error cuadrático promedio más lambda por la suma de los pesos al cuadrado; esta es la versión ridge, y lasso cambia wⱼ² por el valor absoluto de wⱼ.",
    },
    relacionados: ["sobreajuste", "subajuste", "peso", "hiperparametro", "escalado", "lasso"],
  },

  "matriz-de-confusion": {
    descripcion:
      "Qué es la matriz de confusión: una tabla que cruza lo real con lo que predijo el modelo para ver en qué acierta y en qué se confunde. Ejemplo con spam.",
    queEs: [
      "Cuando un modelo clasifica, puede equivocarse de dos maneras muy distintas. Un filtro de spam puede mandar a la papelera un mail de tu jefe, o puede dejarte pasar una estafa a la bandeja. Las dos cosas son errores, pero no duelen igual. La matriz de confusión es la tabla que separa esos errores para que los veas por separado.",
      "En el caso de dos clases es una tabla de dos por dos. Las filas dicen qué era cada caso en realidad y las columnas qué dijo el modelo. Quedan cuatro casilleros: verdaderos positivos (era spam y lo marcó como spam), falsos positivos (era un mail normal y lo marcó como spam), falsos negativos (era spam y lo dejó pasar) y verdaderos negativos (era normal y lo dejó pasar).",
      "Llamamos positivo a la clase que estás tratando de detectar, aunque no tenga nada de bueno: el spam, el fraude, la enfermedad. De estos cuatro números salen casi todas las métricas de clasificación: la exactitud, la precision, el recall y el F1.",
    ],
    porQue: [
      "Un solo porcentaje de aciertos esconde qué tipo de error comete el modelo. Con la matriz a la vista, vos podés decidir si el modelo te sirve según lo que cuesta cada equivocación en tu caso: en un detector de fraude, dejar pasar un fraude suele costar mucho más que revisar una compra legítima. También te muestra si el modelo ignora por completo una clase, algo que el porcentaje general tapa.",
    ],
    ejemplo: {
      titulo: "Un filtro de spam sobre 1000 mails",
      parrafos: [
        "Llegan 1000 mails: 200 son spam y 800 son normales. El filtro marca 180 como spam. De esos 180, 150 eran spam de verdad (verdaderos positivos) y 30 eran mails normales (falsos positivos).",
        "De los 200 spam, el filtro encontró 150, así que dejó pasar 50 (falsos negativos). De los 800 normales, mandó 30 a spam por error y dejó pasar bien los otros 770 (verdaderos negativos). Las cuatro casillas suman 150 + 30 + 50 + 770 = 1000.",
        "Con esta misma tabla podés calcular la exactitud (0,92), la precision (0,83), el recall (0,75) y el F1 (0,79). Cada una de esas páginas usa estos mismos números.",
      ],
    },
    errorComun: [
      "La confusión más común es leer la tabla al revés: hay librerías que ponen lo real en las filas y otras en las columnas, y algunas ponen primero la clase negativa. Si lo leés mal, intercambiás falsos positivos con falsos negativos y sacás conclusiones opuestas. Antes de interpretar una matriz, chequeá los rótulos de filas y columnas y confirmá que la suma de cada fila da la cantidad real de casos de esa clase.",
    ],
    relacionados: ["precision", "recall", "exactitud", "f1", "falso-positivo", "falso-negativo"],
  },

  precision: {
    descripcion:
      "Qué es la precision en clasificación: de todo lo que el modelo marcó como positivo, cuánto lo era. Cuánto podés creerle cuando dice que sí. Con ejemplo.",
    queEs: [
      "Imaginá un amigo que cada tanto te dice «esta película te va a encantar». Si de cada diez que te recomienda te gustan nueve, le creés. Si te gustan dos, dejás de hacerle caso. La precision mide justamente eso en un modelo: cuando dice que sí, cuántas veces tiene razón.",
      "En la matriz de confusión, la precision mira sólo la columna de lo que el modelo marcó como positivo. Divide los verdaderos positivos (los que marcó y lo eran) por el total de marcados, que son los verdaderos positivos más los falsos positivos (los que marcó y no lo eran). Va de 0 a 1, y 1 significa que todo lo que marcó era correcto.",
      "Ojo con el nombre: en castellano, precisión y exactitud suenan a lo mismo. En machine learning son dos métricas distintas. Por eso solemos dejar precision en inglés: la exactitud mira todos los aciertos, la precision mira sólo los positivos que el modelo anunció.",
    ],
    porQue: [
      "La precision manda cuando un falso positivo sale caro. Si tu filtro de spam manda a la papelera la factura del alquiler o la respuesta de una entrevista laboral, el daño es grande. En esos casos vos preferís un filtro que marque poco pero que acierte cuando marca, aunque se le escape algo de spam.",
    ],
    ejemplo: {
      titulo: "El filtro de spam de 1000 mails",
      parrafos: [
        "De 1000 mails, 200 son spam. El filtro marca 180 como spam: 150 lo eran y 30 eran mails normales.",
        "La precision es 150 / 180 = 0,83. De cada 6 mails que el filtro manda a spam, 5 lo eran y uno era un mail que vos querías leer. Fijate que este número no dice nada de los 50 spam que el filtro dejó pasar: eso lo mide el recall.",
      ],
    },
    errorComun: [
      "El error típico es mirar la precision sola. Un filtro que marca un único mail, el más obvio, y acierta, tiene precision 1,0 y es inútil: deja pasar casi todo el spam. La precision siempre va de la mano del recall. Cuando subís una, la otra suele bajar, así que reportá las dos o usá el F1, que las combina.",
    ],
    formula: {
      expresion: "Precision = VP / (VP + FP)",
      simbolos: [
        ["VP", "verdaderos positivos: el modelo dijo sí y era sí"],
        ["FP", "falsos positivos: el modelo dijo sí y era no"],
      ],
      lectura: "La precision es la cantidad de aciertos entre todo lo que el modelo marcó como positivo.",
    },
    relacionados: ["recall", "f1", "matriz-de-confusion", "exactitud", "umbral", "falso-positivo"],
  },

  recall: {
    descripcion:
      "Qué es el recall o sensibilidad: de todos los casos positivos que había, cuántos encontró el modelo. Mide cuántos se le escapan. Con ejemplo de spam.",
    queEs: [
      "Pensá en una red de pesca. Te importa cuántos de los peces que había en esa parte del río quedaron adentro. Una red con agujeros grandes deja escapar muchos. El recall (en castellano, exhaustividad o sensibilidad) mide eso en un modelo: de todos los casos positivos que existían, qué parte atrapó.",
      "En la matriz de confusión, el recall mira sólo la fila de los casos que eran positivos de verdad. Divide los verdaderos positivos (los que el modelo encontró) por el total de positivos reales, que son los verdaderos positivos más los falsos negativos (los que se le escaparon). Va de 0 a 1, y 1 significa que no se le escapó ninguno.",
      "En medicina el mismo número se llama sensibilidad: de cada cien personas enfermas, cuántas detecta el test.",
    ],
    porQue: [
      "El recall manda cuando un falso negativo sale caro. Un test que no detecta una enfermedad, un sistema que deja pasar un fraude o un filtro que no frena un mail de estafa generan daños que después cuestan mucho más que una falsa alarma. En esos casos vos aceptás revisar algunos casos de más con tal de no dejar escapar los importantes.",
    ],
    ejemplo: {
      titulo: "El filtro de spam de 1000 mails",
      parrafos: [
        "De 1000 mails, 200 son spam. El filtro encontró 150 y dejó pasar 50 a tu bandeja de entrada.",
        "El recall es 150 / 200 = 0,75. De cada 4 mails de spam, el filtro frena 3 y uno te llega. Fijate que el recall ignora los 30 mails normales que el filtro mandó a spam por error: eso lo mide la precision.",
      ],
    },
    errorComun: [
      "El error espejo del de la precision: perseguir un recall alto sin mirar el costo. Un filtro que marca los 1000 mails como spam tiene recall 1,0, porque no se le escapa ninguno, y es inservible. Bajar el umbral del modelo sube el recall a costa de más falsas alarmas. Reportá siempre recall y precision juntos y decidí cuál priorizar según qué error te cuesta más.",
    ],
    formula: {
      expresion: "Recall = VP / (VP + FN)",
      simbolos: [
        ["VP", "verdaderos positivos: era sí y el modelo dijo sí"],
        ["FN", "falsos negativos: era sí y el modelo dijo no"],
      ],
      lectura: "El recall es la cantidad de positivos encontrados sobre todos los positivos que había.",
    },
    relacionados: ["precision", "f1", "matriz-de-confusion", "umbral", "falso-negativo"],
  },

  f1: {
    descripcion:
      "Qué es el F1 en machine learning: un número que combina precision y recall y sólo sale alto si ambos son altos. Cómo se calcula, con un ejemplo de spam.",
    queEs: [
      "Muchas veces querés comparar modelos con un solo número, pero la precision y el recall tiran para lados opuestos: cuando uno sube, el otro suele bajar. El F1 los junta en un único valor que va de 0 a 1 y que sólo sale alto si los dos son altos a la vez.",
      "Para juntarlos usa la media armónica en lugar del promedio común. La media armónica castiga los desequilibrios: si uno de los dos números es bajo, arrastra el resultado hacia abajo aunque el otro sea excelente. Con precision 0,95 y recall 0,10, el promedio común daría 0,525; el F1 da 0,18. El modelo que encuentra uno de cada diez casos queda expuesto.",
      "El F1 trata a la precision y al recall como igual de importantes. Si en tu problema un tipo de error cuesta mucho más que el otro, existe una versión con peso, el F-beta, que inclina la balanza hacia uno de los dos.",
    ],
    porQue: [
      "El F1 sirve cuando las clases están desbalanceadas y la exactitud engaña. En un detector de fraude donde el 1 % de las compras son fraude, un modelo que nunca dice «fraude» tiene 99 % de exactitud y F1 igual a 0. Con el F1 vos podés ordenar modelos candidatos o elegir hiperparámetros sin que una clase muy común tape el desempeño en la que te importa.",
    ],
    ejemplo: {
      titulo: "El filtro de spam de 1000 mails",
      parrafos: [
        "El filtro tiene precision 150 / 180 = 0,833 y recall 150 / 200 = 0,75.",
        "El F1 es 2 · 0,833 · 0,75 / (0,833 + 0,75) = 1,25 / 1,583 = 0,79. Queda apenas por debajo del promedio común de los dos, que da 0,792, porque precision y recall están bastante parejos. Si el filtro tuviera precision 0,95 y recall 0,475, el F1 bajaría a 0,63, aunque la precision sea mejor.",
        "Una forma equivalente de calcularlo directo desde la matriz: 2 · 150 / (2 · 150 + 30 + 50) = 300 / 380 = 0,79.",
      ],
    },
    errorComun: [
      "El error frecuente es usar el F1 como si fuera la métrica correcta para todo problema. El F1 ignora por completo los verdaderos negativos y asume que los dos tipos de error pesan igual. Si en tu caso dejar pasar un fraude cuesta diez veces más que una falsa alarma, el F1 te puede hacer elegir el modelo equivocado. Antes de usarlo, preguntate cuánto cuesta cada error y, si son muy distintos, mirá precision y recall por separado o usá F-beta.",
    ],
    formula: {
      expresion: "F1 = 2 · (Precision · Recall) / (Precision + Recall)",
      simbolos: [
        ["Precision", "de lo que el modelo marcó como positivo, qué parte lo era"],
        ["Recall", "de los positivos que había, qué parte encontró"],
      ],
      lectura:
        "El F1 es dos veces el producto de precision y recall dividido por su suma, que es la media armónica de los dos.",
    },
    relacionados: ["precision", "recall", "matriz-de-confusion", "exactitud", "desbalance"],
  },

  exactitud: {
    descripcion:
      "Qué es la exactitud o accuracy: el porcentaje de casos que el modelo clasifica bien. Por qué engaña cuando una clase es mucho más común que la otra.",
    queEs: [
      "Es la métrica que a cualquiera se le ocurre primero: de todos los casos, en cuántos acertó el modelo. Si clasificó bien 92 de cada 100, la exactitud (en inglés, accuracy) es 92 %. Es fácil de explicar y fácil de calcular, y por eso aparece en todos lados.",
      "En la matriz de confusión, la exactitud suma los dos casilleros de aciertos, los verdaderos positivos y los verdaderos negativos, y los divide por el total de casos. Trata todos los aciertos y todos los errores por igual: le da lo mismo si el error fue una falsa alarma o un caso que se escapó.",
      "Ese tratamiento parejo es su punto débil. Cuando una clase es mucho más común que la otra (lo que llamamos desbalance), un modelo que responde siempre la clase común saca una exactitud altísima sin haber aprendido nada.",
    ],
    porQue: [
      "Conocer el límite de la exactitud te evita festejar modelos inútiles. Antes de creer un número de exactitud, vos tenés que compararlo con la exactitud del modelo más tonto posible, el que siempre dice la clase mayoritaria. Si tu modelo no le gana por bastante, todavía no aprendió nada que valga la pena.",
    ],
    ejemplo: {
      titulo: "El filtro de spam de 1000 mails",
      parrafos: [
        "De 1000 mails, 200 son spam y 800 normales. El filtro acierta 150 spam y 770 normales. Su exactitud es (150 + 770) / 1000 = 0,92, o sea 92 %.",
        "Ahora pensá en un filtro que nunca marca nada como spam. Acierta los 800 mails normales y falla los 200 spam: su exactitud es 800 / 1000 = 80 %. No frena ni un solo spam y aun así saca 80 %. El filtro real le gana por 12 puntos, una mejora real pero mucho menos impresionante de lo que sugiere el 92 % solo.",
      ],
    },
    errorComun: [
      "El error clásico es reportar la exactitud en un problema desbalanceado y darla por buena. En fraude, enfermedades raras o fallas de máquinas, la clase que importa es menos del 5 % de los casos, y un 95 % de exactitud puede no valer nada. En esos problemas mirá la matriz de confusión, la precision y el recall, y compará siempre contra el baseline de la clase mayoritaria.",
    ],
    formula: {
      expresion: "Exactitud = (VP + VN) / (VP + VN + FP + FN)",
      simbolos: [
        ["VP", "verdaderos positivos: era sí y dijo sí"],
        ["VN", "verdaderos negativos: era no y dijo no"],
        ["FP", "falsos positivos: era no y dijo sí"],
        ["FN", "falsos negativos: era sí y dijo no"],
      ],
      lectura: "La exactitud es la cantidad de aciertos de los dos tipos sobre el total de casos.",
    },
    relacionados: ["matriz-de-confusion", "precision", "recall", "f1", "baseline", "desbalance"],
  },

  umbral: {
    descripcion:
      "Qué es el umbral en clasificación: el corte de probabilidad a partir del cual el modelo dice que sí. Cómo moverlo cambia precision y recall. Con ejemplo.",
    queEs: [
      "Muchos clasificadores no responden directamente sí o no. Responden una probabilidad: «este mail tiene 73 % de chances de ser spam». Para convertir ese número en una decisión hace falta un corte. El umbral es ese corte: si la probabilidad lo supera, el modelo dice que sí; si no, dice que no.",
      "El valor por defecto suele ser 0,5, pero nada obliga a usarlo. Si subís el umbral, el modelo se vuelve más exigente: marca menos casos, acierta más cuando marca y se le escapan más. Si lo bajás, marca más casos, encuentra más positivos y comete más falsas alarmas. Con el mismo modelo entrenado, sólo moviendo el umbral, cambiás la precision y el recall.",
      "La palabra tiene un segundo uso que vas a ver en los árboles de decisión. Ahí el umbral es el número de corte de cada pregunta: en «¿visitas ≤ 5,5?», el umbral es 5,5, y separa los casos en dos ramas. La idea de fondo es la misma: un número que parte un rango en dos decisiones.",
    ],
    porQue: [
      "El umbral es la perilla donde vos traducís el costo de cada error en una decisión concreta. El modelo te da probabilidades; cuánta seguridad le pedís antes de actuar depende del negocio. Un banco que bloquea tarjetas por sospecha de fraude no usa el mismo corte que un filtro de spam que manda mails a la papelera.",
    ],
    ejemplo: {
      titulo: "El filtro de spam con tres umbrales",
      parrafos: [
        "Mismos 1000 mails: 200 spam y 800 normales. Con umbral 0,5, el filtro marca 180 mails: 150 spam y 30 normales. Precision 0,83 y recall 0,75.",
        "Si subís el umbral a 0,9, el filtro marca sólo 100 mails: 95 spam y 5 normales. La precision sube a 0,95 y el recall cae a 0,475. Casi nunca perdés un mail importante, pero te llega más de la mitad del spam.",
        "Si lo bajás a 0,3, marca 260 mails: 180 spam y 80 normales. El recall sube a 0,90 y la precision baja a 0,69. Frenás casi todo el spam y a cambio 80 mails normales terminan en la papelera. El modelo es el mismo en los tres casos; cambió sólo el corte.",
      ],
    },
    errorComun: [
      "El error más común es dejar el umbral en 0,5 sin pensarlo, como si fuera parte del modelo. En problemas desbalanceados o donde un error cuesta mucho más que el otro, 0,5 casi nunca es el mejor corte. Elegí el umbral mirando la precision y el recall en datos de validación para varios cortes, y quedate con el que mejor equilibra los costos de tu caso. Nunca lo elijas mirando los datos de prueba, porque ahí dejan de servir como evaluación honesta.",
    ],
    formula: {
      expresion: "ŷ = 1 si p ≥ t, y ŷ = 0 si p < t",
      simbolos: [
        ["p", "la probabilidad que da el modelo para la clase positiva"],
        ["t", "el umbral elegido, un número entre 0 y 1"],
        ["ŷ", "la decisión final: 1 es sí, 0 es no"],
      ],
      lectura: "El modelo dice que sí cuando la probabilidad alcanza o supera el umbral, y que no en el resto de los casos.",
    },
    relacionados: ["precision", "recall", "sigmoide", "frontera-de-decision", "matriz-de-confusion", "arbol"],
  },

  "frontera-de-decision": {
    descripcion:
      "Qué es la frontera de decisión: la línea que separa las zonas donde un clasificador responde una clase u otra. Cómo se dibuja y qué dice de cada modelo.",
    queEs: [
      "Imaginá un mapa con dos barrios. De un lado de la avenida, todo es un barrio; del otro, el otro. Un clasificador hace algo parecido con los datos: reparte el espacio en zonas, y a cada zona le asigna una clase. La frontera de decisión es la línea que separa esas zonas.",
      "Si cada mail se describe con dos números, por ejemplo cantidad de links y cantidad de palabras sospechosas, cada mail es un punto en un plano. El modelo pinta una parte del plano como «spam» y otra como «normal». Un mail nuevo cae en algún lugar del plano y recibe la clase de la zona donde cayó.",
      "La forma de la frontera depende del modelo. La regresión logística y las máquinas de vectores de soporte lineales dibujan una recta (o un plano, con más variables). Un árbol de decisión dibuja escalones rectos. Los vecinos más cercanos o una red neuronal pueden dibujar curvas con cualquier forma.",
    ],
    porQue: [
      "Mirar la frontera te muestra cómo razona el modelo. Si tus datos se separan con una curva y el modelo sólo sabe trazar rectas, vas a ver el subajuste en el dibujo. Si la frontera da vueltas para encerrar cada punto aislado, estás viendo sobreajuste. Con dos variables podés graficarla y entender en segundos lo que una tabla de métricas te esconde.",
    ],
    ejemplo: {
      titulo: "Una recta que separa spam de mails normales",
      parrafos: [
        "Un modelo de regresión logística calcula para cada mail un puntaje z = −4 + 0,5 · links + 0,8 · palabras sospechosas. Si z es mayor que cero, dice spam. La frontera es donde z vale exactamente cero: 0,5 · links + 0,8 · palabras = 4. Eso es una recta en el plano.",
        "Un mail con 4 links y 3 palabras sospechosas da 0,5 · 4 + 0,8 · 3 = 2 + 2,4 = 4,4. Supera 4, cae del lado del spam. Un mail con 2 links y 2 palabras da 1 + 1,6 = 2,6. No llega a 4, cae del lado normal.",
        "Un mail con 8 links y ninguna palabra sospechosa da 0,5 · 8 = 4: queda justo sobre la frontera, con 50 % de chances de cada lado.",
      ],
    },
    errorComun: [
      "Un malentendido frecuente es pensar que la frontera es una propiedad fija del modelo. En los modelos que dan probabilidades, la frontera depende también del umbral: con umbral 0,5 la recta queda donde z = 0, y si subís el umbral la recta se corre hacia la zona del spam. Cuando compares fronteras de dos modelos, asegurate de que usan el mismo umbral.",
    ],
    formula: {
      expresion: "w₁ · x₁ + w₂ · x₂ + b = 0",
      simbolos: [
        ["x₁, x₂", "las dos variables que describen cada caso"],
        ["w₁, w₂", "los pesos que el modelo aprendió para cada variable"],
        ["b", "el término independiente, que corre la recta"],
      ],
      lectura:
        "En un clasificador lineal con dos variables, la frontera es el conjunto de puntos donde la suma ponderada más el término independiente da cero.",
    },
    relacionados: ["clasificacion", "umbral", "sigmoide", "regresion-logistica", "hiperplano", "linealmente-separable"],
  },

  "maldicion-de-la-dimension": {
    descripcion:
      "Qué es la maldición de la dimensión: con muchas columnas los datos quedan dispersos y las distancias pierden sentido. Por qué afecta a KNN y al clustering.",
    queEs: [
      "Pensá en buscar a alguien en un pasillo, después en una cancha de fútbol y después en un edificio de veinte pisos. Cada dimensión que agregás multiplica el espacio donde buscar. Con los datos pasa lo mismo: cada columna nueva es una dimensión, y el espacio crece tan rápido que tus datos quedan cada vez más desparramados.",
      "Ese crecimiento tiene dos efectos. El primero: para cubrir el espacio con la misma densidad, necesitás muchísimos más datos. Si dividís cada columna en 10 tramos, con 3 columnas tenés 1.000 casilleros; con 10 columnas, 10.000 millones. Casi todos quedan vacíos.",
      "El segundo efecto es más raro. Con muchas columnas, todos los puntos quedan casi a la misma distancia entre sí: el vecino más cercano está apenas un poco más cerca que el más lejano. Los métodos que se apoyan en la idea de «cerca», como los vecinos más cercanos (KNN, por k-nearest neighbors) o el clustering, pierden su brújula.",
    ],
    porQue: [
      "Esta maldición explica por qué sumar columnas no siempre mejora un modelo. Cada variable irrelevante agrega espacio vacío y ruido a las distancias. Por eso, antes de usar métodos basados en distancia con muchas variables, vos tenés que elegir las columnas que importan o comprimirlas en pocas, y por eso un modelo con cientos de variables y pocos datos tiende a sobreajustar.",
    ],
    ejemplo: {
      titulo: "Qué tan lejos tenés que ir para encontrar el 10 % de tus datos",
      parrafos: [
        "Tenés datos repartidos de forma pareja en un cubo donde cada columna va de 0 a 1. Querés agarrar el 10 % de los datos más cercanos a un punto, usando un cubito alrededor de él.",
        "Con una columna, te alcanza un tramo de 0,1: el 10 % del rango. Con dos columnas, cada lado del cuadrado tiene que medir 0,316, porque 0,316 · 0,316 = 0,1. Con 10 columnas, cada lado mide 0,794. Con 100 columnas, 0,977.",
        "En 100 dimensiones, para juntar apenas el 10 % de los datos tenés que abarcar casi el 98 % del rango de cada columna. Tus «vecinos cercanos» ya no son cercanos en ningún sentido útil.",
      ],
    },
    errorComun: [
      "El error práctico más frecuente es tirarle al modelo todas las columnas disponibles pensando que más información siempre ayuda. En métodos de distancia el efecto es directo: columnas irrelevantes diluyen las relevantes. Antes de entrenar, sacá las variables que no aportan, escalá las que quedan para que ninguna domine la distancia, y probá si el modelo mejora con menos columnas.",
    ],
    relacionados: ["distancia", "vecino", "knn", "clustering", "sobreajuste", "escalado"],
  },

  sigmoide: {
    descripcion:
      "Qué es la función sigmoide: la curva en S que convierte cualquier número en un valor entre 0 y 1. Por qué la regresión logística la usa.",
    queEs: [
      "Pensá en una perilla de luz con regulador. Si la girás muy poco, casi no hay luz; si la girás al máximo, la luz no aumenta más; en el medio, cada vuelta se nota mucho. La sigmoide es una curva con esa forma de S: aplana los extremos y es empinada en el centro.",
      "Matemáticamente, la sigmoide recibe cualquier número, positivo o negativo, grande o chico, y devuelve un valor entre 0 y 1. Un número muy negativo da casi 0. Un número muy positivo da casi 1. El cero da exactamente 0,5. Nunca llega a tocar 0 ni 1, se acerca cada vez más.",
      "Esa propiedad la vuelve ideal para convertir un puntaje en una probabilidad. La regresión logística calcula primero una suma ponderada de las variables, que puede dar cualquier número, y después la pasa por la sigmoide para obtener algo que se lee como chances. Las redes neuronales la usaron durante años como función de activación, la regla que decide cuánto se «enciende» cada neurona.",
    ],
    porQue: [
      "Sin la sigmoide, un modelo lineal te podría decir que un mail tiene 140 % o −20 % de chances de ser spam, números que no tienen sentido. La sigmoide garantiza probabilidades válidas y te permite aplicar después un umbral para decidir. También explica un problema clásico de las redes profundas: en los extremos la curva es casi plana, el gradiente se vuelve diminuto y el entrenamiento se frena.",
    ],
    ejemplo: {
      titulo: "Del puntaje a la probabilidad de spam",
      parrafos: [
        "Un modelo calcula para cada mail el puntaje z = −4 + 0,5 · links + 0,8 · palabras sospechosas, y lo pasa por la sigmoide.",
        "Un mail sin links ni palabras sospechosas tiene z = −4 y la sigmoide da 0,018: casi 2 % de chances de spam. Un mail con 2 links y 2 palabras tiene z = −1,4 y da 0,198. Uno con 4 links y 3 palabras tiene z = 0,4 y da 0,599. Uno con 10 links y 5 palabras tiene z = 5 y da 0,993.",
        "Fijate cómo un cambio de z entre −1,4 y 0,4 mueve la probabilidad 40 puntos, mientras que pasar de z = 5 a valores más altos casi no la mueve: ahí la curva ya está pegada al 1.",
      ],
    },
    errorComun: [
      "Un malentendido común es creer que la salida de la sigmoide es siempre una probabilidad confiable. La curva garantiza un número entre 0 y 1, pero no garantiza que «0,8» signifique que 8 de cada 10 casos así sean positivos. Esa correspondencia se llama calibración y vos la tenés que verificar con datos. Si vas a usar las probabilidades para decidir algo con plata de por medio, chequeá que estén calibradas.",
    ],
    formula: {
      expresion: "σ(z) = 1 / (1 + e^(−z))",
      simbolos: [
        ["z", "el puntaje de entrada, cualquier número real"],
        ["e", "el número de Euler, aproximadamente 2,718"],
        ["σ(z)", "la salida, siempre entre 0 y 1"],
      ],
      lectura: "La sigmoide de z es uno dividido por uno más e elevado a menos z.",
    },
    relacionados: ["regresion-logistica", "umbral", "probabilidad", "funcion-de-activacion", "logit", "calibracion"],
  },
};
