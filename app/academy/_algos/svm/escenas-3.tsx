"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Axes,
  Btn,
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
  useStepOverride,
} from "@/app/academy/_kit";
import { Clip, Mapa, Puntos } from "./dibujo";
import { SPLIT, TUMORES, accuracy, platt, stdz, svm, type Kind, type P } from "./math";

const pct = (v: number) => `${fmt(v * 100, 1)} %`;

/* ═══════════════════════ 7. Dónde falla ═══════════════════════ */

const ZA = stdz((t) => t.area);
const ZS = stdz((t) => t.suavidad);
const crudo = (ix: number[]): P[] => ix.map((i) => ({ x: TUMORES[i].area, y: TUMORES[i].suavidad, c: TUMORES[i].c }));
const RAW_TR = crudo(SPLIT.train);
const RAW_TE = crudo(SPLIT.test);
const esc = (ps: P[]) => ps.map((p) => ({ ...p, x: ZA.z(p.x), y: ZS.z(p.y) }));
/** γ = 1 / (columnas · varianza de todos los valores): lo que hace gamma="scale" en scikit-learn. */
const GAMMA_CRUDO = (() => {
  const all = RAW_TR.flatMap((p) => [p.x, p.y]);
  const mu = all.reduce((s, v) => s + v, 0) / all.length;
  return 1 / (2 * (all.reduce((s, v) => s + (v - mu) ** 2, 0) / all.length));
})();
const SIN_ESC = svm(RAW_TR, 1, "rbf", GAMMA_CRUDO);
const CON_ESC = svm(esc(RAW_TR), 1, "rbf", 0.5);
const ACC_SIN = accuracy(SIN_ESC.f, RAW_TE);
const ACC_CON = accuracy(CON_ESC.f, esc(RAW_TE));
const aEsc = (x: number, y: number): [number, number] => [ZA.z(x), ZS.z(y)];
const PROB = platt(
  esc(RAW_TR).map((p) => CON_ESC.f(p.x, p.y)),
  RAW_TR.map((p) => p.c),
);

export function EscenaFallas() {
  return (
    <Scene
      id="svm-fallas"
      eyebrow="Dónde falla"
      title="Tres cosas que la SVM no te avisa"
      graphic={(st) => <FallasGraphic step={st} />}
      steps={[
        <>
          <h3>1. Las unidades mandan</h3>
          <p>
            Estos son tumores reales (el caso del próximo capítulo). El área va de 185 a 4254; la suavidad, de 0,07 a 0,22.
            La SVM mide distancias, y sin <Term k="escalado">escalar</Term> una diferencia de 100 en el área cuenta un millón
            de veces más que una de 0,1 en la suavidad.
          </p>
          <p>
            Resultado: la frontera queda vertical, mira sólo el área. <span className="ac-try">Probá: tocá «Escalar»</span>
          </p>
        </>,
        <>
          <p>
            Escaladas (cada columna con promedio 0 y desvío 1, calculados sólo con train), las dos variables cuentan y la
            frontera se inclina: los tumores grandes <em>y</em> poco suaves quedan del lado coral.
          </p>
          <p>
            En los {RAW_TE.length} tumores de test, la exactitud pasa de {pct(ACC_SIN)} a {pct(ACC_CON)}. Con kNN pasa lo
            mismo. Con los árboles de decisión, no.
          </p>
        </>,
        <>
          <h3>2. No da probabilidades</h3>
          <p>
            La SVM devuelve un puntaje, la <Term k="funcion-de-decision">función de decisión</Term>: cuánto se aleja el caso
            de la frontera. Un puntaje de 2 no es «el doble de seguro» que uno de 1.
          </p>
          <p>
            <span className="ac-try">Probá: arrastrá el tumor nuevo (rombo negro)</span>
            <br />
            Para traducir el puntaje a probabilidad hay que ajustar una curva aparte, la{" "}
            <Term k="calibracion-platt">calibración de Platt</Term> (en scikit-learn, <code>probability=True</code>, que
            hace el entrenamiento más lento).
          </p>
        </>,
        <>
          <h3>3. Crece mal con muchas filas</h3>
          <p>
            Con kernel, la SVM compara cada par de puntos: con n filas son n² números. Más allá de unas decenas de miles de
            filas conviene <code>LinearSVC</code> (sin kernel, mucho más rápida) o un modelo de árboles como gradient boosting.
          </p>
          <p>
            <span className="ac-try">Probá: mové «Filas» y mirá la memoria</span>
            <br />
            Donde brilla: muchas columnas y pocos ejemplos, como textos (miles de palabras por documento) o genes.
          </p>
        </>,
      ]}
    />
  );
}

const memTxt = (n: number) => {
  const b = n * n * 8;
  return b >= 1e12 ? `${fmt(b / 1e12, 1)} TB` : b >= 1e9 ? `${fmt(b / 1e9, 1)} GB` : `${fmt(b / 1e6, 0)} MB`;
};

function FallasGraphic({ step }: { step: number }) {
  const [escalar, setEscalar] = useStepOverride(step, step >= 1);
  const [nuevo, setNuevo] = useState<[number, number]>([1100, 0.15]);
  const [logn, setLogn] = useState(3.63);
  const f = escalar ? CON_ESC.f : SIN_ESC.f;
  const toData = escalar ? aEsc : undefined;
  const puntaje = CON_ESC.f(...aEsc(nuevo[0], nuevo[1]));
  const pMal = 1 - PROB(puntaje);
  const n = Math.round(Math.pow(10, logn));

  const readout =
    step <= 1 ? (
      <Readout label={escalar ? "Escaladas" : "Sin escalar"} value={`${pct(escalar ? ACC_CON : ACC_SIN)} en test`} sub="área y suavidad de 569 tumores" />
    ) : step === 2 ? (
      <Readout label="Tumor nuevo" value={`puntaje ${fmt(puntaje, 2)}`} sub={`con Platt: ${fmt(pMal * 100, 0)} % de probabilidad de maligno`} />
    ) : (
      <Readout label={`Con ${n.toLocaleString("es-AR")} filas`} value={memTxt(n)} sub="para guardar todas las comparaciones entre pares" />
    );

  return (
    <Frame
      readout={readout}
      controls={
        step <= 1 ? (
          <Btn active={escalar} onClick={() => setEscalar(!escalar)}>
            Escalar
          </Btn>
        ) : step === 3 ? (
          <Range label="Filas" value={logn} min={2.5} max={6} step={0.05} onChange={setLogn} format={() => n.toLocaleString("es-AR")} />
        ) : (
          <span className="ac-note">Coral = maligno · cian = benigno</span>
        )
      }
    >
      <Canvas label="Tumores según área y suavidad, con la frontera de una SVM con y sin escalar">
        {(w, h) => {
          const s = makeScale(w, h, [100, 4400], [0.06, 0.235], MR);
          return (
            <>
              <Clip id="svm-fa-clip" s={s} />
              <Mapa key={escalar ? "e" : "c"} f={f} toData={toData} s={s} clip="svm-fa-clip" bordes={false} nx={48} ny={36} />
              <Axes s={s} xt={[1000, 2000, 3000, 4000]} yt={[0.08, 0.12, 0.16, 0.2]} yf={(v) => fmt(v, 2)} xl="Área (peor celda)" yl="Suavidad (peor celda)" />
              <Puntos pts={RAW_TR} s={s} r={3.2} />
              <Layer on={step === 2} interactive={step === 2}>
                <path d={`M${s.sx(nuevo[0])},${s.sy(nuevo[1]) - 10}l10,10l-10,10l-10,-10z`} fill="#0a0a0a" stroke="#fff" strokeWidth={1.5} />
                {step === 2 && (
                  <Handle
                    cx={s.sx(nuevo[0])}
                    cy={s.sy(nuevo[1])}
                    r={4}
                    pulse
                    color="#0a0a0a"
                    fill="#0a0a0a"
                    label="Tumor nuevo"
                    onDrag={(px, py) => setNuevo([clamp(s.ix(px), 150, 4300), clamp(s.iy(py), 0.065, 0.23)])}
                  />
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

const ZR = stdz((t) => t.radio);
const ZC = stdz((t) => t.concavos);
const real = (ix: number[]): P[] => ix.map((i) => ({ x: TUMORES[i].radio, y: TUMORES[i].concavos, c: TUMORES[i].c }));
const BC_TR = real(SPLIT.train);
const BC_TE = real(SPLIT.test);
const zz = (ps: P[]) => ps.map((p) => ({ ...p, x: ZR.z(p.x), y: ZC.z(p.y) }));
const BC_TRZ = zz(BC_TR);
const BC_TEZ = zz(BC_TE);
const aZ = (x: number, y: number): [number, number] => [ZR.z(x), ZC.z(y)];
const N_MAL = TUMORES.filter((t) => t.c === -1).length;

/** Resultados con las 30 columnas, calculados con scikit-learn 1.8 (validación cruzada de 5 particiones). */
const SK = [
  { t: "Siempre «benigno»", v: 0.6274 },
  { t: "SVM RBF sin escalar", v: 0.921 },
  { t: "SVM lineal, 2 columnas", v: 0.9403 },
  { t: "SVM lineal, 30 columnas", v: 0.9754 },
  { t: "SVM RBF, 30 columnas", v: 0.9771 },
];

export function EscenaCaso() {
  return (
    <Scene
      id="svm-caso"
      eyebrow="Caso real"
      title="569 tumores, una frontera"
      graphic={(st) => <CasoGraphic step={st} />}
      steps={[
        <>
          <p>
            El conjunto <strong>Breast Cancer Wisconsin (Diagnostic)</strong> lo armaron William Wolberg, Nick Street y Olvi
            Mangasarian en la Universidad de Wisconsin. Son 569 tumores de mama, {N_MAL} malignos y {569 - N_MAL} benignos,
            con 30 medidas de las células, sacadas de una imagen digitalizada de una punción con aguja fina. Está en el repositorio UCI y viene con
            scikit-learn.
          </p>
          <p>
            Usamos dos: el radio de las células más grandes y cuántas partes cóncavas tiene su borde. Los rellenos son los{" "}
            {BC_TR.length} tumores de entrenamiento; los huecos, los {BC_TE.length} de test.
          </p>
          <span className="ac-try">Probá: tocá «Sólo test»</span>
        </>,
        <>
          <p>
            Una SVM lineal, entrenada en tu navegador con los datos escalados. Arriba, la <Term k="exactitud">exactitud</Term>{" "}
            en test y los <Term k="falso-negativo">falsos negativos</Term>: tumores malignos que el modelo llamó benignos.
            En un diagnóstico, ese es el error caro.
          </p>
          <span className="ac-try">Probá: mové C</span>
        </>,
        <>
          <p>
            Ahora con kernel RBF (γ = 0,5, el valor por defecto de scikit-learn para dos columnas escaladas). La frontera se
            curva un poco, pero la ganancia es chica: estos dos grupos ya se separaban bastante bien con una recta.
          </p>
          <p>
            <span className="ac-try">Probá: alterná «Lineal» y «RBF» y mové C</span>
            <br />
            Desafío: 95 % o más en test con 3 malignos sin detectar o menos.
          </p>
        </>,
        <>
          <p>
            Con las 30 columnas, escalado adentro de un <code>Pipeline</code> y validación cruzada de 5 particiones (mezcladas
            con semilla 0), scikit-learn da estos promedios. Decir siempre «benigno» ya acierta 62,7 %: esa es la{" "}
            <Term k="baseline">línea de base</Term> a superar.
          </p>
          <p>
            La SVM con las 30 medidas llega a 97,5 % (lineal) y 97,7 % (RBF). Sin escalar, la RBF cae a 92,1 %. Igual mirá
            el <Term k="recall">recall</Term> de los malignos antes de llevar algo así a una clínica.
          </p>
        </>,
      ]}
    />
  );
}

function CasoGraphic({ step }: { step: number }) {
  const [ce, setCe] = useStepOverride(step, 0);
  const [kind, setKind] = useStepOverride<Kind>(step, step >= 2 ? "rbf" : "lineal");
  const [soloTest, setSoloTest] = useState(false);
  const [done, mark] = useReto("cancer-fn");
  const fit = useMemo(() => svm(BC_TRZ, Math.pow(10, ce), kind, 0.5), [ce, kind]);
  const acc = accuracy(fit.f, BC_TEZ);
  const fn = BC_TEZ.filter((p) => p.c === -1 && fit.f(p.x, p.y) >= 0).length;
  const malTe = BC_TEZ.filter((p) => p.c === -1).length;
  useEffect(() => {
    if (step === 2 && acc >= 0.95 && fn <= 3 && !done) mark();
  }, [step, acc, fn, done, mark]);
  const conModelo = step >= 1;
  const cTxt = (e: number) => {
    const c = Math.pow(10, e);
    return c < 1 ? fmt(c, 2) : fmt(c, 0);
  };

  return (
    <Frame
      readout={
        !conModelo ? (
          <Readout label="Breast Cancer Wisconsin" value="569 tumores" sub={`${N_MAL} malignos (coral) · ${569 - N_MAL} benignos (cian)`} />
        ) : step === 3 ? (
          <Readout label="Con 30 columnas (validación cruzada)" value="97,7 %" sub="SVM RBF · las barras son promedios de 5 particiones" />
        ) : (
          <Readout label={`SVM ${kind === "lineal" ? "lineal" : "RBF"} · C = ${cTxt(ce)}`} value={`${pct(acc)} en test`} sub={`${fn} de ${malTe} malignos sin detectar · ${fit.sv.length} soportes`} />
        )
      }
      controls={
        !conModelo ? (
          <Btn active={soloTest} onClick={() => setSoloTest(!soloTest)}>
            Sólo test
          </Btn>
        ) : (
          <>
            <Range label="C" value={ce} min={-2} max={2} step={0.5} onChange={setCe} format={cTxt} />
            {step >= 2 && (
              <>
                <Btn active={kind === "lineal"} onClick={() => setKind("lineal")}>
                  Lineal
                </Btn>
                <Btn active={kind === "rbf"} onClick={() => setKind("rbf")}>
                  RBF
                </Btn>
              </>
            )}
            {step === 2 && <RetoBadge done={done}>95 % y ≤ 3 malignos sin detectar</RetoBadge>}
          </>
        )
      }
    >
      <Canvas label="Tumores según radio y puntos cóncavos, con la frontera de una SVM">
        {(w, h) => {
          const s = makeScale(w, h, [6, 38], [-0.01, 0.31], MR);
          // En pantallas angostas las barras ocupan todo el gráfico (si no, tapan los puntos a medias).
          const angosto = w < 560;
          const bw = angosto ? w - s.L - s.R : Math.min(250, w - s.L - s.R - 16);
          const bx = angosto ? s.L : w - s.R - bw - 8;
          const by = s.T + 4;
          return (
            <>
              <Clip id="svm-ca-clip" s={s} />
              {conModelo && <Mapa f={fit.f} toData={aZ} s={s} clip="svm-ca-clip" bordes={kind === "lineal"} nx={48} ny={36} />}
              <Axes s={s} xt={[10, 15, 20, 25, 30, 35]} yt={[0, 0.1, 0.2, 0.3]} yf={(v) => fmt(v, 1)} xl="Radio (peores células)" yl="Puntos cóncavos (peores células)" />
              {!(soloTest && !conModelo) && <Puntos pts={BC_TR} s={s} r={3} />}
              <Puntos pts={BC_TE} s={s} r={4} hollow />
              <Layer on={step === 3}>
                <rect x={bx} y={by} width={bw} height={SK.length * 26 + 14} rx={8} fill={angosto ? "#fff" : "rgba(255,255,255,.95)"} stroke="var(--border)" />
                {SK.map((r, i) => {
                  const y = by + 10 + i * 26;
                  const ww = ((r.v - 0.5) / 0.5) * (bw - 70);
                  return (
                    <g key={r.t}>
                      <text x={bx + 8} y={y + 8} fontSize={11} fill="var(--muted)">
                        {r.t}
                      </text>
                      <rect x={bx + 8} y={y + 12} width={Math.max(2, ww)} height={7} rx={2} fill={i === SK.length - 1 ? "var(--cyan)" : "#9aa0a8"} />
                      <text x={bx + 14 + ww} y={y + 19} fontSize={11} fontWeight={600} fill="#0a0a0a">
                        {fmt(r.v * 100, 1)} %
                      </text>
                    </g>
                  );
                })}
              </Layer>
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}
