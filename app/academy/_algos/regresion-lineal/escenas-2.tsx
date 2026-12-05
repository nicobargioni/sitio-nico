"use client";

/**
 * Escenas del medio de la lección: entrenamiento (paisaje 3D del error con descenso de gradiente),
 * métricas (MAE, MSE, RMSE, R² sobre test) y Anscombe + gráfico de residuos.
 */

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import {
  Axes,
  Btn,
  Canvas,
  Frame,
  Handle,
  Layer,
  M,
  MR,
  Range,
  Readout,
  RetoBadge,
  Scene,
  clamp,
  fmt,
  makeScale,
  useAnimated,
  useReto,
  useStepReset,
  type Sc,
  Term,
} from "@/app/academy/_kit";
import { ThreeView, type Label3D } from "@/app/academy/_kit/ThreeView";
import { ANSCOMBE, gdModel, heladoData, heladoKg, makeShape, metrics, ols, splitTrainTest, stats, type GD, type P, type Shape } from "./math";

/* ═════════════════════════ Entrenamiento: dos caminos al mismo fondo ═════════════════════════ */

const MS = gdModel(heladoData(), true);
const MU = gdModel(heladoData(), false);
const LRS = [0.003, 0.01, 0.02, 0.03, 0.1, 0.3, 0.5, 0.8, 1, 1.1];
const MAX_STEPS = 400;

type Status = "listo" | "corriendo" | "convergio" | "diverge" | "tope";
type Sim = { w: number; b: number; step: number; loss: number; status: Status };

function startSim(Mo: GD): Sim {
  const w = Mo.opt.w - 0.8 * Mo.range.w;
  const b = Mo.opt.b + 0.75 * Mo.range.b;
  return { w, b, step: 0, loss: Mo.loss(w, b), status: "listo" };
}

function stepSim(s: Sim, Mo: GD, lr: number): Sim {
  if (s.status !== "listo" && s.status !== "corriendo") return s;
  const [gw, gb] = Mo.grad(s.w, s.b);
  const w = s.w - lr * gw;
  const b = s.b - lr * gb;
  const loss = Mo.loss(w, b);
  const [nw, nb] = Mo.grad(w, b);
  const step = s.step + 1;
  const status: Status =
    !Number.isFinite(loss) || loss > Mo.lmax * 50
      ? "diverge"
      : Math.hypot(nw, nb) < 2e-3
        ? "convergio"
        : step >= MAX_STEPS
          ? "tope"
          : "corriendo";
  return { w, b, step, loss, status };
}

/** Altura de la superficie en un punto de la escena (para apoyar rótulos sobre el borde). */
function edgeH(Mo: GD, x: number, z: number) {
  return Math.min(3.6, Mo.height(Mo.loss(Mo.opt.w + (x / 4) * Mo.range.w, Mo.opt.b + (z / 4) * Mo.range.b)));
}

function toScene(Mo: GD, w: number, b: number, loss: number): [number, number, number] {
  const x = clamp(((w - Mo.opt.w) / Mo.range.w) * 4, -4.4, 4.4);
  const z = clamp(((b - Mo.opt.b) / Mo.range.b) * 4, -4.4, 4.4);
  const h = Number.isFinite(loss) ? Math.min(Mo.height(loss), 3.6) : 3.6;
  return [x, h + 0.14, z];
}

const minHeight = (Mo: GD) => Mo.height(Mo.loss(Mo.opt.w, Mo.opt.b));

function buildSurface(Mo: GD) {
  const group = new THREE.Group();
  const geo = new THREE.PlaneGeometry(8, 8, 64, 64);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const colors: number[] = [];
  const cLow = new THREE.Color("#0891b2");
  const cMid = new THREE.Color("#cdf3fa");
  const cHigh = new THREE.Color("#f0521f");
  for (let i = 0; i < pos.count; i++) {
    const w = Mo.opt.w + (pos.getX(i) / 4) * Mo.range.w;
    const b = Mo.opt.b + (pos.getZ(i) / 4) * Mo.range.b;
    const h = Mo.height(Mo.loss(w, b));
    pos.setY(i, h);
    const t = clamp(h / 3.2, 0, 1);
    const c = t < 0.5 ? cLow.clone().lerp(cMid, t * 2) : cMid.clone().lerp(cHigh, (t - 0.5) * 2);
    colors.push(c.r, c.g, c.b);
  }
  geo.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  group.add(
    new THREE.Mesh(
      geo,
      new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.6, metalness: 0.05, transparent: true, opacity: 0.93 }),
    ),
  );
  group.add(new THREE.LineSegments(new THREE.WireframeGeometry(geo), new THREE.LineBasicMaterial({ color: 0x0a0a0f, transparent: true, opacity: 0.06 })));
  // Mínimo: anillo en el fondo y poste que lo señala.
  const mh = minHeight(Mo);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.045, 12, 40), new THREE.MeshBasicMaterial({ color: 0x0a0a0a }));
  ring.rotation.x = Math.PI / 2;
  ring.position.set(0, mh + 0.04, 0);
  group.add(ring);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.6, 10), new THREE.MeshBasicMaterial({ color: 0x0a0a0a }));
  pole.position.set(0, mh + 0.85, 0);
  pole.name = "pole";
  group.add(pole);
  return group;
}

const STATUS_TXT: Record<Status, string> = {
  listo: "Listo para arrancar",
  corriendo: "Bajando…",
  convergio: "Llegó al fondo",
  diverge: "Se fue del paisaje: el paso es demasiado grande",
  tope: `${MAX_STEPS} pasos y todavía no llegó`,
};

const lrFmt = (i: number) => String(LRS[i]).replace(".", ",");

function EntrenamientoGraphic({ step }: { step: number }) {
  const [scaled, setScaled] = useState(true);
  const [lrIdx, setLrIdx] = useState(5);
  const [running, setRunning] = useState(false);
  const [userRun, setUserRun] = useState(false);
  const [sim, setSim] = useState<Sim>(() => startSim(MS));
  const [az, setAz] = useState(35);
  const [done, mark] = useReto("valle-15");

  // Cada paso del texto deja el gráfico en un estado de partida; después el lector manda.
  useStepReset(step, () => {
    const preset: [boolean, number, boolean] =
      step === 3 ? [true, 9, true] : step === 4 ? [false, 2, true] : step === 5 ? [true, 5, true] : [true, 5, false];
    setScaled(preset[0]);
    setLrIdx(preset[1]);
    setRunning(preset[2]);
    setUserRun(false);
    setSim(startSim(preset[0] ? MS : MU));
  });

  const Mo = scaled ? MS : MU;
  const finished = sim.status !== "listo" && sim.status !== "corriendo";

  useEffect(() => {
    if (!running || finished) return;
    const Mod = scaled ? MS : MU;
    const lr = LRS[lrIdx];
    const id = setInterval(() => setSim((s) => stepSim(s, Mod, lr)), scaled ? 120 : 45);
    return () => clearInterval(id);
  }, [running, finished, lrIdx, scaled]);

  useEffect(() => {
    if (userRun && scaled && sim.status === "convergio" && sim.step < 15 && !done) mark();
  }, [userRun, scaled, sim, done, mark]);

  // Estado compartido con la escena 3D (se lee en cada cuadro).
  const stepRef = useRef(step);
  const scaledRef = useRef(scaled);
  const histRef = useRef<[number, number, number][]>([]);
  useEffect(() => {
    stepRef.current = step;
    scaledRef.current = scaled;
  });
  useEffect(() => {
    const p = toScene(scaled ? MS : MU, sim.w, sim.b, sim.loss);
    if (sim.step === 0) histRef.current = [p];
    else histRef.current.push(p);
  }, [sim, scaled]);

  const setup = ({ scene }: { scene: THREE.Scene }) => {
    const sS = buildSurface(MS);
    const sU = buildSurface(MU);
    scene.add(sS, sU);
    // Eje vertical del error.
    const axis = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-4, 0, -4), new THREE.Vector3(-4, 3.6, -4)]),
      new THREE.LineBasicMaterial({ color: 0x565f6b }),
    );
    scene.add(axis);
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.17, 24, 24), new THREE.MeshStandardMaterial({ color: 0xf0521f, emissive: 0x6b1d05, roughness: 0.3 }));
    scene.add(ball);
    const MAXP = MAX_STEPS + 5;
    const pathGeo = new THREE.BufferGeometry();
    pathGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(MAXP * 3), 3));
    pathGeo.setDrawRange(0, 0);
    scene.add(new THREE.Line(pathGeo, new THREE.LineBasicMaterial({ color: 0x0a0a0a })));
    const target = new THREE.Vector3();
    return () => {
      const sc = scaledRef.current;
      sS.visible = sc;
      sU.visible = !sc;
      const showPole = stepRef.current <= 1;
      sS.getObjectByName("pole")!.visible = showPole;
      sU.getObjectByName("pole")!.visible = showPole;
      ball.visible = stepRef.current >= 2;
      const p = histRef.current;
      if (p.length) {
        target.set(...p[p.length - 1]);
        if (ball.position.distanceTo(target) > 3) ball.position.copy(target);
        else ball.position.lerp(target, 0.3);
        const attr = pathGeo.attributes.position as THREE.BufferAttribute;
        const n = Math.min(p.length, MAXP);
        for (let i = 0; i < n; i++) attr.setXYZ(i, p[i][0], p[i][1], p[i][2]);
        attr.needsUpdate = true;
        pathGeo.setDrawRange(0, stepRef.current >= 2 ? n : 0);
      }
    };
  };

  const labels: Label3D[] = [
    { text: "pendiente w →", pos: [0, edgeH(Mo, 0, 4.6) + 0.35, 4.6] },
    { text: "ordenada b →", pos: [4.6, edgeH(Mo, 4.6, 0) + 0.35, 0] },
    { text: "error (MSE)", pos: [-4, 3.95, -4], strong: true },
  ];
  if (step <= 1) labels.push({ text: "mínimo (fórmula exacta)", pos: [0, minHeight(Mo) + 2, 0], strong: true });

  const active = running && !finished;
  const lossTxt = Number.isFinite(sim.loss) && sim.loss < 1e6 ? fmt(sim.loss, 3) : "∞";

  return (
    <Frame
      readout={
        step <= 1 ? (
          <Readout
            label="Mínimo por la fórmula exacta"
            value={`MSE ${fmt(Mo.loss(Mo.opt.w, Mo.opt.b), 3)}`}
            sub={`w = ${fmt(Mo.opt.w, 2)} · b = ${fmt(Mo.opt.b, 2)}`}
          />
        ) : (
          <Readout label={`Descenso de gradiente · paso ${sim.step}`} value={`MSE ${lossTxt}`} sub={`${STATUS_TXT[sim.status]} · ${scaled ? "datos escalados" : "sin escalar"}`} />
        )
      }
      controls={
        <>
          {step >= 2 && (
            <>
              <Range label="Paso η" value={lrIdx} min={0} max={LRS.length - 1} step={1} onChange={(v) => { setLrIdx(v); setRunning(false); }} format={lrFmt} />
              <Btn
                onClick={() => {
                  setUserRun(true);
                  setRunning(false);
                  setSim((s) => stepSim(s, Mo, LRS[lrIdx]));
                }}
                disabled={finished}
              >
                Un paso
              </Btn>
              <Btn
                solid
                onClick={() => {
                  if (finished) {
                    setSim(startSim(Mo));
                    setUserRun(true);
                    setRunning(true);
                    return;
                  }
                  setUserRun(true);
                  setRunning((r) => !r);
                }}
              >
                {active ? "Pausar" : finished ? "Otra vez" : "Correr"}
              </Btn>
              <Btn
                onClick={() => {
                  setRunning(false);
                  setUserRun(false);
                  setSim(startSim(Mo));
                }}
              >
                Reiniciar
              </Btn>
              <Btn
                active={!scaled}
                onClick={() => {
                  const next = !scaled;
                  setScaled(next);
                  setRunning(false);
                  setUserRun(false);
                  setSim(startSim(next ? MS : MU));
                }}
              >
                Sin escalar
              </Btn>
              {step === 2 && <RetoBadge done={done}>fondo en menos de 15 pasos</RetoBadge>}
            </>
          )}
          <Range label="Girar" value={az} min={0} max={359} step={1} onChange={setAz} format={(v) => `${v}°`} />
        </>
      }
    >
      <ThreeView
        setup={setup}
        label="Paisaje 3D del error: cada punto del piso es una recta (pendiente w, ordenada b) y la altura es su error cuadrático medio. Una bola coral baja por descenso de gradiente."
        labels={labels}
        azimuth={az}
        onAzimuth={setAz}
        radius={18}
        target={[0, 0.9, 0]}
      />
    </Frame>
  );
}

export function EscenaEntrenamiento() {
  return (
    <Scene
      tall
      id="entrenar"
      eyebrow="El entrenamiento"
      title="Dos caminos al mismo fondo"
      graphic={(s) => <EntrenamientoGraphic step={s} />}
      steps={[
        <>
          <h3>El error como un paisaje</h3>
          <p>
            <Term k="entrenamiento">Entrenar</Term> es encontrar los valores de <strong>w</strong> y <strong>b</strong> que dejan el MSE en su mínimo.
            Imaginalo como un paisaje: cada punto del piso es una recta posible y la altura es cuánto se equivoca.
          </p>
          <p>
            Las zonas <span className="ac-c">cian</span> son rectas buenas. Las <span className="ac-k">coral</span>, malas.
          </p>
          <span className="ac-try">Probá: girá el paisaje con el control de abajo</span>
        </>,
        <>
          <h3>Camino 1: la fórmula exacta</h3>
          <p>Derivando el MSE e igualando a cero sale una fórmula cerrada. Con una variable:</p>
          <div className="ac-eq">w = Σ(x−x̄)(y−ȳ) / Σ(x−x̄)² · b = ȳ − w·x̄</div>
          <p>
            Con muchas variables se escribe con matrices y se llama <strong><Term k="ecuacion-normal">ecuación normal</Term></strong>:
          </p>
          <div className="ac-eq">w = (XᵀX)⁻¹ Xᵀ y</div>
          <p>Es lo que calcula LinearRegression().fit(). El poste negro marca ese fondo, encontrado en un solo cálculo.</p>
        </>,
        <>
          <h3>Camino 2: bajar la montaña</h3>
          <p>
            El <strong><Term k="descenso-de-gradiente">descenso de gradiente</Term></strong> arranca en cualquier lado (la bola <span className="ac-k">coral</span>), mira
            hacia dónde baja más el terreno y da un paso. El tamaño del paso es la <strong><Term k="tasa-de-aprendizaje">tasa de aprendizaje</Term></strong>, η (eta).
          </p>
          <div className="ac-eq">w ← w − η · ∂MSE/∂w</div>
          <span className="ac-try">Elegí η y tocá «Un paso» o «Correr»</span>
          <p>Desafío: llegá al fondo en menos de 15 pasos.</p>
        </>,
        <>
          <h3>Un paso demasiado grande</h3>
          <p>
            Con η = 1,1 la bola se pasa del fondo y cae en la ladera de enfrente, más arriba que antes. Cada salto la deja más
            alta, hasta que se sale del paisaje.
          </p>
          <p>A eso se le dice que el entrenamiento <strong><Term k="diverge">diverge</Term></strong>.</p>
        </>,
        <>
          <h3>Datos sin escalar</h3>
          <p>
            Ahora la temperatura entra sin <Term k="escalado">escalar</Term>. El valle se estira en una canaleta larga y angosta: la pendiente reacciona mucho
            más fuerte que la ordenada.
          </p>
          <p>
            Con η = 0,02 la bola rebota entre las paredes y avanza muy lento. Con 0,03 ya diverge. Por eso se usa{" "}
            <strong>StandardScaler</strong> antes de entrenar: la respuesta es la misma, y el paisaje queda fácil de bajar.
          </p>
        </>,
        <>
          <h3>Si hay fórmula, ¿para qué dar pasos?</h3>
          <p>
            Invertir XᵀX cuesta cada vez más cuando crecen las variables, y con millones de filas el gradiente puede ir de a
            tandas.
          </p>
          <p>
            Además, casi ningún otro modelo tiene fórmula: la regresión logística, las redes neuronales y los modelos de lenguaje
            se entrenan sólo bajando. Lo que ves es ese mismo procedimiento con 2 parámetros en lugar de miles de millones.
          </p>
        </>,
      ]}
    />
  );
}

/* ═════════════════════════ Métricas: cuatro números ═════════════════════════ */

const DATA = heladoKg();
const { train: TRAIN, test: TEST } = splitTrainTest(DATA);
const KI = TRAIN.reduce((k, p, i) => (p.x > TRAIN[k].x ? i : k), 0);
const XT = [15, 20, 25, 30, 35];
const YT = [0, 20, 40, 60, 80, 100, 120];

function MetricasGraphic({ step }: { step: number }) {
  const [pt, setPt] = useState<P>(TRAIN[KI]);
  const [done, mark] = useReto("r2-03");
  const train = TRAIN.map((p, i) => (i === KI ? pt : p));
  const { w, b } = ols(train);
  const m = metrics(TEST, w, b);
  const myTest = TEST.reduce((s, p) => s + p.y, 0) / TEST.length;

  useEffect(() => {
    if (step === 4 && m.r2 < 0.3 && !done) mark();
  }, [step, m.r2, done, mark]);

  const readouts = [
    <Readout key="0" label="Datos" value={`${TRAIN.length} train · ${TEST.length} test`} sub="la recta se ajustó sólo con los puntos llenos" />,
    <Readout key="1" label="MAE · error absoluto medio (test)" value={`${fmt(m.mae, 1)} kg`} sub="le erra por eso en promedio" />,
    <Readout key="2" label="RMSE · raíz del MSE (test)" value={`${fmt(m.rmse, 1)} kg`} sub={`MSE ${fmt(m.mse, 0)} kg² · MAE ${fmt(m.mae, 1)} kg`} />,
    <Readout key="3" label="R² en test" value={fmt(m.r2, 2)} sub="1 = perfecto · 0 = igual que el promedio" />,
    <Readout key="4" label="R² en test" value={fmt(m.r2, 2)} sub={m.r2 < 0 ? "negativo: peor que predecir el promedio" : `MAE ${fmt(m.mae, 1)} kg · RMSE ${fmt(m.rmse, 1)} kg`} />,
  ];

  const draw = (s: Sc) => {
    const line = (x: number) => w * x + b;
    return (
      <>
        <Axes s={s} xt={XT} yt={YT} xf={(v) => `${v}°`} xl="Temperatura (°C)" yl="Kilos de helado" />
        {/* Leyenda */}
        <g className="ac-ax" transform={`translate(${s.w - s.R - 150}, ${s.T - 52})`}>
          <circle cx={6} cy={6} r={5} fill="var(--fg)" />
          <text x={16} y={10} style={{ fill: "var(--fg)" }}>train</text>
          <circle cx={76} cy={6} r={5} fill="#fff" stroke="var(--cyan)" strokeWidth={2.2} />
          <text x={86} y={10} style={{ fill: "var(--fg)" }}>test</text>
        </g>
        <defs>
          <clipPath id="met-clip">
            <rect x={s.L} y={s.T} width={s.w - s.L - s.R} height={s.h - s.T - s.B} />
          </clipPath>
        </defs>
        <g clipPath="url(#met-clip)">
          {/* Cuadrados del error en test */}
          <Layer on={step === 2}>
            {TEST.map((p, i) => {
              const y1 = s.sy(p.y);
              const y2 = s.sy(line(p.x));
              const side = Math.abs(y1 - y2);
              return <rect key={i} x={s.sx(p.x)} y={Math.min(y1, y2)} width={side} height={side} fill="rgba(240,82,31,.14)" stroke="var(--coral)" strokeWidth={1.2} />;
            })}
          </Layer>
          {/* Promedio y sus errores */}
          <Layer on={step === 3}>
            <line x1={s.L} x2={s.w - s.R} y1={s.sy(myTest)} y2={s.sy(myTest)} stroke="var(--muted)" strokeWidth={2} strokeDasharray="7 5" />
            <text x={s.w - s.R - 6} y={s.sy(myTest) - 7} textAnchor="end" className="ac-axl">
              promedio ȳ
            </text>
            {TEST.map((p, i) => (
              <line key={i} x1={s.sx(p.x) - 5} x2={s.sx(p.x) - 5} y1={s.sy(p.y)} y2={s.sy(myTest)} stroke="#9aa3af" strokeWidth={4} strokeLinecap="round" />
            ))}
          </Layer>
          {/* Residuos de la recta en test */}
          <Layer on={step >= 1}>
            {TEST.map((p, i) => (
              <line
                key={i}
                x1={s.sx(p.x) + (step === 3 ? 5 : 0)}
                x2={s.sx(p.x) + (step === 3 ? 5 : 0)}
                y1={s.sy(p.y)}
                y2={s.sy(line(p.x))}
                stroke={step === 3 ? "var(--cyan)" : "var(--coral)"}
                strokeWidth={4}
                strokeLinecap="round"
              />
            ))}
          </Layer>
          <line x1={s.sx(s.x0)} x2={s.sx(s.x1)} y1={s.sy(line(s.x0))} y2={s.sy(line(s.x1))} stroke="var(--fg)" strokeWidth={2.6} strokeLinecap="round" />
          {train.map((p, i) =>
            i === KI ? null : <circle key={`t${i}`} cx={s.sx(p.x)} cy={s.sy(p.y)} r={5.5} fill="var(--fg)" stroke="#fff" strokeWidth={1.5} />,
          )}
          {TEST.map((p, i) => (
            <circle key={`e${i}`} cx={s.sx(p.x)} cy={s.sy(p.y)} r={6} fill="#fff" stroke="var(--cyan)" strokeWidth={2.4} />
          ))}
          {step === 4 ? (
            <Handle
              cx={s.sx(pt.x)}
              cy={s.sy(pt.y)}
              color="var(--coral)"
              fill="var(--coral)"
              pulse={pt === TRAIN[KI]}
              label="Punto de entrenamiento arrastrable"
              onDrag={(px, py) => setPt({ x: clamp(s.ix(px), 14.5, 35.5), y: clamp(s.iy(py), 0, 120) })}
            />
          ) : (
            <circle cx={s.sx(pt.x)} cy={s.sy(pt.y)} r={5.5} fill="var(--fg)" stroke="#fff" strokeWidth={1.5} />
          )}
        </g>
      </>
    );
  };

  return (
    <Frame
      readout={readouts[step] ?? readouts[4]}
      controls={
        step === 4 ? (
          <>
            <RetoBadge done={done}>R² de test menor que 0,3</RetoBadge>
            <Btn onClick={() => setPt(TRAIN[KI])}>Volver el punto</Btn>
          </>
        ) : (
          <span className="ac-note">
            ŷ = {fmt(w, 2)}·x {b < 0 ? "−" : "+"} {fmt(Math.abs(b), 1)} · ajustada con {TRAIN.length} días de entrenamiento
          </span>
        )
      }
    >
      <Canvas label="Helados vendidos según temperatura, con puntos de entrenamiento y de test, la recta ajustada y sus errores">
        {(cw, ch) => draw(makeScale(cw, ch, [14, 36], [0, 120], MR))}
      </Canvas>
    </Frame>
  );
}

export function EscenaMetricas() {
  return (
    <Scene
      id="metricas"
      eyebrow="¿Funciona?"
      title="Cuatro números para saber si la recta sirve"
      graphic={(s) => <MetricasGraphic step={s} />}
      steps={[
        <>
          <h3>Un examen con datos nuevos</h3>
          <p>
            Una vez entrenada, la recta se evalúa con datos que no vio: el conjunto de <strong><Term k="train-test">test</Term></strong>. Medirla con los datos
            de entrenamiento es como corregir un examen con las respuestas a la vista.
          </p>
          <p>
            Los puntos negros entrenaron la recta. Los huecos <span className="ac-c">cian</span> son el test.
          </p>
        </>,
        <>
          <h3>MAE: cuánto le erra en promedio</h3>
          <p>
            El <strong><Term k="mae">error absoluto medio</Term></strong> (MAE, por <em>mean absolute error</em>) promedia el largo de las barras{" "}
            <span className="ac-k">coral</span>, sin signo.
          </p>
          <p>Queda en las mismas unidades que lo que predecís, así que se cuenta fácil: «le erra por tantos kilos de helado».</p>
        </>,
        <>
          <h3>MSE y RMSE: castigar lo grande</h3>
          <p>
            El MSE promedia los cuadrados de esas barras. Castiga fuerte los errores grandes, pero queda en kilos², que no le dice
            nada a nadie.
          </p>
          <p>
            Su raíz, el <strong>RMSE</strong>, vuelve a kilos y conserva el castigo. Si el RMSE es mucho mayor que el MAE, hay unos
            pocos errores enormes escondidos en el promedio.
          </p>
        </>,
        <>
          <h3>R²: tu recta contra el promedio</h3>
          <p>
            El <strong><Term k="r2">R²</Term></strong> (coeficiente de determinación) compara tu recta contra la <Term k="baseline">estrategia más tonta</Term>: predecir
            siempre el promedio, la línea punteada. Barras grises: errores del promedio. Barras{" "}
            <span className="ac-c">cian</span>: errores de la recta.
          </p>
          <div className="ac-eq">R² = 1 − Σ(y − ŷ)² / Σ(y − ȳ)²</div>
          <p>1 es perfecto, 0 es igual al promedio y negativo es peor que no hacer nada.</p>
        </>,
        <>
          <h3>Desafío: romper el R²</h3>
          <p>Un solo dato raro en el entrenamiento alcanza para arruinar la recta.</p>
          <span className="ac-try">Arrastrá el punto coral</span>
          <p>Dejá el R² de test por debajo de 0,3 moviendo sólo ese punto. Mirá cómo la recta lo persigue y se aleja de los huecos.</p>
        </>,
      ]}
    />
  );
}

/* ═════════════════════════ Anscombe y residuos ═════════════════════════ */

const ROMAN = ["I", "II", "III", "IV"];
const AST = ANSCOMBE.map(stats);

const SHAPES: { k: Shape; label: string; verdict: string }[] = [
  { k: "lineal", label: "Recta", verdict: "Nube sin forma alrededor del cero: la recta capturó el patrón." },
  { k: "curva", label: "Curva", verdict: "Forma de U: hay una curva que la recta no ve." },
  { k: "embudo", label: "Embudo", verdict: "Embudo: el error crece con el valor (heterocedasticidad)." },
  { k: "palanca", label: "Punto extremo", verdict: "Un solo punto lejano en x tira de la recta y la aplana: el resto de los residuos se ordena en una pendiente." },
];
const SHAPE_DATA = Object.fromEntries(SHAPES.map((s) => [s.k, makeShape(s.k)])) as Record<Shape, P[]>;

function AnscombeQuartet({ w, h, showPts }: { w: number; h: number; showPts: boolean }) {
  const gap = 10;
  const pw = (w - gap) / 2;
  const ph = (h - gap) / 2;
  return (
    <>
      {ANSCOMBE.map((pts, k) => {
        const ox = (k % 2) * (pw + gap);
        const oy = Math.floor(k / 2) * (ph + gap);
        const s = makeScale(pw, ph, [2, 20], [2, 14], { L: 30, R: 16, T: 24, B: 22 });
        const st = AST[k];
        const cx = s.L + (pw - s.L - s.R) / 2;
        return (
          <g key={k} transform={`translate(${ox}, ${oy})`}>
            <rect x={0.5} y={0.5} width={pw - 1} height={ph - 1} rx={10} fill="#fff" stroke="rgba(10,10,15,.1)" />
            <g className="ac-ax">
              {[4, 8, 12].map((t) => (
                <g key={t}>
                  <line x1={s.L} x2={pw - s.R} y1={s.sy(t)} y2={s.sy(t)} stroke="rgba(10,10,15,.07)" />
                  <text x={s.L - 5} y={s.sy(t) + 4} textAnchor="end">
                    {t}
                  </text>
                </g>
              ))}
              {[5, 10, 15, 20].map((t) => (
                <text key={t} x={s.sx(t)} y={ph - 6} textAnchor="middle">
                  {t}
                </text>
              ))}
            </g>
            <text x={12} y={17} style={{ font: "700 13px var(--font-space-grotesk), sans-serif", fill: "var(--fg)" }}>
              {ROMAN[k]}
            </text>
            <line x1={s.sx(2)} x2={s.sx(20)} y1={s.sy(st.b + st.w * 2)} y2={s.sy(st.b + st.w * 20)} stroke="var(--cyan)" strokeWidth={2.2} />
            <Layer on={!showPts}>
              <g className="ac-ax" style={{ fontSize: 12 }}>
                {[
                  `x̄ = ${fmt(st.mx, 2)} · ȳ = ${fmt(st.my, 2)}`,
                  `varianza de x = ${fmt(st.vx, 1)}`,
                  `r = ${fmt(st.r, 3)}`,
                  `ŷ = ${fmt(st.b, 2)} + ${fmt(st.w, 3)}·x`,
                ].map((t, i) => (
                  <text key={i} x={cx} y={s.T + 18 + i * 17} textAnchor="middle" style={{ fill: i === 3 ? "var(--cyan)" : "var(--fg)", fontWeight: 600 }}>
                    {t}
                  </text>
                ))}
              </g>
            </Layer>
            <Layer on={showPts}>
              {pts.map((p, i) => (
                <circle key={i} cx={s.sx(p.x)} cy={s.sy(p.y)} r={4.2} fill="var(--fg)" stroke="#fff" strokeWidth={1.2} />
              ))}
            </Layer>
          </g>
        );
      })}
    </>
  );
}

function ResidualPlots({ w, h, pts, line, xmax }: { w: number; h: number; pts: P[]; line: [number, number]; xmax: number }) {
  const [lw, lb] = line;
  const fit = ols(pts);
  const res = pts.map((p) => ({ yh: fit.w * p.x + fit.b, e: p.y - (fit.w * p.x + fit.b) }));
  const gap = 12;
  const h1 = (h - gap) * 0.55;
  const h2 = h - gap - h1;
  const top = makeScale(w, h1, [0, xmax], [0, 14], { L: 46, R: 12, T: 26, B: 26 });
  const yhMin = Math.min(...res.map((r) => r.yh));
  const yhMax = Math.max(...res.map((r) => r.yh));
  const emax = Math.max(2.5, ...res.map((r) => Math.abs(r.e))) * 1.1;
  const bot = makeScale(w, h2, [yhMin - 0.3, yhMax + 0.3], [-emax, emax], { L: 46, R: 12, T: 24, B: 34 });
  const tl = { font: "600 12.5px var(--font-geist-sans), sans-serif", fill: "var(--fg)" };
  return (
    <>
      <g>
        <text x={top.L} y={16} style={tl}>
          Datos y recta
        </text>
        <g className="ac-ax">
          {[0, 4, 8, 12].map((t) => (
            <g key={t}>
              <line x1={top.L} x2={w - top.R} y1={top.sy(t)} y2={top.sy(t)} stroke="rgba(10,10,15,.07)" />
              <text x={top.L - 6} y={top.sy(t) + 4} textAnchor="end">
                {t}
              </text>
            </g>
          ))}
          {Array.from({ length: Math.floor(xmax / 2) + 1 }, (_, i) => i * 2).map((t) => (
            <text key={t} x={top.sx(t)} y={h1 - 8} textAnchor="middle">
              {t}
            </text>
          ))}
        </g>
        <line x1={top.sx(0)} x2={top.sx(xmax)} y1={top.sy(lb)} y2={top.sy(lw * xmax + lb)} stroke="var(--cyan)" strokeWidth={2.4} />
        {pts.map((p, i) => (
          <circle key={i} cx={top.sx(p.x)} cy={top.sy(clamp(p.y, -1, 15))} r={4} fill="var(--fg)" stroke="#fff" strokeWidth={1.1} />
        ))}
      </g>
      <g transform={`translate(0, ${h1 + gap})`}>
        <text x={bot.L} y={15} style={tl}>
          Residuos (y − ŷ) según la predicción ŷ
        </text>
        <g className="ac-ax">
          {[-2, 0, 2].filter((t) => Math.abs(t) < emax).map((t) => (
            <text key={t} x={bot.L - 6} y={bot.sy(t) + 4} textAnchor="end">
              {t}
            </text>
          ))}
        </g>
        <line x1={bot.L} x2={w - bot.R} y1={bot.sy(0)} y2={bot.sy(0)} stroke="var(--muted)" strokeDasharray="5 4" />
        {res.map((r, i) => (
          <circle key={i} cx={bot.sx(r.yh)} cy={bot.sy(r.e)} r={4} fill={r.e >= 0 ? "var(--cyan)" : "var(--coral)"} />
        ))}
        <text className="ac-axl" x={bot.L + (w - bot.L - bot.R) / 2} y={h2 - 6} textAnchor="middle">
          predicción ŷ
        </text>
      </g>
    </>
  );
}

function AnscombeGraphic({ step }: { step: number }) {
  const preset = (s: number): Shape => (s === 3 ? "curva" : s >= 4 ? "embudo" : "lineal");
  const [shape, setShape] = useState<Shape>(preset(step));
  const pts = SHAPE_DATA[shape];
  const fit = ols(pts);
  const xmax = shape === "palanca" ? 16 : 10;
  const [anim, setAnim] = useAnimated([fit.w, fit.b, xmax]);

  useStepReset(step, (s) => setShape(preset(s)));

  useEffect(() => {
    setAnim([fit.w, fit.b, xmax], 600);
  }, [fit.w, fit.b, xmax, setAnim]);

  const resid = step >= 2;
  const info = SHAPES.find((s) => s.k === shape)!;

  return (
    <Frame
      controls={
        resid ? (
          <>
            {SHAPES.map((s) => (
              <Btn key={s.k} active={shape === s.k} onClick={() => setShape(s.k)}>
                {s.label}
              </Btn>
            ))}
            <span className="ac-note" style={{ flexBasis: "100%" }}>
              {info.verdict}
            </span>
          </>
        ) : (
          <span className="ac-note">Anscombe (1973): cuatro tablas de 11 puntos, valores publicados.</span>
        )
      }
    >
      <Canvas label="Cuarteto de Anscombe y gráfico de residuos">
        {(w, h) => (
          <>
            <Layer on={!resid}>
              <g transform="translate(10, 10)">
                <AnscombeQuartet w={w - 20} h={h - 20} showPts={step >= 1} />
              </g>
            </Layer>
            <Layer on={resid}>
              <g transform={`translate(${M.L - 52}, 0)`}>
                <ResidualPlots w={w} h={h} pts={pts} line={[anim[0], anim[1]]} xmax={Math.max(10, anim[2])} />
              </g>
            </Layer>
          </>
        )}
      </Canvas>
    </Frame>
  );
}

export function EscenaAnscombe() {
  return (
    <Scene
      id="anscombe"
      eyebrow="Las letras chicas"
      title="Cuándo la recta te miente"
      graphic={(s) => <AnscombeGraphic step={s} />}
      steps={[
        <>
          <span className="ac-year">1973</span>
          <h3>Cuatro tablas idénticas</h3>
          <p>
            El estadístico Francis Anscombe armó cuatro tablas de 11 puntos. Mirá los números de cada panel: mismo promedio, misma
            <Term k="varianza">varianza</Term>, misma <Term k="correlacion">correlación</Term> y la misma recta, ŷ = 3 + 0,5·x.
          </p>
          <p>Por los números, son la misma tabla cuatro veces.</p>
        </>,
        <>
          <h3>Que no se parecen en nada</h3>
          <p>
            Cuando las graficó aparecieron una nube razonable, una curva perfecta, una recta con un punto loco y una columna con
            un punto suelto.
          </p>
          <p>Lo publicó para que nadie confiara en una regresión sin mirarla. Hoy se lo conoce como el cuarteto de Anscombe.</p>
        </>,
        <>
          <h3>Cuatro supuestos y un gráfico</h3>
          <p>
            La regresión funciona bien si la relación es más o menos recta, los errores no dependen unos de otros, tienen un
            tamaño parecido en todo el rango y se reparten como una campana.
          </p>
          <p>
            Para revisarlo alcanza un gráfico: los <strong><Term k="residuo">residuos</Term></strong> (abajo) contra la predicción. Acá forman una nube sin
            forma alrededor del cero. Es lo que querés ver.
          </p>
        </>,
        <>
          <h3>Cuando los residuos forman una U</h3>
          <p>
            Con una relación curva, la recta se equivoca para arriba en los extremos y para abajo en el medio. Abajo, los residuos
            dibujan una U: hay un patrón que el modelo no ve.
          </p>
          <p>Se arregla agregando x² como variable o usando otro modelo.</p>
        </>,
        <>
          <h3>Embudos y puntos extremos</h3>
          <p>
            Acá los residuos se abren como un embudo: el error crece con el valor. Se llama <strong><Term k="heterocedasticidad">heterocedasticidad</Term></strong>. La
            recta en promedio está bien, pero los <Term k="intervalo-de-confianza">intervalos de confianza</Term> dejan de ser confiables.
          </p>
          <span className="ac-try">Tocá «Punto extremo»</span>
          <p>Un solo punto lejano en x tira de toda la recta hacia él (se llama punto de alta palanca). Fijate que los demás residuos dejan de ser una nube y forman una pendiente.</p>
        </>,
      ]}
    />
  );
}
