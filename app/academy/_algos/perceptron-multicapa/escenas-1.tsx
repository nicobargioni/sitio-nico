"use client";

/** Escenas de apertura: la planta, el perceptrón de 1958, una neurona = regresión logística y el muro del XOR. */

import { useEffect, useMemo, useState } from "react";
import {
  Axes,
  Btn,
  CORAL,
  CYAN,
  Canvas,
  Frame,
  Handle,
  Layer,
  MR,
  Range,
  Readout,
  RetoBadge,
  Scene,
  Term,
  clamp,
  fmt,
  makeScale,
  useReto,
  useStepReset,
  type Sc,
} from "@/app/academy/_kit";
import { Box, DOMAIN, Dots, Heat, Recta } from "./comun";
import {
  PERCEPTRON_W0,
  PLANTA_NET,
  H1_W,
  H2_W,
  XOR4,
  XV,
  cactus,
  netGrid,
  perceptronStep,
  planta,
  predict,
  probGrid,
  riegoOf,
  sigmoid,
  solOf,
  tarjetas,
  type Pt,
} from "./math";

const pct = (v: number) => `${fmt(v * 100, 0)} %`;

/** Aciertos de una recta (w1, w2, b) eligiendo el lado que más conviene para cada clase. */
function lineAcc(pts: Pt[], w: [number, number, number]) {
  let ok = 0;
  pts.forEach((p) => (ok += (w[0] * p.x + w[1] * p.y + w[2] >= 0 ? 1 : 0) === p.c ? 1 : 0));
  return Math.max(ok, pts.length - ok);
}

/** Recta que pasa por dos puntos, como pesos (w1, w2, b). */
function through(a: [number, number], b: [number, number]): [number, number, number] {
  const w1 = -(b[1] - a[1]);
  const w2 = b[0] - a[0];
  return [w1, w2, -(w1 * a[0] + w2 * a[1])];
}

/* ═══════════════════════ 1. La planta: ¿y si la frontera no es recta? ═══════════════════════ */

const PLANTA = planta();
const PLANTA_GRID = netGrid(PLANTA_NET);
const PLANTA_ACC = PLANTA.filter((p) => (predict(PLANTA_NET, p.x, p.y) >= 0.5 ? 1 : 0) === p.c).length / PLANTA.length;
const MUEREN = PLANTA.filter((p) => !p.c).length / PLANTA.length;

const RIEGO_T = [0, 4, 8, 12].map((v) => v / 7 - 1);
const SOL_T = [0, 3, 6, 9, 12].map((v) => v / 6 - 1);

function PlantaAxes({ s }: { s: Sc }) {
  return (
    <Axes
      s={s}
      xt={RIEGO_T}
      yt={SOL_T}
      xf={(v) => fmt(riegoOf(v), 0)}
      yf={(v) => fmt(solOf(v), 0)}
      xl="Riego (vasos por semana)"
      yl="Sol (horas por día)"
    />
  );
}

export function EscenaIntro() {
  return (
    <Scene
      id="planta"
      eyebrow="Empecemos por vos"
      title="Ni mucho ni poco"
      graphic={(step) => <PlantaGraphic step={step} />}
      steps={[
        <>
          <p>
            Te regalaron una planta y querés saber cuánto regarla y cuánta luz darle. Juntaste lo que les pasó a 150
            plantas de la misma especie: cuántos vasos de agua por semana recibió cada una, cuántas horas de sol, y si
            sobrevivió.
          </p>
          <p>
            Cada punto es una planta. <span className="ac-c">Cian</span>, vivió; <span className="ac-k">coral</span>, se
            murió. Los datos son ilustrativos.
          </p>
        </>,
        <>
          <p>
            Lo primero que se te ocurre es trazar una línea: de un lado viven, del otro mueren. Es lo que hace una{" "}
            <Term k="regresion-logistica">regresión logística</Term>.
          </p>
          <p>
            <span className="ac-try">Probá: arrastrá los dos círculos</span>
            <br />
            Buscá la recta que más acierte. Arriba a la izquierda ves el porcentaje.
          </p>
        </>,
        <>
          <p>
            No hay recta que sirva. La mejor posible acierta el {pct(MUEREN)}, lo mismo que decir «se mueren todas»,
            porque el {pct(MUEREN)} de las plantas se murió.
          </p>
          <p>
            La planta se muere con poca agua <em>y</em> con demasiada, con poco sol <em>y</em> con demasiado. La zona
            buena es una isla en el medio, y una isla no se separa con una línea.
          </p>
        </>,
        <>
          <p>
            Esta es la respuesta de una <Term k="red-neuronal">red neuronal</Term> chiquita, con 4 neuronas en el medio:
            el fondo <span className="ac-c">cian</span> es donde predice que vive. Acierta el {pct(PLANTA_ACC)}.
          </p>
          <p>
            Las rayas punteadas son sus 4 neuronas. Cada una traza una recta. La red aprendió a combinarlas para
            encerrar la isla.
          </p>
        </>,
        <>
          <p>
            Esa red se llama <Term k="perceptron-multicapa">perceptrón multicapa</Term>, y es la bisagra entre el machine
            learning clásico y las redes que hoy reconocen caras y escriben texto.
          </p>
          <p>
            Vas a ver que cada neurona es una regresión logística, y que la red aprende con el mismo descenso de
            gradiente de la regresión lineal. Lo nuevo es apilarlas.
          </p>
        </>,
      ]}
    />
  );
}

function PlantaGraphic({ step }: { step: number }) {
  const [a, setA] = useState<[number, number]>([-0.9, -0.55]);
  const [b, setB] = useState<[number, number]>([0.9, 0.35]);
  const w = through(a, b);
  const acc = lineAcc(PLANTA, w) / PLANTA.length;
  const showNet = step >= 3;
  return (
    <Frame
      readout={
        step === 0 ? (
          <Readout label="150 plantas" value={`${PLANTA.filter((p) => p.c).length} vivieron`} sub={`${PLANTA.filter((p) => !p.c).length} se murieron`} />
        ) : showNet ? (
          <Readout label="Red con 4 neuronas ocultas" value={`acierta ${pct(PLANTA_ACC)}`} sub={`tu recta: ${pct(acc)}`} />
        ) : (
          <Readout label="Tu recta acierta" value={pct(acc)} sub={`decir «se mueren todas»: ${pct(MUEREN)}`} />
        )
      }
    >
      <Canvas label="Plantas según riego y horas de sol, coloreadas según si sobrevivieron">
        {(cw, ch) => {
          const s = makeScale(cw, ch, DOMAIN, DOMAIN, MR);
          return (
            <>
              <Layer on={showNet}>
                <Heat s={s} grid={PLANTA_GRID} />
              </Layer>
              <PlantaAxes s={s} />
              <Layer on={step >= 3}>
                {PLANTA_NET.W[0].map((row, j) => (
                  <Recta key={j} s={s} w={[row[0], row[1], PLANTA_NET.b[0][j]]} color="#565f6b" width={1.4} dash="5 5" />
                ))}
              </Layer>
              <Dots pts={PLANTA} s={s} r={4.5} />
              <Layer on={step >= 1} interactive={step >= 1 && step <= 2}>
                <Recta s={s} w={w} color={showNet ? "#9aa0a8" : "#0a0a0a"} width={2.4} dash={showNet ? "6 5" : undefined} />
                {step >= 1 &&
                  step <= 2 &&
                  [a, b].map((p, i) => (
                    <Handle
                      key={i}
                      cx={s.sx(p[0])}
                      cy={s.sy(p[1])}
                      pulse
                      label={`Punto ${i + 1} de tu recta`}
                      onDrag={(px, py) => {
                        const v: [number, number] = [clamp(s.ix(px), -1, 1), clamp(s.iy(py), -1, 1)];
                        if (i === 0) setA(v);
                        else setB(v);
                      }}
                    />
                  ))}
              </Layer>
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}

/* ═══════════════════════ 2. Rosenblatt, 1958 ═══════════════════════ */

const CARDS = tarjetas();

type PercState = { w: [number, number, number]; seen: number; fixes: number; cur: number; lastErr: boolean; cleanRun: number };
const P0: PercState = { w: PERCEPTRON_W0, seen: 0, fixes: 0, cur: -1, lastErr: false, cleanRun: 0 };

function percAdvance(s: PercState): PercState {
  if (s.cleanRun >= CARDS.length) return s;
  const i = s.seen % CARDS.length;
  const r = perceptronStep(s.w, CARDS[i]);
  return { w: r.w, seen: s.seen + 1, fixes: s.fixes + (r.err ? 1 : 0), cur: i, lastErr: r.err, cleanRun: r.err ? 0 : s.cleanRun + 1 };
}

export function EscenaRosenblatt() {
  return (
    <Scene
      id="rosenblatt"
      eyebrow="De dónde sale · 1958"
      title="Una máquina que aprendía mirando tarjetas"
      graphic={(step) => <RosenblattGraphic step={step} />}
      steps={[
        <>
          <span className="ac-year">1958</span>
          <p>
            Frank Rosenblatt, psicólogo del Laboratorio Aeronáutico de Cornell, publicó en la revista{" "}
            <em>Psychological Review</em> un modelo de neurona que aprendía de ejemplos. Lo llamó{" "}
            <Term k="perceptron">perceptrón</Term>.
          </p>
          <p>
            En julio de ese año lo mostró a la prensa simulado en una IBM 704, una computadora de cinco toneladas. Le
            pasaban tarjetas con una marca a la izquierda o a la derecha, y después de 50 intentos aprendió a
            distinguirlas. Cada punto del gráfico es una tarjeta: dónde estaba la marca.
          </p>
        </>,
        <>
          <p>
            El 8 de julio, el <em>New York Times</em> tituló «Nuevo dispositivo de la Marina aprende haciendo». La
            Marina de los Estados Unidos, que financiaba el proyecto, dijo esperar que algún día caminara, hablara y
            fuera consciente de su existencia.
          </p>
          <p>
            Por dentro hacía una cuenta simple: multiplica la posición horizontal y la vertical de la marca por un{" "}
            <Term k="peso">peso</Term> cada una, suma un <Term k="sesgo">sesgo</Term>, y si el total da positivo responde
            «derecha». Es una <Term k="funcion-escalon">función escalón</Term>: todo o nada.
          </p>
        </>,
        <>
          <p>
            Los puntos donde la suma da exactamente cero forman una recta: la negra. De un lado responde{" "}
            <span className="ac-c">derecha</span>, del otro <span className="ac-k">izquierda</span>.
          </p>
          <p>
            <span className="ac-try">Probá: tocá «Mostrar una tarjeta» varias veces</span>
            <br />
            Si acierta, no cambia nada. Si se equivoca, corre la recta hacia la tarjeta mal clasificada.
          </p>
        </>,
        <>
          <p>Esa es toda la regla de aprendizaje de Rosenblatt, con η (eta) como el tamaño del empujón:</p>
          <p className="ac-eq">w ← w + η · (real − predicho) · x</p>
          <p>
            Si la respuesta era «derecha» y dijo «izquierda», la diferencia es 1 y los pesos se mueven hacia esa tarjeta.
            Si acertó, la diferencia es 0. Tocá «Correr» y mirá cuántas correcciones necesita.
          </p>
        </>,
        <>
          <p>
            Pocos años después se demostró que, si existe una recta que separa las dos clases, la regla la encuentra en
            una cantidad finita de correcciones. En 1960 Rosenblatt presentó en público una versión física, el Mark I, con una
            grilla de 20 × 20 fotocélulas como ojo.
          </p>
          <p>
            Ese «si existe una recta» es la letra chica. Guardala: en dos capítulos se vuelve el problema.
          </p>
        </>,
      ]}
    />
  );
}

function RosenblattGraphic({ step }: { step: number }) {
  const [st, setSt] = useState<PercState>(P0);
  const [running, setRunning] = useState(false);
  useStepReset(step, (s) => {
    setSt(P0);
    setRunning(s === 3);
  });
  const done = st.cleanRun >= CARDS.length;
  useEffect(() => {
    if (!running || done) return;
    const id = setInterval(() => setSt((s) => percAdvance(s)), 160);
    return () => clearInterval(id);
  }, [running, done]);
  const cur = st.cur >= 0 ? CARDS[st.cur] : null;
  return (
    <Frame
      readout={
        <Readout
          label={step === 0 ? "40 tarjetas" : `Tarjetas vistas: ${st.seen}`}
          value={step === 0 ? "marca izquierda o derecha" : `${st.fixes} correcciones`}
          sub={done ? "separa todas: una vuelta entera sin errores" : cur ? (st.lastErr ? "se equivocó y corrigió" : "acertó: no cambia") : "todavía no vio ninguna"}
        />
      }
      controls={
        step >= 2 ? (
          <>
            <Btn onClick={() => { setRunning(false); setSt((s) => percAdvance(s)); }} disabled={done}>
              Mostrar una tarjeta
            </Btn>
            <Btn solid onClick={() => (done ? (setSt(P0), setRunning(true)) : setRunning((r) => !r))}>
              {running && !done ? "Pausar" : done ? "Otra vez" : "Correr"}
            </Btn>
            <Btn onClick={() => { setRunning(false); setSt(P0); }}>Reiniciar</Btn>
          </>
        ) : undefined
      }
    >
      <Canvas label="Tarjetas según dónde estaba la marca, con la recta del perceptrón que las separa">
        {(cw, ch) => {
          const s = makeScale(cw, ch, DOMAIN, DOMAIN, MR);
          return (
            <>
              <rect x={s.sx(-1)} y={s.sy(1)} width={s.sx(1) - s.sx(-1)} height={s.sy(-1) - s.sy(1)} rx={10} fill="#fffdf6" stroke="rgba(10,10,15,.18)" />
              <line x1={s.sx(0)} x2={s.sx(0)} y1={s.sy(1)} y2={s.sy(-1)} stroke="rgba(10,10,15,.12)" strokeDasharray="3 4" />
              <text x={s.sx(-0.5)} y={s.sy(-1) + 17} textAnchor="middle" fontSize={12} fill="var(--muted)">
                izquierda
              </text>
              <text x={s.sx(0.5)} y={s.sy(-1) + 17} textAnchor="middle" fontSize={12} fill="var(--muted)">
                derecha
              </text>
              <Layer on={step >= 1}>
                <Recta s={s} w={st.w} width={2.6} />
              </Layer>
              <Dots pts={CARDS} s={s} r={5} />
              {cur && step >= 2 && (
                <circle cx={s.sx(cur.x)} cy={s.sy(cur.y)} r={11} fill="none" stroke={st.lastErr ? CORAL : "#0a0a0a"} strokeWidth={2.5} />
              )}
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}

/* ═══════════════════════ 3. Una neurona es una regresión logística ═══════════════════════ */

const CACTUS = cactus();
/** Pesos de la regresión logística ajustada (Adam, 2.000 épocas): pérdida 0,329. */
const CACTUS_FIT: [number, number, number] = [-3.89, 3.19, 1.03];

function cactusLoss(w: [number, number, number]) {
  let s = 0;
  let ok = 0;
  CACTUS.forEach((p) => {
    const q = sigmoid(w[0] * p.x + w[1] * p.y + w[2]);
    s += -(p.c * Math.log(q + 1e-12) + (1 - p.c) * Math.log(1 - q + 1e-12));
    ok += (q >= 0.5 ? 1 : 0) === p.c ? 1 : 0;
  });
  return { loss: s / CACTUS.length, acc: ok / CACTUS.length };
}
const FIT_LOSS = cactusLoss(CACTUS_FIT).loss;
const W_START: [number, number, number] = [-1, 1.5, -0.5];

export function EscenaNeurona() {
  return (
    <Scene
      id="neurona"
      eyebrow="La pieza"
      title="Una neurona es una regresión logística"
      graphic={(step) => <NeuronaGraphic step={step} />}
      steps={[
        <>
          <p>
            Antes de apilar neuronas, mirá una sola de cerca, con un problema que sí tiene recta: un cactus, que se pudre
            si lo regás mucho y le falta sol.
          </p>
          <p>Una <Term k="neurona">neurona</Term> hace dos cuentas. La primera es una <Term k="suma-ponderada">suma ponderada</Term>:</p>
          <p className="ac-eq">z = w₁ · riego + w₂ · sol + b</p>
          <p>Es la ecuación de la regresión lineal, con dos variables. Nada nuevo.</p>
        </>,
        <>
          <p>
            La segunda: z pasa por la <Term k="sigmoide">sigmoide</Term>, una curva en S que lo aplasta entre 0 y 1 y lo
            convierte en probabilidad.
          </p>
          <p className="ac-eq">p = σ(z) = 1 / (1 + e^(−z))</p>
          <p>
            <span className="ac-try">Probá: mové w₁, w₂ y b</span>
            <br />
            El fondo muestra la probabilidad de que viva en cada lugar del plano.
          </p>
        </>,
        <>
          <p>
            El recuadro de abajo pone a cada cactus sobre la curva S, según su z. Donde la S cruza 0,5 está la{" "}
            <Term k="frontera-de-decision">frontera de decisión</Term>.
          </p>
          <p>
            σ(z) = 0,5 pasa exactamente cuando z = 0, y z = 0 es una recta. Por más curva que sea la S, la frontera de
            una neurona sola siempre es recta. Por eso la planta del principio no tenía arreglo.
          </p>
        </>,
        <>
          <p>
            ¿Cómo encuentra los pesos? Mide el error con la <Term k="entropia-cruzada">pérdida logarítmica</Term>, que
            castiga estar seguro y equivocarse, y baja por el <Term k="gradiente">gradiente</Term>:
          </p>
          <p className="ac-eq">w ← w − η · (p − real) · x</p>
          <p>
            Es la regla de Rosenblatt con la probabilidad en lugar del sí o no, y es el mismo descenso de gradiente de la
            regresión lineal. <span className="ac-try">Probá: bajá la pérdida a mano o tocá «Ajustar»</span>
          </p>
        </>,
      ]}
    />
  );
}

function NeuronaGraphic({ step }: { step: number }) {
  const [w, setW] = useState<[number, number, number]>(W_START);
  const [done, mark] = useReto("neurona-a-mano");
  useStepReset(step, () => {
    setW(W_START);
  });
  const { loss, acc } = cactusLoss(w);
  const grid = useMemo(() => probGrid((x, y) => sigmoid(w[0] * x + w[1] * y + w[2])), [w]);
  const setK = (k: number) => (v: number) => {
    const n: [number, number, number] = [...w];
    n[k] = v;
    setW(n);
    if (cactusLoss(n).loss <= 0.35 && !done) mark();
  };
  const showInset = step >= 2;
  return (
    <Frame
      readout={
        step === 0 ? (
          <Readout label="Suma ponderada" value={`z = ${fmt(w[0], 1)}·riego + ${fmt(w[1], 1)}·sol ${w[2] < 0 ? "−" : "+"} ${fmt(Math.abs(w[2]), 1)}`} sub="la recta es donde z = 0" />
        ) : (
          <Readout label={`Pérdida logarítmica${step >= 3 ? ` · mínimo ${fmt(FIT_LOSS, 3)}` : ""}`} value={fmt(loss, 3)} sub={`acierta ${pct(acc)} de 60 cactus`} />
        )
      }
      controls={
        step >= 1 ? (
          <>
            <Range label="w₁ riego" value={w[0]} min={-6} max={6} step={0.1} onChange={setK(0)} />
            <Range label="w₂ sol" value={w[1]} min={-6} max={6} step={0.1} onChange={setK(1)} />
            <Range label="b" value={w[2]} min={-4} max={4} step={0.1} onChange={setK(2)} />
            {step >= 3 && (
              <>
                <Btn solid onClick={() => setW(CACTUS_FIT)}>
                  Ajustar
                </Btn>
                <RetoBadge done={done}>pérdida ≤ 0,35 a mano</RetoBadge>
              </>
            )}
          </>
        ) : undefined
      }
    >
      <Canvas label="Cactus según riego y sol, con la probabilidad de la neurona de fondo y su frontera recta">
        {(cw, ch) => {
          const s = makeScale(cw, ch, DOMAIN, DOMAIN, MR);
          const iw = Math.min(210, cw * 0.38);
          const ih = Math.min(120, ch * 0.24);
          const ix = cw - iw - 10;
          const iy = ch - ih - 46;
          const zx = (z: number) => ix + 10 + ((clamp(z, -8, 8) + 8) / 16) * (iw - 20);
          const zy = (p: number) => iy + ih - 18 - p * (ih - 36);
          return (
            <>
              <Layer on={step >= 1}>
                <Heat s={s} grid={grid} />
              </Layer>
              <Box s={s} />
              <Axes s={s} xt={[-1, 0, 1]} yt={[-1, 0, 1]} xf={(v) => (v < 0 ? "poco" : v > 0 ? "mucho" : "")} yf={(v) => (v < 0 ? "poco" : v > 0 ? "mucho" : "")} xl="Riego" yl="Sol" />
              <Recta s={s} w={w} width={2.6} />
              <Dots pts={CACTUS} s={s} r={4.5} />
              <Layer on={showInset}>
                <rect x={ix} y={iy} width={iw} height={ih} rx={8} fill="rgba(255,255,255,.95)" stroke="rgba(10,10,15,.15)" />
                <text x={ix + 8} y={iy + 14} fontSize={11} fill="var(--muted)">
                  p = σ(z)
                </text>
                <line x1={zx(0)} x2={zx(0)} y1={iy + 18} y2={iy + ih - 18} stroke="rgba(10,10,15,.2)" strokeDasharray="3 3" />
                <line x1={ix + 10} x2={ix + iw - 10} y1={zy(0.5)} y2={zy(0.5)} stroke="rgba(10,10,15,.2)" strokeDasharray="3 3" />
                <polyline
                  fill="none"
                  stroke="#0a0a0a"
                  strokeWidth={1.8}
                  points={Array.from({ length: 41 }, (_, i) => {
                    const z = -8 + (i / 40) * 16;
                    return `${zx(z)},${zy(sigmoid(z))}`;
                  }).join(" ")}
                />
                {CACTUS.map((p, i) => {
                  const z = w[0] * p.x + w[1] * p.y + w[2];
                  return <circle key={i} cx={zx(z)} cy={zy(sigmoid(clamp(z, -8, 8)))} r={3} fill={p.c ? CYAN : CORAL} stroke="#fff" strokeWidth={0.8} />;
                })}
                <text x={zx(0) + 4} y={iy + ih - 5} fontSize={11} fill="var(--muted)">
                  z = 0
                </text>
              </Layer>
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}

/* ═══════════════════════ 4. El muro del XOR, 1969 ═══════════════════════ */

export function EscenaXor() {
  return (
    <Scene
      id="xor"
      eyebrow="El muro · 1969"
      title="La luz de la escalera"
      graphic={(step) => <XorGraphic step={step} />}
      steps={[
        <>
          <p>
            Una escalera con una llave de luz abajo y otra arriba. Tocás cualquiera y la luz cambia. Con las llaves en
            posiciones distintas, la luz está <span className="ac-c">prendida</span>; con las dos iguales,{" "}
            <span className="ac-k">apagada</span>.
          </p>
          <p>
            Son cuatro casos, uno en cada esquina. Esa regla, «uno o el otro pero no los dos», se llama{" "}
            <Term k="xor">XOR</Term>.
          </p>
        </>,
        <>
          <p>Una neurona sola tendría que separar las prendidas de las apagadas con una recta.</p>
          <p>
            <span className="ac-try">Probá: arrastrá los círculos y separá las cuatro</span>
            <br />
            Arriba a la izquierda ves cuántas acierta tu recta.
          </p>
        </>,
        <>
          <p>
            No se puede. Las prendidas están en una diagonal y las apagadas en la otra: cualquier recta deja al menos una
            del lado equivocado. Tres de cuatro es el techo. El XOR no es{" "}
            <Term k="separable-linealmente">separable linealmente</Term>.
          </p>
        </>,
        <>
          <span className="ac-year">1969</span>
          <p>
            Marvin Minsky y Seymour Papert, del MIT, publicaron el libro <em>Perceptrons</em>. Demostraron con rigor qué
            cosas no puede calcular un perceptrón de una sola capa; el XOR es el ejemplo más chico.
          </p>
          <p>
            Sabían que con más capas el problema se resolvía, pero nadie sabía cómo entrenarlas. Se suele señalar al libro
            como una de las razones por las que el interés y la plata para redes neuronales se secaron en los años 70: el
            primer <Term k="invierno-de-la-ia">invierno de la IA</Term>.
          </p>
        </>,
        <>
          <p>
            La salida estaba a la vista. Si una recta no alcanza, ¿y con dos? Las rayas punteadas encierran una franja
            diagonal: adentro, luz prendida; afuera, apagada.
          </p>
          <p>Cada raya puede ser una neurona. Falta una tercera que las combine. Eso es una capa oculta.</p>
        </>,
      ]}
    />
  );
}

function XorGraphic({ step }: { step: number }) {
  const [a, setA] = useState<[number, number]>([-0.95, 0.1]);
  const [b, setB] = useState<[number, number]>([0.95, 0.35]);
  const w = through(a, b);
  const ok = lineAcc(XOR4, w);
  return (
    <Frame
      readout={
        step === 0 ? (
          <Readout label="Luz de la escalera" value="4 combinaciones" sub="cian: prendida · coral: apagada" />
        ) : step >= 4 ? (
          <Readout label="Con dos rectas" value="4 de 4" sub="adentro de la franja: prendida" />
        ) : (
          <Readout label="Tu recta acierta" value={`${ok} de 4`} sub={ok === 4 ? "" : "el máximo con una recta es 3"} />
        )
      }
    >
      <Canvas label="Las cuatro combinaciones de dos llaves de luz y la recta que intenta separarlas">
        {(cw, ch) => {
          const s = makeScale(cw, ch, DOMAIN, DOMAIN, MR);
          const lab = (v: number) => (Math.abs(v - XV) < 1e-6 ? "arriba" : Math.abs(v + XV) < 1e-6 ? "abajo" : "");
          return (
            <>
              <Box s={s} />
              <Axes s={s} xt={[-XV, XV]} yt={[-XV, XV]} xf={lab} yf={lab} xl="Llave de abajo" yl="Llave de arriba" />
              <Layer on={step >= 4}>
                <Recta s={s} w={H1_W} color="#565f6b" width={2} dash="6 5" />
                <Recta s={s} w={H2_W} color="#565f6b" width={2} dash="6 5" />
              </Layer>
              {XOR4.map((p, i) => (
                <g key={i}>
                  <circle cx={s.sx(p.x)} cy={s.sy(p.y)} r={17} fill={p.c ? CYAN : CORAL} stroke="#fff" strokeWidth={2} />
                  <text x={s.sx(p.x)} y={s.sy(p.y) + 4.5} textAnchor="middle" fontSize={12.5} fontWeight={700} fill="#fff">
                    {p.c ? "ON" : "OFF"}
                  </text>
                </g>
              ))}
              <Layer on={step >= 1 && step <= 3} interactive={step >= 1 && step <= 3}>
                <Recta s={s} w={w} width={2.6} />
                {[a, b].map((p, i) => (
                  <Handle
                    key={i}
                    cx={s.sx(p[0])}
                    cy={s.sy(p[1])}
                    pulse={step === 1}
                    label={`Punto ${i + 1} de tu recta`}
                    onDrag={(px, py) => {
                      const v: [number, number] = [clamp(s.ix(px), -1.05, 1.05), clamp(s.iy(py), -1.05, 1.05)];
                      if (i === 0) setA(v);
                      else setB(v);
                    }}
                  />
                ))}
              </Layer>
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}
