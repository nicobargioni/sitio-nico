"use client";

/** Escenas finales: la superficie 3D (suma de rampas), sobreajuste y objeciones, y el caso real. */

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import {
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
  fmt,
  makeScale,
  useReto,
  useStepReset,
} from "@/app/academy/_kit";
import { ThreeView, type Label3D } from "@/app/academy/_kit/ThreeView";
import { Box, DOMAIN, Dots, Heat, LossSpark, useVisible } from "./comun";
import {
  OVER_TEST,
  OVER_TRAIN,
  OVER_VAL,
  PLANTA_LOGI,
  PLANTA_NET,
  PLANTA_REGLAS,
  accuracy,
  cloneNet,
  hepatitisSim,
  lossOf,
  makeNet,
  netGrid,
  particion,
  planta,
  predict,
  rowsOf,
  sigmoid,
  train,
  type Net,
} from "./math";

const pct = (v: number) => `${fmt(v * 100, 0)} %`;

/* ═══════════════════════ 9. La red apila rampas (3D) ═══════════════════════ */

const PLANTA = planta();
const RAMP_COLORS = ["#0891b2", "#f0521f", "#c2410c", "#7c3aed"];
const SZ = 4;
const HZ = 3;

function surface(f: (x: number, y: number) => number, colorFn: (p: number) => THREE.Color, opacity = 0.92) {
  const geo = new THREE.PlaneGeometry(2 * SZ, 2 * SZ, 56, 56);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const colors: number[] = [];
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i) / SZ;
    const y = -pos.getZ(i) / SZ;
    const p = f(x, y);
    pos.setY(i, p * HZ);
    const c = colorFn(p);
    colors.push(c.r, c.g, c.b);
  }
  geo.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  const g = new THREE.Group();
  g.add(new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.65, transparent: opacity < 1, opacity })));
  g.add(new THREE.LineSegments(new THREE.WireframeGeometry(geo), new THREE.LineBasicMaterial({ color: 0x0a0a0f, transparent: true, opacity: 0.05 })));
  return g;
}

const cLow = new THREE.Color(CORAL);
const cMid = new THREE.Color("#f4f4f2");
const cHigh = new THREE.Color(CYAN);
const probColor = (p: number) => (p < 0.5 ? cLow.clone().lerp(cMid, p * 2) : cMid.clone().lerp(cHigh, (p - 0.5) * 2));
const hidden = (j: number) => (x: number, y: number) => {
  const r = PLANTA_NET.W[0][j];
  return sigmoid(r[0] * x + r[1] * y + PLANTA_NET.b[0][j]);
};

const LABELS3D: Label3D[] = [
  { text: "riego →", pos: [0, -0.2, SZ + 0.7] },
  { text: "sol →", pos: [SZ + 0.8, -0.2, 0] },
  { text: "probabilidad de vivir", pos: [-SZ, HZ + 0.5, -SZ], strong: true },
];

export function EscenaSuperficie() {
  return (
    <Scene
      tall
      id="superficie"
      eyebrow="En 3D"
      title="Una red es una suma de rampas"
      graphic={(step) => <SuperficieGraphic step={step} />}
      steps={[
        <>
          <p>
            Volvamos a la planta y levantemos el gráfico: en el piso, riego y sol; en la altura, la probabilidad de que
            viva. Las bolitas son las plantas: arriba las que vivieron, abajo las que no.
          </p>
          <p>
            Esta superficie es la mejor neurona sola. Es una rampa, la curva S estirada sobre el plano. Acá queda casi
            chata: no hay manera de inclinarla que sirva.
          </p>
        </>,
        <>
          <p>
            Esta es la red de 4 neuronas ocultas del principio. Ahora la superficie es una meseta: alta en el medio,
            donde la planta vive, y baja en todos los bordes.
          </p>
          <p>
            <span className="ac-try">Probá: girá el gráfico y alterná con «Una neurona»</span>
          </p>
        </>,
        <>
          <p>
            ¿De dónde sale la meseta? Cada neurona oculta es una rampa. Entrenando, cada una se quedó con una regla
            legible: «{PLANTA_REGLAS[0]}», «{PLANTA_REGLAS[1]}», «{PLANTA_REGLAS[2]}» y «{PLANTA_REGLAS[3]}».
          </p>
          <p>
            <span className="ac-try">Probá: prendé y apagá cada rampa</span>
            <br />
            La salida suma la primera y le resta las otras tres. Lo que queda en pie es la meseta.
          </p>
        </>,
        <>
          <span className="ac-year">1989</span>
          <p>
            George Cybenko demostró que con una sola capa oculta de sigmoides, y suficientes neuronas, una red puede
            imitar cualquier forma continua tan de cerca como quieras. Es el teorema del{" "}
            <Term k="aproximador-universal">aproximador universal</Term>.
          </p>
          <p>
            El teorema dice que la forma existe. No dice cuántas neuronas hacen falta ni que el entrenamiento la vaya a
            encontrar. Para eso hay que mirar los datos, que es lo que sigue.
          </p>
        </>,
      ]}
    />
  );
}

function SuperficieGraphic({ step }: { step: number }) {
  const [az, setAz] = useState(35);
  const [mode, setMode] = useState<"logi" | "red">("logi");
  const [ramps, setRamps] = useState([true, true, true, true]);
  useStepReset(step, (s) => {
    setMode(s === 0 ? "logi" : "red");
    setRamps([true, true, true, true]);
  });
  const showRamps = step === 2;
  const st = useRef({ mode, ramps, showRamps });
  useEffect(() => {
    st.current = { mode, ramps, showRamps };
  });

  const setup = ({ scene }: { scene: THREE.Scene }) => {
    const sLogi = surface((x, y) => predict(PLANTA_LOGI, x, y), probColor);
    const sNet = surface((x, y) => predict(PLANTA_NET, x, y), probColor);
    const rs = RAMP_COLORS.map((c, j) => {
      const col = new THREE.Color(c);
      return surface(hidden(j), (p) => col.clone().lerp(new THREE.Color("#ffffff"), 0.55 - 0.35 * p), 0.55);
    });
    scene.add(sLogi, sNet, ...rs);
    const base = new THREE.Mesh(new THREE.PlaneGeometry(2 * SZ, 2 * SZ), new THREE.MeshBasicMaterial({ color: 0xeef0f2, side: THREE.DoubleSide }));
    base.rotation.x = -Math.PI / 2;
    base.position.y = -0.02;
    scene.add(base);
    const axis = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-SZ, 0, -SZ), new THREE.Vector3(-SZ, HZ, -SZ)]),
      new THREE.LineBasicMaterial({ color: 0x565f6b }),
    );
    scene.add(axis);
    const dots = new THREE.Group();
    const g = new THREE.SphereGeometry(0.075, 10, 10);
    const mC = new THREE.MeshStandardMaterial({ color: CYAN });
    const mK = new THREE.MeshStandardMaterial({ color: CORAL });
    PLANTA.forEach((p) => {
      const m = new THREE.Mesh(g, p.c ? mC : mK);
      m.position.set(p.x * SZ, p.c ? HZ : 0.05, -p.y * SZ);
      dots.add(m);
    });
    scene.add(dots);
    return () => {
      const s = st.current;
      sLogi.visible = !s.showRamps && s.mode === "logi";
      sNet.visible = !s.showRamps && s.mode === "red";
      rs.forEach((r, j) => (r.visible = s.showRamps && s.ramps[j]));
      dots.visible = !s.showRamps;
    };
  };

  const acc = (n: Net) => PLANTA.filter((p) => (predict(n, p.x, p.y) >= 0.5 ? 1 : 0) === p.c).length / PLANTA.length;

  return (
    <Frame
      readout={
        showRamps ? (
          <Readout label="Rampas de la capa oculta" value={`${ramps.filter(Boolean).length} de 4 visibles`} sub="la salida suma la cian y resta las otras tres" />
        ) : (
          <Readout
            label={mode === "logi" ? "Una neurona (regresión logística)" : "Red con 4 neuronas ocultas"}
            value={`acierta ${pct(acc(mode === "logi" ? PLANTA_LOGI : PLANTA_NET))}`}
            sub="altura: probabilidad de que viva"
          />
        )
      }
      controls={
        <>
          {step <= 1 || step === 3 ? (
            <>
              <Btn active={mode === "logi"} onClick={() => setMode("logi")}>
                Una neurona
              </Btn>
              <Btn active={mode === "red"} onClick={() => setMode("red")}>
                La red
              </Btn>
            </>
          ) : (
            PLANTA_REGLAS.map((r, j) => (
              <Btn key={j} active={ramps[j]} onClick={() => setRamps(ramps.map((v, k) => (k === j ? !v : v)))}>
                <span style={{ color: ramps[j] ? undefined : RAMP_COLORS[j] }}>{r}</span>
              </Btn>
            ))
          )}
          <Range label="Girar" value={az} min={0} max={359} step={1} onChange={setAz} format={(v) => `${v}°`} />
        </>
      }
    >
      <ThreeView
        setup={setup}
        label="Superficie 3D de la probabilidad de que la planta viva según riego y sol, para una neurona sola, para la red, o las rampas de cada neurona oculta"
        labels={LABELS3D}
        azimuth={az}
        onAzimuth={setAz}
        elevation={30}
        radius={15}
        target={[0, 1.1, 0]}
      />
    </Frame>
  );
}

/* ═══════════════════════ 10. Cuando aprende de más ═══════════════════════ */

const NEU = [2, 4, 8, 16, 32, 64];
const ALPHAS = [0, 0.01, 0.1, 0.5, 1, 2];
const TR = rowsOf(OVER_TRAIN);
const VA = rowsOf(OVER_VAL);
const TE = rowsOf(OVER_TEST);
const OV_EPOCHS = 3000;
const OV_EPF = 10;
const PATIENCE = 400;

type OCfg = { ni: number; ai: number; es: boolean; seed: number; ver: number };
type OView = { grid: Float32Array; epoch: number; trAcc: number; teAcc: number; trH: number[]; vaH: number[]; best: number; stopped: boolean };
const O_PRESETS: OCfg[] = [
  { ni: 1, ai: 0, es: false, seed: 11, ver: 0 },
  { ni: 5, ai: 0, es: false, seed: 11, ver: 0 },
  { ni: 5, ai: 3, es: false, seed: 11, ver: 0 },
  { ni: 5, ai: 0, es: true, seed: 11, ver: 0 },
  { ni: 3, ai: 2, es: false, seed: 11, ver: 0 },
  { ni: 3, ai: 2, es: false, seed: 11, ver: 0 },
];

export function EscenaSobreajuste() {
  return (
    <Scene
      tall
      id="sobreajuste"
      eyebrow="Dónde falla"
      title="Cuando la red aprende de más"
      graphic={(step) => <OverGraphic step={step} />}
      steps={[
        <>
          <p>
            Que pueda imitar cualquier forma también es su riesgo. Acá hay 40 casos de entrenamiento y a uno de cada
            ocho le di vuelta la etiqueta a propósito, como pasa con datos reales mal cargados.
          </p>
          <p>
            Con 4 neuronas, la frontera es una mancha redondeada. Arriba a la izquierda, el acierto sobre los 40 casos de
            entrenamiento y sobre 400 casos nuevos de test.
          </p>
        </>,
        <>
          <p>
            Con 64 neuronas, la red tiene de sobra. Mirá cómo la frontera se estira para atrapar cada punto mal
            etiquetado: llega al 100 % en entrenamiento y empeora en test.
          </p>
          <p>
            Eso es <Term k="sobreajuste">sobreajuste</Term>: memorizó el ruido. La brecha entre los dos números es la
            señal de alarma.
          </p>
        </>,
        <>
          <p>
            Primer remedio: la <Term k="regularizacion">regularización</Term>. En scikit-learn se llama{" "}
            <Term k="alpha">alpha</Term> y castiga los pesos grandes, que son los que permiten curvas bruscas.
          </p>
          <p>
            <span className="ac-try">Probá: mové alpha con 64 neuronas</span>
            <br />
            Con alpha en 0,5 la frontera se suaviza y la brecha se achica. Con 2, la red queda tan atada que ya no
            aprende ni el círculo.
          </p>
        </>,
        <>
          <p>
            Segundo remedio: la <Term k="parada-temprana">parada temprana</Term>. Aparto 40 casos más como{" "}
            <Term k="validacion">validación</Term> y miro su pérdida en cada época: la curva coral.
          </p>
          <p>
            La de entrenamiento, negra, baja siempre. La de validación baja y después sube: ahí empezó a memorizar. La red
            se queda con los pesos del punto más bajo. <span className="ac-try">Probá: con 64 neuronas, buscá que test llegue al 85 %</span>
          </p>
        </>,
        <>
          <p>
            Una objeción que seguro tenés: ¿siempre da lo mismo? No. El paisaje del error de una red tiene muchos pozos (
            <Term k="minimo-local">mínimos locales</Term>), y cada <Term k="semilla">semilla</Term> arranca de pesos
            distintos.
          </p>
          <p>
            <span className="ac-try">Probá: tocá «Otra semilla»</span>
            <br />
            Misma red, mismos datos: fronteras distintas con aciertos parecidos. En scikit-learn, fijá random_state y
            probá varias semillas antes de sacar conclusiones.
          </p>
        </>,
        <>
          <p>Las otras objeciones, también ciertas:</p>
          <p>
            Es una <Term k="caja-negra">caja negra</Term>: la planta tenía 4 neuronas con reglas legibles, pero con 64
            nadie lee los pesos. Necesita las variables en la misma escala (<Term k="escalado">escalado</Term>) o el
            descenso se arrastra. Y en <Term k="datos-tabulares">datos tabulares</Term> chicos, un random forest o un
            gradient boosting suelen empatarle o ganarle con menos ajuste.
          </p>
        </>,
      ]}
    />
  );
}

function OverGraphic({ step }: { step: number }) {
  const [cfg, setCfg] = useState<OCfg>(O_PRESETS[0]);
  const [view, setView] = useState<OView | null>(null);
  const [done, mark] = useReto("test-85");
  const stage = useRef<HTMLDivElement>(null);
  const visible = useVisible(stage);
  const sim = useRef<{ net: Net; best: Net; bestV: number; bestE: number; epoch: number; trH: number[]; vaH: number[]; stopped: boolean } | null>(null);
  useStepReset(step, (s) => setCfg((c) => ({ ...O_PRESETS[Math.min(s, O_PRESETS.length - 1)], ver: c.ver + 1 })));
  const { ni, ai, es, seed, ver } = cfg;

  useEffect(() => {
    const net = makeNet([2, NEU[ni], 1], "relu", seed);
    const v0 = lossOf(net, VA);
    sim.current = { net, best: cloneNet(net), bestV: v0, bestE: 0, epoch: 0, trH: [lossOf(net, TR)], vaH: [v0], stopped: false };
    const raf = requestAnimationFrame(() =>
      setView({ grid: netGrid(net), epoch: 0, trAcc: accuracy(net, TR), teAcc: accuracy(net, TE), trH: [], vaH: [], best: 0, stopped: false }),
    );
    return () => cancelAnimationFrame(raf);
  }, [ni, ai, es, seed, ver]);

  const finished = !!view && (view.epoch >= OV_EPOCHS || view.stopped);
  useEffect(() => {
    if (!visible || finished) return;
    let raf = 0;
    const tick = () => {
      const S = sim.current;
      if (!S) return;
      const trL = train(S.net, TR, OV_EPF, 0.005, ALPHAS[ai]);
      S.epoch += OV_EPF;
      const vaL = lossOf(S.net, VA);
      S.trH = [...S.trH, trL];
      S.vaH = [...S.vaH, vaL];
      if (vaL < S.bestV) {
        S.bestV = vaL;
        S.bestE = S.epoch;
        S.best = cloneNet(S.net);
      }
      if (es && S.epoch - S.bestE >= PATIENCE) S.stopped = true;
      const shown = es ? S.best : S.net;
      const teAcc = accuracy(shown, TE);
      setView({ grid: netGrid(shown), epoch: S.epoch, trAcc: accuracy(shown, TR), teAcc, trH: S.trH, vaH: S.vaH, best: S.bestE, stopped: S.stopped });
      if (NEU[ni] === 64 && teAcc >= 0.85) mark();
      if (S.epoch < OV_EPOCHS && !S.stopped) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [visible, finished, ni, ai, es, seed, ver, mark]);

  const set = (p: Partial<OCfg>) => setCfg((c) => ({ ...c, ...p, ver: c.ver + 1 }));
  const gap = view ? view.trAcc - view.teAcc : 0;

  return (
    <div ref={stage} style={{ height: "100%" }}>
      <Frame
        readout={
          <Readout
            label={`${NEU[ni]} neuronas · alpha ${fmt(ALPHAS[ai], 2)} · época ${view?.epoch ?? 0}`}
            value={`train ${pct(view?.trAcc ?? 0)} · test ${pct(view?.teAcc ?? 0)}`}
            sub={es ? (view?.stopped ? `paró: se queda con la época ${view.best}` : `mejor validación en la época ${view?.best ?? 0}`) : `brecha: ${fmt(gap * 100, 0)} puntos`}
          />
        }
        controls={
          <>
            <Range label="Neuronas" value={ni} min={0} max={NEU.length - 1} step={1} onChange={(v) => set({ ni: v })} format={(v) => fmt(NEU[v], 0)} />
            <Range label="alpha" value={ai} min={0} max={ALPHAS.length - 1} step={1} onChange={(v) => set({ ai: v })} format={(v) => fmt(ALPHAS[v], 2)} />
            <Btn active={es} onClick={() => set({ es: !es })}>
              Parada temprana
            </Btn>
            {step >= 4 && (
              <Btn solid onClick={() => set({ seed: seed + 1 })}>
                Otra semilla
              </Btn>
            )}
            {step === 3 && <RetoBadge done={done}>test ≥ 85 % con 64 neuronas</RetoBadge>}
          </>
        }
      >
        <Canvas label="Casos de entrenamiento con ruido y la frontera de la red, con curvas de pérdida de entrenamiento y validación">
          {(cw, ch) => {
            const s = makeScale(cw, ch, DOMAIN, DOMAIN, { ...M, T: MR.T, L: 16, B: 16 });
            const sw = Math.min(180, cw * 0.42);
            return (
              <>
                {view && <Heat s={s} grid={view.grid} />}
                <Box s={s} />
                <circle cx={s.sx(0)} cy={s.sy(0)} r={s.sx(Math.sqrt(0.5)) - s.sx(0)} fill="none" stroke="rgba(10,10,15,.3)" strokeDasharray="4 5" />
                <Dots pts={OVER_TRAIN} s={s} r={5} />
                <Layer on={step >= 3 && !!view && view.vaH.length > 1}>
                  {view && (
                    <LossSpark
                      x={cw - sw - 8}
                      y={ch - 84}
                      w={sw}
                      h={76}
                      max={1.2}
                      series={[
                        { data: view.trH, color: "#0a0a0a" },
                        { data: view.vaH, color: CORAL },
                      ]}
                      label="pérdida: train · validación"
                    />
                  )}
                </Layer>
              </>
            );
          }}
        </Canvas>
      </Frame>
    </div>
  );
}

/* ═══════════════════════ 11. Caso real ═══════════════════════ */

const HEP = hepatitisSim();

export function EscenaCasoReal() {
  return (
    <Scene
      id="caso-real"
      eyebrow="Un caso real"
      title="Mis dos trabajos prácticos"
      graphic={(step) => <CasoGraphic step={step} />}
      steps={[
        <>
          <p>
            En la carrera usé perceptrones multicapa en dos trabajos prácticos de Aprendizaje Automático, con datasets
            públicos del repositorio de la Universidad de California en Irvine (UCI).
          </p>
          <p>
            El primero, <em>Air Quality</em>: 9.358 mediciones horarias de sensores químicos en una ciudad italiana, para
            predecir el monóxido de carbono. La regresión lineal llegó a un <Term k="r2">R²</Term> de 0,679 en test; la
            red, con MLPRegressor, a 0,731.
          </p>
        </>,
        <>
          <p>
            El segundo, <em>Hepatitis</em>: 155 pacientes con 19 variables clínicas (edad, bilirrubina, albúmina, entre
            otras) y si sobrevivieron. Es un problema de clasificación chico y con muchos datos faltantes.
          </p>
          <p>
            La red llegó a una <Term k="accuracy">accuracy</Term> de 0,871 en test. Una máquina de vectores de soporte
            (SVM) llegó exactamente a lo mismo.
          </p>
        </>,
        <>
          <p>
            ¿Ese empate dice algo? Con 155 pacientes, un test del 20 % son 31 personas, y cada paciente mueve la accuracy
            más de 3 puntos.
          </p>
          <p>
            <span className="ac-try">Probá: tocá «Otra partición» varias veces</span>
            <br />
            Simulo un dataset del mismo tamaño (ilustrativo) y entreno una regresión logística y una red en cada partición
            al azar. Mirá cuánto saltan los dos.
          </p>
        </>,
        <>
          <p>
            La lección que me dejaron los dos: en datos de tabla chicos, la red rara vez gana por paliza. En Air Quality
            ganó cinco puntos de R², a cambio de un modelo que ya no se lee coeficiente por coeficiente. En Hepatitis, la
            diferencia con otros modelos cabía en el azar de la partición.
          </p>
          <p>
            Donde las redes arrasan es con imágenes, sonido y texto, con miles o millones de ejemplos. Ahí empieza el deep
            learning.
          </p>
        </>,
      ]}
    />
  );
}

type Split = { logistica: number; red: number };

function CasoGraphic({ step }: { step: number }) {
  const [splits, setSplits] = useState<Split[]>([]);
  const [busy, setBusy] = useState(0);
  const nextSeed = useRef(1);

  useEffect(() => {
    if (!busy) return;
    const id = window.setTimeout(() => {
      const r = particion(HEP, nextSeed.current++);
      setSplits((s) => [...s, r].slice(-60));
      setBusy((b) => Math.max(0, b - 1));
    }, 30);
    return () => window.clearTimeout(id);
  }, [busy]);

  const sim = step >= 2;
  const mean = (k: keyof Split) => (splits.length ? splits.reduce((a, s) => a + s[k], 0) / splits.length : 0);
  const range = (k: keyof Split) => (splits.length ? [Math.min(...splits.map((s) => s[k])), Math.max(...splits.map((s) => s[k]))] : [0, 0]);

  const bars =
    step === 0
      ? { title: "Air Quality · R² en test", items: [{ n: "Regresión lineal", v: 0.679, c: "#9aa0a8" }, { n: "Perceptrón multicapa", v: 0.731, c: CYAN }] }
      : { title: "Hepatitis · accuracy en test", items: [{ n: "SVM", v: 0.871, c: "#9aa0a8" }, { n: "Perceptrón multicapa", v: 0.871, c: CYAN }] };

  return (
    <Frame
      readout={
        sim ? (
          <Readout
            label={`${splits.length} particiones simuladas · test de 31`}
            value={splits.length ? `red ${fmt(mean("red"), 3)} · logística ${fmt(mean("logistica"), 3)}` : "tocá «Otra partición»"}
            sub={splits.length ? `la red va de ${fmt(range("red")[0], 2)} a ${fmt(range("red")[1], 2)}` : "datos ilustrativos del tamaño de Hepatitis"}
          />
        ) : (
          <Readout label="Resultados de mis trabajos prácticos" value={bars.title} sub="datasets públicos de UCI" />
        )
      }
      controls={
        sim ? (
          <>
            <Btn solid onClick={() => setBusy((b) => b + 1)} disabled={busy > 0}>
              Otra partición
            </Btn>
            <Btn onClick={() => setBusy((b) => b + 10)} disabled={busy > 0}>
              10 más
            </Btn>
            <Btn onClick={() => setSplits([])}>Borrar</Btn>
          </>
        ) : undefined
      }
    >
      <Canvas label={sim ? "Accuracy de test de una regresión logística y una red en particiones al azar" : "Barras con los resultados de los dos trabajos prácticos"}>
        {(cw, ch) => {
          if (!sim) {
            const L = Math.min(170, cw * 0.4);
            const x0 = L + 12;
            const x1 = cw - 56;
            const sx = (v: number) => x0 + v * (x1 - x0);
            const rowH = Math.min(64, (ch - MR.T - 40) / 2);
            return (
              <>
                {[0, 0.25, 0.5, 0.75, 1].map((t) => (
                  <g key={t}>
                    <line x1={sx(t)} x2={sx(t)} y1={MR.T} y2={MR.T + rowH * 2 + 10} stroke="rgba(10,10,15,.08)" />
                    <text x={sx(t)} y={MR.T + rowH * 2 + 28} textAnchor="middle" fontSize={12} fill="var(--muted)">
                      {fmt(t, 2)}
                    </text>
                  </g>
                ))}
                {bars.items.map((b, i) => {
                  const y = MR.T + i * rowH + rowH * 0.2;
                  return (
                    <g key={b.n}>
                      <text x={L} y={y + rowH * 0.32 + 4} textAnchor="end" fontSize={12.5} fill="var(--fg)">
                        {b.n}
                      </text>
                      <rect x={x0} y={y} width={sx(b.v) - x0} height={rowH * 0.6} rx={4} fill={b.c} />
                      <text x={sx(b.v) + 6} y={y + rowH * 0.32 + 4} fontSize={12.5} fontWeight={700} fill="var(--fg)">
                        {fmt(b.v, 3)}
                      </text>
                    </g>
                  );
                })}
              </>
            );
          }
          const s = makeScale(cw, ch, [0.6, 1], [0, 3], { ...M, T: MR.T, L: 92 });
          const rows: { k: keyof Split; n: string; c: string; y: number }[] = [
            { k: "logistica", n: "Logística", c: CORAL, y: 2 },
            { k: "red", n: "Red", c: CYAN, y: 1 },
          ];
          return (
            <>
              {[0.6, 0.7, 0.8, 0.9, 1].map((t) => (
                <g key={t}>
                  <line x1={s.sx(t)} x2={s.sx(t)} y1={s.T} y2={s.h - s.B} stroke="rgba(10,10,15,.08)" />
                  <text x={s.sx(t)} y={s.h - s.B + 17} textAnchor="middle" fontSize={12} fill="var(--muted)">
                    {fmt(t, 1)}
                  </text>
                </g>
              ))}
              <text x={(s.L + s.w - s.R) / 2} y={s.h - 6} textAnchor="middle" fontSize={12.5} fill="var(--muted)">
                Accuracy en 31 pacientes de test
              </text>
              <line x1={s.sx(0.871)} x2={s.sx(0.871)} y1={s.T} y2={s.h - s.B} stroke="#0a0a0a" strokeDasharray="4 4" />
              <text x={s.sx(0.871) + 4} y={s.T + 12} fontSize={11.5} fill="var(--fg)">
                0,871 de mi TP
              </text>
              {rows.map((r) => (
                <g key={r.k}>
                  <text x={s.L - 10} y={s.sy(r.y) + 4} textAnchor="end" fontSize={12.5} fill="var(--fg)">
                    {r.n}
                  </text>
                  {splits.map((sp, i) => (
                    <circle key={i} cx={s.sx(Math.max(0.6, sp[r.k]))} cy={s.sy(r.y) + (((i * 37) % 9) - 4) * 2.2} r={5} fill={r.c} opacity={0.7} stroke="#fff" strokeWidth={1} />
                  ))}
                </g>
              ))}
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}
