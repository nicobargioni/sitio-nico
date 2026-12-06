"use client";

/** Escenas del medio: la capa oculta a mano, el entrenamiento en vivo, las activaciones y la retropropagación. */

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Axes,
  Btn,
  CORAL,
  CYAN,
  Canvas,
  Frame,
  Layer,
  M,
  MR,
  Range,
  Readout,
  RetoBadge,
  Scene,
  Term,
  clamp,
  fmt,
  makeScale,
  useAnimated,
  useReto,
  useStepEffect,
  useStepReset,
  type Sc,
} from "@/app/academy/_kit";
import { Box, DOMAIN, Dots, Heat, LossSpark, Recta, useVisible } from "./comun";
import {
  H1_W,
  H2_W,
  XOR4,
  accuracy,
  act,
  actD,
  backprop,
  cloneNet,
  dataset,
  forward,
  gradByLayer,
  hid1,
  hid2,
  lossOf,
  makeNet,
  netGrid,
  probGrid,
  rowsOf,
  sgdStep,
  train,
  xorOut,
  type Act,
  type Dataset,
  type Net,
} from "./math";

const pct = (v: number) => `${fmt(v * 100, 0)} %`;

/* ═══════════════════════ 5. Dos neuronas en el medio ═══════════════════════ */

const XOR_NUBE = dataset("xor");
const G_H1 = probGrid(hid1);
const G_H2 = probGrid(hid2);
const G_OUT = probGrid(xorOut);
/** Coordenadas nuevas: lo que responde cada neurona oculta, llevado a [-0,95, 0,95]. */
const toHidden = (x: number, y: number): [number, number] => [0.95 * (2 * hid1(x, y) - 1), 0.95 * (2 * hid2(x, y) - 1)];
const morph = (x: number, y: number, t: number): [number, number] => {
  const [hx, hy] = toHidden(x, y);
  return [x + (hx - x) * t, y + (hy - y) * t];
};
const GRID_V = Array.from({ length: 13 }, (_, i) => -1.1 + (i * 2.2) / 12);
const GRID_S = Array.from({ length: 49 }, (_, i) => -1.1 + (i * 2.2) / 48);

export function EscenaCapaOculta() {
  return (
    <Scene
      id="capa-oculta"
      eyebrow="La salida"
      title="Dos neuronas que doblan el plano"
      graphic={(step) => <CapaGraphic step={step} />}
      steps={[
        <>
          <p>
            Armemos la red a mano. La primera neurona de la <Term k="capa-oculta">capa oculta</Term> pregunta «¿hay
            alguna llave arriba?». Su recta es la raya punteada y el fondo <span className="ac-c">cian</span> es donde
            responde que sí.
          </p>
          <p className="ac-eq">h₁ = σ(5 · (0,8·x₁ + 1,2·x₂ + 0,6))</p>
        </>,
        <>
          <p>La segunda pregunta «¿están las dos arriba?». Es otra recta, más arriba a la derecha.</p>
          <p className="ac-eq">h₂ = σ(5 · (1,2·x₁ + 0,8·x₂ − 0,6))</p>
          <p>Ninguna de las dos resuelve el XOR por su cuenta. Las dos son regresiones logísticas comunes.</p>
        </>,
        <>
          <p>
            Ahora cada caso tiene dos números nuevos: lo que dijo la neurona 1 y lo que dijo la neurona 2. Usalos como
            coordenadas de un plano nuevo.
          </p>
          <p>
            <span className="ac-try">Probá: mové «Transformar» de 0 a 1</span>
            <br />
            Los puntos y la cuadrícula viajan al plano de las neuronas ocultas. Las dos esquinas prendidas caen en el mismo
            lugar.
          </p>
        </>,
        <>
          <p>
            En el plano nuevo, una recta alcanza: la negra. Es la neurona de salida, que responde «prendida» si la neurona
            1 dice que sí y la 2 dice que no.
          </p>
          <p className="ac-eq">salida = σ(12 · (h₁ − h₂ − 0,5))</p>
          <p>La capa oculta deformó el espacio hasta que el problema se volvió separable por una recta.</p>
        </>,
        <>
          <p>
            De vuelta en el plano original, esa recta se ve como una franja: cuatro de cuatro. Tres regresiones
            logísticas, dos en el medio y una al final, hicieron lo que una sola no podía.
          </p>
          <p>
            Acá los pesos los puse yo. Lo que destrabó todo fue que la red los encontrara sola, y eso es lo que viene.
          </p>
        </>,
      ]}
    />
  );
}

function CapaGraphic({ step }: { step: number }) {
  const [tv, setT, jumpT] = useAnimated([0]);
  useStepEffect(step, (s) => setT([s === 3 ? 1 : s === 2 ? 0.5 : 0], 1100));
  const t = tv[0];
  const grid = step === 0 ? G_H1 : step === 1 ? G_H2 : step === 4 ? G_OUT : null;
  const sepOk = XOR4.every((p) => {
    const [hx, hy] = toHidden(p.x, p.y);
    return (hx - hy - 0.95 >= 0 ? 1 : 0) === p.c;
  });
  return (
    <Frame
      readout={
        step <= 1 ? (
          <Readout label={step === 0 ? "Neurona 1: ¿alguna llave arriba?" : "Neurona 2: ¿las dos arriba?"} value={`${fmt(step === 0 ? 3 : 1, 0)} de 4 dicen sí`} sub="fondo cian: responde que sí" />
        ) : step === 4 ? (
          <Readout label="La red completa (2 + 1 neuronas)" value="acierta 4 de 4" sub="franja cian: luz prendida" />
        ) : (
          <Readout label={`Transformación: ${fmt(t * 100, 0)} %`} value={t > 0.95 ? "separable con una recta" : t < 0.05 ? "plano original" : "doblando el plano…"} sub={t > 0.95 && sepOk ? "las dos prendidas quedaron juntas" : "ejes: respuesta de la neurona 1 y de la 2"} />
        )
      }
      controls={
        step >= 2 ? <Range label="Transformar" value={t} min={0} max={1} step={0.01} onChange={(v) => jumpT([v])} format={(v) => fmt(v, 2)} /> : undefined
      }
    >
      <Canvas label="Las cuatro combinaciones del XOR y su viaje al plano de las dos neuronas ocultas">
        {(cw, ch) => {
          const s = makeScale(cw, ch, DOMAIN, DOMAIN, MR);
          const path = (pts: [number, number][]) => pts.map((p, i) => `${i ? "L" : "M"}${s.sx(p[0]).toFixed(1)},${s.sy(p[1]).toFixed(1)}`).join("");
          return (
            <>
              {grid && <Heat s={s} grid={grid} />}
              <Box s={s} />
              <g stroke="rgba(10,10,15,.13)" fill="none">
                {GRID_V.map((v, i) => (
                  <g key={i}>
                    <path d={path(GRID_S.map((u) => morph(v, u, t)))} />
                    <path d={path(GRID_S.map((u) => morph(u, v, t)))} />
                  </g>
                ))}
              </g>
              {t < 0.05 && (
                <>
                  <Recta s={s} w={H1_W} color={step === 0 || step === 4 ? "#0a0a0a" : "#9aa0a8"} width={2} dash="6 5" />
                  <Layer on={step >= 1}>
                    <Recta s={s} w={H2_W} color={step === 1 || step === 4 ? "#0a0a0a" : "#9aa0a8"} width={2} dash="6 5" />
                  </Layer>
                </>
              )}
              <g opacity={0.35}>
                {XOR_NUBE.map((p, i) => {
                  const [x, y] = morph(p.x, p.y, t);
                  return <circle key={i} cx={s.sx(x)} cy={s.sy(y)} r={3} fill={p.c ? CYAN : CORAL} />;
                })}
              </g>
              <g opacity={clamp((t - 0.8) / 0.2, 0, 1)}>
                <Recta s={s} w={[1, -1, -0.95]} width={2.6} />
              </g>
              {XOR4.map((p, i) => {
                const [x, y] = morph(p.x, p.y, t);
                return (
                  <g key={i}>
                    <circle cx={s.sx(x)} cy={s.sy(y)} r={15} fill={p.c ? CYAN : CORAL} stroke="#fff" strokeWidth={2} opacity={0.92} />
                    <text x={s.sx(x)} y={s.sy(y) + 4.5} textAnchor="middle" fontSize={12} fontWeight={700} fill="#fff">
                      {p.c ? "ON" : "OFF"}
                    </text>
                  </g>
                );
              })}
              <Layer on={t > 0.95}>
                <text x={s.sx(0)} y={s.h - 8} textAnchor="middle" fontSize={12.5} fill="var(--muted)">
                  respuesta de la neurona 1 →
                </text>
                <text x={13} y={s.sy(0)} textAnchor="middle" fontSize={12.5} fill="var(--muted)" transform={`rotate(-90 13 ${s.sy(0)})`}>
                  respuesta de la neurona 2 →
                </text>
              </Layer>
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}

/* ═══════════════════════ 6. Entrenar en vivo ═══════════════════════ */

type Cfg = { ds: Dataset; hidden: number; layers: 1 | 2; act: Act; run: boolean; ver: number };
type View = { grid: Float32Array; epoch: number; loss: number; acc: number; hist: number[] };
const MAX_EPOCHS = 3000;
const EPF = 4;

const sizesOf = (c: Cfg) => (c.hidden === 0 ? [2, 1] : c.layers === 2 ? [2, c.hidden, c.hidden, 1] : [2, c.hidden, 1]);
const DATA: Record<Dataset, ReturnType<typeof rowsOf>> = { circulo: rowsOf(dataset("circulo")), xor: rowsOf(dataset("xor")), espiral: rowsOf(dataset("espiral")) };
const PTS = { circulo: dataset("circulo"), xor: dataset("xor"), espiral: dataset("espiral") };

const PRESETS: Cfg[] = [
  { ds: "circulo", hidden: 0, layers: 1, act: "tanh", run: true, ver: 0 },
  { ds: "circulo", hidden: 4, layers: 1, act: "tanh", run: true, ver: 0 },
  { ds: "espiral", hidden: 8, layers: 1, act: "tanh", run: true, ver: 0 },
  { ds: "xor", hidden: 3, layers: 1, act: "tanh", run: true, ver: 0 },
];

function viewOf(net: Net, ds: Dataset, epoch: number, hist: number[]): View {
  const d = DATA[ds];
  return { grid: netGrid(net), epoch, loss: lossOf(net, d), acc: accuracy(net, d), hist };
}

export function EscenaEntrenar() {
  return (
    <Scene
      tall
      id="entrenar"
      eyebrow="Laboratorio"
      title="Mirala aprender"
      graphic={(step) => <PlaygroundGraphic step={step} />}
      steps={[
        <>
          <p>
            Ahora sin trampa: pesos al azar y que la red aprenda sola. Empezamos con una neurona sola, sin capa oculta,
            frente a un círculo de puntos <span className="ac-c">cian</span> rodeado de <span className="ac-k">coral</span>.
          </p>
          <p>
            El fondo se repinta mientras entrena. La neurona hace lo único que sabe: una recta. Se queda clavada cerca
            del 50 %.
          </p>
        </>,
        <>
          <p>Con 4 neuronas en una capa oculta, la frontera se curva hasta encerrar el círculo en unos segundos.</p>
          <p>
            <span className="ac-try">Probá: mové «Neuronas» y tocá «Reiniciar»</span>
            <br />
            Con 1 o 2 neuronas no le alcanza: cada neurona aporta una recta para armar el borde. ¿Cuántas necesita como
            mínimo?
          </p>
        </>,
        <>
          <p>La espiral es mucho más difícil: dos brazos enroscados uno en el otro.</p>
          <p>
            <span className="ac-try">Probá: agregá una segunda capa</span>
            <br />
            Con una capa de 8 neuronas le cuesta y tarda. Con dos capas, la segunda combina las formas que arma la
            primera y la espiral cae mucho antes.
          </p>
        </>,
        <>
          <p>
            La curva de abajo a la derecha es la <Term k="entropia-cruzada">pérdida</Term> en cada{" "}
            <Term k="epoca">época</Term>, una pasada completa por los datos. Cada época es un paso de descenso de
            gradiente sobre todos los pesos a la vez.
          </p>
          <p>
            Uso <Term k="adam">Adam</Term>, el optimizador que trae MLPClassifier por defecto. La curva baja rápido al
            principio y después se aplana: es la bola llegando al fondo del valle, con muchas más dimensiones.
          </p>
        </>,
      ]}
    />
  );
}

function PlaygroundGraphic({ step }: { step: number }) {
  const [cfg, setCfg] = useState<Cfg>(PRESETS[0]);
  const [view, setView] = useState<View | null>(null);
  const [done, mark] = useReto("espiral");
  const stage = useRef<HTMLDivElement>(null);
  const visible = useVisible(stage);
  const netRef = useRef<Net | null>(null);
  const epochRef = useRef(0);
  const histRef = useRef<number[]>([]);

  useStepReset(step, (s) => setCfg((c) => ({ ...PRESETS[Math.min(s, PRESETS.length - 1)], ver: c.ver + 1 })));
  const { ds, hidden, layers, act: fa, run, ver } = cfg;

  // Nueva red cada vez que cambia la configuración (o se reinicia).
  useEffect(() => {
    const net = makeNet(sizesOf({ ds, hidden, layers, act: fa, run: false, ver }), fa, 9);
    netRef.current = net;
    epochRef.current = 0;
    const h = [lossOf(net, DATA[ds])];
    histRef.current = h;
    const raf = requestAnimationFrame(() => setView(viewOf(net, ds, 0, h)));
    return () => cancelAnimationFrame(raf);
  }, [ds, hidden, layers, fa, ver]);

  // Bucle de entrenamiento: corre sólo si está en pantalla, encendido y sin llegar al tope.
  const finished = (view?.epoch ?? 0) >= MAX_EPOCHS;
  useEffect(() => {
    if (!visible || !run || finished) return;
    let raf = 0;
    const tick = () => {
      const net = netRef.current;
      if (!net) return;
      const d = DATA[ds];
      const loss = train(net, d, EPF, 0.03);
      epochRef.current += EPF;
      if (epochRef.current % 12 === 0) histRef.current = [...histRef.current, loss].slice(-250);
      const v = viewOf(net, ds, epochRef.current, histRef.current);
      setView(v);
      if (ds === "espiral" && v.loss < 0.1) mark();
      if (epochRef.current < MAX_EPOCHS) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [visible, run, ds, hidden, layers, fa, ver, finished, mark]);

  const set = (p: Partial<Cfg>) => setCfg((c) => ({ ...c, ...p, ver: c.ver + 1 }));
  const arch = cfg.hidden === 0 ? "una neurona sola" : `${cfg.layers === 2 ? "2 capas" : "1 capa"} de ${cfg.hidden} neuronas`;

  return (
    <div ref={stage} style={{ height: "100%" }}>
      <Frame
        readout={
          <Readout
            label={`Época ${view?.epoch ?? 0} · ${arch}`}
            value={`pérdida ${fmt(view?.loss ?? 0, 3)}`}
            sub={`acierta ${pct(view?.acc ?? 0)}${finished ? " · terminó" : !run ? " · en pausa" : ""}`}
          />
        }
        controls={
          <>
            {(["circulo", "xor", "espiral"] as Dataset[]).map((d) => (
              <Btn key={d} active={cfg.ds === d} onClick={() => set({ ds: d })}>
                {d === "circulo" ? "Círculo" : d === "xor" ? "XOR" : "Espiral"}
              </Btn>
            ))}
            <Range label="Neuronas" value={cfg.hidden} min={0} max={8} step={1} onChange={(v) => set({ hidden: v })} format={(v) => fmt(v, 0)} />
            <Btn active={cfg.layers === 2} onClick={() => set({ layers: cfg.layers === 2 ? 1 : 2, hidden: Math.max(cfg.hidden, 1) })}>
              2 capas
            </Btn>
            <Btn solid onClick={() => (finished ? set({ run: true }) : setCfg((c) => ({ ...c, run: !c.run })))}>
              {cfg.run && !finished ? "Pausar" : finished ? "Otra vez" : "Correr"}
            </Btn>
            <Btn onClick={() => set({})}>Reiniciar</Btn>
            {step === 2 && <RetoBadge done={done}>pérdida de la espiral &lt; 0,1</RetoBadge>}
          </>
        }
      >
        <Canvas label="Puntos de dos clases con la frontera de la red pintada de fondo mientras entrena">
          {(cw, ch) => {
            const s = makeScale(cw, ch, DOMAIN, DOMAIN, { ...M, T: MR.T, L: 16, B: 16 });
            const sw = Math.min(170, cw * 0.4);
            return (
              <>
                {view && <Heat s={s} grid={view.grid} />}
                <Box s={s} />
                <Dots pts={PTS[cfg.ds]} s={s} r={3.6} />
                {view && view.hist.length > 1 && (
                  <LossSpark x={cw - sw - 8} y={ch - 76} w={sw} h={68} series={[{ data: view.hist, color: "#0a0a0a" }]} label="pérdida por época" />
                )}
              </>
            );
          }}
        </Canvas>
      </Frame>
    </div>
  );
}

/* ═══════════════════════ 7. Funciones de activación ═══════════════════════ */

const ACTS: Act[] = ["lineal", "sigmoide", "tanh", "relu"];
const ACT_NAME: Record<Act, string> = { lineal: "Sin activación", sigmoide: "Sigmoide", tanh: "tanh", relu: "ReLU" };
const ACT_COLOR: Record<Act, string> = { lineal: "#9aa0a8", sigmoide: CYAN, tanh: "#7c3aed", relu: CORAL };

export function EscenaActivaciones() {
  return (
    <Scene
      id="activaciones"
      eyebrow="El ingrediente secreto"
      title="La curva que dobla las rectas"
      graphic={(step) => <ActGraphic step={step} />}
      steps={[
        <>
          <p>
            ¿Para qué la curva? Sin <Term k="funcion-de-activacion">función de activación</Term>, cada capa es una suma
            ponderada, y una suma ponderada de sumas ponderadas sigue siendo una sola suma ponderada.
          </p>
          <p className="ac-eq">W₂(W₁x + b₁) + b₂ = (W₂W₁)x + (W₂b₁ + b₂)</p>
          <p>Cien capas sin curva equivalen a una regresión lineal. La gris es esa: una recta que no dobla nada.</p>
        </>,
        <>
          <p>
            La sigmoide fue la clásica. La <Term k="tanh">tangente hiperbólica</Term> es la misma S, centrada en cero.
            La raya punteada de cada color es su pendiente, que es lo que usa el entrenamiento para saber hacia dónde
            mover los pesos.
          </p>
          <p>
            <span className="ac-try">Probá: elegí una curva y mové z</span>
            <br />
            La pendiente de la sigmoide nunca pasa de 0,25. Lejos del centro es casi cero.
          </p>
        </>,
        <>
          <p>
            La <Term k="relu">ReLU</Term> es casi una trampa: cero para los negativos, el mismo número para los positivos.
            Su pendiente es 0 o 1, y es baratísima de calcular. Se volvió la opción por defecto alrededor de 2010 y es la
            que usa scikit-learn si no le decís otra cosa.
          </p>
          <p>Un quiebre en cero alcanza para doblar: muchas ReLU juntas arman cualquier forma con tramos rectos.</p>
        </>,
        <>
          <p>
            ¿Por qué importa la pendiente? En el entrenamiento, el error viaja hacia atrás multiplicándose por la
            pendiente en cada capa. Las barras muestran cuánta señal le llega a cada capa de una red recién creada.
          </p>
          <p>
            <span className="ac-try">Probá: subí las capas y cambiá de curva</span>
            <br />
            Con sigmoides, la señal se achica capa a capa y a las primeras casi no llega nada: el{" "}
            <Term k="gradiente-que-se-desvanece">gradiente que se desvanece</Term>. Por eso las redes profundas usan ReLU.
          </p>
        </>,
      ]}
    />
  );
}

function ActGraphic({ step }: { step: number }) {
  const [sel, setSel] = useState<Act>("lineal");
  const [z, setZ] = useState(1.5);
  const [depth, setDepth] = useState(8);
  useStepReset(step, (s) => {
    setSel(s === 0 ? "lineal" : s === 1 ? "sigmoide" : s === 2 ? "relu" : "sigmoide");
    setZ(s === 1 ? 3 : 1.5);
    setDepth(8);
  });
  const bars = useMemo(() => (step >= 3 ? gradByLayer(sel, depth) : []), [sel, depth, step]);
  const shown: Act[] = step === 0 ? ["lineal"] : ACTS;
  return (
    <Frame
      readout={
        step >= 3 ? (
          <Readout
            label={`Señal de error por capa · ${ACT_NAME[sel]}`}
            value={bars.length ? `÷ ${fmt(bars[bars.length - 1] / Math.max(bars[0], 1e-12), 0)}` : ""}
            sub="cuánto más chica llega a la primera capa que a la última"
          />
        ) : (
          <Readout label={`${ACT_NAME[sel]} en z = ${fmt(z, 1)}`} value={fmt(act(sel, z), 3)} sub={`pendiente: ${fmt(actD(sel, z), 3)}`} />
        )
      }
      controls={
        <>
          {step >= 1 &&
            ACTS.filter((a) => step >= 3 ? a !== "lineal" : true).map((a) => (
              <Btn key={a} active={sel === a} onClick={() => setSel(a)}>
                {ACT_NAME[a]}
              </Btn>
            ))}
          {step >= 3 ? (
            <Range label="Capas" value={depth} min={2} max={10} step={1} onChange={setDepth} format={(v) => fmt(v, 0)} />
          ) : (
            <Range label="z" value={z} min={-5} max={5} step={0.1} onChange={setZ} />
          )}
        </>
      }
    >
      <Canvas label={step >= 3 ? "Barras con el tamaño del gradiente de cada capa de una red profunda" : "Curvas de activación y sus pendientes"}>
        {(cw, ch) => {
          if (step >= 3) {
            const s = makeScale(cw, ch, [0.4, bars.length + 0.6], [-7, -1], { ...MR, T: MR.T + 10 });
            const lg = (v: number) => clamp(Math.log10(Math.max(v, 1e-12)), -7, -1);
            const bw = Math.max(6, (s.sx(1) - s.sx(0)) * 0.62);
            return (
              <>
                <Axes s={s} xt={bars.map((_, i) => i + 1)} yt={[-7, -5, -3, -1]} yf={(v) => `10${String(v).replace("-", "⁻").replace(/\d/g, (d) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[+d])}`} xl="Capa (de la entrada a la salida)" yl="Tamaño del gradiente" />
                {bars.map((v, i) => (
                  <rect key={i} x={s.sx(i + 1) - bw / 2} y={s.sy(lg(v))} width={bw} height={s.sy(-7) - s.sy(lg(v))} rx={3} fill={ACT_COLOR[sel]} opacity={0.85} />
                ))}
              </>
            );
          }
          const s = makeScale(cw, ch, [-5, 5], [-1.3, 2.3], MR);
          const curve = (f: (v: number) => number) =>
            Array.from({ length: 121 }, (_, i) => {
              const v = -5 + (i / 120) * 10;
              return `${s.sx(v).toFixed(1)},${s.sy(clamp(f(v), -1.3, 2.3)).toFixed(1)}`;
            }).join(" ");
          return (
            <>
              <Axes s={s} xt={[-4, -2, 0, 2, 4]} yt={[-1, 0, 1, 2]} xl="z (la suma ponderada)" yl="salida de la neurona" />
              {shown.map((a) => (
                <g key={a} opacity={a === sel ? 1 : 0.22}>
                  <polyline fill="none" stroke={ACT_COLOR[a]} strokeWidth={a === sel ? 3 : 2} points={curve((v) => act(a, v))} />
                  {a === sel && step >= 1 && <polyline fill="none" stroke={ACT_COLOR[a]} strokeWidth={1.6} strokeDasharray="5 4" points={curve((v) => actD(a, v))} />}
                </g>
              ))}
              <line x1={s.sx(z)} x2={s.sx(z)} y1={s.T} y2={s.h - s.B} stroke="rgba(10,10,15,.25)" strokeDasharray="3 3" />
              <circle cx={s.sx(z)} cy={s.sy(clamp(act(sel, z), -1.3, 2.3))} r={6.5} fill={ACT_COLOR[sel]} stroke="#fff" strokeWidth={2} />
              {step >= 1 && (
                <text x={s.w - s.R - 4} y={s.T + 14} textAnchor="end" fontSize={12} fill="var(--muted)">
                  línea llena: la curva · punteada: su pendiente
                </text>
              )}
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}

/* ═══════════════════════ 8. Retropropagación, 1986 ═══════════════════════ */

const BP_SEED = 2;
const BP_LR = 1;
const XOR_ROWS = rowsOf(XOR4);
const EJ_NAME = ["abajo · abajo", "arriba · abajo", "abajo · arriba", "arriba · arriba"];

export function EscenaRetro() {
  return (
    <Scene
      id="retropropagacion"
      eyebrow="Cómo aprende · 1986"
      title="Repartir la culpa hacia atrás"
      graphic={(step) => <RetroGraphic step={step} />}
      steps={[
        <>
          <span className="ac-year">9 de octubre de 1986</span>
          <p>
            David Rumelhart, Geoffrey Hinton y Ronald Williams publicaron en <em>Nature</em> «Learning representations by
            back-propagating errors». Mostraron que una red con capas ocultas podía aprender sola sus pesos, y que las
            neuronas del medio inventaban rasgos útiles que nadie les había dado.
          </p>
          <p>
            La idea matemática tenía antecedentes, como la tesis de Paul Werbos de 1974. El artículo de 1986 fue el que la
            popularizó y reavivó el interés por las redes neuronales. El gráfico es una red de 2 entradas, 3 neuronas ocultas y 1 salida, con
            pesos al azar: <span className="ac-c">cian</span> positivos, <span className="ac-k">coral</span> negativos.
          </p>
        </>,
        <>
          <p>
            Primero, hacia adelante. Elegí un caso del XOR: los números entran por la izquierda, cada neurona hace su suma
            ponderada y su sigmoide, y sale una probabilidad.
          </p>
          <p>
            <span className="ac-try">Probá: elegí otro caso con los botones</span>
            <br />
            Con pesos al azar, la red dice cualquier cosa: compará la salida con lo que debería dar.
          </p>
        </>,
        <>
          <p>
            Ahora, hacia atrás. La <Term k="retropropagacion">retropropagación</Term> arranca por la salida: su culpa es
            cuánto se pasó, δ = p − real. Cada neurona oculta recibe parte de esa culpa, según el peso que la une a la
            salida y su propia pendiente:
          </p>
          <p className="ac-eq">δ_oculta = σ′(z) · w · δ_salida</p>
          <p>
            Es la <Term k="regla-de-la-cadena">regla de la cadena</Term> del cálculo. El grosor del halo coral de cada
            conexión es cuánto le toca corregir.
          </p>
        </>,
        <>
          <p>Con la culpa repartida, cada peso da un paso de descenso de gradiente, igual que en la regresión lineal:</p>
          <p className="ac-eq">w ← w − η · δ · entrada</p>
          <p>
            <span className="ac-try">Probá: tocá «10 épocas» varias veces</span>
            <br />
            La pérdida baja y el mapa chico de arriba a la derecha va dibujando la franja del XOR.
          </p>
        </>,
        <>
          <p>
            El truco de 1986 es la eficiencia: con una pasada hacia adelante y una hacia atrás tenés el gradiente de todos
            los pesos a la vez, sean 10 o 10 millones. Probar peso por peso costaría una pasada por cada uno.
          </p>
          <p>
            Por eso el motor de la regresión lineal alcanza para entrenar una red: lo único que agrega la retropropagación
            es una forma barata de calcular hacia dónde bajar.
          </p>
        </>,
      ]}
    />
  );
}

function RetroGraphic({ step }: { step: number }) {
  const [net, setNet] = useState<Net>(() => makeNet([2, 3, 1], "sigmoide", BP_SEED));
  const [ej, setEj] = useState(1);
  const [epochs, setEpochs] = useState(0);
  useStepReset(step, (s) => {
    if (s <= 2) {
      setNet(makeNet([2, 3, 1], "sigmoide", BP_SEED));
      setEpochs(0);
    }
  });
  const row = XOR_ROWS[ej];
  const fw = forward(net, row.x);
  const bp = backprop(net, [row]);
  const loss = lossOf(net, XOR_ROWS);
  const grid = useMemo(() => netGrid(net), [net]);
  const showFwd = step >= 1;
  const showBack = step >= 2;

  const trainK = (k: number) => {
    const n = cloneNet(net);
    for (let e = 0; e < k; e++) sgdStep(n, backprop(n, XOR_ROWS), BP_LR);
    setNet(n);
    setEpochs((v) => v + k);
  };

  return (
    <Frame
      readout={
        step >= 3 ? (
          <Readout label={`Época ${epochs} · pérdida en los 4 casos`} value={fmt(loss, 3)} sub={`acierta ${accuracy(net, XOR_ROWS) * 4} de 4`} />
        ) : showFwd ? (
          <Readout label={`Caso: ${EJ_NAME[ej]}`} value={`salida ${fmt(fw.a[2][0], 2)}`} sub={`debería dar ${row.c} · ${showBack ? `culpa de la salida δ = ${fmt(bp.delta[1][0], 2)}` : "luz " + (row.c ? "prendida" : "apagada")}`} />
        ) : (
          <Readout label="Red 2 → 3 → 1" value="pesos al azar" sub="grosor: tamaño del peso" />
        )
      }
      controls={
        step >= 1 ? (
          <>
            {EJ_NAME.map((n, i) => (
              <Btn key={i} active={ej === i} onClick={() => setEj(i)}>
                {n.replace(/arriba/g, "↑").replace(/abajo/g, "↓").replace(" · ", "")}
              </Btn>
            ))}
            {step >= 3 && (
              <>
                <Btn solid onClick={() => trainK(10)}>
                  10 épocas
                </Btn>
                <Btn onClick={() => trainK(200)}>200</Btn>
                <Btn onClick={() => { setNet(makeNet([2, 3, 1], "sigmoide", BP_SEED)); setEpochs(0); }}>Reiniciar</Btn>
              </>
            )}
          </>
        ) : undefined
      }
    >
      <Canvas label="Diagrama de la red con sus pesos, los valores de cada neurona y la culpa que viaja hacia atrás">
        {(cw, ch) => {
          const top = 92;
          const bot = ch - 46;
          const colX = [cw * 0.16, cw * 0.5, cw * 0.84];
          const ys = (n: number) => Array.from({ length: n }, (_, i) => top + ((i + 0.5) / n) * (bot - top));
          const pos = [ys(2), ys(3), ys(1)];
          const R = Math.max(18, Math.min(26, cw * 0.05));
          const maxW = 6;
          const thumb = Math.min(96, cw * 0.22);
          return (
            <>
              {net.W.map((L, l) =>
                L.map((r, j) =>
                  r.map((wv, i) => {
                    const x1 = colX[l];
                    const y1 = pos[l][i];
                    const x2 = colX[l + 1];
                    const y2 = pos[l + 1][j];
                    const g = Math.abs(bp.gW[l][j][i]);
                    return (
                      <g key={`${l}${j}${i}`}>
                        {showBack && step <= 2 && <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={CORAL} strokeOpacity={0.28} strokeWidth={2 + Math.min(18, g * 60)} strokeLinecap="round" />}
                        <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={wv >= 0 ? CYAN : CORAL} strokeWidth={0.8 + Math.min(maxW, Math.abs(wv) * 0.9)} opacity={0.85} />
                      </g>
                    );
                  }),
                ),
              )}
              {pos.map((col, l) =>
                col.map((y, j) => {
                  const val = l === 0 ? row.x[j] : fw.a[l][j];
                  const d = l === 0 ? null : bp.delta[l - 1][j];
                  return (
                    <g key={`n${l}${j}`}>
                      <circle cx={colX[l]} cy={y} r={R} fill="#fff" stroke="#0a0a0a" strokeWidth={1.6} />
                      {showFwd && (
                        <text x={colX[l]} y={y + 4.5} textAnchor="middle" fontSize={12.5} fontWeight={700} fill="#0a0a0a">
                          {l === 0 ? (val > 0 ? "↑" : "↓") : fmt(val, 2)}
                        </text>
                      )}
                      {showBack && step <= 2 && d !== null && (
                        <text x={colX[l]} y={y + R + 15} textAnchor="middle" fontSize={12} fontWeight={600} fill={CORAL}>
                          δ {fmt(d, 3)}
                        </text>
                      )}
                    </g>
                  );
                }),
              )}
              {["entradas", "capa oculta", "salida"].map((t, i) => (
                <text key={t} x={colX[i]} y={ch - 10} textAnchor="middle" fontSize={12} fill="var(--muted)">
                  {t}
                </text>
              ))}
              <Layer on={step >= 3}>
                <g transform={`translate(${cw - thumb - 10},${10})`}>
                  <rect width={thumb} height={thumb} fill="#fff" stroke="rgba(10,10,15,.15)" />
                  <ThumbHeat grid={grid} size={thumb} />
                  {XOR4.map((p, i) => (
                    <circle key={i} cx={((p.x + 1.15) / 2.3) * thumb} cy={((1.15 - p.y) / 2.3) * thumb} r={5} fill={p.c ? CYAN : CORAL} stroke="#fff" strokeWidth={1.2} />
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

function ThumbHeat({ grid, size }: { grid: Float32Array; size: number }) {
  const s: Sc = makeScale(size, size, DOMAIN, DOMAIN, { L: 0, R: 0, T: 0, B: 0 });
  return <Heat s={s} grid={grid} />;
}
