"use client";

import { useEffect, useMemo, useState } from "react";
import { Btn, Canvas, Frame, Layer, Range, Readout, RetoBadge, Scene, Term, fmt, useReto, useStepOverride, useStepReset } from "@/app/academy/_kit";
import { CORAL, CYAN, GrafoSvg, escala, pct, radioPR, tinta } from "./comun";
import { SITIO, TRAMPAS, historia, pagerank, ranking, salidas, vueltasHasta, type Arista, type Colgantes } from "./math";
import { PR_SITIO } from "./escenas-1";

const N = SITIO.nodos.length;
const OUT = salidas(N, SITIO.aristas);
const MAXPR = Math.max(...PR_SITIO);
const nombre = (i: number) => SITIO.nodos[i].label;

/* ═══════════════════════ 4. La fórmula ═══════════════════════ */

export function EscenaFormula() {
  return (
    <Scene
      id="pr-formula"
      eyebrow="La fórmula"
      title="Cada página reparte su voto entre sus enlaces"
      graphic={(step) => <FormulaGraphic step={step} />}
      steps={[
        <>
          <p>
            Ya viste que contar enlaces no alcanza. ¿Cómo se escribe «vale más un voto de alguien importante»?
          </p>
          <p>
            Primera regla: cada página tiene un puntaje y lo reparte <strong>en partes iguales</strong> entre sus enlaces
            de salida, su <Term k="grado-salida">grado de salida</Term>. Política tiene tres flechas: a cada destino le
            manda un tercio de lo suyo.
          </p>
          <p>
            <span className="ac-try">Probá: tocá una página</span>
            <br />
            Las flechas cian muestran lo que <strong>recibe</strong> y de quién.
          </p>
        </>,
        <>
          <p>Segunda regla: tu puntaje es la suma de lo que te mandan. Para una página <em>i</em>:</p>
          <div className="ac-eq">PR(i) = Σ PR(j) / L(j)</div>
          <p>
            donde la suma recorre las páginas <em>j</em> que te enlazan y <em>L(j)</em> es cuántos enlaces de salida tiene
            cada una. Arriba ves la cuenta para la página que elegiste.
          </p>
        </>,
        <>
          <p>Falta el surfista aburrido. Con probabilidad 1 − d salta a cualquiera de las N páginas:</p>
          <div className="ac-eq">PR(i) = (1 − d) / N + d · Σ PR(j) / L(j)</div>
          <p>
            Con d = 0,85 y N = 7, cada página arranca con un piso de 0,15 / 7 ≈ 2,1 % y el resto llega por los enlaces.
            Todos los puntajes suman 1.
          </p>
          <p>
            En el paper de 1998 la fórmula aparece sin dividir por N. Así escrita, los puntajes suman N en vez de 1; el orden
            queda igual.
          </p>
        </>,
        <>
          <p>
            Mirá la trampa: para saber el puntaje de Nota Debate necesitás el de Política, que depende del de Nota Debate.
            Todo depende de todo.
          </p>
          <p>
            La salida es repetir la cuenta: arrancás con todas iguales, aplicás la fórmula, y con los números nuevos la volvés
            a aplicar. Cada vuelta se parece más a la anterior. Es lo que hace el capítulo de la{" "}
            <Term k="iteracion-de-potencias">iteración de potencias</Term>.
          </p>
        </>,
      ]}
    />
  );
}

function FormulaGraphic({ step }: { step: number }) {
  const [sel, setSel] = useState(4);
  const d = step >= 2 ? 0.85 : 1;
  const llegan = SITIO.aristas.filter(([, b]) => b === sel).map(([a]) => a);
  const aportes = llegan.map((j) => PR_SITIO[j] / OUT[j].length);
  const suma = aportes.reduce((a, b) => a + b, 0);
  const piso = (1 - 0.85) / N;
  const total = step >= 2 ? piso + 0.85 * suma : suma;
  return (
    <Frame
      readout={
        step === 0 ? (
          <Readout label={`Lo que recibe ${nombre(sel)}`} value={llegan.map((j) => `${nombre(j)} ÷ ${OUT[j].length}`).join(" + ") || "nada"} sub="cada una divide su puntaje por sus salidas" />
        ) : (
          <Readout
            label={`PR(${nombre(sel)})`}
            value={step >= 2 ? `${fmt(piso * 100, 1)} + 0,85 × ${fmt(suma * 100, 1)} = ${pct(total)}` : `${aportes.map((a) => fmt(a * 100, 1)).join(" + ")} = ${fmt(suma * 100, 1)}`}
            sub={step >= 2 ? "en puntos de porcentaje" : `sin salto aleatorio (d = ${fmt(d, 0)}), en puntos`}
          />
        )
      }
    >
      <Canvas label="Grafo del sitio con lo que recibe la página elegida por cada enlace">
        {(w, h) => (
          <GrafoSvg
            e={escala(w, h)}
            nodos={SITIO.nodos}
            aristas={SITIO.aristas}
            radio={(i) => radioPR(PR_SITIO[i], N, w, h)}
            fill={(i) => (i === sel ? CYAN : tinta(PR_SITIO[i], MAXPR))}
            stroke={(i) => (i === sel ? CYAN : "#0a0a0a")}
            sub={(i) => pct(PR_SITIO[i])}
            estilo={(_, [a, b]) =>
              b === sel
                ? { stroke: CYAN, width: 3, label: step >= 1 ? fmt((PR_SITIO[a] / OUT[a].length) * 100, 1) : `÷${OUT[a].length}` }
                : { opacity: 0.45 }
            }
            onNodo={setSel}
          />
        )}
      </Canvas>
    </Frame>
  );
}

/* ═══════════════════════ 5. Tocá los enlaces ═══════════════════════ */

const PODIO = 6; // Contacto

export function EscenaEnlaces() {
  return (
    <Scene
      id="pr-enlaces"
      eyebrow="Laboratorio"
      title="Cambiá los enlaces y mirá cómo se mueve el ranking"
      graphic={(step) => <EnlacesGraphic step={step} />}
      steps={[
        <>
          <p>
            Ahora el sitio es tuyo. Cada cambio recalcula el PageRank de las siete páginas al instante, con la fórmula que
            acabás de ver.
          </p>
          <p>
            <span className="ac-try">Probá: tocá una página y después otra</span>
            <br />
            Si el enlace no existía, lo creás; si existía, lo borrás. Arriba te dice qué página elegiste como origen.
          </p>
        </>,
        <>
          <p>
            El arreglo más común en un sitio real: que el logo de cada nota enlace a Inicio. Tocá «Logo a Inicio».
          </p>
          <p>
            Inicio sube al primer puesto. Cada página le manda una parte de su voto, y como Inicio reparte lo suyo entre
            pocas secciones, esas secciones también suben.
          </p>
        </>,
        <>
          <p>
            Lo contrario también pasa. Si una página tiene muchos enlaces de salida, cada uno lleva una parte más chica de su
            puntaje. Agregar un enlace desde Política a Contacto le saca un poco a Nota Debate y a Nota Encuesta.
          </p>
          <p>
            Por eso el PageRank de una página depende de decisiones que tomás en <strong>otras</strong> páginas.
          </p>
        </>,
        <>
          <p>
            <span className="ac-try">Desafío: llevá Contacto al podio</span>
            <br />
            Hoy está en el puesto 6. Con enlaces nuevos (o borrando otros) dejala entre las tres primeras.
          </p>
          <p>
            <RetoContacto />
          </p>
        </>,
      ]}
    />
  );
}

function RetoContacto() {
  const [done] = useReto("contacto-podio");
  return <RetoBadge done={done}>Contacto entre las tres primeras</RetoBadge>;
}

const LOGO: Arista[] = [1, 2, 3, 4, 5, 6].map((i) => [i, 0] as Arista);

function EnlacesGraphic({ step }: { step: number }) {
  const [aristas, setAristas] = useState<Arista[]>(SITIO.aristas);
  const [origen, setOrigen] = useState<number | null>(null);
  const [done, marcar] = useReto("contacto-podio");
  const pr = useMemo(() => pagerank(N, aristas).pr, [aristas]);
  const rk = ranking(pr);
  const max = Math.max(...pr);
  const puestoContacto = rk.indexOf(PODIO) + 1;

  useEffect(() => {
    if (puestoContacto <= 3 && !done) marcar();
  }, [puestoContacto, done, marcar]);

  const tocar = (i: number) => {
    if (origen === null) return setOrigen(i);
    if (origen === i) return setOrigen(null);
    const o = origen;
    setAristas((as) => (as.some(([a, b]) => a === o && b === i) ? as.filter(([a, b]) => !(a === o && b === i)) : [...as, [o, i]]));
    setOrigen(null);
  };

  return (
    <Frame
      readout={
        <Readout
          label={origen === null ? "Ranking" : `Origen: ${nombre(origen)}`}
          value={origen === null ? rk.slice(0, 3).map((i, k) => `${k + 1}. ${nombre(i)}`).join("  ") : "tocá el destino"}
          sub={origen === null ? `Contacto: puesto ${puestoContacto} · ${aristas.length} enlaces` : "tocá la misma página para cancelar"}
        />
      }
      controls={
        <>
          <Btn
            onClick={() => {
              setAristas((as) => [...as.filter(([a, b]) => !(b === 0 && LOGO.some(([x]) => x === a))), ...LOGO]);
              setOrigen(null);
            }}
          >
            Logo a Inicio
          </Btn>
          <Btn
            onClick={() => {
              setAristas(SITIO.aristas);
              setOrigen(null);
            }}
          >
            Restaurar
          </Btn>
          {step >= 3 && <RetoBadge done={done}>Contacto al podio</RetoBadge>}
        </>
      }
    >
      <Canvas label="Sitio editable: tocá dos páginas para crear o borrar un enlace">
        {(w, h) => (
          <GrafoSvg
            e={escala(w, h)}
            nodos={SITIO.nodos}
            aristas={aristas}
            radio={(i) => radioPR(pr[i], N, w, h)}
            fill={(i) => (i === origen ? CORAL : tinta(pr[i], max))}
            stroke={(i) => (i === origen ? CORAL : "#0a0a0a")}
            sub={(i) => `${rk.indexOf(i) + 1}.º · ${pct(pr[i])}`}
            estilo={(_, [a]) => (a === origen ? { stroke: CORAL, width: 2.4 } : {})}
            onNodo={tocar}
          />
        )}
      </Canvas>
    </Frame>
  );
}

/* ═══════════════════════ 6. Amortiguación, colgantes y trampas ═══════════════════════ */

const NT = TRAMPAS.nodos.length;

export function EscenaAmortiguacion() {
  return (
    <Scene
      id="pr-amortiguacion"
      eyebrow="Por qué hace falta el 0,85"
      title="Páginas sin salida y trampas que se lo quedan todo"
      graphic={(step) => <AmortGraphic step={step} />}
      steps={[
        <>
          <p>
            Otro sitio, con dos problemas reales. El <strong>PDF</strong> no enlaza a nada: es una{" "}
            <Term k="pagina-colgante">página colgante</Term>. <strong>Foro A</strong> y <strong>Foro B</strong> sólo se
            enlazan entre ellos: el surfista que entra no sale más por enlaces. Es una{" "}
            <Term k="trampa-de-arana">trampa</Term>.
          </p>
          <p>Con d = 0,85 todo funciona: los foros se llevan bastante, pero las demás páginas conservan su parte.</p>
        </>,
        <>
          <p>
            <span className="ac-try">Probá: subí d hasta 1</span>
            <br />
            Sin aburrimiento, el surfista que cae en los foros no sale nunca. Con d = 1 los foros se quedan con el 100 % y el
            resto queda en 0.
          </p>
          <p>
            El salto aleatorio es lo que rescata la masa encerrada: con probabilidad 1 − d el surfista escapa de cualquier
            trampa.
          </p>
        </>,
        <>
          <p>
            Ahora el PDF. Cuando el surfista llega ahí, no tiene enlace que seguir. Si la fórmula no dice nada, el puntaje
            que entra al PDF desaparece en cada vuelta.
          </p>
          <p>
            <span className="ac-try">Probá: cambiá a «Se pierde»</span>
            <br />
            La suma total, arriba, deja de ser 100 %. La solución habitual es tratar a cada colgante como si enlazara a todas
            las páginas: su puntaje se reparte entre todas por igual.
          </p>
        </>,
        <>
          <p>
            <span className="ac-try">Probá: bajá d hasta 0</span>
            <br />
            El otro extremo: el surfista nunca sigue un enlace, salta siempre al azar, y todas las páginas quedan con 1/6.
            Los enlaces dejan de importar.
          </p>
          <p>
            El 0,85 es un punto medio: los enlaces mandan, pero no tanto como para que una trampa se lo quede todo. Además,
            cuanto más chico es d, menos vueltas hacen falta para calcularlo.
          </p>
        </>,
      ]}
    />
  );
}

function AmortGraphic({ step }: { step: number }) {
  const [d, setD] = useStepOverride(step, step === 1 ? 0.97 : step === 3 ? 0.3 : 0.85);
  const [colg, setColg] = useState<Colgantes>("reparte");
  useStepReset(step, (s) => setColg(s === 2 ? "pierde" : "reparte"));
  const r = useMemo(() => pagerank(NT, TRAMPAS.aristas, d, { colg, max: 3000, tol: 1e-10 }), [d, colg]);
  // Con d = 1 la trampa de dos páginas oscila; el promedio de dos vueltas da el reparto de largo plazo.
  const sig = d >= 0.999 ? historiaUna(r.pr, d, colg) : null;
  const pr = sig ? r.pr.map((v, i) => (v + sig[i]) / 2) : r.pr;
  const foros = pr[4] + pr[5];
  const total = pr.reduce((a, b) => a + b, 0);
  const max = Math.max(...pr, 0.01);
  return (
    <Frame
      readout={
        <Readout
          label={step === 2 ? "Suma de todos los puntajes" : "Se lo quedan los foros"}
          value={step === 2 ? pct(total) : pct(foros)}
          sub={step === 2 ? `los foros: ${pct(foros)}` : `suma total: ${pct(total)}`}
        />
      }
      controls={
        <>
          <Range label="d" value={d} min={0} max={1} step={0.01} onChange={setD} format={(v) => fmt(v, 2)} />
          <Btn active={colg === "reparte"} onClick={() => setColg("reparte")}>
            Se reparte
          </Btn>
          <Btn active={colg === "pierde"} onClick={() => setColg("pierde")}>
            Se pierde
          </Btn>
        </>
      }
    >
      <Canvas label="Sitio con una página sin salida y dos foros que sólo se enlazan entre sí">
        {(w, h) => (
          <GrafoSvg
            e={escala(w, h)}
            nodos={TRAMPAS.nodos}
            aristas={TRAMPAS.aristas}
            radio={(i) => radioPR(pr[i], NT, w, h)}
            fill={(i) => (i >= 4 ? (pr[i] > 0.3 ? CORAL : tinta(pr[i], max)) : tinta(pr[i], max))}
            stroke={(i) => (i === 3 ? CORAL : "#0a0a0a")}
            sub={(i) => pct(pr[i])}
            extra={
              <Layer on={colg === "pierde"}>
                <text x={escala(w, h).px(0.15)} y={escala(w, h).py(0.88) - radioPR(pr[3], NT, w, h) - 8} textAnchor="middle" fontSize={12} fontWeight={700} fill={CORAL}>
                  se escapa ↓
                </text>
              </Layer>
            }
          />
        )}
      </Canvas>
    </Frame>
  );
}

function historiaUna(pr: number[], d: number, colg: Colgantes) {
  return pagerank(NT, TRAMPAS.aristas, d, { colg, max: 1, inicio: pr }).pr;
}

/* ═══════════════════════ 7. Iteración de potencias ═══════════════════════ */

const VUELTAS = 40;

export function EscenaPotencias() {
  return (
    <Scene
      id="pr-potencias"
      eyebrow="Cómo se calcula"
      title="Repartir, repetir, hasta que nada se mueva"
      graphic={(step) => <PotenciasGraphic step={step} />}
      steps={[
        <>
          <p>
            Vuelta 0: todas las páginas arrancan con lo mismo, 1/7 ≈ 14,3 %. Todavía no sabés nada.
          </p>
          <p>
            <span className="ac-try">Probá: tocá «Una vuelta» varias veces</span>
            <br />
            Cada vuelta aplica la fórmula a las siete páginas a la vez con los puntajes de la vuelta anterior. Los círculos
            cambian de tamaño.
          </p>
        </>,
        <>
          <p>
            Abajo está el <strong>error</strong> de cada vuelta: cuánto cambiaron, sumados, los siete puntajes respecto de la
            vuelta anterior. La escala es logarítmica: cada raya es diez veces menos.
          </p>
          <p>
            Cae en línea recta: en cada vuelta se achica más o menos en la misma proporción. Eso es la{" "}
            <Term k="convergencia">convergencia</Term>.
          </p>
        </>,
        <>
          <p>
            ¿Cuándo cortás? Cuando el error baja de una <Term k="tolerancia">tolerancia</Term> que elegís. Con d = 0,85 este
            sitio necesita {vueltasHasta(N, SITIO.aristas, 0.85, 1e-4)} vueltas para bajar de 0,0001 y{" "}
            {vueltasHasta(N, SITIO.aristas, 0.85, 1e-6)} para bajar de 0,000001.
          </p>
          <p>
            Lo que repetís es multiplicar el vector de puntajes por la <Term k="matriz-de-transicion">matriz de
            transición</Term>. El resultado final es su <Term k="vector-propio">vector propio</Term> principal, como dice el
            paper de 1998.
          </p>
        </>,
        <>
          <p>
            <span className="ac-try">Probá: mové d</span>
            <br />
            Con d más cerca de 1 los puntajes tardan más en asentarse: en cada vuelta el error se multiplica, como mucho, por d. Con d = 0,99 este sitio pide {vueltasHasta(N, SITIO.aristas, 0.99, 1e-6)} vueltas.
          </p>
          <p>
            En la web entera eso es mucho: millones de páginas por vuelta. Por eso Google calculaba PageRank aparte, antes de
            cualquier búsqueda, y no en el momento.
          </p>
        </>,
      ]}
    />
  );
}

function PotenciasGraphic({ step }: { step: number }) {
  const [t, setT] = useState(0);
  const [d, setD] = useStepOverride(step, 0.85);
  const h = useMemo(() => historia(N, SITIO.aristas, d, 400), [d]);
  const errores = useMemo(() => h.slice(1).map((v, k) => v.reduce((a, x, i) => a + Math.abs(x - h[k][i]), 0)), [h]);
  const pr = h[Math.min(t, h.length - 1)];
  const max = Math.max(...pr);
  const err = t > 0 ? errores[t - 1] : NaN;
  const grafico = step >= 1;
  const tope = Math.max(VUELTAS, t);
  return (
    <Frame
      readout={<Readout label={`Vuelta ${t} · d = ${fmt(d, 2)}`} value={t ? `error ${err < 0.0001 ? err.toExponential(1).replace(".", ",") : fmt(err, 4)}` : "todas iguales"} sub={`Nota Debate: ${pct(pr[4])}`} />}
      controls={
        <>
          <Btn solid onClick={() => setT((x) => Math.min(400, x + 1))}>
            Una vuelta
          </Btn>
          <Btn onClick={() => setT((x) => Math.min(400, x + 10))}>+10</Btn>
          <Btn onClick={() => setT(0)}>Reiniciar</Btn>
          {step >= 3 && <Range label="d" value={d} min={0.5} max={0.99} step={0.01} onChange={setD} format={(v) => fmt(v, 2)} />}
        </>
      }
    >
      <Canvas label="Iteración de potencias: puntajes del sitio en cada vuelta y error que baja">
        {(w, hh) => {
          const alto = grafico ? hh * 0.58 : hh;
          const e = escala(w, alto, { L: 44, R: 44, T: 92, B: 30 });
          const gy0 = alto + 8;
          const gy1 = hh - 26;
          const gx0 = 52;
          const gx1 = w - 16;
          const lo = -8;
          const sy = (v: number) => gy0 + ((0 - Math.log10(Math.max(v, 1e-8))) / -lo) * (gy1 - gy0);
          const sx = (k: number) => gx0 + (k / tope) * (gx1 - gx0);
          return (
            <>
              <GrafoSvg
                e={e}
                nodos={SITIO.nodos}
                aristas={SITIO.aristas}
                radio={(i) => radioPR(pr[i], N, w, alto) * 0.85}
                fill={(i) => tinta(pr[i], max)}
                sub={(i) => pct(pr[i])}
                etiqueta={(i) => (w < 480 ? nombre(i).replace("Nota ", "") : nombre(i))}
              />
              <Layer on={grafico}>
                <g aria-hidden>
                  {[0, -2, -4, -6, -8].map((p) => (
                    <g key={p}>
                      <line x1={gx0} x2={gx1} y1={sy(10 ** p)} y2={sy(10 ** p)} stroke="rgba(10,10,15,.08)" />
                      <text x={gx0 - 6} y={sy(10 ** p) + 4} textAnchor="end" fontSize={11} fill="#5b6470" fontFamily="var(--font-geist-mono),monospace">
                        {p === 0 ? "1" : `1e${p}`}
                      </text>
                    </g>
                  ))}
                  <line x1={gx0} x2={gx0} y1={gy0} y2={gy1} stroke="rgba(10,10,15,.2)" />
                  <text x={(gx0 + gx1) / 2} y={hh - 8} textAnchor="middle" fontSize={11.5} fill="#5b6470">
                    vuelta (0 a {tope}) · error en escala logarítmica
                  </text>
                  {step >= 2 && <line x1={gx0} x2={gx1} y1={sy(1e-4)} y2={sy(1e-4)} stroke={CORAL} strokeDasharray="4 4" />}
                  {errores.slice(0, t).map((v, k) => (
                    <circle key={k} cx={sx(k + 1)} cy={sy(v)} r={2.6} fill={v < 1e-4 ? CORAL : CYAN} />
                  ))}
                </g>
              </Layer>
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}
