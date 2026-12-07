"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Axes,
  Btn,
  CORAL,
  CYAN,
  Canvas,
  Frame,
  M,
  MR,
  Range,
  Readout,
  RetoBadge,
  Scene,
  Term,
  fmt,
  makeScale,
  rng,
  useReto,
  useStepReset,
  type Sc,
} from "@/app/academy/_kit";
import { COLOR_POL, Maquinas, Serie, useVisible } from "./comun";
import { BEST, NAMES, PROBS, betaPdf, curvaRegret, estadoInicial, paso, ucbIndex, type Estado, type Politica, type Rand } from "./math";

/** Simulación en vivo de un agente: corre sólo si `visible` (el escenario está en pantalla). */
function useAgenteVivo(pol: Politica, par: number, seed: number, visible: boolean, max = 1000) {
  const [sim, setSim] = useState(() => ({ e: estadoInicial(), r: rng(seed) }));
  const [run, setRun] = useState(false);
  const reset = (s = seed) => {
    setSim({ e: estadoInicial(), r: rng(s) });
    setRun(false);
  };
  const avanzar = (x: { e: Estado; r: Rand }) => (x.e.t >= max ? x : { e: paso(x.e, pol, x.r, par), r: x.r });
  const uno = () => setSim(avanzar);
  const e = sim.e;
  const terminado = e.t >= max;
  useEffect(() => {
    if (!run || !visible || terminado) return;
    const id = window.setTimeout(() => setSim((x) => (x.e.t >= max ? x : { e: paso(x.e, pol, x.r, par), r: x.r })), x2ms(e.t));
    return () => window.clearTimeout(id);
  }, [run, visible, terminado, pol, par, max, e.t]);
  return { e, run, setRun, reset, uno, terminado };
}
/** Arranca lento (para ver cada decisión) y acelera. */
const x2ms = (t: number) => (t < 20 ? 220 : t < 100 ? 60 : 16);

/* ═══════════════════════ 4. El codicioso ═══════════════════════ */

const CORRIDAS_COD = (() => {
  // 12 corridas de 100 tiradas del codicioso, cada una con su semilla.
  return Array.from({ length: 12 }, (_, k) => {
    const r = rng(500 + k * 17);
    let e = estadoInicial();
    for (let t = 0; t < 100; t++) e = paso(e, "codicioso", r, 0);
    return e;
  });
})();
const COD_1000 = curvaRegret("codicioso", 0, 1000, 200, 5);

export function EscenaCodicioso() {
  return (
    <Scene
      id="codicioso"
      eyebrow="La estrategia obvia"
      title="El que se casa con la primera que paga"
      graphic={(step) => <CodiciosoGraphic step={step} />}
      steps={[
        <>
          <p>
            La primera idea de casi todos: probá cada máquina una vez y después jugá siempre la que mejor promedio
            tenga. Se llama estrategia <Term k="codicioso">codiciosa</Term> (<em>greedy</em>).
          </p>
          <p>
            Lo que el agente sabe de cada máquina <em>a</em> es su <Term k="valor-de-accion">valor estimado</Term>, el
            promedio de premios:
          </p>
          <p className="ac-eq">Q(a) = premios de a ÷ veces que jugaste a</p>
          <p>
            No hace falta guardar todas las tiradas. Con un <Term k="promedio-incremental">promedio incremental</Term>,
            cada premio nuevo <em>r</em> corrige el promedio un poquito:
          </p>
          <p className="ac-eq">Q(a) ← Q(a) + (r − Q(a)) ÷ n(a)</p>
        </>,
        <>
          <p>
            <span className="ac-try">Probá: tocá «Otra corrida»</span>
            <br />
            Cada corrida son 100 tiradas del codicioso con otra suerte. El borde coral marca la máquina con la que se
            quedó.
          </p>
          <p>
            A veces acierta la D. Otras se casa con la B o la E porque la D le falló en la primera tirada, y como deja
            de jugarla, nunca corrige ese 0 %.
          </p>
        </>,
        <>
          <p>
            Ese es el defecto: una mala primera impresión no se corrige nunca, porque{" "}
            <strong>para corregir una estimación tenés que volver a jugar esa máquina</strong>.
          </p>
          <p>
            En 200 corridas de 1000 tiradas, el codicioso eligió la mejor máquina sólo el{" "}
            {fmt(COD_1000.mejor * 100, 0)} % de las veces. Le falta <Term k="exploracion">explorar</Term>.
          </p>
        </>,
      ]}
    />
  );
}

function CodiciosoGraphic({ step }: { step: number }) {
  const [k, setK] = useState(0);
  useStepReset(step, () => setK(0));
  const e = CORRIDAS_COD[k];
  const fav = e.n.indexOf(Math.max(...e.n));
  return (
    <Frame
      readout={
        step >= 2 ? (
          <Readout label="200 corridas de 1000 tiradas" value={`acierta la mejor el ${fmt(COD_1000.mejor * 100, 0)} %`} sub="el resto del tiempo juega una peor" />
        ) : (
          <Readout label={`Corrida ${k + 1} · 100 tiradas`} value={`se quedó con la ${NAMES[fav]}`} sub={`${e.premios} premios · ${fav === BEST ? "acertó" : `la mejor era la ${NAMES[BEST]}`}`} />
        )
      }
      controls={
        step >= 1 ? (
          <Btn solid onClick={() => setK((x) => (x + 1) % CORRIDAS_COD.length)}>
            Otra corrida
          </Btn>
        ) : undefined
      }
    >
      <Canvas label="Resultado de una corrida de la estrategia codiciosa en las cinco máquinas">
        {(w, h) => <Maquinas w={w} h={h} top={86} n={e.n} s={e.s} reveal={step >= 1} resaltar={fav} />}
      </Canvas>
    </Frame>
  );
}

/* ═══════════════════════ 5. ε-greedy ═══════════════════════ */

const T_EPS = 1000;
const EPS_FONDO = [0, 0.01, 0.1, 0.3];
const CURVAS_FONDO = EPS_FONDO.map((eps) => curvaRegret(eps === 0 ? "codicioso" : "epsilon", eps, T_EPS, 200, 5));

export function EscenaEpsilon() {
  return (
    <Scene
      id="epsilon"
      eyebrow="Explorar a propósito"
      title="Tirar una moneda de vez en cuando"
      graphic={(step) => <EpsilonGraphic step={step} />}
      steps={[
        <>
          <p>
            El arreglo más simple: casi siempre jugá la que mejor promedio tiene (<Term k="explotacion">explotar</Term>
            ), pero una vez cada tanto, al azar, jugá cualquiera (<Term k="exploracion">explorar</Term>).
          </p>
          <p className="ac-eq">con probabilidad ε: una máquina al azar · si no: la de mayor Q(a)</p>
          <p>
            Se llama <Term k="epsilon-greedy">ε-greedy</Term>. La letra griega ε (épsilon) es la fracción de tiradas que
            gastás en explorar: con ε = 0,1, una de cada diez.
          </p>
        </>,
        <>
          <p>
            Para comparar estrategias medimos el <Term k="arrepentimiento">arrepentimiento</Term> acumulado: cuántos
            premios esperados perdiste, tirada a tirada, por no jugar la mejor.
          </p>
          <p className="ac-eq">arrepentimiento(T) = Σ (60 % − p de la máquina elegida)</p>
          <p>
            Cada curva es el promedio de 200 corridas de 1000 tiradas. La gris es el codicioso: cuando se casa con una
            máquina mala, pierde lo mismo en cada tirada para siempre, y la curva sube en línea recta.
          </p>
        </>,
        <>
          <p>
            <span className="ac-try">Probá: mové ε</span>
            <br />
            La curva negra es tu ε. Con ε = 0 explorás nada; con ε = 0,5 tirás la mitad de las fichas al azar.
          </p>
          <p>
            El mejor está en el medio: explorar poco no alcanza para encontrar la D, explorar mucho la encuentra pero
            gasta fichas de más. Buscá el ε que deja el arrepentimiento más bajo a las 1000 tiradas.
          </p>
        </>,
        <>
          <p>
            Mirá la pendiente del final, aun con el mejor ε: sigue subiendo en línea recta. ε-greedy explora siempre
            igual, aunque ya esté segura de cuál es la mejor, y explora a ciegas: le da la misma chance a la A, que ya
            sabe mala, que a la E, que todavía es una duda.
          </p>
          <p>Las dos estrategias siguientes exploran donde hay duda y dejan de explorar cuando la duda se va.</p>
        </>,
      ]}
    />
  );
}

function EpsilonGraphic({ step }: { step: number }) {
  const [eps, setEps] = useState(0.2);
  const [done, mark] = useReto("epsilon-46");
  const mia = useMemo(() => curvaRegret(eps === 0 ? "codicioso" : "epsilon", eps, T_EPS, 200, 5), [eps]);
  const fin = mia.curva[mia.curva.length - 1];
  useEffect(() => {
    if (step >= 2 && fin < 46) mark();
  }, [step, fin, mark]);
  const colores = ["#9aa0a8", "#c4b5fd", COLOR_POL.epsilon, "#a78bfa"];
  return (
    <Frame
      readout={
        step >= 2 ? (
          <Readout label={`Tu ε = ${fmt(eps, 2)}`} value={`${fmt(fin, 1)} premios perdidos`} sub={`a las 1000 tiradas · juega la mejor el ${fmt(mia.mejor * 100, 0)} %`} />
        ) : (
          <Readout label="Arrepentimiento a las 1000 tiradas" value={`ε = 0,1: ${fmt(CURVAS_FONDO[2].curva[60], 1)}`} sub={`codicioso: ${fmt(CURVAS_FONDO[0].curva[60], 1)}`} />
        )
      }
      controls={
        step >= 2 ? (
          <>
            <Range label="ε" value={eps} min={0} max={0.5} step={0.01} onChange={setEps} format={(v) => fmt(v, 2)} />
            <RetoBadge done={done}>bajar de 46 a las 1000</RetoBadge>
          </>
        ) : undefined
      }
    >
      <Canvas label="Arrepentimiento acumulado según la cantidad de tiradas para distintos valores de épsilon">
        {(w, h) => {
          const s = makeScale(w, h, [0, T_EPS], [0, 100], { ...MR, R: 24 });
          return (
            <>
              <Axes s={s} xt={[0, 250, 500, 750, 1000]} yt={[0, 25, 50, 75, 100]} xl="Tiradas" yl="Premios perdidos (acumulado)" />
              {CURVAS_FONDO.map((c, i) => (
                <g key={i} opacity={step >= 1 ? 1 : 0.15}>
                  <Serie s={s} data={c.curva.map((v) => Math.min(v, 100))} T={T_EPS} color={colores[i]} width={step >= 2 ? 1.6 : 2.4} />
                  <EtiquetaFinal s={s} y={Math.min(c.curva[60], 100)} color={colores[i]} texto={i === 0 ? "codicioso" : `ε=${fmt(EPS_FONDO[i], 2)}`} />
                </g>
              ))}
              {step >= 2 && <Serie s={s} data={mia.curva.map((v) => Math.min(v, 100))} T={T_EPS} color="#0a0a0a" width={3} />}
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}

function EtiquetaFinal({ s, y, color, texto }: { s: Sc; y: number; color: string; texto: string }) {
  return (
    <text x={s.sx(s.x1) - 4} y={s.sy(y) - 5} textAnchor="end" fontSize={11.5} fontWeight={700} fill={color}>
      {texto}
    </text>
  );
}

/* ═══════════════════════ 6. UCB ═══════════════════════ */

export function EscenaUcb() {
  return (
    <Scene
      id="ucb"
      eyebrow="Optimismo ante la duda"
      title="Jugar la que podría ser la mejor"
      graphic={(step) => <UcbGraphic step={step} />}
      steps={[
        <>
          <p>
            Pensalo así: una máquina que jugaste 3 veces y pagó 1 puede pagar en realidad 10 % o 70 %. Una que jugaste
            200 veces y pagó 100 está muy cerca de 50 %. La primera tiene más duda.
          </p>
          <p>
            La regla <Term k="ucb">UCB</Term> (por <em>upper confidence bound</em>, cota superior de confianza) suma a
            cada promedio un bono por duda y juega la del techo más alto:
          </p>
          <p className="ac-eq">UCB(a) = Q(a) + c · √( 2 · ln t ÷ n(a) )</p>
          <p>
            <em>t</em> es la cantidad total de tiradas y <em>n(a)</em> las de esa máquina. Jugarla mucho achica el bono;
            el paso del tiempo lo agranda de a poco para las olvidadas.
          </p>
        </>,
        <>
          <p>
            <span className="ac-try">Probá: tocá «Una tirada» y después «Correr»</span>
            <br />
            La raya negra sobre cada barra es su techo. La máquina de borde coral es la que se juega ahora: siempre la
            del techo más alto.
          </p>
          <p>
            Al principio los techos de las poco jugadas son enormes y el agente las prueba. Con las tiradas, los techos
            bajan hasta que sólo la D queda arriba.
          </p>
        </>,
        <>
          <p>
            En 2002 Peter Auer, Nicolò Cesa-Bianchi y Paul Fischer publicaron esta versión, UCB1 (con c = 1), y
            demostraron que su arrepentimiento crece como el logaritmo de las tiradas: cada vez más lento, para
            siempre.
          </p>
          <p>
            <span className="ac-try">Probá: mové c</span>
            <br />
            Con premios de 0 o 1, c = 1 es muy precavido y explora de más. Mirá cómo cambia el arrepentimiento
            promedio a las 1000 tiradas. La garantía del paper vale para c = 1; achicarlo es una apuesta práctica.
          </p>
        </>,
      ]}
    />
  );
}

function UcbGraphic({ step }: { step: number }) {
  const [c, setC] = useState(1);
  const stage = useRef<HTMLDivElement>(null);
  const sim = useAgenteVivo("ucb", c, 2002, useVisible(stage));
  useStepReset(step, () => {
    setC(1);
    sim.reset();
  });
  const prom = useMemo(() => curvaRegret("ucb", c, 1000, 120, 5).curva[60], [c]);
  const { e } = sim;
  const techos = e.n.map((_, i) => ucbIndex(e, i, c));
  const prox = e.n.findIndex((n) => n === 0) >= 0 ? e.n.findIndex((n) => n === 0) : techos.indexOf(Math.max(...techos));
  return (
    <div ref={stage} style={{ height: "100%" }}>
      <Frame
        readout={
          step >= 2 ? (
            <Readout label={`c = ${fmt(c, 2)} · promedio de 120 corridas`} value={`${fmt(prom, 1)} perdidos a las 1000`} sub={`esta corrida: tirada ${e.t} · ${fmt(e.regret, 1)} perdidos`} />
          ) : (
            <Readout label={`Tirada ${e.t}${sim.terminado ? " · terminó" : ""}`} value={e.t ? `próxima: ${NAMES[prox]}` : "sin jugar"} sub={e.t ? `${e.premios} premios · ${fmt(e.regret, 1)} perdidos` : "cada máquina se prueba una vez primero"} />
          )
        }
        controls={
          step >= 1 ? (
            <>
              <Btn onClick={sim.uno} disabled={sim.terminado}>
                Una tirada
              </Btn>
              <Btn solid onClick={() => (sim.terminado ? sim.reset() : sim.setRun(!sim.run))}>
                {sim.terminado ? "Otra vez" : sim.run ? "Pausar" : "Correr"}
              </Btn>
              {step >= 2 && <Range label="c" value={c} min={0.05} max={2} step={0.05} onChange={(v) => { setC(v); sim.reset(); }} format={(v) => fmt(v, 2)} />}
            </>
          ) : undefined
        }
      >
        <Canvas label="Promedio de cada máquina con su bono por duda encima; se juega la del techo más alto">
          {(w, h) => (
            <Maquinas
              w={w}
              h={h}
              top={86}
              n={e.n}
              s={e.s}
              ultima={e.ultima}
              ultimoPremio={e.ultimoPremio}
              resaltar={e.t ? prox : undefined}
              reveal={sim.terminado}
              extra={(i, sc, x, bw) => {
                if (!e.n[i]) return null;
                const top = Math.min(techos[i], 1);
                const y1 = sc(top);
                const y0 = sc(e.q[i]);
                const col = i === prox ? CORAL : "#0a0a0a";
                return (
                  <g>
                    <line x1={x + bw / 2} x2={x + bw / 2} y1={y0} y2={y1} stroke="#0a0a0a" strokeWidth={1.5} strokeDasharray="3 3" />
                    <line x1={x + bw * 0.15} x2={x + bw * 0.85} y1={y1} y2={y1} stroke={col} strokeWidth={3} />
                    {techos[i] > 1 && <path d={`M${x + bw / 2 - 6},${y1 + 2} L${x + bw / 2},${y1 - 8} L${x + bw / 2 + 6},${y1 + 2}Z`} fill={col} />}
                  </g>
                );
              }}
            />
          )}
        </Canvas>
      </Frame>
    </div>
  );
}

/* ═══════════════════════ 7. Thompson ═══════════════════════ */

const COLOR_MAQ = ["#9aa0a8", "#7c3aed", "#d97706", CYAN, CORAL];

export function EscenaThompson() {
  return (
    <Scene
      id="thompson"
      eyebrow="Apostar según lo que creés"
      title="Una campana por máquina"
      graphic={(step) => <ThompsonGraphic step={step} />}
      steps={[
        <>
          <p>
            La idea de Thompson cambia la pregunta. En lugar de un número por máquina, el agente guarda una{" "}
            <Term k="creencia">creencia</Term>: una curva que dice qué tan probable es cada tasa de premio.
          </p>
          <p>
            Antes de jugar no sabe nada, así que la curva es plana: cualquier tasa entre 0 y 100 % le parece igual de
            posible. Esa curva es una <Term k="distribucion-beta">distribución Beta</Term>, Beta(1, 1).
          </p>
        </>,
        <>
          <p>
            Cada tirada actualiza la curva de esa máquina con una regla de contar. La curva nueva es la{" "}
            <Term k="posterior">creencia actualizada</Term>:
          </p>
          <p className="ac-eq">Beta(1 + premios, 1 + fallos)</p>
          <p>
            <span className="ac-try">Probá: tocá «Una tirada» varias veces</span>
            <br />
            Las curvas de las máquinas que más se juegan se vuelven campanas angostas: el agente está cada vez más
            seguro de cuánto pagan.
          </p>
        </>,
        <>
          <p>
            La regla para decidir: sacá un número al azar de la curva de cada máquina (los puntos sobre las curvas) y
            jugá la que sacó el más alto.
          </p>
          <p>
            Una máquina con curva ancha a veces saca un número alto por pura duda, y entonces se explora. Una con
            curva angosta y baja casi nunca gana el sorteo. Cada máquina se juega en proporción a la probabilidad de
            ser la mejor.
          </p>
          <p>
            <span className="ac-try">Probá: tocá «Correr»</span>
          </p>
        </>,
        <>
          <p>
            Nadie elige un ε ni un c: la exploración se apaga sola cuando las curvas dejan de superponerse.
          </p>
          <p>
            A cambio, tenés que elegir la creencia inicial. Beta(1, 1) dice «no sé nada». Si ya sabés que los titulares
            de tu sitio rondan el 4 % de clics, podés arrancar con una curva centrada ahí y aprender más rápido.
          </p>
        </>,
      ]}
    />
  );
}

function ThompsonGraphic({ step }: { step: number }) {
  const stage = useRef<HTMLDivElement>(null);
  const sim = useAgenteVivo("thompson", 0, 1933, useVisible(stage));
  useStepReset(step, (s) => {
    if (s <= 1) sim.reset();
  });
  const { e } = sim;
  const curvas = useMemo(
    () =>
      e.n.map((n, i) => {
        const a = 1 + e.s[i];
        const b = 1 + n - e.s[i];
        const pts: [number, number][] = [];
        for (let k = 0; k <= 120; k++) {
          const x = 0.002 + (k / 120) * 0.996;
          pts.push([x, betaPdf(x, a, b)]);
        }
        return pts;
      }),
    [e.n, e.s],
  );
  const ymax = Math.max(4, ...curvas.flat().map((p) => p[1]));
  return (
    <div ref={stage} style={{ height: "100%" }}>
      <Frame
        readout={<Readout label={`Tirada ${e.t}${sim.terminado ? " · terminó" : ""}`} value={e.t ? `jugó la ${NAMES[e.ultima]}: ${e.ultimoPremio ? "premio" : "nada"}` : "todas planas: no sabe nada"} sub={e.t ? `${e.premios} premios · ${fmt(e.regret, 1)} perdidos` : undefined} />}
        controls={
          step >= 1 ? (
            <>
              <Btn onClick={sim.uno} disabled={sim.terminado}>
                Una tirada
              </Btn>
              {step >= 2 && (
                <Btn solid onClick={() => (sim.terminado ? sim.reset() : sim.setRun(!sim.run))}>
                  {sim.terminado ? "Otra vez" : sim.run ? "Pausar" : "Correr"}
                </Btn>
              )}
              <Btn onClick={() => sim.reset()} disabled={!e.t}>
                Reiniciar
              </Btn>
            </>
          ) : undefined
        }
      >
        <Canvas label="Una curva de creencia por máquina sobre su tasa de premio, con el número sorteado de cada una">
          {(w, h) => {
            const s = makeScale(w, h, [0, 1], [0, ymax * 1.08], { ...M, T: MR.T, L: 22 });
            return (
              <>
                <Axes s={s} xt={[0, 0.25, 0.5, 0.75, 1]} yt={[]} xf={(v) => `${fmt(v * 100, 0)}%`} xl="Tasa de premio" />
                {curvas.map((pts, i) => {
                  const d = pts.map((p, j) => `${j ? "L" : "M"}${s.sx(p[0])},${s.sy(p[1])}`).join("");
                  const act = e.ultima === i && e.t > 0;
                  const m = e.muestras[i];
                  return (
                    <g key={i}>
                      <path d={`${d}L${s.sx(1)},${s.sy(0)}L${s.sx(0)},${s.sy(0)}Z`} fill={COLOR_MAQ[i]} opacity={0.08} />
                      <path d={d} fill="none" stroke={COLOR_MAQ[i]} strokeWidth={act ? 3.4 : 2} />
                      {step >= 2 && e.t > 0 && (
                        <g>
                          <circle cx={s.sx(m)} cy={s.sy(betaPdf(m, 1 + e.s[i], 1 + e.n[i] - e.s[i]))} r={act ? 7 : 5} fill={COLOR_MAQ[i]} stroke="#fff" strokeWidth={2} />
                        </g>
                      )}
                    </g>
                  );
                })}
                {curvas.map((pts, i) => {
                  const pk = pts.reduce((b, q) => (q[1] > b[1] ? q : b), pts[0]);
                  const plana = e.n[i] === 0;
                  const lx = plana ? s.sx(0.1 + i * 0.2) : s.sx(pk[0]);
                  const ly = plana ? s.sy(1) - 8 : s.sy(pk[1]) - 8;
                  return (
                    <text key={i} x={lx} y={ly} textAnchor="middle" fontSize={12} fontWeight={700} fill={COLOR_MAQ[i]} stroke="#fff" strokeWidth={3} paintOrder="stroke">
                      {NAMES[i]} · {e.n[i]}
                    </text>
                  );
                })}
                {sim.terminado &&
                  PROBS.map((p, i) => <line key={i} x1={s.sx(p)} x2={s.sx(p)} y1={s.sy(0)} y2={s.sy(0) - 10} stroke={COLOR_MAQ[i]} strokeWidth={3} />)}
              </>
            );
          }}
        </Canvas>
      </Frame>
    </div>
  );
}
