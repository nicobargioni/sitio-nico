import type { Profundos } from "./tipos";

export const PROFUNDOS_D: Profundos<
  | "probabilidad"
  | "verosimilitud"
  | "distribucion-normal"
  | "correlacion"
  | "causalidad"
  | "teorema-de-bayes"
  | "clustering"
  | "distancia"
  | "vecino"
  | "centroide"
  | "arbol"
  | "ensamble"
  | "bootstrap"
> = {
  probabilidad: {
    descripcion:
      "La probabilidad es un número entre 0 y 1 que mide qué tan esperable es algo. Te explicamos cómo se calcula y por qué los modelos hablan en probabilidades.",
    queEs: [
      "Todos los días estimás probabilidades sin hacer cuentas. Si mirás el cielo y está todo gris, sacás el paraguas porque «seguro llueve». Si te llegan diez mails de un remitente desconocido y nueve resultaron ser publicidad, desconfiás del décimo. En los dos casos estás usando lo que ya viste para medir qué tan esperable es lo que viene. Nadie te garantiza el resultado, pero tenés una idea bastante clara de hacia dónde apostar.",
      "La probabilidad pone ese presentimiento en un número entre 0 y 1. El 0 quiere decir que algo no puede pasar y el 1 que pasa seguro. Un 0,3 quiere decir que, si repetís la situación muchas veces, eso ocurre en unas 30 de cada 100. También se puede escribir como porcentaje: 0,3 y 30% dicen lo mismo. Y si sumás las probabilidades de todas las cosas que pueden pasar en una situación, el total siempre da 1.",
      "La forma más directa de estimarla es contar: cuántas veces pasó lo que te interesa dividido cuántas veces tuviste la oportunidad de verlo. A eso se lo llama frecuencia relativa. Con pocos casos el número baila bastante; con muchos casos se estabiliza y se acerca a la probabilidad real. Si tirás una moneda 10 veces podés sacar 7 caras; si la tirás 10.000 veces, la proporción de caras va a quedar muy cerca de la mitad.",
    ],
    porQue: [
      "Muchos modelos de machine learning devuelven una probabilidad en lugar de una respuesta cerrada. Un filtro de spam te dice «0,92 de que sea spam», y después alguien decide a partir de qué número se manda a la carpeta de basura. Ese número de corte se llama umbral, y elegirlo bien depende de entender qué significa un 0,92 y qué significa un 0,55.",
      "Leer las salidas como probabilidades también te protege de la falsa certeza. Un 0,7 de que un cliente renueve deja 3 de cada 10 casos parecidos que no renuevan. Si tomás decisiones caras sobre ese número, conviene que las tomes sabiendo cuántas veces vas a errar.",
    ],
    ejemplo: {
      titulo: "Alfajores en un kiosco",
      parrafos: [
        "Un kiosco registra 400 ventas en una semana y en 100 de ellas el cliente se lleva un alfajor. La probabilidad de que la próxima venta incluya un alfajor es 100 / 400 = 0,25, o sea 25%. La probabilidad de que no lo incluya es lo que falta para llegar a 1: 1 − 0,25 = 0,75.",
        "Si los clientes eligen sin influirse entre sí, la probabilidad de que los dos próximos compren alfajor es 0,25 · 0,25 = 0,0625: pasa en unas 6 de cada 100 parejas de ventas seguidas. Esa multiplicación vale sólo cuando un hecho no cambia las chances del otro, algo que los estadísticos llaman independencia.",
      ],
    },
    errorComun: [
      "El error más frecuente es creer que una probabilidad promete algo sobre el caso puntual. Si un modelo le da 0,8 a un mail y el mail resulta legítimo, el modelo puede haber hecho bien su trabajo, porque lo que afirmó es que de cada 10 mails así, unos 2 son legítimos. Para juzgar si las probabilidades son buenas tenés que mirar muchos casos juntos y chequear que, de los mails con 0,8, de verdad sea spam cerca del 80%. A ese chequeo se lo llama calibración.",
    ],
    formula: {
      expresion: "P(A) ≈ casos en que pasó A / casos observados",
      simbolos: [
        ["P(A)", "probabilidad de que ocurra el hecho A"],
        ["casos en que pasó A", "cuántas veces viste ocurrir A"],
        ["casos observados", "cuántas veces tuviste la oportunidad de verlo"],
      ],
      lectura: "La probabilidad de A se estima contando cuántas veces pasó A y dividiendo por todas las veces que podría haber pasado.",
    },
    relacionados: ["probabilidad-condicional", "teorema-de-bayes", "umbral", "calibracion", "independencia", "verosimilitud"],
  },

  verosimilitud: {
    descripcion:
      "La verosimilitud mide qué tan creíbles son tus datos si una explicación fuera la correcta. Es la base para elegir los parámetros de muchos modelos.",
    queEs: [
      "Imaginá que un amigo tira una moneda 10 veces y salen 9 caras. Enseguida sospechás que la moneda está cargada. Lo que hiciste fue preguntarte: si la moneda fuera pareja, ¿qué tan raro sería ver esto? Y si estuviera cargada hacia cara, ¿qué tan raro sería? La explicación que hace menos raro lo que viste te resulta más creíble, aunque nadie te haya mostrado la moneda por dentro.",
      "La verosimilitud es ese número. Tomás los datos como fijos, porque ya pasaron, y probás distintas explicaciones. Para cada una calculás la probabilidad de haber obtenido exactamente esos datos si esa explicación fuera cierta. La explicación suele venir dada por un parámetro, que es una perilla del modelo; en la moneda, la perilla es la chance de cara en cada tiro.",
      "Cuando elegís el valor de la perilla que hace más verosímiles tus datos, estás usando el método de máxima verosimilitud. Así se entrenan la regresión logística, las mezclas gaussianas y muchos otros modelos: buscan los parámetros con los que los datos observados resultan lo menos sorprendentes posible. Como multiplicar muchas probabilidades chicas da números minúsculos, en la práctica los programas trabajan con el logaritmo de la verosimilitud, que convierte esas multiplicaciones en sumas.",
    ],
    porQue: [
      "La verosimilitud te da un criterio para comparar explicaciones con los mismos datos. Sin ella, elegir los parámetros de un modelo sería cuestión de gusto. Con ella tenés una pregunta concreta: ¿con qué valores mis datos dejan de parecer una casualidad rara?",
      "Además, muchas funciones de pérdida que ves en machine learning, como la pérdida logística, son la verosimilitud dada vuelta y pasada por un logaritmo. Entender la verosimilitud te explica de dónde salen esas fórmulas en lugar de tomarlas como recetas.",
    ],
    ejemplo: {
      titulo: "Nueve caras en diez tiros",
      parrafos: [
        "Si la moneda es pareja (chance de cara 0,5), la probabilidad de sacar exactamente 9 caras en 10 tiros es 10 · 0,5¹⁰ ≈ 0,0098: menos de 1 en 100. El 10 adelante cuenta las 10 posiciones distintas en las que puede caer la única ceca.",
        "Si la moneda tiene chance de cara 0,9, la misma cuenta da 10 · 0,9⁹ · 0,1 ≈ 0,387. Con los mismos datos, la explicación «cargada al 0,9» es unas 40 veces más verosímil que «pareja». Si probás todos los valores entre 0 y 1, el máximo cae justo en 0,9, que es la proporción de caras que viste.",
      ],
    },
    errorComun: [
      "El error típico es leer la verosimilitud como la probabilidad de que la explicación sea cierta. Que la verosimilitud de «cargada al 0,9» sea 0,387 no quiere decir que haya un 38,7% de chances de que la moneda esté cargada. Ese 0,387 mide la probabilidad de los datos suponiendo la explicación. Para dar vuelta la pregunta y hablar de qué tan probable es la explicación necesitás el teorema de Bayes y una creencia previa. Por eso, además, las verosimilitudes de todas las explicaciones no tienen por qué sumar 1.",
    ],
    formula: {
      expresion: "L(θ) = P(datos | θ) = P(x₁ | θ) · P(x₂ | θ) · … · P(xₙ | θ)",
      simbolos: [
        ["L(θ)", "verosimilitud del parámetro θ"],
        ["θ", "el parámetro que estás probando (en la moneda, la chance de cara)"],
        ["P(datos | θ)", "probabilidad de los datos observados si θ fuera el valor correcto"],
        ["x₁ … xₙ", "cada uno de los n datos, que se suponen independientes"],
      ],
      lectura: "La verosimilitud de un valor del parámetro es la probabilidad de haber visto todos tus datos si ese valor fuera el verdadero, multiplicando la de cada dato.",
    },
    relacionados: ["maxima-verosimilitud", "log-verosimilitud", "probabilidad", "teorema-de-bayes", "parametro", "log-loss"],
  },

  "distribucion-normal": {
    descripcion:
      "La distribución normal es la campana que aparece cuando los valores se juntan cerca del promedio. Aprendé a leerla y cuándo tus datos no la siguen.",
    queEs: [
      "Si medís la altura de mil adultos y hacés un gráfico de barras con cuántos caen en cada rango, aparece una forma conocida: muchos cerca del promedio, cada vez menos a medida que te alejás, y la caída es parecida para arriba y para abajo. Esa forma de campana es la distribución normal, también llamada gaussiana por el matemático Carl Friedrich Gauss.",
      "Dos números la describen por completo. La media, que es el promedio, marca dónde está el centro de la campana. El desvío estándar mide qué tan desparramados están los valores alrededor de ese centro: con un desvío chico la campana es angosta y alta, con uno grande es ancha y baja. Si conocés esos dos números, podés dibujar la campana entera sin mirar un solo dato más.",
      "Con esos dos números sabés cuántos casos esperar en cada zona. Alrededor del 68% de los valores cae a menos de un desvío de la media, cerca del 95% a menos de dos desvíos y casi el 99,7% a menos de tres. Aparece seguido en la naturaleza porque surge cuando muchos factores chicos e independientes se suman: la altura depende de muchos genes, de la alimentación y de otras cosas, y cada una empuja un poquito para arriba o para abajo.",
    ],
    porQue: [
      "Varios modelos suponen que algo sigue una normal. Naive Bayes gaussiano asume que cada variable tiene forma de campana dentro de cada clase, y la regresión lineal clásica asume que los errores también. Si tus datos están muy lejos de esa forma, las probabilidades que devuelven esos modelos pueden quedar muy desajustadas.",
      "La normal también te da una vara para decidir qué es raro. Un valor que queda a más de tres desvíos de la media aparece muy pocas veces, y suele valer la pena revisarlo como posible outlier o error de carga.",
    ],
    ejemplo: {
      titulo: "Alturas de mil adultos",
      parrafos: [
        "Supongamos que la altura de los adultos de una ciudad sigue una normal con media 170 cm y desvío 10 cm. Entre 160 y 180 cm vas a encontrar a unas 683 personas de cada mil. Entre 150 y 190 cm, a unas 954.",
        "¿Cuántos miden más de 195 cm? Esa altura está 25 cm por encima de la media, o sea 2,5 desvíos. La campana deja por encima de ese punto apenas el 0,6% de los casos: unas 6 personas de cada mil.",
      ],
    },
    errorComun: [
      "El error más común es suponer que todo tiene forma de campana. Los alquileres de una ciudad, los ingresos o la cantidad de compras por cliente suelen tener muchos valores bajos y una cola larga de valores altos, sin simetría. Si les aplicás las reglas del 68% y el 95%, vas a subestimar cuántos casos extremos hay. Antes de suponer normalidad, hacé un histograma, que es un gráfico de barras con cuántos casos caen en cada rango, y mirá si la forma se parece de verdad a una campana.",
    ],
    formula: {
      expresion: "f(x) = (1 / (σ · √(2π))) · e^(−(x − μ)² / (2σ²))",
      simbolos: [
        ["f(x)", "altura de la campana en el valor x (qué tan densos son los casos ahí)"],
        ["μ", "la media, el centro de la campana"],
        ["σ", "el desvío estándar, qué tan ancha es"],
        ["e, π", "constantes matemáticas: e ≈ 2,718 y π ≈ 3,1416"],
      ],
      lectura: "La campana es más alta en la media y baja rápido a medida que x se aleja, con una caída que depende de cuántos desvíos estás del centro.",
    },
    relacionados: ["media", "desvio-estandar", "gaussiana", "histograma", "naive-bayes-gaussiano", "outlier"],
  },

  correlacion: {
    descripcion:
      "La correlación mide qué tan juntas se mueven dos variables, de −1 a 1. Te mostramos cómo leerla, cómo se calcula y qué cosas no puede ver.",
    queEs: [
      "En verano un heladero vende más los días de calor y menos los días frescos. Sin hacer cuentas notás que la temperatura y los kilos vendidos suben y bajan juntos. La correlación pone ese «se mueven juntos» en un número, y te deja comparar qué tan fuerte es la relación entre distintos pares de variables. Así podés decir, por ejemplo, que las ventas siguen a la temperatura más de cerca que a la cantidad de turistas.",
      "El número más usado es el coeficiente de correlación de Pearson, que va de −1 a 1. Cerca de 1, cuando una variable sube la otra también, y los puntos quedan casi sobre una recta que sube. Cerca de −1, cuando una sube la otra baja. Cerca de 0, los puntos no siguen ninguna recta. El signo te dice la dirección de la relación y el tamaño del número, qué tan apretados quedan los puntos alrededor de esa recta.",
      "La cuenta compara cada valor con su promedio. Si en los mismos días las dos variables quedan por encima de su promedio, o las dos por debajo, suman a favor. Si una queda arriba y la otra abajo, restan. Al final se divide por el tamaño de las variaciones, así el resultado no depende de las unidades: da lo mismo medir en grados o en kilos.",
    ],
    porQue: [
      "La correlación es una de las primeras cosas que mirás al explorar datos. Te ayuda a ver qué variables pueden servir para predecir otra y cuáles repiten información: si dos variables tienen correlación 0,98, meter las dos en un modelo lineal casi no agrega nada y puede volver inestables sus pesos.",
    ],
    ejemplo: {
      titulo: "Temperatura y kilos de helado",
      parrafos: [
        "Un heladero anota cinco días: a 20 °C vendió 30 kg, a 24 °C 42 kg, a 28 °C 50 kg, a 30 °C 60 kg y a 33 °C 68 kg. El promedio de temperatura es 27 °C y el de kilos es 50 kg. Los días más calurosos que el promedio también vendieron más que el promedio, y lo mismo pasa al revés.",
        "Si hacés la cuenta de Pearson, la correlación da 0,99: los cinco puntos quedan casi sobre una recta que sube. Ahora compará con otro caso: valores x de −2, −1, 0, 1 y 2, y como y el cuadrado de cada uno (4, 1, 0, 1, 4). Ahí y depende por completo de x, y sin embargo la correlación da exactamente 0.",
      ],
    },
    errorComun: [
      "El segundo ejemplo muestra el error más frecuente: leer una correlación cercana a 0 como «no hay relación». Pearson sólo mide relaciones en línea recta; una curva en forma de U puede dar 0 aunque una variable dependa totalmente de la otra. Antes de descartar una variable, graficá los puntos. Y el error hermano es el opuesto: una correlación alta no te dice que una variable cause la otra.",
    ],
    formula: {
      expresion: "r = Σ (xᵢ − x̄)(yᵢ − ȳ) / √( Σ (xᵢ − x̄)² · Σ (yᵢ − ȳ)² )",
      simbolos: [
        ["r", "coeficiente de correlación de Pearson, entre −1 y 1"],
        ["xᵢ, yᵢ", "los valores de las dos variables en el caso i"],
        ["x̄, ȳ", "el promedio de cada variable"],
        ["Σ", "suma sobre todos los casos"],
      ],
      lectura: "Sumás cuánto se alejan juntas las dos variables de sus promedios y dividís por cuánto varía cada una por su cuenta.",
    },
    relacionados: ["causalidad", "covarianza", "variable", "mapa-de-calor", "regresion", "variable-de-confusion"],
  },

  causalidad: {
    descripcion:
      "La causalidad es cuando cambiar una cosa provoca el cambio de otra. Entendé por qué una correlación no alcanza y cómo un experimento lo resuelve.",
    queEs: [
      "Si apretás el interruptor, se prende la luz. Si lo apagás, se apaga. Ahí no tenés dudas de que una cosa provoca la otra, porque podés intervenir y ver el efecto. La causalidad es justamente eso: que al cambiar una variable, la otra cambie como consecuencia, y no por casualidad o por otra razón. Si alguien mueve la primera y deja todo lo demás igual, la segunda responde.",
      "En los datos del día a día rara vez podés apretar el interruptor. Ves que dos cosas aparecen juntas y te tienta pensar que una causa la otra. Las ventas de helado y los golpes de calor suben juntos, pero lo que empuja a los dos es la temperatura. A ese tercer factor que mueve a los dos se lo llama variable de confusión.",
      "La forma más limpia de medir un efecto causal es un experimento aleatorio. Sorteás quién recibe el cambio y quién no. Como el sorteo no mira ninguna característica de las personas, los dos grupos quedan parecidos en todo lo demás, y la diferencia que aparece al final la explica el cambio. Así se prueban los medicamentos, y así prueban las empresas dos versiones de una página web para ver cuál vende más.",
    ],
    porQue: [
      "Un modelo predictivo aprende qué cosas aparecen juntas, y eso alcanza para predecir. Pero si vas a usar sus resultados para decidir una acción, como bajar un precio o lanzar una promoción, necesitás saber qué pasa cuando intervenís. Si confundís asociación con causa, podés invertir plata en algo que no mueve nada.",
    ],
    ejemplo: {
      titulo: "Spinning y renovaciones en un gimnasio",
      parrafos: [
        "Un gimnasio mira sus datos: de los socios que toman clases de spinning, el 80% renueva la cuota; de los que no, el 50%. La diferencia es de 30 puntos y la tentación es regalar clases de spinning a todos. El problema es que los que eligen spinning ya venían más seguido y estaban más enganchados con el gimnasio.",
        "Para separar las cosas, el gimnasio sortea 400 socios que nunca habían ido a spinning: a 200 les regala un mes de clases y a los otros 200 no. Al mes siguiente renueva el 62% del primer grupo y el 55% del segundo. El efecto causal de las clases es de unos 7 puntos: existe, pero es cuatro veces más chico que lo que mostraba la comparación inicial.",
      ],
    },
    errorComun: [
      "El error más común es leer la importancia de una variable en un modelo como si fuera una causa. Si un random forest dice que «cantidad de visitas a la página de precios» es lo que más pesa para predecir una compra, no quiere decir que mandar gente a esa página vaya a generar compras: quizás los que ya decidieron comprar son los que la visitan. Antes de convertir un hallazgo en una acción, preguntate qué otra cosa podría estar moviendo a las dos variables y, si podés, probalo con un experimento.",
    ],
    relacionados: ["correlacion", "variable-de-confusion", "importancia-permutacion", "importancia-mdi", "modelo"],
  },

  "teorema-de-bayes": {
    descripcion:
      "El teorema de Bayes da vuelta una probabilidad condicional y actualiza lo que creés con evidencia nueva. Explicado con un filtro de spam y números.",
    queEs: [
      "Te llega un mail que dice «gratis» en el asunto. Sabés que los mails de spam usan mucho esa palabra. ¿Cuánto tenés que sospechar? Lo que conocés es qué tan seguido aparece «gratis» en el spam, y lo que querés saber es lo inverso: qué tan probable es que el mail sea spam si dice «gratis». El teorema de Bayes es la regla para pasar de una pregunta a la otra.",
      "La idea es actualizar una creencia. Arrancás con lo que creías antes de mirar el mail: qué parte de tus mails son spam. A eso se lo llama probabilidad a priori. Después mirás la evidencia, la palabra, y te preguntás qué tan típica es en el spam comparada con los mails normales. Combinando las dos cosas llegás a la probabilidad a posteriori, la creencia actualizada.",
      "Todo esto usa probabilidades condicionales, que se escriben con una barra vertical: P(palabra | spam) se lee «probabilidad de la palabra dado que el mail es spam». Lo que está a la izquierda de la barra es lo que querés medir y lo que está a la derecha es lo que ya sabés que pasó. P(palabra | spam) y P(spam | palabra) suenan parecido, pero pueden ser números muy distintos. El teorema dice cómo dar vuelta esa barra sin equivocarte.",
    ],
    porQue: [
      "Es el corazón de Naive Bayes, uno de los clasificadores más simples y rápidos para texto. Y más allá de los modelos, te protege de un error de razonamiento muy común: quedarte con la evidencia y olvidarte de qué tan frecuente era el caso desde el principio.",
    ],
    ejemplo: {
      titulo: "Mil mails y la palabra «gratis»",
      parrafos: [
        "Pensalo con 1000 mails. 300 son spam y 700 son normales. La palabra «gratis» aparece en el 60% del spam, o sea en 180 mails, y en el 5% de los normales, o sea en 35. En total, 215 mails dicen «gratis».",
        "Si te llega uno de esos 215, ¿qué chance hay de que sea spam? 180 de 215, es decir 0,837: casi 84%. Con la fórmula da lo mismo: 0,6 · 0,3 / 0,215 = 0,18 / 0,215 ≈ 0,837. Antes de mirar el asunto sospechabas 30%; después de ver la palabra, sospechás 84%.",
      ],
    },
    errorComun: [
      "El error clásico se llama olvidar la tasa base, que es qué tan frecuente es el caso antes de mirar la evidencia. Imaginá una enfermedad que tiene 1 de cada 100 personas y un análisis que la detecta en el 90% de los enfermos pero también da positivo en el 9% de los sanos. Si te da positivo, mucha gente piensa que la chance de estar enfermo es 90%. Con Bayes: 0,9 · 0,01 / (0,9 · 0,01 + 0,09 · 0,99) ≈ 0,09. Un 9%, porque los sanos son tantos que sus falsos positivos superan a los enfermos detectados.",
    ],
    formula: {
      expresion: "P(A | B) = P(B | A) · P(A) / P(B)",
      simbolos: [
        ["P(A | B)", "probabilidad a posteriori: de A después de ver B (spam dado «gratis»)"],
        ["P(B | A)", "qué tan típica es la evidencia B cuando pasa A («gratis» dado spam)"],
        ["P(A)", "probabilidad a priori: de A antes de mirar la evidencia"],
        ["P(B)", "probabilidad total de ver la evidencia B, en cualquier caso"],
      ],
      lectura: "Lo que creés después de ver la evidencia es lo que creías antes, multiplicado por qué tan típica es esa evidencia en tu hipótesis y dividido por qué tan común es la evidencia en general.",
    },
    relacionados: ["probabilidad-condicional", "probabilidad-a-priori", "probabilidad-a-posteriori", "tasa-base", "naive-bayes-multinomial", "verosimilitud"],
  },

  clustering: {
    descripcion:
      "El clustering arma grupos de casos parecidos sin una respuesta correcta de antemano. Te contamos cómo funciona, para qué sirve y sus trampas comunes.",
    queEs: [
      "Si volcás sobre una mesa una caja de botones mezclados, en un rato los separás en montoncitos: los chicos negros, los grandes de madera, los dorados. Nadie te dijo qué grupos armar; los armaste mirando qué se parece a qué: el color, el tamaño, el material. El clustering, o agrupamiento, hace eso con datos: junta casos parecidos entre sí y separa los distintos.",
      "Pertenece al aprendizaje no supervisado, que es la parte de machine learning en la que los datos no traen una respuesta correcta para copiar. En una clasificación tenés mails marcados como spam o no spam; en el clustering tenés clientes sin ninguna etiqueta y querés descubrir qué tipos de clientes hay. Nadie puede decirte si el resultado es correcto; lo evaluás según si los grupos son claros y útiles.",
      "Para saber qué es «parecido», el algoritmo necesita una distancia entre casos. K-means arma k grupos alrededor de centros promedio. DBSCAN busca zonas densas de puntos y deja afuera los aislados. El clustering jerárquico va uniendo los grupos más cercanos de a pares y te muestra el árbol completo de uniones. Cada método entiende «grupo» de una forma un poco distinta, y por eso con los mismos datos pueden dar resultados diferentes.",
    ],
    porQue: [
      "Te sirve para ordenar datos que todavía no entendés: segmentar clientes, agrupar productos que se compran parecido o detectar casos que no encajan en ningún grupo. Muchas veces es el primer paso antes de cualquier modelo predictivo, porque te muestra qué estructura tienen los datos y te ayuda a hacer mejores preguntas.",
    ],
    ejemplo: {
      titulo: "Dos tipos de socios en un gimnasio",
      parrafos: [
        "Un gimnasio anota de seis socios cuántas veces van por mes y a cuántas clases grupales asisten. Tres de ellos dan (4 visitas, 0 clases), (5, 1) y (3, 2). Los otros tres dan (16, 10), (18, 12) y (17, 11).",
        "K-means con dos grupos los separa en esos dos tríos. El centro del primero es (4, 1) y el del segundo es (17, 11). El gimnasio puede leerlos como «socios ocasionales que entrenan solos» y «socios fieles de las clases», y mandar a cada grupo un mensaje distinto: a los primeros, una clase de prueba; a los segundos, un pase con más horarios.",
      ],
    },
    errorComun: [
      "El error más común es creer que los grupos que devuelve el algoritmo existen en la realidad. K-means siempre te devuelve los k grupos que le pidas, aunque los datos sean una nube pareja sin ninguna estructura. Antes de ponerles nombre, revisá si están bien separados con medidas como la silueta, probá con distintas cantidades de grupos y fijate si los grupos tienen sentido para alguien que conoce el negocio. Y escalá las variables: si una se mide en pesos y otra en visitas, la de pesos decide sola los grupos.",
    ],
    relacionados: ["k-means", "dbscan", "clustering-jerarquico", "distancia", "centroide", "silueta"],
  },

  distancia: {
    descripcion:
      "La distancia mide qué tan distintos son dos casos según sus variables. Conocé la euclídea y la Manhattan y por qué escalar los datos cambia todo.",
    queEs: [
      "Si te preguntan qué tan lejos está la plaza, podés contestar en línea recta, como vuela un pájaro, o en cuadras, como camina una persona por una ciudad cuadriculada. Las dos respuestas son distancias válidas y miden cosas un poco distintas. En machine learning pasa lo mismo: una distancia es un número que dice qué tan distintos son dos casos, y cuanto más chico, más se parecen.",
      "Cada caso se piensa como un punto, con una coordenada por variable. Un departamento de 50 m² y 2 ambientes es el punto (50, 2). La distancia euclídea es la de la regla: restás coordenada por coordenada, elevás cada diferencia al cuadrado, sumás y sacás raíz, como en el teorema de Pitágoras. Con dos variables es la distancia que medirías con una regla sobre el gráfico; con diez variables la cuenta es la misma, aunque ya no la puedas dibujar.",
      "La distancia Manhattan, que toma el nombre de las calles en cuadrícula de esa zona de Nueva York, suma las diferencias sin elevarlas al cuadrado, como un taxi que sólo puede ir por las calles. Castiga menos las diferencias grandes en una sola variable, y por eso a veces aguanta mejor los valores extremos. Una diferencia de 10 en una sola variable pesa 10 en Manhattan, mientras que en la euclídea, al elevarse al cuadrado, pasa a pesar 100 dentro de la suma.",
    ],
    porQue: [
      "Varios algoritmos dependen por completo de la distancia: vecinos más cercanos decide mirando los casos más cercanos, k-means asigna cada punto al centro más cercano y DBSCAN busca puntos con vecinos cerca. Si la distancia no refleja lo que vos entendés por «parecido», esos modelos se equivocan aunque el código esté perfecto.",
    ],
    ejemplo: {
      titulo: "Cuadras, regla y departamentos",
      parrafos: [
        "De la esquina (1, 1) a la (4, 5) te movés 3 cuadras en una dirección y 4 en la otra. En línea recta hay √(3² + 4²) = √25 = 5. Caminando por las calles hay 3 + 4 = 7 cuadras.",
        "Ahora tres departamentos: A tiene 50 m² y 2 ambientes, B tiene 52 m² y 4 ambientes, C tiene 60 m² y 2 ambientes. Con la distancia euclídea en las unidades originales, A queda a √(2² + 2²) ≈ 2,83 de B y a 10 de C: B parece el más parecido aunque tiene el doble de ambientes. Si escalás cada variable dividiendo por su desvío típico (10 m² para la superficie, 1 ambiente para los ambientes), A queda a √(0,2² + 2²) ≈ 2,01 de B y a 1 de C. El más parecido pasa a ser C.",
      ],
    },
    errorComun: [
      "El error más frecuente es calcular distancias sin escalar las variables. La que se mide en números grandes, como metros cuadrados o pesos, domina la cuenta y las demás casi no cuentan. Antes de usar cualquier algoritmo basado en distancias, llevá todas las variables a una escala comparable, por ejemplo restando su promedio y dividiendo por su desvío estándar. Ese paso se llama escalado o estandarización.",
    ],
    formula: {
      expresion: "Euclídea: d = √( Σ (aᵢ − bᵢ)² )   ·   Manhattan: d = Σ |aᵢ − bᵢ|",
      simbolos: [
        ["d", "la distancia entre los casos a y b"],
        ["aᵢ, bᵢ", "el valor de la variable i en cada caso"],
        ["Σ", "suma sobre todas las variables"],
        ["| |", "valor absoluto: la diferencia sin signo"],
      ],
      lectura: "La euclídea suma las diferencias al cuadrado y saca raíz; la Manhattan suma las diferencias tal cual, sin signo.",
    },
    relacionados: ["distancia-euclidea", "distancia-manhattan", "escalado", "vecino", "k-means", "maldicion-de-la-dimension"],
  },

  vecino: {
    descripcion:
      "El vecino más cercano es el caso conocido que más se parece al que querés predecir. Así funciona KNN, cómo se elige k y qué errores evitar al usarlo.",
    queEs: [
      "Cuando querés saber cuánto pedir por tu departamento, mirás cuánto se vendieron los más parecidos de tu barrio. Esa es la idea entera: para un caso nuevo, buscás entre los casos que ya conocés el que más se le parece y usás su respuesta. Ese caso es el vecino más cercano. «Más parecido» quiere decir a menor distancia, contando todas las variables que describen a cada caso: superficie, ambientes, antigüedad, barrio.",
      "El algoritmo que generaliza esta idea se llama k vecinos más cercanos (KNN, por k-nearest neighbors). En lugar de mirar un solo vecino mira k, por ejemplo 5. Si tiene que clasificar, elige la respuesta que más se repite entre ellos. Si tiene que predecir un número, promedia los valores de los k vecinos. Mirar a varios en lugar de uno hace que un caso raro entre los conocidos no decida solo la respuesta.",
      "KNN casi no entrena. Guarda todos los datos y hace el trabajo recién cuando le llega un caso nuevo: calcula la distancia a todos, se queda con los k más cercanos y decide. Por eso se dice que es un aprendizaje perezoso. El número k es un hiperparámetro, una perilla que elegís vos antes de usarlo y que el algoritmo no aprende solo.",
    ],
    porQue: [
      "Es uno de los modelos más fáciles de explicar: «predije esto porque estos cinco casos parecidos hicieron esto». Esa transparencia lo hace útil como punto de comparación y en sistemas de recomendación. Elegir bien k cambia mucho el resultado: con k = 1 el modelo copia a un solo vecino y se deja engañar por cualquier caso raro; con k muy grande promedia casos que ya no se parecen.",
    ],
    ejemplo: {
      titulo: "¿Renueva este socio?",
      parrafos: [
        "Un gimnasio quiere predecir si un socio nuevo, que va 8 veces por mes y tiene 6 meses de antigüedad, va a renovar. Entre los socios conocidos, los cinco más cercanos son: (9 visitas, 6 meses) a distancia 1, renovó; (7, 5) a 1,41, renovó; (8, 8) a 2, renovó; (6, 6) a 2, no renovó; y (10, 7) a 2,24, renovó.",
        "Con k = 5, cuatro de los cinco renovaron, así que KNN predice que el socio nuevo renueva, con una proporción de 4 / 5 = 0,8. Con k = 1 la respuesta también sería «renueva», pero apoyada en un solo caso. Los socios que no renovaron y van 2 o 3 veces por mes quedan a más de 6 de distancia y no entran en la cuenta.",
      ],
    },
    errorComun: [
      "El error más común es usar KNN sin escalar las variables. Si una se mide en pesos y otra en visitas, los pesos deciden quién es vecino y las visitas no importan. Otro error frecuente es usarlo con muchísimas variables: en espacios con muchas dimensiones todos los puntos quedan casi igual de lejos y el «más cercano» deja de significar «más parecido». Escalá siempre y, si tenés decenas de variables, quedate con las que de verdad importan.",
    ],
    formula: {
      expresion: "ŷ = (1/k) · Σ yᵢ   (sumando sobre los k vecinos más cercanos)",
      simbolos: [
        ["ŷ", "la predicción para el caso nuevo"],
        ["k", "cuántos vecinos mirás"],
        ["yᵢ", "la respuesta conocida de cada vecino"],
      ],
      lectura: "Para predecir un número, promediás las respuestas de los k casos más parecidos; para clasificar, contás cuál se repite más.",
    },
    relacionados: ["knn", "distancia", "escalado", "hiperparametro", "aprendizaje-perezoso", "maldicion-de-la-dimension"],
  },

  centroide: {
    descripcion:
      "El centroide es el punto promedio de un grupo, columna por columna. Así lo usa k-means para armar grupos y por eso es sensible a los casos extremos.",
    queEs: [
      "Si ponés varias monedas sobre una regla y buscás el punto donde la regla queda en equilibrio sobre un dedo, encontrás el centro de gravedad. El centroide es eso para un grupo de datos: el punto que queda en el medio de todos, el que mejor representa al grupo con un solo caso. Si los puntos se mueven, el centroide se mueve con ellos.",
      "Se calcula promediando cada columna por separado. Si un grupo tiene clientes que compran 2, 4 y 6 veces por semana, el centroide en esa columna es 4. Si además gastan 1500, 2500 y 2000 pesos por compra, en la otra columna es 2000. El centroide del grupo es el punto (4, 2000). Con más columnas el procedimiento es igual: un promedio por cada una.",
      "No tiene por qué coincidir con ningún caso real. Es un caso imaginario armado con promedios, y por eso puede caer en una zona donde no hay nadie. Cuando hace falta que el representante sea un caso real del grupo, se usa una variante llamada medoide, que elige el caso con menor distancia total a los demás y, además, se deja arrastrar menos por los casos extremos.",
    ],
    porQue: [
      "K-means funciona alrededor de centroides: asigna cada punto al centroide más cercano, recalcula cada centroide con los puntos que le tocaron y repite hasta que nada cambia. Entender qué es un centroide te explica por qué k-means arma grupos redondos y por qué le cuesta con grupos alargados o con forma de media luna.",
      "Además, el centroide resume un grupo en una línea que cualquiera puede leer: «el cliente típico de este grupo compra 4 veces por semana y gasta 2000 pesos».",
    ],
    ejemplo: {
      titulo: "Clientes de un kiosco",
      parrafos: [
        "Un grupo de tres clientes de un kiosco tiene estas compras por semana y gasto promedio: (2, 1500), (4, 2500) y (6, 2000). El centroide es ((2 + 4 + 6) / 3, (1500 + 2500 + 2000) / 3) = (4, 2000).",
        "Si al grupo se suma un cliente que compra 40 veces por semana y gasta 2000 pesos, el nuevo centroide es ((2 + 4 + 6 + 40) / 4, (1500 + 2500 + 2000 + 2000) / 4) = (13, 2000). Un solo caso extremo llevó el «cliente típico» de 4 a 13 compras semanales, un valor que no se parece a nadie del grupo.",
      ],
    },
    errorComun: [
      "El error frecuente es tratar el centroide como un cliente representativo sin mirar los datos. Como es un promedio, un solo valor extremo lo arrastra, y si el grupo tiene dos subgrupos (unos que van 2 veces y otros que van 20) el centroide cae en 11, donde no hay nadie. Antes de describir un grupo por su centroide, revisá si hay outliers y mirá cómo se reparten los puntos. Si hay casos extremos, la mediana o un medoide te dan un representante más honesto.",
    ],
    formula: {
      expresion: "c = (1/n) · Σ xᵢ   (para cada columna por separado)",
      simbolos: [
        ["c", "el centroide del grupo"],
        ["n", "cantidad de casos en el grupo"],
        ["xᵢ", "cada caso del grupo"],
      ],
      lectura: "El centroide es el promedio de los casos del grupo, calculado columna por columna.",
    },
    relacionados: ["k-means", "clustering", "media", "k-medoids", "inercia", "outlier"],
  },

  arbol: {
    descripcion:
      "Un árbol de decisión predice con preguntas de sí o no, una detrás de otra. Te explicamos cómo elige cada pregunta y por qué tiende a memorizar datos.",
    queEs: [
      "Cuando un médico de guardia decide qué hacer, suele seguir una serie de preguntas: ¿tiene fiebre? ¿hace cuántos días? ¿le cuesta respirar? Cada respuesta lo lleva a la pregunta siguiente hasta que llega a una decisión. Un árbol de decisión es un modelo que aprende de los datos una serie de preguntas así. La diferencia es que nadie le escribe las preguntas: las descubre mirando los casos que ya tienen respuesta.",
      "Arranca con todos los casos juntos en la raíz. Busca la pregunta que mejor los separa, como «¿el mail tiene la palabra gratis?», y los divide en dos ramas. Después repite lo mismo dentro de cada rama, una y otra vez. Cada punto donde se hace una pregunta es un nodo, y donde ya no se pregunta más hay una hoja con la respuesta final.",
      "Para elegir la mejor pregunta, el árbol mide qué tan mezclada está cada rama. Una medida usada es la impureza de Gini: vale 0 cuando todos los casos de una rama son de la misma clase y crece cuanto más mezclados están. El árbol elige la pregunta que más baja esa mezcla. Cuando predice números en lugar de clases, la idea es la misma, pero mide qué tan dispersos quedan los valores en cada rama.",
    ],
    porQue: [
      "Un árbol se lee como un diagrama de flujo, y podés explicarle a cualquiera por qué predijo lo que predijo. Además, no necesita que escales las variables y maneja bien relaciones que no son líneas rectas. Es también el ladrillo de dos de los modelos más usados con datos en tablas: random forest y gradient boosting.",
    ],
    ejemplo: {
      titulo: "Diez mails y la palabra «gratis»",
      parrafos: [
        "Tenés 10 mails: 5 spam y 5 normales. La impureza de Gini de ese grupo es 1 − (0,5² + 0,5²) = 0,5, la máxima posible con dos clases. El árbol prueba la pregunta «¿tiene adjunto?»: quedan 6 mails con 3 spam y 4 mails con 2 spam. Las dos ramas siguen mitad y mitad, el Gini sigue en 0,5 y la pregunta no sirvió.",
        "Prueba entonces «¿dice gratis?»: de un lado quedan 5 mails con 4 spam, y del otro 5 mails con 1 spam. Cada rama tiene Gini 1 − (0,8² + 0,2²) = 0,32, y el promedio también es 0,32. La mezcla bajó de 0,5 a 0,32, así que el árbol elige esa pregunta y predice «spam» en la rama que dice gratis.",
      ],
    },
    errorComun: [
      "El error más común es dejar crecer el árbol sin límite. Si puede seguir preguntando, termina con una hoja por cada caso de entrenamiento y acierta el 100% ahí, pero falla con datos nuevos porque memorizó ruido. Eso se llama sobreajuste. Para evitarlo, fijá una profundidad máxima, pedí un mínimo de casos por hoja o podá las ramas que no mejoran el resultado en datos que el árbol no vio.",
    ],
    formula: {
      expresion: "Gini = 1 − Σ pₖ²",
      simbolos: [
        ["Gini", "impureza de un nodo: 0 si es puro, más alto si está mezclado"],
        ["pₖ", "proporción de casos de la clase k en el nodo"],
        ["Σ", "suma sobre todas las clases"],
      ],
      lectura: "La impureza de un nodo es 1 menos la suma de los cuadrados de las proporciones de cada clase.",
    },
    relacionados: ["gini", "impureza", "sobreajuste", "profundidad-maxima", "poda", "random-forest"],
  },

  ensamble: {
    descripcion:
      "Un ensamble combina varios modelos, votando o promediando, para equivocarse menos. Entendé por qué funciona y cuándo juntar modelos no ayuda en nada.",
    queEs: [
      "En los programas de preguntas, cuando un participante duda, puede consultar al público. Cada persona de la tribuna sabe poco, pero la respuesta más votada suele acertar mucho más que cualquiera de ellas por separado. Los errores de cada uno van para lados distintos y, al juntarlos, se compensan. Lo que sabe la mayoría suele quedar arriba y las confusiones de unos pocos se pierden en la cuenta.",
      "Un ensamble aplica esa idea a los modelos. Entrenás varios, les pedís a todos que opinen sobre el mismo caso y combinás sus respuestas: en clasificación, gana la más votada; en regresión, promediás los números. El resultado suele ser más estable y más preciso que el de cada modelo solo. A cambio, perdés algo de claridad: explicar por qué votaron así cien modelos cuesta más que explicar uno.",
      "Hay dos estrategias principales. En el bagging entrenás muchos modelos en paralelo, cada uno con una versión un poco distinta de los datos, y después los hacés votar; random forest es el ejemplo clásico. En el boosting los entrenás en fila: cada modelo nuevo se concentra en corregir los errores que dejaron los anteriores, como hace gradient boosting. Las dos estrategias usan árboles de decisión como modelos individuales casi siempre.",
    ],
    porQue: [
      "Los ensambles de árboles son, hasta hoy, de lo que mejor funciona con datos en forma de tabla, como ventas, clientes o transacciones. Si un modelo solo te da resultados inestables, que cambian mucho con pequeños cambios en los datos, un ensamble suele ser el paso siguiente más rendidor.",
    ],
    ejemplo: {
      titulo: "Tres, cinco y ciento un votantes",
      parrafos: [
        "Supongamos tres modelos que aciertan cada uno el 70% de las veces y que se equivocan de forma independiente. Con voto por mayoría, el ensamble acierta cuando al menos dos aciertan. La cuenta da 0,7³ + 3 · 0,7² · 0,3 = 0,343 + 0,441 = 0,784: un 78,4%.",
        "Con cinco modelos así, el ensamble acierta el 83,7% de las veces. Con 101, el 99,99%. La mejora sale de que los errores no coinciden: cuando uno se equivoca, los otros suelen acertar y lo tapan.",
      ],
    },
    errorComun: [
      "El error más frecuente es suponer que juntar modelos siempre mejora. Las cuentas de arriba valen si los errores son independientes. Si entrenás cinco veces el mismo modelo con los mismos datos, los cinco se equivocan en los mismos casos y el voto no agrega nada. Para que un ensamble ayude, sus modelos tienen que ser distintos: entrenalos con muestras diferentes, con distintas variables o con algoritmos distintos.",
    ],
    formula: {
      expresion: "ŷ = (1/M) · Σ ŷₘ",
      simbolos: [
        ["ŷ", "predicción del ensamble"],
        ["M", "cantidad de modelos"],
        ["ŷₘ", "predicción del modelo m"],
      ],
      lectura: "En regresión, la predicción del ensamble es el promedio de las predicciones de todos sus modelos.",
    },
    relacionados: ["bagging", "random-forest", "gradient-boosting", "voto-mayoritario", "arbol", "bootstrap"],
  },

  bootstrap: {
    descripcion:
      "El bootstrap arma muestras nuevas sacando casos al azar con reposición. Sirve para medir incertidumbre y es la base de random forest. Explicado fácil.",
    queEs: [
      "Imaginá que tenés los nombres de cinco clientes en papelitos dentro de un sombrero. Sacás uno, lo anotás y lo volvés a meter. Repetís cinco veces. Algunos nombres te van a salir dos veces y otros ninguna. Esa lista nueva es una muestra bootstrap: del mismo tamaño que la original, armada sacando con reposición. «Con reposición» quiere decir que cada papelito vuelve al sombrero y puede salir otra vez.",
      "El estadístico Bradley Efron propuso la idea en 1979 para responder una pregunta difícil: ¿cuánto podría cambiar mi resultado si hubiera tenido otros datos? Como no podés salir a juntar datos nuevos cada vez, armás cientos de muestras bootstrap a partir de los que tenés, calculás tu número en cada una y mirás cuánto varía. Si el número casi no cambia de una muestra a otra, podés confiar bastante en él; si salta mucho, es frágil.",
      "En una muestra bootstrap grande, cada caso tiene una chance de alrededor del 37% de quedar afuera. Esos casos que no entraron se llaman fuera de la bolsa, y sirven como datos de prueba que el modelo no vio. El número sale de una cuenta sencilla: cada caso tiene que no salir en ninguno de los n sorteos, y cuando n es grande esa chance se acerca a 0,368.",
    ],
    porQue: [
      "Random forest usa bootstrap para que sus árboles sean distintos entre sí: cada árbol se entrena con su propia muestra con reposición, así cada uno ve los datos de una forma un poco diferente y sus errores no coinciden. Además, los casos fuera de la bolsa de cada árbol permiten estimar qué tan bien anda el bosque sin reservar datos aparte.",
    ],
    ejemplo: {
      titulo: "Ventas de cinco días",
      parrafos: [
        "Un kiosco vendió 10, 12, 15, 20 y 43 alfajores en cinco días; el promedio es 100 / 5 = 20. Una muestra bootstrap podría ser 10, 12, 12, 20 y 43, con promedio 19,4. Otra, 15, 15, 20, 10 y 12, con promedio 14,4. Otra, 43, 43, 20, 15 y 12, con promedio 26,6.",
        "Si repetís esto mil veces, el 95% de los promedios cae más o menos entre 12 y 32, y eso te dice que el 20 original está lejos de ser un número firme: el día de 43 pesa mucho. Con cinco casos, la chance de que un día quede afuera de una muestra es 0,8⁵ ≈ 0,33; con mil casos, (1 − 1/1000)¹⁰⁰⁰ ≈ 0,368.",
      ],
    },
    errorComun: [
      "El error más común es creer que el bootstrap fabrica información nueva. Las muestras salen de tus mismos datos, así que si esos datos están sesgados o son muy pocos, todas las muestras heredan el problema. Si tus cinco días de ventas fueron todos en vacaciones, el bootstrap te va a dar una incertidumbre prolija alrededor de un número que no representa el resto del año. Usalo para medir cuánto varía un resultado, y asegurate antes de que los datos representen la situación que te interesa.",
    ],
    formula: {
      expresion: "P(un caso queda afuera) = (1 − 1/n)ⁿ ≈ 0,368",
      simbolos: [
        ["n", "cantidad de casos de los datos originales (y de cada muestra)"],
        ["1 − 1/n", "chance de que un caso no salga en un sorteo"],
        ["0,368", "el valor al que se acerca la cuenta cuando n es grande"],
      ],
      lectura: "Cada caso tiene una chance cercana al 37% de no aparecer en una muestra bootstrap, porque tiene que no salir en n sorteos seguidos.",
    },
    relacionados: ["random-forest", "bagging", "fuera-de-la-bolsa", "ensamble", "intervalo-de-confianza", "validacion-cruzada"],
  },
};
