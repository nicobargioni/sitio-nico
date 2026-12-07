"use client";

import { useEffect, useMemo, useState } from "react";
import { Btn, Canvas, Frame, Range, Readout, RetoBadge, Scene, Term, fmt, useReto, useStepOverride, useStepReset } from "@/app/academy/_kit";
import { CORAL, CYAN, GrafoSvg, escala, pct, radioPR, tinta } from "./comun";
import { PILAR, SPAM, TIENDA, conGranja, entrantes, pagerank, ranking, sitioSeo } from "./math";
import { WIKI_ARISTAS, WIKI_NODOS } from "./wiki";

/* ═══════════════════════ 8. Granjas de enlaces ═══════════════════════ */

const PR_TIENDA = pagerank(TIENDA.nodos.length, TIENDA.aristas).pr;

export function EscenaGranja() {
  return (
    <Scene
      id="pr-granja"
      eyebrow="Dónde falla"
      title="Si los enlaces son votos, alguien va a comprar votos"
      graphic={(step) => <GranjaGraphic step={step} />}
      steps={[
        <>
          <p>
            Una tienda con cinco páginas bien enlazadas entre sí. A la derecha, <strong>Spam.shop</strong>, un competidor
            que nadie enlaza: tiene sólo el piso del salto aleatorio, {pct(PR_TIENDA[SPAM])}.
          </p>
          <p>
            PageRank supone que cada enlace es una recomendación honesta. ¿Qué pasa si alguien fabrica enlaces?
          </p>
        </>,
        <>
          <p>
            Spam.shop arma una <Term k="granja-de-enlaces">granja de enlaces</Term>: páginas falsas, sin contenido, que sólo
            existen para enlazarla. Cada una recibe el piso del salto aleatorio y se lo pasa a Spam.shop, que les devuelve el
            favor.
          </p>
          <p>
            <span className="ac-try">Probá: sumá páginas falsas</span>
            <br />
            ¿Cuántas hacen falta para que Spam.shop quede primera?
          </p>
          <p>
            <RetoGranja />
          </p>
        </>,
        <>
          <span className="ac-year">Enero de 2005</span>
          <p>
            Los blogs se llenaban de comentarios con enlaces para inflar PageRank. Google propuso el{" "}
            <Term k="nofollow">atributo nofollow</Term>: un enlace marcado así no cuenta como voto.
          </p>
          <p>
            <span className="ac-try">Probá: tocá «Sin contar la granja»</span>
            <br />
            Los enlaces de la granja dejan de votar y Spam.shop vuelve al fondo.
          </p>
        </>,
        <>
          <span className="ac-year">24 de abril de 2012</span>
          <p>
            Google lanzó Penguin, una actualización contra los esquemas de enlaces. Para entonces PageRank era una{" "}
            <Term k="senal-de-ranking">señal de ranking</Term> entre muchas: el texto de la página, el{" "}
            <Term k="anchor-text">texto ancla</Term> de los enlaces, si el resultado responde lo que buscaste.
          </p>
          <p>
            El 15 de abril de 2016 Google apagó el número de PageRank que mostraba su barra de herramientas. El cálculo siguió
            adentro; lo que se terminó fue el número público que alimentaba la compraventa de enlaces.
          </p>
        </>,
      ]}
    />
  );
}

function RetoGranja() {
  const [done] = useReto("granja-top");
  return <RetoBadge done={done}>Spam.shop primera</RetoBadge>;
}

function GranjaGraphic({ step }: { step: number }) {
  const [k, setK] = useState(0);
  const [nf, setNf] = useState(false);
  useStepReset(step, (s) => {
    if (s <= 1) setNf(false);
    if (s >= 2 && k === 0) setK(8);
  });
  const [done, marcar] = useReto("granja-top");
  const g = useMemo(() => conGranja(TIENDA, k, nf), [k, nf]);
  const n = g.nodos.length;
  const pr = useMemo(() => pagerank(n, g.aristas).pr, [n, g]);
  const rk = ranking(pr);
  const puesto = rk.indexOf(SPAM) + 1;
  const max = Math.max(...pr);

  useEffect(() => {
    if (puesto === 1 && !done) marcar();
  }, [puesto, done, marcar]);

  return (
    <Frame
      readout={<Readout label="Spam.shop" value={`puesto ${puesto} de ${n} · ${pct(pr[SPAM])}`} sub={`${k} páginas falsas${nf ? " · no cuentan" : ""}`} />}
      controls={
        <>
          <Btn solid onClick={() => setK((x) => Math.min(14, x + 1))} disabled={k >= 14}>
            + página falsa
          </Btn>
          <Btn onClick={() => setK((x) => Math.max(0, x - 1))} disabled={k <= 0}>
            − una
          </Btn>
          {step >= 2 && (
            <Btn active={nf} onClick={() => setNf((v) => !v)}>
              Sin contar la granja
            </Btn>
          )}
        </>
      }
    >
      <Canvas label="Una tienda, un competidor y su granja de páginas falsas">
        {(w, h) => (
          <GrafoSvg
            e={escala(w, h)}
            nodos={g.nodos}
            aristas={g.aristas}
            radio={(i) => (i > SPAM ? 6 : radioPR(pr[i], 6, w, h))}
            fill={(i) => (i === SPAM ? CORAL : i > SPAM ? "#fde2d6" : tinta(pr[i], max))}
            stroke={(i) => (i >= SPAM ? CORAL : "#0a0a0a")}
            sub={(i) => (i <= SPAM ? pct(pr[i]) : null)}
            estilo={(_, [a, b]) => (a > SPAM || b > SPAM ? { stroke: "rgba(240,82,31,.45)", width: 1.2 } : {})}
          />
        )}
      </Canvas>
    </Frame>
  );
}

/* ═══════════════════════ 9. Caso real: Wikipedia ═══════════════════════ */

const NW = WIKI_NODOS.length;
const IN_W = entrantes(NW, WIKI_ARISTAS);
const PR_W85 = pagerank(NW, WIKI_ARISTAS, 0.85).pr;
const WWW = WIKI_NODOS.findIndex((n) => n.full === "World Wide Web");
const MOTOR = WIKI_NODOS.findIndex((n) => n.full === "Motor de búsqueda");
const GOOGLE = WIKI_NODOS.findIndex((n) => n.full === "Google");
const FI = WIKI_NODOS.findIndex((n) => n.full === "Factor de impacto");
const OUT_WWW = WIKI_ARISTAS.filter(([a]) => a === WWW).length;
const PR_W50 = pagerank(NW, WIKI_ARISTAS, 0.5).pr;

export function EscenaWikipedia() {
  return (
    <Scene
      id="pr-wikipedia"
      eyebrow="Caso real"
      title="Quince artículos de Wikipedia y sus enlaces"
      graphic={(step) => <WikiGraphic step={step} />}
      steps={[
        <>
          <p>
            Datos reales: 15 artículos de la Wikipedia en español sobre buscadores y PageRank, y los {WIKI_ARISTAS.length}{" "}
            enlaces que hay entre ellos. Los bajamos con la API de MediaWiki el 5 de diciembre de 2026; incluyen los enlaces de
            las plantillas de navegación del pie de cada artículo.
          </p>
          <p>El PageRank lo calcula tu navegador ahora mismo, con d = 0,85.</p>
        </>,
        <>
          <p>
            Primero quedó <strong>Motor de búsqueda</strong>, con {pct(PR_W85[MOTOR])} y {IN_W[MOTOR]} enlaces entrantes.
            Google recibe {IN_W[GOOGLE]} y quedó segundo.
          </p>
          <p>
            <span className="ac-try">Probá: tocá «WWW»</span>
            <br />
            WWW recibe {IN_W[WWW]} enlaces y tiene {OUT_WWW} sola salida dentro del grupo: a Motor de búsqueda. Le pasa su
            voto entero. Es el efecto de la fórmula visto en datos de verdad.
          </p>
        </>,
        <>
          <p>
            <span className="ac-try">Probá: tocá «F. de impacto»</span>
            <br />
            Factor de impacto no enlaza a ninguno de los otros 14: dentro de este grupo es una página colgante. Cadena de
            Márkov y Vector propio no reciben ningún enlace del grupo y quedan en el piso.
          </p>
          <p>
            Ojo con lo que medís: esto es PageRank <strong>dentro</strong> de un recorte de 15 artículos. En la Wikipedia
            completa los números son otros.
          </p>
        </>,
        <>
          <p>
            <span className="ac-try">Probá: bajá d a 0,5</span>
            <br />
            Con d = 0,5 Google pasa al primer puesto ({pct(PR_W50[GOOGLE])} contra {pct(PR_W50[MOTOR])}). Cuanto más chico es
            d, más pesa el piso parejo y más se parece el ranking a contar enlaces.
          </p>
          <p>Moraleja práctica: si comparás rankings, compará con el mismo d.</p>
        </>,
      ]}
    />
  );
}

function WikiGraphic({ step }: { step: number }) {
  const [sel, setSel] = useStepOverride<number | null>(step, step === 1 ? WWW : step === 2 ? FI : null);
  const [d, setD] = useStepOverride(step, 0.85);
  const pr = useMemo(() => pagerank(NW, WIKI_ARISTAS, d).pr, [d]);
  const rk = ranking(pr);
  const max = Math.max(...pr);
  const s = sel;
  return (
    <Frame
      readout={
        s === null ? (
          <Readout label={`Top 3 con d = ${fmt(d, 2)}`} value={rk.slice(0, 3).map((i) => WIKI_NODOS[i].label).join(" · ")} sub="tocá un artículo para ver sus enlaces" />
        ) : (
          <Readout
            label={WIKI_NODOS[s].full}
            value={`${pct(pr[s])} · puesto ${rk.indexOf(s) + 1}`}
            sub={`recibe ${IN_W[s]} · enlaza a ${WIKI_ARISTAS.filter(([a]) => a === s).length}`}
          />
        )
      }
      controls={
        <>
          <Range label="d" value={d} min={0.3} max={0.95} step={0.01} onChange={setD} format={(v) => fmt(v, 2)} />
          <span className="ac-note">
            <span style={{ color: CYAN, fontWeight: 700 }}>salen</span> · <span style={{ color: CORAL, fontWeight: 700 }}>llegan</span>
          </span>
        </>
      }
    >
      <Canvas label="Grafo de 15 artículos de Wikipedia en español con su PageRank">
        {(w, h) => (
          <GrafoSvg
            e={escala(w, h, { L: 52, R: 52, T: 96, B: 40 })}
            nodos={WIKI_NODOS}
            aristas={WIKI_ARISTAS}
            radio={(i) => radioPR(pr[i], NW, w, h) * 0.75}
            fill={(i) => (i === s ? "#0a0a0a" : tinta(pr[i], max))}
            sub={(i) => (w >= 560 || i === s ? pct(pr[i]) : null)}
            estilo={(_, [a, b]) =>
              s === null ? { opacity: 0.35, width: 1 } : a === s ? { stroke: CYAN, width: 2 } : b === s ? { stroke: CORAL, width: 2 } : { opacity: 0.08, width: 1 }
            }
            onNodo={(i) => setSel(i === s ? null : i)}
          />
        )}
      </Canvas>
    </Frame>
  );
}

/* ═══════════════════════ 10. Enlazado interno ═══════════════════════ */

export function EscenaSeo() {
  return (
    <Scene
      id="pr-seo"
      eyebrow="En tu trabajo"
      title="Tu menú y tus enlaces deciden a quién le das autoridad"
      graphic={(step) => <SeoGraphic step={step} />}
      steps={[
        <>
          <p>
            Volvamos a la pregunta del editor. Un sitio de running (ilustrativo): Inicio, tres secciones, seis notas y una{" "}
            <Term k="pagina-pilar">página pilar</Term>, la «Guía pilar», que es la que querés posicionar.
          </p>
          <p>
            Con el <Term k="enlazado-interno">enlazado interno</Term> mínimo (Inicio → secciones → notas, y logo a Inicio)
            la guía queda en el fondo, empatada con las notas de Equipo: sólo la enlaza esa sección.
          </p>
        </>,
        <>
          <p>
            <span className="ac-try">Probá: prendé y apagá el menú global</span>
            <br />
            El <Term k="menu-global">menú global</Term> pone las tres secciones en todas las páginas. Las secciones pasan a
            juntar más que Inicio. La guía no se entera.
          </p>
        </>,
        <>
          <p>
            <span className="ac-try">Probá: prendé «Notas → guía»</span>
            <br />
            Cada nota enlaza a la guía desde el texto. La guía salta al segundo puesto: seis páginas le mandan una parte de su
            voto.
          </p>
          <p>Para un buscador, eso es lo que dice tu sitio: «esta es la página importante sobre este tema».</p>
        </>,
        <>
          <p>
            Con los dos prendidos, la guía baja respecto del paso anterior: cada nota ahora reparte su voto entre más enlaces
            y a la guía le toca una porción más chica. Un menú enorme diluye cada enlace del texto.
          </p>
          <p>
            Hubo quien quiso «esculpir» el reparto marcando enlaces internos con nofollow. En 2009 Google cambió cómo los
            trata, y ese truco dejó de concentrar autoridad.
          </p>
        </>,
        <>
          <p>
            Lo que sí podés hacer el lunes: exportar los enlaces internos de tu rastreador, calcular el PageRank interno con
            networkx y mirar si las páginas que te importan están arriba. Si una página clave está en el fondo, no le falta
            contenido: le faltan enlaces.
          </p>
          <p>
            Recordá que es un modelo del reparto de enlaces, no el ranking de Google. Sirve para encontrar páginas huérfanas o
            mal enlazadas.
          </p>
        </>,
      ]}
    />
  );
}

function SeoGraphic({ step }: { step: number }) {
  const [menu, setMenu] = useState(false);
  const [ctx, setCtx] = useState(false);
  useStepReset(step, (s) => {
    setMenu(s === 1 || s === 3);
    setCtx(s >= 2);
  });
  const g = useMemo(() => sitioSeo(menu, ctx), [menu, ctx]);
  const n = g.nodos.length;
  const pr = useMemo(() => pagerank(n, g.aristas).pr, [n, g]);
  const rk = ranking(pr);
  const max = Math.max(...pr);
  return (
    <Frame
      readout={<Readout label="Guía pilar" value={`puesto ${rk.indexOf(PILAR) + 1} de ${n} · ${pct(pr[PILAR])}`} sub={`Inicio ${pct(pr[0])} · cada sección ${pct((pr[1] + pr[2] + pr[3]) / 3)}`} />}
      controls={
        <>
          <Btn active={menu} onClick={() => setMenu((v) => !v)}>
            Menú global
          </Btn>
          <Btn active={ctx} onClick={() => setCtx((v) => !v)}>
            Notas → guía
          </Btn>
        </>
      }
    >
      <Canvas label="Sitio de running con su enlazado interno y el PageRank de cada página">
        {(w, h) => (
          <GrafoSvg
            e={escala(w, h, { L: 30, R: 30, T: 92, B: 36 })}
            nodos={g.nodos}
            aristas={g.aristas}
            radio={(i) => radioPR(pr[i], n, w, h) * 0.8}
            fill={(i) => (i === PILAR ? CORAL : tinta(pr[i], max))}
            stroke={(i) => (i === PILAR ? CORAL : "#0a0a0a")}
            sub={(i) => (i <= 3 || i === PILAR || w >= 700 ? pct(pr[i]) : null)}
            estilo={(_, [a, b]) => (b === PILAR ? { stroke: CORAL, width: 2 } : a > 0 && b >= 1 && b <= 3 && a !== 0 && menu ? { opacity: 0.25, width: 1 } : { opacity: 0.6 })}
          />
        )}
      </Canvas>
    </Frame>
  );
}
