import type { Glosario } from "@/app/academy/_kit";
import { GLOSARIO_ARBOLES } from "../_arboles-comun/glosario";

/** Términos de la lección de árboles de decisión (más los comunes de la trilogía). */
export const GLOSARIO: Glosario = {
  ...GLOSARIO_ARBOLES,
  cart: {
    termino: "CART",
    sigla: "Classification and Regression Trees",
    def: "El método para construir árboles de decisión que publicaron Breiman, Friedman, Olshen y Stone en 1984. Elige cada corte con Gini (clasificación) o con el error al cuadrado (regresión).",
  },
  "presion-sistolica": {
    termino: "Presión sistólica",
    def: "El número «alto» de la presión arterial: la fuerza de la sangre contra las arterias cuando el corazón late. Se mide en milímetros de mercurio.",
  },
  "taquicardia-sinusal": {
    termino: "Taquicardia sinusal",
    def: "Cuando el corazón late más rápido de lo normal en reposo, pero con un ritmo ordenado.",
  },
  codicioso: {
    termino: "Algoritmo codicioso",
    sigla: "greedy",
    def: "Uno que en cada paso elige lo que mejor conviene en ese momento, sin pensar en los pasos siguientes ni volver atrás.",
    ejemplo: "Dar el vuelto siempre con la moneda más grande que entre.",
  },
  "particion-recursiva": {
    termino: "Partición recursiva",
    def: "Dividir los datos en dos, y después aplicar la misma regla de división adentro de cada parte, y así sucesivamente.",
  },
  poda: {
    termino: "Poda",
    def: "Dejar crecer el árbol entero y después cortarle las ramas que agregan complejidad sin mejorar lo suficiente. En scikit-learn es el parámetro ccp_alpha.",
  },
};
