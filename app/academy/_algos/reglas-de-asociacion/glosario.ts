import type { Glosario } from "@/app/academy/_kit";

/** Términos propios de la lección de reglas de asociación (se suman al glosario base vía <LeccionRaiz glosario>). */
export const GLOSARIO: Glosario = {
  "transaccion": {
    termino: "Transacción",
    def: "Un registro con el conjunto de cosas que pasaron juntas. En un súper, un ticket de compra.",
    ejemplo: "El ticket {pan, manteca, bolsa} es una transacción con tres productos.",
  },
  "item": {
    termino: "Ítem",
    def: "Cada cosa que puede aparecer en una transacción: un producto, una película vista, un síntoma.",
    ejemplo: "«Cerveza» es un ítem; el ticket es el conjunto de ítems que se compraron juntos.",
  },
  "analisis-de-canasta": {
    termino: "Análisis de canasta",
    def: "Buscar qué productos se compran juntos mirando muchos tickets. En inglés, market basket analysis.",
    ejemplo: "Descubrir que la cerveza y las papas fritas salen juntas más de lo esperable.",
  },
  "co-ocurrencia": {
    termino: "Co-ocurrencia",
    def: "Que dos cosas aparezcan en la misma transacción. Contarlas es el primer paso de todo este método.",
    ejemplo: "Cerveza y papas co-ocurren en 24 de los 200 tickets.",
  },
  "regla-de-asociacion": {
    termino: "Regla de asociación",
    def: "Una frase del tipo «si el ticket tiene A, suele tener también B», escrita A → B, con números que dicen qué tan seguido y qué tan fuerte.",
    ejemplo: "{pan} → {manteca}: de los tickets con pan, el 45 % tiene manteca.",
  },
  "antecedente": {
    termino: "Antecedente",
    def: "El lado izquierdo de una regla: lo que ya sabés que está en el ticket.",
    ejemplo: "En {café} → {leche}, el antecedente es {café}.",
  },
  "consecuente": {
    termino: "Consecuente",
    def: "El lado derecho de una regla: lo que la regla predice que también va a estar.",
    ejemplo: "En {café} → {leche}, el consecuente es {leche}.",
  },
  "conjunto-de-items": {
    termino: "Conjunto de ítems",
    def: "Un grupo de productos sin orden. En inglés, itemset. Un ticket «tiene» el conjunto si tiene todos sus productos.",
    ejemplo: "{cerveza, papas} es un conjunto de dos ítems.",
  },
  "soporte": {
    termino: "Soporte",
    def: "Qué parte de todos los tickets tiene el conjunto entero. Mide qué tan común es.",
    ejemplo: "Si 24 de 200 tickets tienen cerveza y papas, el soporte de {cerveza, papas} es 12 %.",
  },
  "confianza": {
    termino: "Confianza",
    def: "De los tickets que tienen el antecedente, qué parte tiene también el consecuente. Es una probabilidad condicional.",
    ejemplo: "De 45 tickets con cerveza, 24 tienen papas: confianza 53 %.",
  },
  "lift": {
    termino: "Lift",
    def: "Cuántas veces más seguido aparece el consecuente cuando está el antecedente, comparado con lo que aparece en general. 1 quiere decir que no hay relación.",
    ejemplo: "Las papas están en el 18,5 % de los tickets y en el 53 % de los que tienen cerveza: lift 2,9.",
  },
  "independencia": {
    termino: "Independencia",
    def: "Dos cosas son independientes si saber una no cambia la probabilidad de la otra. En ese caso el lift da 1.",
    ejemplo: "La bolsa va en el 79 % de los tickets, lleves cerveza o no.",
  },
  "probabilidad-condicional": {
    termino: "Probabilidad condicional",
    def: "La probabilidad de algo cuando ya sabés que pasó otra cosa. Se escribe P(B | A) y se lee «probabilidad de B dado A».",
    ejemplo: "P(papas | cerveza): entre los tickets con cerveza, qué parte tiene papas.",
  },
  "soporte-minimo": {
    termino: "Soporte mínimo",
    def: "El umbral que elegís vos: los conjuntos que aparecen en menos tickets que eso se descartan por raros.",
    ejemplo: "Con soporte mínimo de 5 % en 200 tickets, un conjunto necesita estar en 10 o más.",
  },
  "confianza-minima": {
    termino: "Confianza mínima",
    def: "El segundo umbral: de las reglas que salen de conjuntos frecuentes, te quedás sólo con las que aciertan al menos este porcentaje.",
    ejemplo: "Con confianza mínima de 50 %, {cerveza} → {papas} (53 %) pasa y {cerveza} → {pan} (40 %) no.",
  },
  "conjunto-frecuente": {
    termino: "Conjunto frecuente",
    def: "Un conjunto de ítems cuyo soporte llega al soporte mínimo.",
    ejemplo: "{pan, manteca} está en el 17,5 % de los tickets: es frecuente si el mínimo es 10 %.",
  },
  "apriori": {
    termino: "Apriori",
    def: "El algoritmo de Agrawal y Srikant (1994) que encuentra los conjuntos frecuentes por niveles: primero de a uno, después de a dos, y así, sin contar los que ya sabe que van a ser raros.",
  },
  "principio-apriori": {
    termino: "Principio Apriori",
    def: "Si un conjunto es raro, cualquier conjunto que lo contenga es igual o más raro. Al revés: todo subconjunto de un conjunto frecuente es frecuente.",
    ejemplo: "Si {pañales, café} está en 3 tickets, {pañales, café, pan} está en 3 o menos.",
  },
  "antimonotonia": {
    termino: "Antimonotonía",
    def: "Propiedad de una medida que nunca sube cuando agrandás el conjunto. El soporte la cumple: sumar productos sólo puede dejar menos tickets.",
  },
  "reticulo": {
    termino: "Retículo",
    def: "El dibujo de todos los conjuntos posibles ordenados por tamaño, con una línea entre cada conjunto y los que lo contienen con un producto más.",
    ejemplo: "Con 5 productos hay 31 conjuntos no vacíos: 5 de uno, 10 de dos, 10 de tres, 5 de cuatro y 1 de cinco.",
  },
  "candidato": {
    termino: "Candidato",
    def: "Un conjunto que Apriori decide contar porque todos sus subconjuntos un nivel más abajo resultaron frecuentes.",
  },
  "poda": {
    termino: "Poda",
    def: "Descartar un conjunto sin contarlo, porque ya sabés que no puede llegar al mínimo.",
    ejemplo: "Si {manteca, papas} es raro, {pan, manteca, papas} se poda sin recorrer los tickets.",
  },
  "explosion-combinatoria": {
    termino: "Explosión combinatoria",
    def: "Cuando la cantidad de casos a revisar crece tan rápido que no alcanzan las computadoras. Con n productos hay 2ⁿ − 1 conjuntos posibles.",
    ejemplo: "Con 169 productos hay unos 7 × 10⁵⁰ conjuntos: no se pueden contar todos.",
  },
  "permutacion": {
    termino: "Prueba de permutación",
    def: "Barajar los datos para romper a propósito toda relación y ver cuántos «hallazgos» aparecen igual, por azar.",
    ejemplo: "Si con los tickets barajados también salen reglas con lift 3, esas reglas no prueban nada.",
  },
  "comparaciones-multiples": {
    termino: "Comparaciones múltiples",
    def: "Si probás cientos de hipótesis a la vez, algunas van a parecer importantes de pura casualidad.",
    ejemplo: "Revisar 600 reglas y quedarte con las 10 de lift más alto es buscar sorpresas en un montón de ruido.",
  },
  "canibalizacion": {
    termino: "Canibalización",
    def: "Cuando vender más de un producto le saca ventas a otro de tu propio negocio en vez de sumar.",
    ejemplo: "Poner las papas al lado de la cerveza puede vaciar la góndola de snacks del pasillo de al lado.",
  },
  "venta-cruzada": {
    termino: "Venta cruzada",
    def: "Ofrecerle a alguien un producto relacionado con el que ya está comprando.",
    ejemplo: "«¿Querés papas con la cerveza?»",
  },
  "sistema-de-recomendacion": {
    termino: "Sistema de recomendación",
    def: "Un programa que te sugiere qué mirar, leer o comprar a partir de lo que hiciste vos y otras personas.",
    ejemplo: "El «quien compró esto también compró» de una tienda online.",
  },
  "punto-de-venta": {
    termino: "Punto de venta",
    def: "La caja registradora con lector de código de barras. Cada venta queda guardada como un ticket con sus productos. En inglés, POS (point of sale).",
  },
  "matriz-dispersa": {
    termino: "Matriz dispersa",
    def: "Una tabla casi toda llena de ceros. Un ticket por fila y un producto por columna da eso: cada ticket tiene pocos productos de los cientos posibles.",
    ejemplo: "En Groceries, cada ticket tiene en promedio 4,4 de 169 categorías: el 97 % de la tabla son ceros.",
  },
  "fp-growth": {
    termino: "FP-Growth",
    def: "Un algoritmo de 2000 (Han, Pei y Yin) que encuentra los mismos conjuntos frecuentes que Apriori sin generar candidatos, guardando los tickets en un árbol comprimido. Suele ser más rápido.",
  },
};
