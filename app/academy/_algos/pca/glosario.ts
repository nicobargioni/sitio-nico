import type { Glosario } from "@/app/academy/_kit";

/** Términos propios de la lección de PCA (se suman al glosario base vía <LeccionRaiz glosario>). */
export const GLOSARIO: Glosario = {
  dimension: {
    termino: "Dimensión",
    def: "Cada número independiente que hace falta para ubicar algo. Una columna de la planilla es una dimensión.",
    ejemplo: "Un alumno con tres notas vive en tres dimensiones; una imagen de 8 × 8 píxeles, en 64.",
  },
  proyeccion: {
    termino: "Proyección",
    def: "Aplastar cada punto sobre una recta o un plano, bajando en ángulo recto. Es la sombra que deja un objeto con luz de frente.",
  },
  varianza: {
    termino: "Varianza",
    def: "Cuánto se desparraman los datos alrededor de su promedio: el promedio de las distancias al promedio, elevadas al cuadrado.",
    ejemplo: "Si todos sacan 7, la varianza es 0. Si unos sacan 2 y otros 10, es grande.",
  },
  "componente-principal": {
    termino: "Componente principal",
    def: "Una dirección nueva, mezcla de las columnas originales, elegida para que los datos se desparramen lo más posible a lo largo de ella. Cada una es perpendicular a las anteriores.",
    ejemplo: "En las notas, la primera es algo parecido a un rendimiento general.",
  },
  ruido: {
    termino: "Ruido",
    def: "La parte de los datos que no sigue ningún patrón: errores de medición y azar.",
  },
  "matriz-de-covarianza": {
    termino: "Matriz de covarianza",
    def: "Una tabla cuadrada con una fila y una columna por variable. En la diagonal, la varianza de cada una; fuera de ella, cuánto suben o bajan juntas.",
  },
  correlacion: {
    termino: "Correlación",
    def: "Cuánto tienden dos variables a moverse juntas, en una escala de −1 a 1.",
  },
  autovector: {
    termino: "Autovector",
    def: "Una dirección que una matriz no tuerce: al multiplicarla por la matriz, sale estirada o achicada pero apuntando para el mismo lado.",
    ejemplo: "En PCA, los autovectores de la matriz de covarianza son las componentes principales.",
  },
  autovalor: {
    termino: "Autovalor",
    def: "Cuánto estira la matriz a su autovector. En PCA es la varianza de los datos a lo largo de esa componente.",
  },
  "varianza-explicada": {
    termino: "Varianza explicada",
    def: "Qué parte de la varianza total se queda en una componente (o en las primeras k). Se calcula dividiendo autovalores por su suma.",
    ejemplo: "Si la primera componente explica 78 %, con ese solo número por fila conservás 78 % de cómo se desparraman los datos.",
  },
  puntaje: {
    termino: "Puntaje",
    def: "La coordenada de un dato sobre una componente: el largo de su sombra en esa dirección.",
  },
  carga: {
    termino: "Carga",
    def: "El peso de cada columna original dentro de una componente. Dice con qué mezcla está hecha.",
    ejemplo: "PC1 = 0,69·Mat + 0,64·Fís + 0,34·Len: las cargas son 0,69, 0,64 y 0,34.",
  },
  reconstruccion: {
    termino: "Reconstrucción",
    def: "Volver de los pocos puntajes a las columnas originales. Lo que no coincide con el dato real es lo que se perdió al quedarte con menos componentes.",
  },
  "grafico-de-codo": {
    termino: "Gráfico de codo",
    def: "El gráfico de la varianza de cada componente, en orden. Se busca el punto donde la curva se aplana, como un codo, para decidir cuántas guardar.",
  },
  compresion: {
    termino: "Compresión",
    def: "Guardar la misma información en menos espacio. Con pérdida, si para lograrlo aceptás que algo del original no vuelva.",
    ejemplo: "Una foto JPG es compresión con pérdida.",
  },
  estandarizar: {
    termino: "Estandarizar",
    def: "Restarle a una columna su promedio y dividirla por su desvío, así todas quedan centradas en 0 y con varianza 1.",
    ejemplo: "Una nota de 8 en un curso con promedio 6 y desvío 1 queda en 2.",
  },
  variedad: {
    termino: "Variedad (manifold)",
    def: "Una forma de pocas dimensiones metida dentro de un espacio de muchas, que puede estar curvada o enrollada.",
    ejemplo: "Una hoja de papel enrollada: vive en 3D, pero sobre ella alcanzan dos números para ubicarte.",
  },
  "transformacion-lineal": {
    termino: "Transformación lineal",
    def: "Un cambio que sólo puede girar, estirar, reflejar o aplastar el espacio: las rectas siguen siendo rectas. No puede doblar ni desenrollar.",
  },
  "no-supervisado": {
    termino: "Aprendizaje no supervisado",
    def: "Métodos que buscan estructura en los datos sin que nadie les diga la respuesta correcta: no usan etiquetas.",
  },
};
