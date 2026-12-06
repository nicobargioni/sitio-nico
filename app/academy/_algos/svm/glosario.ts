import type { Glosario } from "@/app/academy/_kit";

/** Términos propios de la lección de SVM (se suman al glosario base vía <LeccionRaiz glosario>). */
export const GLOSARIO: Glosario = {
  margen: {
    termino: "Margen",
    def: "La distancia entre la frontera y el punto más cercano de cualquiera de los dos grupos. Cuanto más ancho, más lugar hay para equivocarse sin cruzar la línea.",
    ejemplo: "Una calle ancha entre dos barrios: podés caminar un poco torcido sin meterte en el otro.",
  },
  "vector-de-soporte": {
    termino: "Vector de soporte",
    def: "Cada uno de los puntos que tocan el borde de la calle (o se meten adentro). Son los únicos que definen dónde queda la frontera.",
    ejemplo: "Si borrás un punto lejano no pasa nada; si borrás un vector de soporte, la calle se mueve.",
  },
  hiperplano: {
    termino: "Hiperplano",
    def: "La versión general de una recta: en dos variables es una recta, en tres es un plano y con más variables se llama hiperplano. Corta el espacio en dos lados.",
  },
  "linealmente-separable": {
    termino: "Linealmente separable",
    def: "Cuando existe una recta (o un plano) que deja a todos los casos de un grupo de un lado y a todos los del otro grupo del otro lado, sin ningún error.",
  },
  "producto-escalar": {
    termino: "Producto escalar",
    def: "Multiplicar dos listas de números posición por posición y sumar. Da un número que dice cuánto apuntan en la misma dirección.",
    ejemplo: "(2, 3) · (4, 1) = 2·4 + 3·1 = 11.",
  },
  norma: {
    termino: "Norma",
    def: "El largo de una flecha (un vector). Para w = (3, 4), la norma ‖w‖ es √(3² + 4²) = 5.",
  },
  "margen-blando": {
    termino: "Margen blando",
    def: "Una SVM que acepta que algunos puntos se metan en la calle o queden del lado equivocado, a cambio de pagar una multa por cada uno.",
    ejemplo: "Sirve cuando los grupos se pisan y ninguna recta los separa del todo.",
  },
  holgura: {
    termino: "Holgura (ξ)",
    def: "La multa de cada punto: 0 si está fuera de la calle y de su lado, entre 0 y 1 si se metió en la calle, y más de 1 si quedó del lado equivocado.",
  },
  "parametro-c": {
    termino: "Parámetro C",
    def: "Cuánto cuesta cada multa. C chico: la SVM prefiere una calle ancha aunque deje puntos adentro. C grande: achica la calle para no dejar a nadie mal ubicado.",
  },
  kernel: {
    termino: "Kernel",
    def: "Una fórmula que mide qué tan parecidos son dos puntos. La SVM sólo necesita esos parecidos, así que cambiar el kernel cambia la forma que puede tener la frontera.",
  },
  "truco-del-kernel": {
    termino: "Truco del kernel",
    def: "Calcular el parecido entre dos puntos como si estuvieran en un espacio con más dimensiones, sin construir nunca esas dimensiones. Así una recta allá arriba se ve como una curva acá abajo.",
  },
  rbf: {
    termino: "Kernel RBF",
    def: "Por función de base radial (radial basis function): el parecido entre dos puntos baja como una campana a medida que se alejan. Es el kernel por defecto de SVC en scikit-learn.",
  },
  gamma: {
    termino: "Gamma (γ)",
    def: "En el kernel RBF, qué tan rápido se olvida un punto de los demás. γ chico: cada punto influye lejos y la frontera sale suave. γ grande: cada punto influye sólo a su alrededor y aparecen islas.",
  },
  "funcion-de-decision": {
    termino: "Función de decisión",
    def: "El número que la SVM calcula para cada caso: positivo de un lado, negativo del otro y más grande cuanto más lejos de la frontera. No es una probabilidad.",
  },
  "calibracion-platt": {
    termino: "Calibración de Platt",
    def: "Pasar el puntaje de la SVM por una curva en S ajustada con los datos para convertirlo en una probabilidad entre 0 y 1. John Platt la propuso en 1999.",
  },
  dimension: {
    termino: "Dimensión",
    def: "Cada variable con la que describís un caso es una dirección del espacio. Dos variables: un plano. Tres: el espacio de siempre. Treinta: no se puede dibujar, pero la cuenta es la misma.",
  },
  exactitud: {
    termino: "Exactitud (accuracy)",
    def: "La proporción de casos que el modelo clasificó bien. Engaña cuando una clase es mucho más común que la otra.",
    ejemplo: "Si 95 de 100 mails no son spam, decir siempre 'no es spam' da 95 % de exactitud y no sirve para nada.",
  },
  "falso-negativo": {
    termino: "Falso negativo",
    def: "Un caso positivo que el modelo dejó pasar como negativo. En un diagnóstico, un tumor maligno clasificado como benigno.",
  },
  smo: {
    termino: "SMO",
    def: "Por optimización mínima secuencial (sequential minimal optimization): el método con que se entrena una SVM ajustando de a dos puntos por vez hasta que nadie viola las reglas. Lo usa LIBSVM, la librería detrás de SVC.",
  },
  dual: {
    termino: "Forma dual",
    def: "Otra manera de escribir el mismo problema de la SVM: en lugar de buscar la recta, busca un peso α para cada punto. Los puntos con α distinto de cero son los vectores de soporte.",
  },
};
