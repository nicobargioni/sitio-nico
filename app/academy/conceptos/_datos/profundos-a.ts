import type { Profundos } from "./tipos";

export const PROFUNDOS_A: Profundos<
  | "modelo"
  | "variable"
  | "target"
  | "etiqueta"
  | "entrenamiento"
  | "train-test"
  | "validacion-cruzada"
  | "hiperparametro"
  | "escalado"
  | "outlier"
  | "data-leakage"
  | "baseline"
  | "clasificacion"
> = {
  modelo: {
    descripcion:
      "Qué es un modelo en machine learning: una regla aprendida de los datos que estima lo que no sabés a partir de lo que sí sabés. Con ejemplo de alquileres.",
    queEs: [
      "Cuando mirás un departamento en alquiler y pensás «por los metros y el barrio, esto debería salir unos 400 mil pesos», estás usando un modelo que armaste en tu cabeza con años de ver avisos. Un modelo de machine learning (aprendizaje automático, la rama que enseña a la computadora a sacar reglas de los datos) hace lo mismo, pero con la regla escrita en números y aprendida de muchos casos.",
      "Con más precisión, un modelo es una función: recibe los datos que conocés de un caso (las variables) y devuelve una estimación del dato que te falta (el target). Esa función tiene una forma elegida de antemano, como una recta o un árbol de preguntas, y unos números internos, los parámetros, que se ajustan mirando ejemplos con la respuesta ya conocida.",
      "Por eso conviene separar dos cosas que en la charla se mezclan: la familia de modelos (regresión lineal, árbol de decisión, vecinos más cercanos) y el modelo entrenado, que es esa familia con sus parámetros ya fijados para tus datos. Dos personas pueden usar la misma familia y terminar con modelos distintos porque entrenaron con datos distintos. Cuando alguien te dice «usamos un modelo», la pregunta útil es cuál familia y entrenado con qué datos.",
    ],
    porQue: [
      "Entender que un modelo es una regla aprendida te ordena las expectativas. La regla resume lo que pasó en los datos que viste, así que funciona bien con casos parecidos a esos y puede fallar feo con casos que nunca aparecieron. Si entrenaste con alquileres de Córdoba capital, el modelo no sabe nada de Ushuaia.",
      "También te da el criterio para juzgarlo: un modelo vale por lo bien que estima casos nuevos, medido con datos que no usó para aprender. Lo lindo que se ve sobre los datos de práctica dice poco.",
    ],
    ejemplo: {
      titulo: "Una regla para estimar alquileres",
      parrafos: [
        "Supongamos que, mirando 300 avisos de una ciudad, el modelo aprende esta regla: alquiler mensual (en miles de pesos) = 100 + 6 × metros cuadrados. Los números 100 y 6 son sus parámetros: 100 es una base fija y 6 es cuánto suma cada metro cuadrado.",
        "Para un departamento de 50 m², la regla da 100 + 6 × 50 = 400 mil pesos. Si el aviso real pide 420 mil, el modelo se equivocó por 20 mil. Para uno de 80 m², estima 100 + 6 × 80 = 580 mil.",
        "Fijate que la regla ignora el barrio, el piso y si tiene balcón. Un modelo siempre simplifica: el trabajo consiste en elegir qué simplificación te da errores chicos en casos nuevos.",
      ],
    },
    errorComun: [
      "El error más frecuente es tratar al modelo como si supiera la verdad. El modelo repite los patrones de sus datos, incluidos los sesgos y los errores de carga. Si en los avisos de entrenamiento los departamentos con cochera estaban mal cargados, el modelo aprende ese error con total confianza.",
      "Para evitarlo, mirá siempre con qué datos se entrenó, en qué período y en qué lugar, y medí su error en casos que no vio. Esa medición es lo que te dice cuánto confiar.",
    ],
    formula: {
      expresion: "ŷ = f(x)",
      simbolos: [
        ["x", "los datos que conocés del caso (sus variables)"],
        ["f", "la regla aprendida, con sus parámetros ya ajustados"],
        ["ŷ", "la estimación que da el modelo (se lee «y sombrero»)"],
      ],
      lectura: "La estimación es lo que devuelve la regla cuando le das los datos del caso.",
    },
    relacionados: ["variable", "target", "parametro", "entrenamiento", "train-test", "regresion"],
  },

  variable: {
    descripcion:
      "Qué es una variable o feature en machine learning: cada columna de datos que el modelo usa para estimar. Cómo elegirlas y qué errores evitar con ellas.",
    queEs: [
      "Pensá en una planilla de departamentos: cada fila es un departamento y cada columna es un dato sobre él, como los metros cuadrados, la cantidad de ambientes o el barrio. Cada una de esas columnas es una variable. En inglés le dicen feature (rasgo o característica), y vas a ver las dos palabras usadas como sinónimos. En la jerga de las planillas, una fila es un caso u observación, y una variable es una de las cosas que medís o anotás de cada caso.",
      "Las variables son lo único que el modelo mira para hacer su estimación. Si un dato no está en ninguna columna, para el modelo no existe. Hay variables numéricas, como los metros cuadrados, y variables categóricas, como el barrio, que toman valores de una lista. Las categóricas casi siempre hay que traducirlas a números antes de entrenar, por ejemplo con una columna de sí o no por cada barrio.",
      "La columna que querés predecir, en cambio, no cuenta como variable de entrada: esa es el target. Separar bien qué columnas son entradas y cuál es la respuesta es el primer paso de cualquier proyecto. Si por descuido dejás el precio entre las entradas para predecir el precio, el modelo copia la respuesta y no aprende nada útil. Lo mismo pasa con columnas que son el precio disfrazado, como «precio por metro cuadrado».",
    ],
    porQue: [
      "Las variables ponen el techo de lo que un modelo puede lograr. Si querés predecir el alquiler y no tenés el barrio, ningún algoritmo, por sofisticado que sea, va a distinguir un departamento en Nueva Córdoba de uno en las afueras. Buena parte de la mejora real en un proyecto sale de conseguir o construir mejores variables, un trabajo que se llama ingeniería de variables.",
      "También definen qué vas a necesitar el día que uses el modelo: cada variable tiene que estar disponible en ese momento para cada caso nuevo.",
    ],
    ejemplo: {
      titulo: "Tres variables para 200 departamentos",
      parrafos: [
        "Tenés 200 departamentos con tres variables: metros cuadrados, ambientes y barrio. Eso da 200 × 3 = 600 datos de entrada, más 200 precios en la columna del target.",
        "El barrio tiene 4 valores posibles. Para que el modelo lo entienda, lo convertís en 4 columnas de sí o no (1 o 0): un departamento de Alberdi lleva 1 en la columna «Alberdi» y 0 en las otras tres. Ahora tenés 2 variables numéricas + 4 de barrio = 6 columnas de entrada.",
        "Si después agregás «distancia al centro en kilómetros», sumás una séptima columna. Vale la pena si el error del modelo en casos nuevos baja al incluirla.",
      ],
    },
    errorComun: [
      "Un error común es sumar todas las columnas disponibles pensando que más datos siempre ayudan. Columnas que no tienen relación con el target agregan ruido, y algunas pueden traer información del futuro, lo que se llama fuga de datos.",
      "Antes de incluir una variable, preguntate dos cosas: si tiene sentido que influya en lo que querés predecir, y si vas a tener ese dato en el momento de predecir. Si alguna respuesta es no, dejala afuera.",
    ],
    relacionados: ["target", "modelo", "escalado", "ingenieria-de-variables", "data-leakage", "maldicion-de-la-dimension"],
  },

  target: {
    descripcion:
      "Qué es el target u objetivo en machine learning: la columna que querés predecir. Cómo definirlo bien y por qué esa decisión cambia todo el modelo.",
    queEs: [
      "El target es la pregunta que le hacés al modelo, convertida en una columna. Si tenés una heladería y querés saber cuántos kilos vas a vender mañana, el target es «kilos vendidos en el día». En español también le dicen objetivo o variable respuesta. Todo lo demás que anotás del día, como la temperatura o si llovió, son las pistas; el target es lo que esas pistas intentan adivinar, y es lo que vas a comparar contra la realidad para saber si el modelo anda bien.",
      "En los datos de práctica el target ya viene completo: para cada día pasado sabés cuántos kilos vendiste. El modelo mira las variables de cada día, como la temperatura o si era feriado, y aprende a acercarse a ese número. Cuando lo uses con un día nuevo, el target es justo lo que falta y el modelo lo estima, para que vos decidas cuánto helado preparar.",
      "El tipo de target define el tipo de problema. Si es un número que puede tomar muchos valores, como kilos o pesos, es un problema de regresión. Si es una categoría de una lista fija, como «renueva» o «no renueva», es un problema de clasificación. Esa diferencia cambia qué familias de modelos podés usar y, sobre todo, con qué métricas vas a medir si el modelo anda bien: en regresión mirás cuánto se aleja la estimación del valor real, y en clasificación contás aciertos y errores.",
    ],
    porQue: [
      "Definir el target es la decisión de producto más importante de todo el proyecto, y muchas veces se toma al pasar. «Predecir ventas» puede significar ventas del día, de la semana, en pesos o en kilos, y cada versión lleva a datos, modelos y usos distintos. Un modelo excelente para el target equivocado no le sirve a nadie.",
    ],
    ejemplo: {
      titulo: "Kilos de helado según la temperatura",
      parrafos: [
        "Tenés 90 días de registro. Para cada uno anotaste la temperatura máxima y los kilos vendidos. Un día de 30 °C vendiste 61 kilos; uno de 20 °C, 42 kilos.",
        "El target es la columna de kilos. Si el modelo aprende la regla kilos ≈ 2 × temperatura, para mañana, con 25 °C de pronóstico, estima 2 × 25 = 50 kilos, y con eso decidís cuánto helado preparar.",
        "Si en cambio te interesa saber si vas a vender más de 50 kilos, el target pasa a ser una categoría (sí o no) y el problema se vuelve de clasificación, con las mismas variables de entrada.",
      ],
    },
    errorComun: [
      "El error más común es elegir un target fácil de medir en lugar del que de verdad importa. En un gimnasio, predecir «cuántas veces vino este mes» es cómodo, pero lo que el dueño necesita saber es si el cliente va a renovar la cuota.",
      "Para evitarlo, escribí antes de empezar qué decisión vas a tomar con la predicción. El target correcto es el que alimenta esa decisión de forma directa.",
    ],
    relacionados: ["variable", "etiqueta", "modelo", "regresion", "clasificacion", "aprendizaje-supervisado"],
  },

  etiqueta: {
    descripcion:
      "Qué es una etiqueta en machine learning: la respuesta correcta de cada caso de práctica. Cómo se consigue y qué pasa si está mal.",
    queEs: [
      "Cada vez que marcás un mail como spam en tu bandeja, le estás poniendo una etiqueta. La etiqueta es la respuesta correcta que acompaña a cada caso de los datos de práctica, y es lo que el modelo usa para aprender qué está bien y qué está mal. Sin etiquetas, el modelo vería un montón de mails sin saber cuáles son los molestos; con ellas, puede buscar qué palabras, remitentes o horarios aparecen más en los marcados como spam.",
      "Etiqueta y target están muy cerca: el target es la columna que querés predecir y la etiqueta es el valor concreto que esa columna tiene en cada caso. La palabra se usa sobre todo cuando la respuesta es una categoría, como «spam» o «no spam», «perro» o «gato». Cuando trabajás con datos que tienen etiqueta se habla de aprendizaje supervisado, porque las etiquetas funcionan como un supervisor que corrige.",
      "Muchas veces las etiquetas no vienen solas en los datos: alguien tiene que ponerlas a mano, revisando caso por caso. Ese trabajo cuesta tiempo y plata, y suele ser el cuello de botella de un proyecto. A veces las etiquetas salen gratis de la operación, como cuando un cliente efectivamente renueva o no la cuota del gimnasio. Otras veces hay que pagarle a gente para que revise miles de casos, y en ese caso te conviene escribir un criterio claro antes de empezar.",
    ],
    porQue: [
      "Un modelo nunca puede ser mejor que sus etiquetas. Si las personas que marcaron los mails no se ponían de acuerdo sobre qué cuenta como spam, el modelo hereda esa confusión. Revisar la calidad de las etiquetas suele mejorar más un modelo que cambiar de algoritmo.",
    ],
    ejemplo: {
      titulo: "Etiquetar mil mails",
      parrafos: [
        "Juntás 1.000 mails y una persona los etiqueta a mano. Tarda unos 5 segundos por mail: 1.000 × 5 = 5.000 segundos, unos 83 minutos de trabajo. Quedan 150 marcados como spam y 850 como no spam.",
        "Al revisar una muestra descubrís que 30 mails tenían la etiqueta equivocada. Eso es el 3% del total (30 de 1.000). Si tu modelo acierta el 97% contra esas etiquetas, puede que esté acertando más de lo que parece, o que haya aprendido justamente los errores.",
      ],
    },
    errorComun: [
      "El error frecuente es dar las etiquetas por buenas sin mirarlas. Las etiquetas vienen de personas o de sistemas que se equivocan, y a veces de reglas viejas que ya no representan lo que querés.",
      "Para evitarlo, sacá al azar 50 o 100 casos, revisalos vos y contá cuántos están mal. Si dos personas etiquetan los mismos casos y no coinciden en una parte grande, primero definí mejor el criterio y después entrená.",
    ],
    relacionados: ["target", "clasificacion", "aprendizaje-supervisado", "entrenamiento", "spam"],
  },

  entrenamiento: {
    descripcion:
      "Qué es el entrenamiento de un modelo: la etapa en que ajusta su regla mirando ejemplos con respuesta para equivocarse lo menos posible.",
    queEs: [
      "Entrenar un modelo se parece a afinar una guitarra de oído: tocás, escuchás cuánto le erraste y girás la clavija un poco hacia el lado correcto. Repetís hasta que suena bien, y cada vuelta te acerca un poco más. En el entrenamiento, el modelo prueba una regla, mide cuánto se equivoca contra las respuestas conocidas y ajusta sus números internos para equivocarse menos.",
      "Más preciso: entrenar es buscar los valores de los parámetros que hacen más chica una función de pérdida, que es un número que resume cuánto se equivoca el modelo en todos los casos de práctica. A veces esa búsqueda tiene una fórmula directa; otras veces se hace de a pasitos, con un método como el descenso de gradiente, que en cada paso mueve los parámetros hacia donde la pérdida baja.",
      "Durante el entrenamiento el modelo sólo ve los datos de train. Los datos de test quedan guardados aparte para tomarle examen al final. Esa separación es la que te permite confiar en lo que aprendió: si el modelo también viera el test mientras ajusta sus números, el examen dejaría de medir si generaliza a casos nuevos y pasaría a medir cuánto memorizó. Por eso el orden siempre es el mismo: primero partís los datos, después entrenás sólo con train.",
    ],
    porQue: [
      "Saber cómo se entrena te ayuda a leer los resultados. Que la pérdida baje durante el entrenamiento sólo dice que el modelo aprendió los datos de práctica. Si sigue bajando mientras el error en datos nuevos sube, el modelo está memorizando en lugar de aprender, lo que se llama sobreajuste.",
    ],
    ejemplo: {
      titulo: "Tres intentos para la regla de los helados",
      parrafos: [
        "Tenés tres días: a 20 °C vendiste 42 kilos, a 25 °C 49 kilos y a 30 °C 61 kilos. El modelo usa la regla kilos = w × temperatura y tiene que encontrar un buen valor para w.",
        "Primer intento, w = 1: estima 20, 25 y 30 kilos. Los errores son 22, 24 y 31, en promedio 25,7 kilos. Segundo intento, w = 1,5: estima 30; 37,5 y 45. Los errores bajan a 12; 11,5 y 16, en promedio 13,2.",
        "Tercer intento, w = 2: estima 40, 50 y 60. Los errores son 2, 1 y 1, en promedio 1,3 kilos. El entrenamiento se queda con un valor cercano a 2, porque es donde el error es más chico.",
      ],
    },
    errorComun: [
      "El error común es entrenar hasta que el error en los datos de práctica llegue casi a cero y celebrar. Un error de entrenamiento muy bajo puede significar que el modelo memorizó cada caso, ruido incluido.",
      "Para evitarlo, seguí en paralelo el error en datos que el modelo no usa para aprender. La señal que vale es esa: cuando deja de bajar, el entrenamiento ya dio lo que tenía para dar.",
    ],
    relacionados: ["funcion-de-perdida", "descenso-de-gradiente", "parametro", "train-test", "sobreajuste", "epoca"],
  },

  "train-test": {
    descripcion:
      "Qué es la división train y test: separar los datos en una parte para entrenar y otra para tomarle examen al modelo con casos que nunca vio.",
    queEs: [
      "Si un profesor toma en el examen exactamente los mismos ejercicios que resolvió en clase, un alumno que memorizó las respuestas se saca 10 sin entender nada. Para saber si aprendió de verdad, el examen tiene que traer ejercicios nuevos. La división en train y test aplica esa idea a los modelos. Un modelo con mucha capacidad puede aprenderse de memoria cada caso de práctica, ruido incluido, y sacar notas perfectas sobre ellos. La única forma de saber si además entendió el patrón general es preguntarle por casos que nunca vio.",
      "Antes de entrenar, partís los datos en dos: el conjunto de entrenamiento (train), con el que el modelo aprende, y el conjunto de prueba (test), que guardás bajo llave. Una proporción habitual es 80% para train y 20% para test. Los casos se reparten al azar, salvo que los datos tengan orden en el tiempo: ahí el test tienen que ser los casos más recientes.",
      "El error medido en test es tu mejor estimación de cuánto se va a equivocar el modelo con casos reales que todavía no existen. Para que esa estimación valga, el test tiene que parecerse a esos casos futuros: mismo tipo de clientes, misma región, mismo período o uno posterior. Si el test es mucho más fácil que la realidad, el número te va a dar una confianza que no corresponde.",
    ],
    porQue: [
      "Sin un test separado no tenés forma de distinguir un modelo que aprendió de uno que memorizó. La comparación entre el error en train y el error en test es además un diagnóstico: si los dos son altos, el modelo es demasiado simple; si train es bajo y test alto, se sobreajustó.",
    ],
    ejemplo: {
      titulo: "500 departamentos, 400 para aprender y 100 para el examen",
      parrafos: [
        "Tenés 500 departamentos con su precio. Separás al azar 400 para train (el 80%) y 100 para test (el 20%).",
        "Entrenás con los 400 y el modelo se equivoca en promedio 8 mil dólares sobre ellos. Después le pedís los precios de los 100 de test, que nunca vio, y el error promedio sube a 15 mil dólares.",
        "Esa diferencia de 7 mil dólares es la señal: el modelo se ajustó demasiado a los casos de práctica. El número que le contás a quien vaya a usarlo es el de test, 15 mil, porque es el que se parece a lo que va a pasar.",
      ],
    },
    errorComun: [
      "El error más común es mirar el test muchas veces mientras probás modelos y quedarte con el que mejor sale. Cada vistazo filtra un poco de información del examen a tus decisiones, y al final el test deja de ser un examen sorpresa.",
      "Para evitarlo, usá un tercer conjunto de validación (o validación cruzada sobre train) para elegir el modelo, y abrí el test una sola vez, al final.",
    ],
    relacionados: ["validacion-cruzada", "sobreajuste", "entrenamiento", "data-leakage", "validacion", "subajuste"],
  },

  "validacion-cruzada": {
    descripcion:
      "Qué es la validación cruzada: repetir el examen del modelo con distintos cortes de los datos y promediar, para no depender de la suerte de un solo corte.",
    queEs: [
      "Si evaluás a un alumno con un solo examen, el resultado depende un poco de qué temas le tocaron. Si le tomás cinco exámenes con temas distintos y promediás, tenés una idea más justa de lo que sabe. La validación cruzada hace eso con un modelo. Con un único corte en train y test, el número que obtenés depende de qué casos cayeron de cada lado, y otro corte al azar te podría dar un resultado bastante distinto. Repetir el examen con varios cortes y promediar reduce ese efecto de la suerte.",
      "La versión más usada se llama k-fold (k pliegues): partís los datos de entrenamiento en k pedazos del mismo tamaño, por ejemplo 5. Entrenás 5 veces: en cada vuelta, un pedazo distinto queda afuera como examen y los otros 4 sirven para entrenar. Al final tenés 5 resultados y los promediás. Todos los casos pasan una vez por el examen y cuatro veces por el entrenamiento.",
      "Además del promedio, mirás cuánto varían los resultados entre vueltas. Si van de 79% a 88%, sabés que un solo corte podía darte cualquiera de esos números. Esa dispersión es información valiosa: si dos modelos difieren por 1 punto en el promedio pero cada uno varía 9 puntos entre vueltas, la diferencia entre ellos probablemente sea ruido y no conviene sacar conclusiones de ella. El costo es tiempo, porque entrenás k veces en lugar de una.",
    ],
    porQue: [
      "Sirve sobre todo para elegir: entre dos modelos, o entre dos valores de un hiperparámetro, comparás sus promedios de validación cruzada sin tocar el test. Con pocos datos es todavía más útil, porque un solo corte de 20% puede dejar un examen demasiado chico y caprichoso.",
    ],
    ejemplo: {
      titulo: "Cinco exámenes para un clasificador de spam",
      parrafos: [
        "Tenés 1.000 mails etiquetados. Los partís en 5 pedazos de 200. En cada vuelta entrenás con 800 y medís la exactitud (el porcentaje de aciertos) sobre los 200 restantes.",
        "Las cinco exactitudes salen 82%, 88%, 79%, 85% y 86%. El promedio es (82 + 88 + 79 + 85 + 86) / 5 = 420 / 5 = 84%.",
        "Con un solo corte podrías haber reportado 79% y descartado un buen modelo, o 88% y prometido de más. El 84% junto con el rango de 79 a 88 te cuenta una historia más honesta.",
      ],
    },
    errorComun: [
      "Un error frecuente es preparar los datos con todo el conjunto antes de partirlo: por ejemplo, calcular el promedio para escalar usando los 1.000 mails. Así cada examen ya vio algo de los datos de entrenamiento, y viceversa, y el resultado sale inflado.",
      "Para evitarlo, todo lo que aprende de los datos (escalado, relleno de faltantes, selección de variables) se ajusta dentro de cada vuelta, sólo con los pedazos de entrenamiento de esa vuelta.",
    ],
    formula: {
      expresion: "VC = (1/k) · Σ puntajeᵢ",
      simbolos: [
        ["VC", "el resultado de la validación cruzada"],
        ["k", "la cantidad de pedazos (y de vueltas)"],
        ["puntajeᵢ", "el resultado del examen en la vuelta número i"],
        ["Σ", "suma de los puntajes de todas las vueltas"],
      ],
      lectura: "El resultado es el promedio de los puntajes de las k vueltas.",
    },
    relacionados: ["train-test", "hiperparametro", "sobreajuste", "leave-one-out", "data-leakage", "validacion"],
  },

  hiperparametro: {
    descripcion:
      "Qué es un hiperparámetro: una perilla del modelo que elegís vos antes de entrenar, en lugar de que la aprenda de los datos. Cómo elegirlo sin hacer trampa.",
    queEs: [
      "Cuando hacés pan, la cantidad de harina y agua la vas ajustando según cómo queda la masa, pero la temperatura del horno la elegís antes de meterlo. En un modelo pasa algo parecido: algunos números los aprende solo mirando los datos (los parámetros) y otros los fijás vos antes de empezar. Esos segundos son los hiperparámetros, y el modelo los usa tal cual se los diste durante todo el entrenamiento.",
      "Ejemplos típicos: en vecinos más cercanos (KNN, por k-nearest neighbors, un modelo que clasifica un caso mirando a los k casos más parecidos), cuántos vecinos mirar; en un árbol de decisión, cuántos niveles de preguntas puede tener; en el descenso de gradiente, el tamaño de cada paso, llamado tasa de aprendizaje. Ninguno de esos números sale del entrenamiento: el algoritmo los recibe ya fijados y trabaja con ellos. Si querés cambiarlos, tenés que volver a entrenar.",
      "Los hiperparámetros controlan cuánta libertad tiene el modelo para adaptarse a los datos. Con mucha libertad el modelo memoriza los datos de práctica, ruido incluido, y se sobreajusta; con muy poca se queda corto y no capta ni el patrón principal, lo que se llama subajuste. Buscar el hiperparámetro justo es buscar el punto medio entre esos dos extremos, y ese punto cambia de un conjunto de datos a otro, así que no hay un valor que sirva siempre.",
    ],
    porQue: [
      "El mismo algoritmo puede pasar de pésimo a muy bueno sólo cambiando un hiperparámetro. Elegirlos bien es parte del trabajo, y la forma correcta de hacerlo es probar varios valores y compararlos con datos que el modelo no usó para aprender, por ejemplo con validación cruzada.",
    ],
    ejemplo: {
      titulo: "Cuántos vecinos mirar",
      parrafos: [
        "Clasificás mails con KNN y probás tres valores de k. Con k = 1, el modelo acierta el 100% de los mails de entrenamiento, porque cada mail es su propio vecino más cercano, pero en validación acierta el 78%.",
        "Con k = 5, en validación acierta el 86%. Con k = 25 baja a 81%, porque al mirar tantos vecinos empieza a mezclar mails que no se parecen.",
        "Elegís k = 5, el que mejor rinde en validación. Recién ahí entrenás con todos los datos de train y medís una única vez en test.",
      ],
    },
    errorComun: [
      "El error común es elegir el hiperparámetro mirando el resultado en test. Si probás 20 valores y te quedás con el que mejor sale en test, ese número queda optimista: elegiste justo el que tuvo suerte con ese examen.",
      "Para evitarlo, elegí siempre con validación (un conjunto aparte o validación cruzada) y dejá el test para el final.",
    ],
    relacionados: ["parametro", "validacion-cruzada", "knn", "profundidad-maxima", "tasa-de-aprendizaje", "regularizacion"],
  },

  escalado: {
    descripcion:
      "Qué es escalar o estandarizar variables: llevarlas a una escala comparable, como el z-score, para que ninguna domine sólo por tener números más grandes.",
    queEs: [
      "Si comparás dos departamentos y uno tiene 20 metros cuadrados más mientras el otro tiene 2 ambientes más, ¿cuál diferencia es más grande? En números crudos, 20 le gana a 2, pero 20 metros es una diferencia moderada y 2 ambientes es enorme. El escalado corrige esa trampa de las unidades. La idea es expresar cada valor en relación con lo típico de su propia columna, de modo que «mucho» y «poco» signifiquen lo mismo para todas las variables, más allá de si se miden en metros, en ambientes o en pesos.",
      "La forma más común es la estandarización, que da el puntaje z (z-score): a cada valor le restás el promedio de su columna y lo dividís por la desviación estándar, que mide cuánto se alejan los valores del promedio en general. Después de estandarizar, cada columna tiene promedio 0 y desviación 1, y un valor de 2 significa «dos desviaciones por encima de lo típico», sea en metros o en ambientes.",
      "Otra opción es llevar cada columna al rango de 0 a 1 usando su mínimo y su máximo. Las dos cumplen la misma función: que las variables hablen en la misma escala. La versión de 0 a 1, llamada normalización mínimo-máximo, es fácil de leer pero muy sensible a valores extremos: un solo departamento de 900 metros aplasta a todos los demás cerca del cero. La estandarización aguanta un poco mejor esos casos, y por eso suele ser la opción por defecto.",
    ],
    porQue: [
      "Los modelos que miden distancias, como vecinos más cercanos o k-means, o que se entrenan con descenso de gradiente, son muy sensibles a la escala. Sin escalar, la variable con números más grandes decide casi sola quién se parece a quién. Los árboles de decisión, en cambio, no lo necesitan, porque sólo preguntan si un valor es mayor o menor que un corte.",
    ],
    ejemplo: {
      titulo: "Metros contra ambientes",
      parrafos: [
        "En tus datos, los metros cuadrados tienen promedio 70 y desviación 25; los ambientes, promedio 2,5 y desviación 1. Un departamento de 120 m² y 4 ambientes queda en z = (120 − 70) / 25 = 2 para los metros y z = (4 − 2,5) / 1 = 1,5 para los ambientes.",
        "Ahora tomá tres departamentos: A con 60 m² y 2 ambientes, B con 80 m² y 2 ambientes, C con 60 m² y 4 ambientes. Sin escalar, A está a 20 de B y a 2 de C, así que C parece el más parecido.",
        "Escalando, la distancia de A a B es 20 / 25 = 0,8 y la de A a C es 2 / 1 = 2. Ahora B es el más parecido, que es lo razonable: tener dos ambientes más cambia mucho más el departamento que 20 metros.",
      ],
    },
    errorComun: [
      "El error más común es calcular el promedio y la desviación con todos los datos, test incluido, antes de partirlos. Así el test le pasa información al entrenamiento, una forma sutil de fuga de datos.",
      "Para evitarlo, calculá el promedio y la desviación sólo con train y usá esos mismos dos números para transformar test y cualquier caso nuevo.",
    ],
    formula: {
      expresion: "z = (x − μ) / σ",
      simbolos: [
        ["x", "el valor original del caso"],
        ["μ", "el promedio de la columna, calculado con los datos de train (se lee «mu»)"],
        ["σ", "la desviación estándar de la columna, también de train (se lee «sigma»)"],
        ["z", "el valor estandarizado"],
      ],
      lectura: "El valor estandarizado es cuántas desviaciones se aleja el caso del promedio.",
    },
    relacionados: ["distancia", "knn", "descenso-de-gradiente", "desvio-estandar", "data-leakage", "k-means"],
  },

  outlier: {
    descripcion:
      "Qué es un outlier o valor atípico: un dato muy lejos del resto, por error de carga o por ser un caso raro. Cómo detectarlo y qué hacer con él en un modelo.",
    queEs: [
      "Si en un barrio todos los departamentos se publican alrededor de 100 mil dólares y aparece uno a 2 millones, ese dato te salta a la vista. Eso es un outlier, o valor atípico: un dato que queda muy lejos del resto. Con diez filas lo ves a ojo; con cien mil filas y treinta columnas no, y ahí necesitás reglas y gráficos que te los señalen, como un histograma por columna o un diagrama de puntos de dos variables a la vez.",
      "Puede tener dos orígenes muy distintos. A veces es un error: alguien cargó un cero de más o puso el precio en pesos en lugar de dólares. Otras veces es un caso real pero raro, como un penthouse con terraza propia. La diferencia importa, porque al error lo corregís o lo sacás, y al caso real tenés que decidir si tu modelo lo tiene que cubrir.",
      "Para detectarlos, una regla clásica usa el rango intercuartílico (RIC, la distancia entre el valor que deja abajo al 25% de los datos y el que deja abajo al 75%): marca como atípico lo que se aleja más de 1,5 veces el RIC de esa franja central. Esa regla tiene la ventaja de usar cuartiles, que casi no se mueven por culpa de los mismos valores extremos que querés encontrar. El 1,5 es una convención: sirve para revisar, y la decisión final sobre cada caso la tomás vos mirándolo.",
    ],
    porQue: [
      "Un solo outlier puede tirar de un modelo entero. Los modelos que minimizan el error al cuadrado, como la regresión lineal clásica, le dan muchísimo peso a los errores grandes, así que la recta se inclina para acercarse a ese único punto y empeora para todos los demás.",
    ],
    ejemplo: {
      titulo: "Nueve departamentos normales y uno raro",
      parrafos: [
        "Diez precios, en miles de dólares: 92, 95, 97, 98, 100, 101, 103, 104, 110 y 2.000. Los primeros nueve suman 900. Con el décimo, el total es 2.900 y el promedio da 290 mil dólares, un precio que no tiene ningún departamento del barrio.",
        "La mediana, el valor del medio, da 100,5 mil: el outlier casi no la mueve. El cuartil inferior es 97,25 y el superior 103,75, así que el RIC es 6,5.",
        "La regla marca como atípico lo que esté por debajo de 97,25 − 1,5 × 6,5 = 87,5 o por encima de 103,75 + 1,5 × 6,5 = 113,5. El de 2.000 queda muy afuera. Antes de borrarlo, revisás el aviso: si era un error de carga, lo corregís.",
      ],
    },
    errorComun: [
      "El error frecuente es borrar todos los outliers en automático. Si los casos raros son justo los que te interesan, como un fraude o una falla de una máquina, sacarlos deja al modelo ciego para lo importante.",
      "Para evitarlo, mirá cada atípico antes de decidir: corregí los errores, y si el caso es real, pensá si conviene un modelo menos sensible, como uno que use el error absoluto en lugar del cuadrado.",
    ],
    formula: {
      expresion: "atípico si x < Q1 − 1,5 · RIC  o  x > Q3 + 1,5 · RIC,  con RIC = Q3 − Q1",
      simbolos: [
        ["x", "el valor que estás revisando"],
        ["Q1", "el primer cuartil: deja por debajo al 25% de los datos"],
        ["Q3", "el tercer cuartil: deja por debajo al 75% de los datos"],
        ["RIC", "el rango intercuartílico, el ancho de la franja central"],
      ],
      lectura: "Un valor es atípico si se aleja de la franja central más de una vez y media el ancho de esa franja.",
    },
    relacionados: ["mediana", "media", "mse", "mae", "huber", "deteccion-de-anomalias"],
  },

  "data-leakage": {
    descripcion:
      "Qué es la fuga de datos (data leakage): cuando el modelo ve al entrenar información que no tendrá en la vida real. Parece excelente y después falla.",
    queEs: [
      "Imaginá un alumno que, sin querer, vio las respuestas del examen antes de rendir. Se saca 10, pero no sabe más que antes. La fuga de datos, en inglés data leakage, es eso mismo en un modelo: durante el entrenamiento le llega información que en la vida real no va a tener, y por eso sus resultados de prueba salen mejores de lo que va a rendir.",
      "Hay dos formas típicas. La primera es usar una variable que sólo existe después de lo que querés predecir, como la fecha de baja de un cliente para predecir si se va a dar de baja. La segunda es que el examen se contamine con el entrenamiento, por ejemplo cuando calculás el escalado con todos los datos o cuando el mismo cliente aparece en train y en test.",
      "En los dos casos el síntoma es el mismo: números de evaluación sospechosamente buenos. La causa de fondo también se repite: el armado de los datos no respetó el orden real en que llega la información. Para encontrarla tenés que pensar como el modelo el día que lo uses: qué sabés en ese momento exacto y qué todavía no pasó.",
    ],
    porQue: [
      "La fuga es peligrosa porque no da error ni avisa. El modelo parece listo para usar, alguien toma decisiones confiando en un 99% de aciertos y en producción rinde mucho peor. Encontrarla a tiempo te ahorra presentar un resultado que después se cae.",
    ],
    ejemplo: {
      titulo: "El gimnasio que predecía bajas perfectas",
      parrafos: [
        "Un gimnasio tiene 1.000 clientes y 200 se dieron de baja el año pasado. Armás un modelo para predecir quién se va a ir e incluís la columna «días desde la última visita», medida hoy.",
        "En test acierta el 99%. El problema es que, para los 200 que se fueron, esa columna cuenta los días desde que dejaron de venir, que es consecuencia de la baja. Con un cliente activo nunca vas a tener ese dato así.",
        "Rehacés la columna con lo que se sabía un mes antes de cada baja y el modelo baja a 74% de aciertos. Ese 74% es el número real, el que vas a ver cuando lo uses.",
      ],
    },
    errorComun: [
      "El error común es festejar un resultado demasiado bueno en lugar de sospechar de él. Cuando un modelo da cerca del 100% en un problema que las personas encuentran difícil, lo más probable es una fuga.",
      "Para evitarlo, revisá cada variable preguntando si la tendrías en el momento exacto de predecir, partí train y test antes de cualquier preparación, y si los datos tienen fechas, dejá en test los casos más recientes.",
    ],
    relacionados: ["train-test", "validacion-cruzada", "escalado", "variable", "sobreajuste"],
  },

  baseline: {
    descripcion:
      "Qué es un baseline en machine learning: la regla más simple contra la que comparás un modelo. Si no le gana con claridad, el modelo no vale la pena.",
    queEs: [
      "Antes de contratar a un pronosticador del clima, convendría ver si le gana a la regla «mañana va a hacer lo mismo que hoy». Esa regla tonta es un baseline: el punto de partida mínimo contra el que medís cualquier modelo. En español también le dicen línea de base o regla simple. Se calcula en minutos y no requiere entrenar nada.",
      "Los baselines típicos son muy fáciles. En regresión, predecir siempre el promedio de los datos de entrenamiento. En clasificación, predecir siempre la categoría más frecuente. En series de tiempo, repetir el último valor conocido. Ninguno de estos baselines mira las variables con inteligencia: sólo usan lo más obvio que tenés a mano. Justamente por eso son el piso: si un modelo que usa decenas de variables no supera a una regla que no usa ninguna, esas variables no le están aportando nada.",
      "Un número de evaluación suelto dice poco. Un 85% de aciertos puede ser excelente o pésimo según lo que logre la regla más simple con los mismos datos. Si la regla simple ya acierta el 50%, ese 85% es un gran salto; si acierta el 84%, el modelo agrega muy poco. El baseline le da contexto a cada métrica y te dice cuánto mejoró el modelo por haber aprendido algo de los datos.",
    ],
    porQue: [
      "El baseline te dice si el modelo aporta algo. Si un modelo complejo apenas le gana a «predecir el promedio», quizás no justifica el costo de construirlo, mantenerlo y explicarlo. También detecta errores: si el modelo pierde contra el baseline, casi seguro hay un problema en los datos o en el código.",
    ],
    ejemplo: {
      titulo: "El clasificador de spam que casi no aporta",
      parrafos: [
        "En 1.000 mails hay 150 de spam y 850 normales. La regla «ningún mail es spam» acierta 850 de 1.000: una exactitud (porcentaje de aciertos) del 85% sin aprender nada.",
        "Tu modelo logra 87%. Le gana al baseline por 2 puntos, que son 20 mails más bien clasificados de 1.000. Contado así, el resultado se ve mucho más modesto que un 87% suelto.",
        "Además, el baseline no detecta ni un solo spam. Por eso, junto con la exactitud, conviene mirar cuántos de los 150 spam encuentra el modelo.",
      ],
    },
    errorComun: [
      "El error más común es no calcular ningún baseline y reportar la métrica del modelo sola. Con datos desbalanceados, como fraudes o spam, eso lleva a celebrar números que cualquier regla trivial también alcanza.",
      "Para evitarlo, calculá el baseline antes de entrenar el primer modelo y ponelo al lado de cada resultado. Toma cinco minutos y te cambia la lectura de todo lo que sigue.",
    ],
    relacionados: ["exactitud", "clase-mayoritaria", "desbalance", "media", "precision", "recall"],
  },

  clasificacion: {
    descripcion:
      "Qué es la clasificación en machine learning: predecir a qué categoría pertenece un caso entre opciones fijas, como spam o no spam. Cómo funciona y se mide.",
    queEs: [
      "Cuando separás la ropa en blanca y de color antes de lavar, estás clasificando: mirás cada prenda y la mandás a una de dos pilas. En machine learning, la clasificación es predecir a qué categoría pertenece un caso, eligiendo entre una lista fija de opciones. El modelo mira las variables de un caso nuevo, como las palabras de un mail o el remitente, y decide en qué pila va. Para aprender a hacerlo necesita muchos ejemplos ya etiquetados con su categoría correcta.",
      "Si hay dos categorías, como «spam» o «no spam», es clasificación binaria, el caso más común. Si hay más, como clasificar un reclamo en «facturación», «técnico» o «envíos», es multiclase, y el modelo elige una sola de esas opciones por caso. La diferencia con la regresión está en el target: en regresión predecís un número que puede tomar muchos valores, y en clasificación, una etiqueta de la lista.",
      "Muchos clasificadores no dan la categoría de una: dan una probabilidad para cada una, y después un umbral decide. Con umbral 0,5, un mail con 0,92 de probabilidad de spam va a la carpeta de spam y uno con 0,30 queda en la bandeja. Esa probabilidad es útil por sí misma: te deja ordenar los casos del más dudoso al más seguro, mandar a revisión humana los que quedan cerca del umbral y mover el umbral según qué error te cueste más.",
    ],
    porQue: [
      "Saber que estás ante un problema de clasificación cambia cómo medís. El error promedio deja de tener sentido y pasás a contar aciertos y tipos de error con la matriz de confusión, porque mandar un mail importante a spam te cuesta mucho más que dejar pasar un spam. Elegir el umbral es elegir cuál de esos dos errores preferís cometer.",
    ],
    ejemplo: {
      titulo: "200 mails pasan por el filtro",
      parrafos: [
        "Llegan 200 mails: 30 son spam y 170 no. El clasificador marca como spam a 24 de los 30 spam y, por error, a 6 mails normales.",
        "Aciertos: 24 spam detectados más 164 normales que dejó pasar (170 − 6). Son 188 de 200, una exactitud del 94%.",
        "Los errores son de dos tipos: 6 spam que se colaron en la bandeja y 6 mails normales que terminaron en spam. Si uno de esos 6 era la factura de la luz, ese error te importa más, y podés subir el umbral para que el filtro marque spam sólo cuando está muy seguro.",
      ],
    },
    errorComun: [
      "El error común es medir un clasificador sólo con la exactitud. Si 95 de cada 100 mails son normales, un filtro que nunca marca nada acierta el 95% y no sirve para nada.",
      "Para evitarlo, mirá la matriz de confusión y métricas como la precisión (de lo que marcaste como spam, cuánto era spam) y el recall (de todo el spam, cuánto atrapaste).",
    ],
    relacionados: ["matriz-de-confusion", "umbral", "frontera-de-decision", "regresion", "exactitud", "etiqueta"],
  },
};
