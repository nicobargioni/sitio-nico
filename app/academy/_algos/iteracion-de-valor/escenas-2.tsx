"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Btn, CORAL, Canvas, Frame, Range, Readout, RetoBadge, Scene, Term, fmt, useReto, useStepReset } from "@/app/academy/_kit";
import { Grilla, geo, useVisible } from "./comun";
import { ACCIONES, CIUDAD, DOS_PREMIOS, NOMBRE_ACCION, PRECIPICIO, activa, episodio, politica, qValor, resolver } from "./math";

const SLIP = 0.2;
const GAMMA = 0.9;
const SOL = resolver(CIUDAD, GAMMA, SLIP);
const POL = politica(CIUDAD, SOL.V, GAMMA, SLIP);

/* ═══════════════════════ 4. Bellman ═══════════════════════ */

export function EscenaBellman() {
  return (
    <Scene
      id="bellman"
      eyebrow="De dónde sale · años 50"
      title="La ecuación de un matemático que esquivaba la palabra «investigación»"
      graphic={(step) => <BellmanGraphic step={step} />}
      steps={[
        <>
          <span className="ac-year">1957</span>
          <p>
            Richard Bellman llegó a la corporación RAND, en California, en 1950, y estudió problemas de decisiones en
            varias etapas: cómo planificar una serie de movidas cuando cada una cambia la situación de la siguiente.
            En 1957 juntó esos trabajos en el libro <em>Dynamic Programming</em> (Princeton University Press).
          </p>
          <p>
            En su autobiografía contó por qué eligió ese nombre: en el Departamento de Defensa la palabra
            «investigación» caía mal, y «programación dinámica» sonaba bien y no le daba a nadie motivo para objetar.
            Así nació la <Term k="programacion-dinamica">programación dinámica</Term>.
          </p>
        </>,
        <>
          <p>
            Su idea central, el <Term k="principio-de-optimalidad">principio de optimalidad</Term>: si sabés cuánto vale
            cada casilla vecina, el valor de la tuya es el de tu mejor movida.
          </p>
          <p className="ac-eq">V(s) = máx sobre a de  Σ P(s′|s,a) · [ R(s′) + γ · V(s′) ]</p>
          <p>
            Es la <Term k="ecuacion-de-bellman">ecuación de Bellman</Term>. Para cada acción, promediás lo que podés
            obtener según adónde podés caer; te quedás con la mejor.
          </p>
        </>,
        <>
          <p>
            <span className="ac-try">Probá: tocá una casilla</span>
            <br />
            Alrededor aparecen los cuatro <Term k="valor-de-accion">valores de acción</Term>, Q(s, a), uno por dirección. El de borde negro es el máximo
            y es el valor de la casilla.
          </p>
          <p>
            Probá una casilla al lado de un pozo: la flecha hacia el pozo vale poco, y la que lo bordea también pierde,
            porque 1 de cada 10 veces la bici patina hacia ahí.
          </p>
        </>,
        <>
          <p>
            Hay un problema circular: para calcular el valor de una casilla necesitás el de sus vecinas, y para el de
            las vecinas necesitás el de la tuya.
          </p>
          <p>Bellman lo resolvió de la manera más terca posible: arrancar con cualquier número y repetir la cuenta.</p>
        </>,
      ]}
    />
  );
}

function BellmanGraphic({ step }: { step: number }) {
  const [sel, setSel] = useState(18);
  useStepReset(step, () => setSel(18));
  const qs = useMemo(() => [0, 1, 2, 3].map((a) => qValor(CIUDAD, SOL.V, sel, a, GAMMA, SLIP)), [sel]);
  const best = qs.indexOf(Math.max(...qs));
  const ver = step >= 2;
  return (
    <Frame
      readout={
        ver ? (
          <Readout label={`Casilla fila ${Math.floor(sel / CIUDAD.w) + 1}, columna ${(sel % CIUDAD.w) + 1}`} value={`V = ${fmt(qs[best], 2)}`} sub={`la mejor movida: ${NOMBRE_ACCION[best]}`} />
        ) : (
          <Readout label="Valores con lluvia y γ = 0,9" value={step === 3 ? "V depende de V" : "una ecuación por casilla"} sub={step === 3 ? "círculo: hay que iterar" : `${CIUDAD.c.filter((c) => c === ".").length} casillas, ${CIUDAD.c.filter((c) => c === ".").length} ecuaciones`} />
        )
      }
    >
      <Canvas label="Mapa con el valor de cada casilla; al tocar una se muestran los cuatro valores de acción">
        {(w, h) => {
          const g = geo(CIUDAD, w, h, 84);
          return (
            <Grilla m={CIUDAD} g={g} V={SOL.V} nums sel={ver ? sel : undefined} inicio={false} onCell={ver ? (s) => activa(CIUDAD, s) && setSel(s) : undefined} etiquetaCelda="Ver la cuenta de la casilla">
              {ver &&
                qs.map((q, a) => {
                  const bw = Math.max(56, g.cs * 0.8);
                  const cx = Math.min(w - bw / 2 - 2, Math.max(bw / 2 + 2, g.cx(sel) + ACCIONES[a][0] * g.cs * 0.62));
                  const cy = g.cy(sel) + ACCIONES[a][1] * g.cs * 0.62;
                  return (
                    <g key={a} pointerEvents="none">
                      <rect x={cx - bw / 2} y={cy - 12} width={bw} height={24} rx={12} fill="#fff" stroke={a === best ? "#0a0a0a" : "rgba(10,10,15,.25)"} strokeWidth={a === best ? 2.5 : 1} />
                      <text x={cx} y={cy + 4.5} textAnchor="middle" fontSize={12} fontWeight={a === best ? 700 : 500} fill={q < 0 ? CORAL : "#0a0a0a"}>
                        {["↑", "→", "↓", "←"][a]} {fmt(q, 2)}
                      </text>
                    </g>
                  );
                })}
            </Grilla>
          );
        }}
      </Canvas>
    </Frame>
  );
}

/* ═══════════════════════ 5. Barridos ═══════════════════════ */

export function EscenaBarridos() {
  return (
    <Scene
      id="barridos"
      eyebrow="El algoritmo"
      title="El valor se derrama desde la meta"
      graphic={(step) => <BarridosGraphic step={step} />}
      steps={[
        <>
          <p>
            La <Term k="iteracion-de-valor">iteración de valor</Term>: arrancá con todas las casillas en 0. Después hacé
            un <Term k="barrido">barrido</Term>: recalculá la ecuación de Bellman en cada casilla usando los valores del
            barrido anterior. Repetí.
          </p>
          <p className="ac-eq">V₍ₖ₊₁₎(s) = máx sobre a de  Σ P(s′|s,a) · [ R(s′) + γ · Vₖ(s′) ]</p>
        </>,
        <>
          <p>
            <span className="ac-try">Probá: tocá «Un barrido» varias veces, después «Correr»</span>
            <br />
            En el primer barrido sólo se enteran las casillas pegadas a la entrega. En el segundo, sus vecinas. El valor
            avanza una casilla por barrido, como agua que se derrama desde la meta.
          </p>
        </>,
        <>
          <p>
            La lectura de arriba muestra el cambio más grande del último barrido, Δ (delta). Cada barrido lo achica:
            como γ es menor que 1, los errores se multiplican por algo menor que 1 en cada vuelta. Eso garantiza la{" "}
            <Term k="convergencia">convergencia</Term>, llegues de donde llegues.
          </p>
          <p>
            La regla práctica para parar: cuando Δ baja de un umbral chico, por ejemplo 0,0001. En esta ciudad pasa en{" "}
            {SOL.deltas.length} barridos.
          </p>
        </>,
      ]}
    />
  );
}

function BarridosGraphic({ step }: { step: number }) {
  const [k, setK] = useState(0);
  const [run, setRun] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const visible = useVisible(stage);
  const max = SOL.hist.length - 1;
  useStepReset(step, (s) => {
    setK(s === 2 ? max : 0);
    setRun(false);
  });
  useEffect(() => {
    if (!run || !visible || k >= max) return;
    const id = window.setTimeout(() => setK((x) => Math.min(max, x + 1)), 420);
    return () => window.clearTimeout(id);
  }, [run, visible, k, max]);
  const V = SOL.hist[k];
  const delta = k > 0 ? SOL.deltas[k - 1] : 0;
  return (
    <div ref={stage} style={{ height: "100%" }}>
      <Frame
        readout={<Readout label={`Barrido ${k} de ${max}`} value={k ? `Δ = ${fmt(delta, k > 15 ? 5 : 3)}` : "todo en 0"} sub={k >= max ? "convergió: Δ < 0,0001" : `valor de la salida: ${fmt(V[CIUDAD.inicio], 3)}`} />}
        controls={
          step >= 1 ? (
            <>
              <Btn onClick={() => { setRun(false); setK((x) => Math.min(max, x + 1)); }} disabled={k >= max}>
                Un barrido
              </Btn>
              <Btn solid onClick={() => (k >= max ? (setK(0), setRun(true)) : setRun(!run))}>
                {k >= max ? "Otra vez" : run ? "Pausar" : "Correr"}
              </Btn>
              <Btn onClick={() => { setRun(false); setK(0); }} disabled={!k}>
                Reiniciar
              </Btn>
            </>
          ) : undefined
        }
      >
        <Canvas label="Valores de cada casilla después de cada barrido de la iteración de valor">
          {(w, h) => {
            const g = geo(CIUDAD, w, h, 84);
            return <Grilla m={CIUDAD} g={g} V={V} nums inicio={false} />;
          }}
        </Canvas>
      </Frame>
    </div>
  );
}

/* ═══════════════════════ 6. Política ═══════════════════════ */

export function EscenaPolitica() {
  return (
    <Scene
      id="politica"
      eyebrow="De números a decisiones"
      title="Las flechas salen solas de los valores"
      graphic={(step) => <PoliticaGraphic step={step} />}
      steps={[
        <>
          <p>
            Con los valores calculados, decidir es fácil: en cada casilla, elegí la acción con mayor Q. Eso es una{" "}
            <Term k="politica">política</Term>, y como mira sólo un paso adelante usando V, se la llama{" "}
            <Term k="politica-codiciosa">codiciosa respecto de V</Term>.
          </p>
          <p className="ac-eq">π(s) = la acción a con mayor Σ P(s′|s,a) · [ R(s′) + γ · V(s′) ]</p>
          <p>Las flechas son esa política. Seguí cualquiera desde una esquina: llegás a la entrega.</p>
        </>,
        <>
          <p>
            Otro mapa: un premio chico (+0,4) a 3 pasos y uno grande (+1) a 7. ¿Cuál conviene? Depende de tu paciencia.
          </p>
          <p>
            <span className="ac-try">Probá: mové γ</span>
            <br />
            Con γ bajo, el cadete va por el chico de la izquierda. Pasando 0,79, las flechas se dan vuelta hacia el
            grande. La cuenta: 0,4 · γ² contra γ⁶.
          </p>
        </>,
        <>
          <p>
            Ahora un borde de pozos: el camino corto los bordea. Sin resbalones, la política va pegada al borde.
          </p>
          <p>
            <span className="ac-try">Probá: subí la probabilidad de patinar</span>
            <br />
            Con 10 %, el cadete se aleja una fila. Con más, en la salida hace algo raro: empuja contra la pared de la
            izquierda, que lo deja quieto, y espera a que un resbalón lo saque hacia arriba, lejos del primer pozo. Nadie
            le enseñó ese truco: sale de la cuenta.
          </p>
        </>,
      ]}
    />
  );
}

function PoliticaGraphic({ step }: { step: number }) {
  const [gamma, setGamma] = useState(0.7);
  const [slip, setSlip] = useState(0);
  const [done, mark] = useReto("gamma-giro");
  useStepReset(step, () => {
    setGamma(0.7);
    setSlip(0);
  });
  const mapa = step === 1 ? DOS_PREMIOS : step >= 2 ? PRECIPICIO : CIUDAD;
  const g0 = step === 1 ? gamma : step >= 2 ? 0.95 : GAMMA;
  const s0 = step === 1 ? 0 : step >= 2 ? slip : SLIP;
  const sol = useMemo(() => (step === 0 ? SOL : resolver(mapa, g0, s0)), [mapa, g0, s0, step]);
  const pol = useMemo(() => (step === 0 ? POL : politica(mapa, sol.V, g0, s0)), [mapa, sol, g0, s0, step]);
  const camino = useMemo(() => episodio(mapa, pol, 0, 1), [mapa, pol]);
  const va = pol[mapa.inicio];
  useEffect(() => {
    if (step === 1 && va === 1) mark();
  }, [step, va, mark]);
  return (
    <Frame
      readout={
        step === 1 ? (
          <Readout label={`γ = ${fmt(gamma, 2)}`} value={va === 3 ? "va por el premio chico" : "va por el premio grande"} sub={`0,4·γ² = ${fmt(0.4 * gamma * gamma, 3)} contra γ⁶ = ${fmt(Math.pow(gamma, 6), 3)}`} />
        ) : step >= 2 ? (
          <Readout label={`Patina el ${fmt(slip * 100, 0)} % de las veces · γ = 0,95`} value={`valor de la salida ${fmt(sol.V[mapa.inicio], 2)}`} sub={slip === 0 ? "sin riesgo: pegado al borde" : "se aleja de los pozos"} />
        ) : (
          <Readout label="Política codiciosa · lluvia, γ = 0,9" value="una flecha por casilla" sub="seguila desde cualquier esquina" />
        )
      }
      controls={
        step === 1 ? (
          <>
            <Range label="γ" value={gamma} min={0.3} max={0.99} step={0.01} onChange={setGamma} format={(v) => fmt(v, 2)} />
            <RetoBadge done={done}>dar vuelta la flecha de salida</RetoBadge>
          </>
        ) : step >= 2 ? (
          <Range label="Patina" value={slip} min={0} max={0.5} step={0.05} onChange={setSlip} format={(v) => `${fmt(v * 100, 0)} %`} />
        ) : undefined
      }
    >
      <Canvas label="Mapa con una flecha por casilla: la acción que elige la política">
        {(w, h) => {
          const g = geo(mapa, w, h, 84);
          return (
<Grilla m={mapa} g={g} V={sol.V} nums={g.cs >= 44} pol={pol} camino={step >= 1 ? camino : undefined} />
          );
        }}
      </Canvas>
    </Frame>
  );
}

