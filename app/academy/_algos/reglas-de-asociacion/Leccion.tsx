"use client";

import { CierreCodigo, LeccionRaiz, Objetivos, Puente, Retos } from "@/app/academy/_kit";
import { GLOSARIO } from "./glosario";
import { EscenaHistoria, EscenaIntro, EscenaMetricas } from "./escenas-1";
import { EscenaBarajar, EscenaReglas, EscenaReticulo } from "./escenas-2";
import { EscenaGroceries } from "./escenas-3";

const OBJETIVOS = [
  "Calcular a mano el soporte, la confianza y el lift de una regla contando tickets.",
  "Explicar por qué una regla con confianza alta puede no decir nada, y detectarlo con el lift.",
  "Recorrer un retículo como Apriori y decir qué conjuntos se pueden saltear sin contarlos.",
  "Elegir el soporte y la confianza mínimos según cuántos datos tenés.",
  "Usar una prueba de permutación para ver cuántas reglas aparecen por azar.",
  "Armar un «quien compró esto también compró» con datos reales en Python.",
];

const RETOS = [
  { id: "trampa", t: "Encontrar una regla con confianza mayor a 60 % y lift menor a 1", href: "#metricas" },
  { id: "poda-mitad", t: "Dejar más de la mitad del retículo sin contar con al menos 6 conjuntos frecuentes", href: "#reticulo" },
  { id: "sin-falsas", t: "Subir el soporte mínimo hasta que los tickets barajados no den reglas con lift > 2", href: "#barajar" },
];

const CHECKLIST = [
  "¿Miraste el lift además de la confianza? Una confianza alta hacia un producto que está en todos lados no dice nada.",
  "¿El soporte de la regla equivale a una cantidad de tickets que te convence? Diez casos no son mil.",
  "¿Barajaste los datos para ver cuántas reglas con ese lift salen por azar?",
  "¿Separaste períodos? Una regla que aparece en enero y desaparece en febrero es un capricho de temporada.",
  "¿Vas a actuar sobre la regla? Probalo con un experimento antes de mover toda la góndola: la regla no te dice qué causa qué.",
];

const CODIGO = `import pandas as pd
from mlxtend.preprocessing import TransactionEncoder
from mlxtend.frequent_patterns import apriori, association_rules

# groceries.csv: el dataset Groceries de arules (R) en texto,
# un ticket por línea y los productos separados por coma
with open("groceries.csv") as f:
    tickets = [[p.strip() for p in linea.split(",")] for linea in f if linea.strip()]

te = TransactionEncoder()                     # una columna True/False por producto
X = pd.DataFrame(te.fit_transform(tickets), columns=te.columns_)

frecuentes = apriori(X, min_support=0.01, use_colnames=True)
reglas = association_rules(frecuentes, metric="confidence", min_threshold=0.0,
                           num_itemsets=len(X))   # num_itemsets: mlxtend ≥ 0.23.2
print(len(frecuentes), len(reglas))           # conjuntos frecuentes y reglas

cols = ["antecedents", "consequents", "support", "confidence", "lift"]
print(reglas.sort_values("lift", ascending=False)[cols].head(10))

# «quien compró carne vacuna también compró»
carne = reglas[reglas.antecedents == frozenset({"beef"})]
print(carne.sort_values("lift", ascending=False)[cols])`;

export default function ReglasAsociacionLeccion() {
  return (
    <LeccionRaiz slug="reglas-de-asociacion" glosario={GLOSARIO}>
      <EscenaIntro />

      <Objetivos
        items={OBJETIVOS}
        nota="Bajá despacio: cada párrafo cambia el gráfico. Donde veas un recuadro punteado, tocá el gráfico."
      />

      <EscenaHistoria />
      <EscenaMetricas />
      <EscenaReticulo />
      <EscenaReglas />
      <EscenaBarajar />
      <EscenaGroceries />

      <CierreCodigo titulo="Antes de creerle a una regla" checklist={CHECKLIST} codigo={CODIGO} />

      <Retos items={RETOS} />

      <Puente>
        Las reglas de asociación miran qué aparece junto y nunca te dicen por qué. Si en vez de pares de productos
        querés agrupar clientes enteros por parecido, el paso siguiente es K-Means. Y si lo que buscás es el ticket que
        no se parece a ninguno, Isolation Forest.
      </Puente>
    </LeccionRaiz>
  );
}
