"use client";

import { useMemo, useState } from "react";
import { Axes, Btn, Canvas, Frame, Layer, MR, Range, Readout, Scene, Term, fmt, makeScale, useStepOverride } from "@/app/academy/_kit";
import { bosque, crecer, exactitud, hojas, podar, predBosque, predecir, type Nodo } from "../_arboles-comun/arbol";
import { Clip, FronteraGrilla, MapaRegiones, Puntos, grilla, pct } from "../_arboles-comun/dibujo";
import { CANCER_B, CANCER_TEST, CANCER_TRAIN } from "../_arboles-comun/cancer";
import { EXAMEN, EXAMEN_CHICO, EXAMEN_TEST, submuestra } from "./math";

/* ═══════════════════════ 7. Dónde falla ═══════════════════════ */

const EB: [number, number, number, number] = [0, 10, 0, 10];
const EX_NOMBRES = ["estudio", "práctica"];
const EX_FULL = crecer(EXAMEN, {});
const preguntaEx = (n: Nodo) => `${EX_NOMBRES[n.feat ?? 0]} ≤ ${fmt(n.thr ?? 0, 1)}`;
const NG = 50;
/** 25 árboles, cada uno entrenado con un sorteo con reposición de los mismos 40 alumnos. */
const SORTEOS = bosque(EXAMEN_CHICO, { B: 25, seed: 2 });
const FRONTERAS = SORTEOS.arboles.map((t) => grilla((f) => predecir(t, f), EB, NG, NG));
const ACC_PROM = exactitud(EXAMEN_TEST, (f) => predBosque(SORTEOS.arboles, f));
const ACC_UNO = SORTEOS.arboles.reduce((a, t) => a + exactitud(EXAMEN_TEST, (f) => predecir(t, f)), 0) / SORTEOS.arboles.length;

export function EscenaLimites() {
  return (
    <Scene
      id="limites"
      eyebrow="Las letras chicas"
      title="Dónde se equivoca un árbol"
      steps={[
        <>
          <p>
            Otro ejemplo ilustrativo: alumnos según horas de estudio y de práctica. Aprueban si la suma pasa de 10, así que
            la frontera real es la diagonal punteada.
          </p>
          <p>
            <span className="ac-try">Probá: subí la profundidad</span>
            <br />
            Como cada pregunta mira una sola variable, el árbol sólo puede dibujar una escalera. Para copiar una diagonal
            necesita muchos escalones, y cada escalón se apoya en pocos datos.
          </p>
        </>,
        <>
          <p>
            El segundo problema es peor. Con sólo 40 alumnos, sacá 5 al azar y volvé a entrenar: el árbol cambia de umbrales
            y reorganiza sus ramas.
          </p>
          <p>
            <span className="ac-try">Probá: tocá «Otra muestra» varias veces</span>
            <br />
            Arriba ves la pregunta de la raíz. Como el algoritmo es codicioso, un cambio arriba arrastra todo lo de abajo.
            Se dice que el árbol tiene <Term k="varianza-alta">varianza alta</Term>.
          </p>
        </>,
        <>
          <p>
            Acá están las fronteras de 25 árboles. Cada uno se entrenó con un sorteo distinto de los mismos 40 alumnos,
            con repetición (un <Term k="bootstrap">bootstrap</Term>). Ninguna sigue bien la diagonal.
          </p>
          <p>
            Ahora promediá lo que dicen los 25: es la línea gruesa. En 600 alumnos nuevos, un árbol suelto acierta en
            promedio {pct(ACC_UNO)}; el promedio de los 25, {pct(ACC_PROM)}.
          </p>
          <p>
            Esa observación es la semilla de la próxima lección: si un árbol solo es inestable, muchos árboles distintos
            votando lo son mucho menos.
          </p>
        </>,
        <>
          <p>
            <strong>«¿Y si lo dejo chiquito para que no sobreajuste?»</strong> Ganás estabilidad pero perdés detalle: un árbol
            de dos niveles no ve casi nada (<Term k="subajuste">subajuste</Term>).
          </p>
          <p>
            <strong>«¿Entonces para qué sirve?»</strong> Para entender. Un árbol chico es la mejor forma de ver qué variables
            separan tus casos y de contárselo a alguien. Para la predicción más exacta se usan muchos árboles juntos.
          </p>
        </>,
      ]}
      graphic={(step) => <LimitesGraphic step={step} />}
    />
  );
}

function LimitesGraphic({ step }: { step: number }) {
  const [depth, setDepth] = useStepOverride(step, step === 3 ? 2 : 3);
  const [k, setK] = useState(0);
  const tDiag = useMemo(() => podar(EX_FULL, depth), [depth]);
  const tSub = useMemo(() => crecer(submuestra(EXAMEN_CHICO, k), { maxDepth: 3 }), [k]);
  const sub = useMemo(() => submuestra(EXAMEN_CHICO, k), [k]);
  const prom = useMemo(() => {
    const out = new Array(NG * NG).fill(0);
    FRONTERAS.forEach((g) => g.forEach((v, i) => (out[i] += v / FRONTERAS.length)));
    return out;
  }, []);
  const t = step === 1 ? tSub : tDiag;
  const acc = exactitud(EXAMEN_TEST, (f) => predecir(tDiag, f));
  const readout =
    step === 1 ? (
      <Readout label={`Muestra n.º ${k + 1}: ${sub.length} alumnos`} value={preguntaEx(tSub)} sub="pregunta de la raíz" />
    ) : step === 2 ? (
      <Readout label="25 árboles, 25 sorteos" value={`${pct(ACC_UNO)} → ${pct(ACC_PROM)}`} sub="aciertos: un árbol suelto → el promedio de los 25" />
    ) : (
      <Readout label={`Profundidad ${depth} · ${hojas(tDiag).length} escalones`} value={`${pct(acc)} en test`} sub="600 alumnos nuevos" />
    );
  return (
    <Frame
      readout={readout}
      controls={
        step === 1 ? (
          <Btn solid onClick={() => setK((v) => v + 1)}>
            Otra muestra
          </Btn>
        ) : step === 2 ? (
          <span className="ac-note">Datos ilustrativos · 40 alumnos</span>
        ) : (
          <Range label="Profundidad" value={depth} min={1} max={8} step={1} onChange={setDepth} format={(v) => fmt(v, 0)} />
        )
      }
    >
      <Canvas label="Alumnos según horas de estudio y de práctica, con la frontera del árbol">
        {(w, h) => {
          const s = makeScale(w, h, [0, 10], [0, 10], MR);
          return (
            <>
              <Clip id="lim-clip" s={s} />
              <Axes s={s} xt={[0, 2, 4, 6, 8, 10]} yt={[0, 2, 4, 6, 8, 10]} xl="Horas de estudio" yl="Horas de práctica" />
              <g clipPath="url(#lim-clip)">
                {step !== 2 && <MapaRegiones t={t} s={s} b={EB} alfa={0.26} />}
                {step === 2 && (
                  <>
                    {FRONTERAS.map((g, i) => (
                      <FronteraGrilla key={i} v={g} nx={NG} ny={NG} s={s} b={EB} color="var(--coral)" ancho={1.2} opacidad={0.4} />
                    ))}
                    <FronteraGrilla v={prom} nx={NG} ny={NG} s={s} b={EB} color="#0a0a0a" ancho={3.2} />
                  </>
                )}
                <line x1={s.sx(0)} y1={s.sy(10)} x2={s.sx(10)} y2={s.sy(0)} stroke="#0a0a0a" strokeWidth={1.6} strokeDasharray="6 5" opacity={0.7} />
                <Puntos ds={step >= 1 && step <= 2 ? (step === 1 ? sub : EXAMEN_CHICO) : EXAMEN} s={s} r={4.3} opacidad={step === 2 ? 0.5 : 1} />
              </g>
              <Layer on={step === 1}>
                {tSub.feat === 0 ? (
                  <line x1={s.sx(tSub.thr ?? 0)} x2={s.sx(tSub.thr ?? 0)} y1={s.T} y2={h - s.B} stroke="#0a0a0a" strokeWidth={3} />
                ) : (
                  <line x1={s.L} x2={w - s.R} y1={s.sy(tSub.thr ?? 0)} y2={s.sy(tSub.thr ?? 0)} stroke="#0a0a0a" strokeWidth={3} />
                )}
              </Layer>
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}

/* ═══════════════════════ 8. Caso real: cáncer de mama ═══════════════════════ */

const C_FULL = crecer(CANCER_TRAIN, {});
const C1 = podar(C_FULL, 1);
const N_MAL = [...CANCER_TRAIN, ...CANCER_TEST].filter((d) => !d.c).length;

/** Resultados con las 30 columnas, calculados con scikit-learn 1.8 sobre el mismo reparto train/test. */
const RES30 = [
  { t: "Árbol, 2 columnas, profundidad 3", v: 0.937, todas: false },
  { t: "Árbol, 30 columnas, profundidad 3", v: 0.944, todas: true },
  { t: "Árbol, 30 columnas, sin límite", v: 0.937, todas: true },
  { t: "Regresión logística, 30 columnas", v: 0.986, todas: true },
];

export function EscenaCasoReal() {
  return (
    <Scene
      id="caso-real"
      eyebrow="Un caso real"
      title="569 biopsias de Wisconsin"
      steps={[
        <>
          <p>
            El dataset <em>Breast Cancer Wisconsin (Diagnostic)</em> es público: lo armaron en la Universidad de Wisconsin a
            mediados de los 90 y viene incluido en scikit-learn. Tiene 569 tumores, {N_MAL} malignos y {569 - N_MAL}{" "}
            benignos, cada uno con 30 medidas de las células vistas al microscopio.
          </p>
          <p>
            Acá uso dos: el <strong>radio</strong> de los núcleos y sus <strong>puntos cóncavos</strong>, en su versión «peor»
            (el promedio de los tres valores más altos). Los puntos llenos son los 426 de entrenamiento; los huecos, los 143
            de test. <span className="ac-c">Cian</span> benigno, <span className="ac-k">coral</span> maligno.
          </p>
        </>,
        <>
          <p>
            Con una sola pregunta, «¿radio ≤ {fmt(C1.thr ?? 0, 1)}?», el árbol ya acierta{" "}
            {pct(exactitud(CANCER_TEST, (f) => predecir(C1, f)), 1)} de los tumores de test.
          </p>
          <p>
            Es un número alto, pero ojo con la <Term k="exactitud">exactitud</Term> en medicina: no da igual equivocarse para
            un lado que para el otro. Un maligno que el árbol llama benigno es mucho más grave. Por eso se miran también el{" "}
            <Term k="recall">recall</Term> y la <Term k="precision">precision</Term>.
          </p>
        </>,
        <>
          <p>
            <span className="ac-try">Probá: mové la profundidad</span>
            <br />
            En test, el mejor resultado sale con 3 niveles (93,7 %). Sin límite, el árbol acierta el 100 % de entrenamiento con
            24 hojas, y en test baja a 91,6 %: el mismo sobreajuste del gimnasio, ahora con datos reales.
          </p>
        </>,
        <>
          <p>
            Con las 30 columnas (calculado con scikit-learn, mismo reparto), el árbol llega a 94,4 % con profundidad 3. Una
            regresión logística, mucho más simple, llega a 98,6 %.
          </p>
          <p>
            Y si cambiás qué tumores van a test, la raíz del árbol cambia entre el perímetro, el radio y los puntos cóncavos.
            Inestable y no siempre el más exacto: por eso, en la práctica, los árboles se usan en equipo.
          </p>
        </>,
      ]}
      graphic={(step) => <CasoGraphic step={step} />}
    />
  );
}

function CasoGraphic({ step }: { step: number }) {
  const [depth, setDepth] = useStepOverride(step, step === 1 ? 1 : 3);
  const t = useMemo(() => podar(C_FULL, depth), [depth]);
  const tr = exactitud(CANCER_TRAIN, (f) => predecir(t, f));
  const te = exactitud(CANCER_TEST, (f) => predecir(t, f));
  if (step === 3) {
    return (
      <Frame readout={<Readout label="Exactitud en los 143 tumores de test" value="98,6 % la logística" sub="resultados calculados con scikit-learn" />}>
        <Canvas label="Exactitud en test de distintos modelos en el dataset de cáncer de mama">
          {(w, h) => {
            const s = makeScale(w, h, [0.85, 1], [0, RES30.length], { L: 16, R: 56, T: 96, B: 30 });
            const bh = Math.min(40, ((h - 126) / RES30.length) * 0.5);
            return (
              <>
                {RES30.map((r, i) => {
                  const y = s.T + ((i + 0.5) * (h - s.T - s.B)) / RES30.length;
                  return (
                    <g key={r.t}>
                      <text x={s.L} y={y - bh / 2 - 6} fontSize={12} fill="var(--fg)">
                        {r.t}
                      </text>
                      <rect x={s.L} y={y - bh / 2} width={Math.max(2, s.sx(r.v) - s.L)} height={bh} rx={4} fill={i === 3 ? "#0a0a0a" : "var(--cyan)"} opacity={r.todas ? 1 : 0.55} />
                      <text x={s.sx(r.v) + 6} y={y + 4} fontSize={12} fontWeight={600} fill="var(--fg)">
                        {pct(r.v, 1)}
                      </text>
                    </g>
                  );
                })}
                <text x={s.L} y={h - 10} fontSize={11} fill="var(--muted)">
                  El eje arranca en 85 %
                </text>
              </>
            );
          }}
        </Canvas>
      </Frame>
    );
  }
  return (
    <Frame
      readout={
        step === 0 ? (
          <Readout label="Breast Cancer Wisconsin · datos reales" value="569 tumores" sub={`${N_MAL} malignos · 2 de 30 columnas`} />
        ) : (
          <Readout label={`Profundidad ${depth} · ${hojas(t).length} hojas`} value={`${pct(tr, 1)} → ${pct(te, 1)}`} sub="aciertos en entrenamiento → en test" />
        )
      }
      controls={step === 2 ? <Range label="Profundidad" value={depth} min={1} max={10} step={1} onChange={setDepth} format={(v) => fmt(v, 0)} /> : undefined}
    >
      <Canvas label="Tumores según radio y puntos cóncavos, con las regiones del árbol">
        {(w, h) => {
          const s = makeScale(w, h, [CANCER_B[0], CANCER_B[1]], [CANCER_B[2], CANCER_B[3]], MR);
          return (
            <>
              <Clip id="caso-clip" s={s} />
              <Axes s={s} xt={[10, 15, 20, 25, 30, 35]} yt={[0, 0.1, 0.2, 0.3]} yf={(v) => fmt(v, 1)} xl="Radio (peor)" yl="Puntos cóncavos (peor)" />
              <g clipPath="url(#caso-clip)">
                <Layer on={step >= 1}>
                  <MapaRegiones t={t} s={s} b={CANCER_B} alfa={0.24} />
                </Layer>
                <Puntos ds={CANCER_TRAIN} s={s} r={3.2} opacidad={0.75} />
                <Puntos ds={CANCER_TEST} s={s} r={3.4} hueco />
              </g>
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}
