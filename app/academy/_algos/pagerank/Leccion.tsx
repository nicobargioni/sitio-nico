"use client";

import Link from "next/link";
import { CierreCodigo, LeccionRaiz, Objetivos, Puente, Retos } from "@/app/academy/_kit";
import { GLOSARIO } from "./glosario";
import { CSS_PR } from "./comun";
import { EscenaHistoria, EscenaSurfista, EscenaVos } from "./escenas-1";
import { EscenaAmortiguacion, EscenaEnlaces, EscenaFormula, EscenaPotencias } from "./escenas-2";
import { EscenaGranja, EscenaSeo, EscenaWikipedia } from "./escenas-3";

const OBJETIVOS = [
  "Explicar PageRank con el surfista aleatorio y decir qué significa el número de cada página.",
  "Escribir la fórmula y calcular a mano lo que recibe una página de cada enlace.",
  "Explicar para qué está el factor de amortiguación y qué hacer con páginas sin salida y trampas.",
  "Calcularlo con la iteración de potencias y decidir cuándo cortar.",
  "Reconocer cómo se engaña (granjas de enlaces) y por qué Google sumó otras señales.",
  "Medir el PageRank interno de un sitio con networkx y usarlo para decidir el enlazado.",
];

const RETOS = [
  { id: "surfista-cerca", t: "Que el surfista quede a menos de 0,5 puntos del PageRank exacto en todas las páginas", href: "#pr-surfista" },
  { id: "contacto-podio", t: "Llevar Contacto al podio cambiando enlaces", href: "#pr-enlaces" },
  { id: "granja-top", t: "Poner primera a Spam.shop con una granja de enlaces", href: "#pr-granja" },
];

const CHECKLIST = [
  "¿Tu grafo es dirigido? Un enlace de A a B no es lo mismo que de B a A.",
  "¿Qué hiciste con las páginas sin salida? Si no las repartís, la suma deja de dar 1.",
  "¿Usaste el mismo d (0,85 por defecto) para todo lo que comparás?",
  "¿Sacaste del grafo los enlaces que no son votos: nofollow, paginación, filtros, URLs duplicadas?",
  "¿Convergió? Mirá cuántas vueltas hizo y con qué tolerancia.",
  "¿Estás leyendo el resultado como reparto de enlaces internos y no como el ranking de Google?",
];

const CODIGO = `import networkx as nx
import numpy as np

# Enlaces internos exportados de tu rastreador: (origen, destino)
enlaces = [("inicio", "running"), ("inicio", "nutricion"),
           ("running", "nota-1"), ("nota-1", "guia"),
           ("nota-1", "inicio"), ("guia", "inicio")]
G = nx.DiGraph(enlaces)

pr = nx.pagerank(G, alpha=0.85, tol=1e-6)   # alpha es d
for pagina, v in sorted(pr.items(), key=lambda x: -x[1]):
    print(f"{pagina:10s} {v:.3f}")

# La misma cuenta a mano: iteración de potencias
nodos = list(G)
idx = {n: i for i, n in enumerate(nodos)}
N, d = len(nodos), 0.85
x = np.full(N, 1 / N)
for vuelta in range(100):
    nuevo = np.full(N, (1 - d) / N)
    for n in nodos:
        salen = list(G.successors(n))
        if salen:                       # reparte entre sus enlaces
            for m in salen:
                nuevo[idx[m]] += d * x[idx[n]] / len(salen)
        else:                           # colgante: reparte entre todas
            nuevo += d * x[idx[n]] / N
    if np.abs(nuevo - x).sum() < 1e-6:
        break
    x = nuevo
print(vuelta, dict(zip(nodos, x.round(3))))`;

export default function PageRankLeccion() {
  return (
    <LeccionRaiz slug="pagerank" glosario={GLOSARIO}>
      <style>{CSS_PR}</style>
      <EscenaVos />

      <Objetivos
        items={OBJETIVOS}
        nota="Bajá despacio: cada párrafo cambia el gráfico. Donde veas un recuadro punteado, tocá el gráfico."
      />

      <EscenaHistoria />
      <EscenaSurfista />
      <EscenaFormula />
      <EscenaEnlaces />
      <EscenaAmortiguacion />
      <EscenaPotencias />
      <EscenaGranja />
      <EscenaWikipedia />
      <EscenaSeo />

      <CierreCodigo titulo="Antes de creerle a un PageRank" checklist={CHECKLIST} codigo={CODIGO} />

      <Retos items={RETOS} />

      <Puente>
        PageRank mira sólo los enlaces y responde «qué importa en general». Si el salto aleatorio no cae en cualquier página
        sino en las que ya le gustaron a una persona, el mismo cálculo responde «qué le puede interesar a ella»: es el
        PageRank personalizado, una forma de recomendar. Los sistemas de recomendación son la lección que sigue:{" "}
        <Link href="/academy/modelos-por-problema/recomendacion" className="text-cyan hover:underline">
          Sistemas de recomendación
        </Link>
        .
      </Puente>
    </LeccionRaiz>
  );
}
