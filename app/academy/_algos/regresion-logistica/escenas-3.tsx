"use client";

import { useState } from "react";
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
  mix,
  useReto,
  useStepReset,
  CORAL,
  CYAN,
  type Sc,
} from "@/app/academy/_kit";
import { Clip, Filas, MA, Puntos, curva, pct } from "./comun";
import { accDe, alumnos2, anillo, cancer, confusion, fit1, fitN, gdPaso, separables, sig, type Caso2 } from "./math";

const colorP = (p: number) => (p >= 0.5 ? mix("#ffffff", CYAN, (p - 0.5) * 1.3) : mix("#ffffff", CORAL, (0.5 - p) * 1.3));

/** Mapa de calor de probabilidad sobre una grilla. */
function Calor({ s, f, nx = 26, ny = 18 }: { s: Sc; f: (a: number, b: number) => number; nx?: number; ny?: number }) {
  const cells = [];
  const dx = (s.x1 - s.x0) / nx;
  const dy = (s.y1 - s.y0) / ny;
  for (let i = 0; i < nx; i++)
    for (let j = 0; j < ny; j++) {
      const a = s.x0 + (i + 0.5) * dx;
      const b = s.y0 + (j + 0.5) * dy;
      cells.push(
        <rect
          key={`${i}-${j}`}
          x={s.sx(s.x0 + i * dx)}
          y={s.sy(s.y0 + (j + 1) * dy)}
          width={s.sx(s.x0 + dx) - s.sx(s.x0) + 0.6}
          height={s.sy(s.y0) - s.sy(s.y0 + dy) + 0.6}
          fill={colorP(f(a, b))}
        />,
      );
    }
  return <g opacity={0.55}>{cells}</g>;
}

function Puntos2({ pts, s }: { pts: Caso2[]; s: Sc }) {
  return (
    <g>
      {pts.map((p, i) => (
        <circle key={i} cx={s.sx(p.a)} cy={s.sy(p.b)} r={5} fill={p.y ? "var(--cyan)" : "var(--coral)"} stroke="#fff" strokeWidth={1.4} />
      ))}
    </g>
  );
}

/** Recta w0·a + w1·b + c = k dibujada dentro del dominio. */
function RectaNivel({ s, th, k = 0, ...rest }: { s: Sc; th: number[]; k?: number; stroke: string; strokeWidth: number; strokeDasharray?: string }) {
  const [w0, w1, c] = th;
  const bAt = (a: number) => (k - c - w0 * a) / w1;
  return <line x1={s.sx(s.x0)} x2={s.sx(s.x1)} y1={s.sy(bAt(s.x0))} y2={s.sy(bAt(s.x1))} fill="none" {...rest} />;
}

/* ═══════════════════════ 9. Dos variables: la frontera ═══════════════════════ */

const A2 = alumnos2();
const TH2 = fitN(A2, (c) => [c.a, c.b]);
const p2 = (a: number, b: number) => sig(TH2[0] * a + TH2[1] * b + TH2[2]);
const ACC2 = A2.filter((c) => (p2(c.a, c.b) >= 0.5 ? 1 : 0) === c.y).length / A2.length;

export function EscenaFrontera() {
  return (
    <Scene
      id="frontera"
      eyebrow="Más variables"
      title="Con dos variables, la frontera es una recta"
      steps={[
        <>
          <p>
            Sumá un dato: cuántas horas durmió cada alumno la noche antes del examen. Ahora cada alumno es un punto en
            un plano, <span className="ac-c">cian</span> si aprobó y <span className="ac-k">coral</span> si no. Datos
            ilustrativos.
          </p>
        </>,
        <>
          <p>La fórmula crece con un peso por variable, y la sigmoide queda igual:</p>
          <div className="ac-eq">p = σ(w₁ · estudio + w₂ · sueño + b)</div>
          <p>
            Los puntos donde p = 50 % cumplen w₁ · estudio + w₂ · sueño + b = 0: eso es una recta. Es la{" "}
            <Term k="frontera-de-decision">frontera de decisión</Term> negra. Acierta {pct(ACC2)} de los alumnos.
          </p>
        </>,
        <>
          <p>
            El color de fondo es la probabilidad: más cian, más seguro de que aprueba. Las líneas punteadas marcan 20 %
            y 80 %. Son paralelas a la frontera: la logística sólo cambia de opinión al cruzarla en perpendicular.
          </p>
          <p>
            <span className="ac-try">Probá: arrastrá al alumno nuevo (el círculo blanco)</span>
          </p>
        </>,
        <>
          <p>
            Los pesos se leen como antes: w₁ = {fmt(TH2[0], 2)} y w₂ = {fmt(TH2[1], 2)}. Una hora de sueño mueve las
            chances casi lo mismo que {fmt(TH2[1] / TH2[0], 1)} horas de estudio, siempre que compares alumnos iguales
            en lo demás.
          </p>
          <p>
            Con 30 variables la frontera deja de ser una recta y pasa a ser un <Term k="hiperplano">hiperplano</Term>, un plano en 30 dimensiones. La idea no
            cambia: un lado sí, el otro no.
          </p>
        </>,
      ]}
      graphic={(step) => <FronteraGraphic step={step} />}
    />
  );
}

function FronteraGraphic({ step }: { step: number }) {
  const [nuevo, setNuevo] = useState<[number, number]>([3.5, 8]);
  const pn = p2(nuevo[0], nuevo[1]);
  return (
    <Frame
      readout={
        step >= 2 ? (
          <Readout label={`Alumno nuevo: ${fmt(nuevo[0])} h de estudio, ${fmt(nuevo[1])} h de sueño`} value={`${pct(pn)} de aprobar`} />
        ) : step === 1 ? (
          <Readout label="La frontera acierta" value={pct(ACC2)} sub={`${A2.length} alumnos`} />
        ) : undefined
      }
    >
      <Canvas label="Alumnos según horas de estudio y de sueño, con la frontera de decisión">
        {(w, h) => {
          const s = makeScale(w, h, [0, 10], [4, 9], step >= 1 ? MR : { ...MR, T: 20 });
          return (
            <>
              <Clip id="fr-clip" s={s} />
              <Layer on={step >= 2}>
                <Calor s={s} f={p2} />
              </Layer>
              <Axes s={s} xt={[0, 2, 4, 6, 8, 10]} yt={[4, 5, 6, 7, 8, 9]} xl="Horas de estudio" yl="Horas de sueño" />
              <g clipPath="url(#fr-clip)">
                <Layer on={step >= 2}>
                  <RectaNivel s={s} th={TH2} k={Math.log(0.2 / 0.8)} stroke="var(--coral)" strokeWidth={1.5} strokeDasharray="5 4" />
                  <RectaNivel s={s} th={TH2} k={Math.log(0.8 / 0.2)} stroke="var(--cyan)" strokeWidth={1.5} strokeDasharray="5 4" />
                </Layer>
                <Layer on={step >= 1}>
                  <RectaNivel s={s} th={TH2} stroke="#0a0a0a" strokeWidth={2.6} />
                </Layer>
                <Puntos2 pts={A2} s={s} />
              </g>
              <Layer on={step >= 2} interactive>
                <Handle
                  cx={s.sx(nuevo[0])}
                  cy={s.sy(nuevo[1])}
                  r={9}
                  color="#0a0a0a"
                  pulse
                  label="Alumno nuevo"
                  onDrag={(px, py) => setNuevo([clamp(s.ix(px), 0.1, 9.9), clamp(s.iy(py), 4.05, 8.95)])}
                />
              </Layer>
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}

/* ═══════════════════════ 10. Dónde falla ═══════════════════════ */

const ANI = anillo();
const r2 = (c: Caso2) => c.a * c.a + c.b * c.b;
const TH_LIN = fitN(ANI, (c) => [c.a, c.b]);
const TH_CIR = fitN(ANI, (c) => [c.a, c.b, r2(c)]);
const accAni = (f: (c: Caso2) => number) => ANI.filter((c) => (f(c) >= 0 ? 1 : 0) === c.y).length / ANI.length;
const ACC_LIN = accAni((c) => TH_LIN[0] * c.a + TH_LIN[1] * c.b + TH_LIN[2]);
const ACC_CIR = accAni((c) => TH_CIR[0] * c.a + TH_CIR[1] * c.b + TH_CIR[2] * r2(c) + TH_CIR[3]);
const ADENTRO = ANI.filter((c) => c.y).length;
const SEP = separables();

export function EscenaFalla() {
  return (
    <Scene
      id="falla"
      eyebrow="Dónde falla"
      title="Cuándo la curva S te engaña"
      steps={[
        <>
          <p>
            Primera trampa: la frontera es recta. Si los casos positivos están en el centro y los negativos alrededor,
            ninguna recta los separa. Datos ilustrativos.
          </p>
          <p>
            La logística acierta {pct(ACC_LIN)}, que es lo mismo que decir siempre «no»: hay {ADENTRO} cian de{" "}
            {ANI.length}. Como pasaba con Anscombe en regresión lineal, el número solo no te avisa.
          </p>
        </>,
        <>
          <p>
            El arreglo es darle una variable que ya traiga la forma: la distancia al centro, al cuadrado. Con esa
            columna extra la frontera pasa a ser un círculo.
          </p>
          <p>
            <span className="ac-try">Probá: tocá «Sumar distancia al centro»</span>
            <br />
            Acierta {pct(ACC_CIR)}. Esto se llama <Term k="ingenieria-de-variables">ingeniería de variables</Term>, y
            es lo que hacen solos los árboles y las redes neuronales.
          </p>
        </>,
        <>
          <p>
            Segunda trampa: la <Term k="separacion-perfecta">separación perfecta</Term>. Si existe un corte que no se equivoca nunca, a la log-loss
            le conviene una curva cada vez más empinada, y el peso w crece sin fin. Es una forma de{" "}
            <Term k="sobreajuste">sobreajuste</Term>.
          </p>
          <p>
            <span className="ac-try">Probá: tocá «200 pasos más» varias veces</span>
            <br />
            La curva se vuelve un escalón y el modelo dice 100 % con apenas 12 casos.
          </p>
        </>,
        <>
          <p>
            La <Term k="regularizacion">regularización</Term> le cobra un costo a los pesos grandes y frena la
            escalada. En scikit-learn está prendida por defecto: el parámetro C es la inversa de su fuerza (C chico,
            freno fuerte).
          </p>
          <p>
            <span className="ac-try">Probá: subí la regularización y entrená de nuevo</span>
          </p>
        </>,
        <>
          <h3>Las dudas que seguro tenés</h3>
          <p>
            <strong>¿Los pesos dicen qué causa qué?</strong> No. Igual que en la regresión lineal, describen
            asociación. Dormir más puede ir junto con estudiar más.
          </p>
          <p>
            <strong>¿Puedo creerle al 80 %?</strong> Sólo si comprobaste que, de los casos con 80 %, cerca de 8 de cada
            10 fueron sí. Eso es la <Term k="calibracion">calibración</Term>, y con regularización fuerte se puede
            perder.
          </p>
        </>,
      ]}
      graphic={(step) => (step <= 1 ? <AnilloGraphic step={step} /> : <SeparaGraphic step={step} />)}
    />
  );
}

function AnilloGraphic({ step }: { step: number }) {
  const [circ, setCirc] = useState(false);
  const on = step === 1 && circ;
  const cx = -TH_CIR[0] / (2 * TH_CIR[2]);
  const cy = -TH_CIR[1] / (2 * TH_CIR[2]);
  const rad = Math.sqrt(Math.max(0, cx * cx + cy * cy - TH_CIR[3] / TH_CIR[2]));
  const fLin = (a: number, b: number) => sig(TH_LIN[0] * a + TH_LIN[1] * b + TH_LIN[2]);
  const fCir = (a: number, b: number) => sig(TH_CIR[0] * a + TH_CIR[1] * b + TH_CIR[2] * (a * a + b * b) + TH_CIR[3]);
  return (
    <Frame
      readout={<Readout label={on ? "Con distancia al centro" : "Sólo con las dos variables"} value={`acierta ${pct(on ? ACC_CIR : ACC_LIN)}`} />}
      controls={
        step === 1 ? (
          <Btn active={circ} onClick={() => setCirc((v) => !v)}>
            {circ ? "Sacar distancia al centro" : "Sumar distancia al centro"}
          </Btn>
        ) : undefined
      }
    >
      <Canvas label="Casos en anillo: positivos en el centro, negativos alrededor">
        {(w, h) => {
          const side = Math.min(w - MR.L - MR.R, h - MR.T - MR.B);
          const m = { L: MR.L, R: w - MR.L - side, T: MR.T, B: h - MR.T - side };
          const s = makeScale(w, h, [-3, 3], [-3, 3], m);
          return (
            <>
              <Clip id="ani-clip" s={s} />
              <Calor s={s} f={on ? fCir : fLin} nx={22} ny={22} />
              <Axes s={s} xt={[-3, 0, 3]} yt={[-3, 0, 3]} xl="Variable 1" yl="Variable 2" />
              <g clipPath="url(#ani-clip)">
                {on ? (
                  <circle cx={s.sx(cx)} cy={s.sy(cy)} r={Math.abs(s.sx(rad) - s.sx(0))} fill="none" stroke="#0a0a0a" strokeWidth={2.6} />
                ) : (
                  <RectaNivel s={s} th={TH_LIN} stroke="#0a0a0a" strokeWidth={2.6} strokeDasharray="6 5" />
                )}
                <Puntos2 pts={ANI} s={s} />
              </g>
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}

function SeparaGraphic({ step }: { step: number }) {
  const [wb, setWb] = useState({ w: 0, b: 0 });
  const [pasos, setPasos] = useState(0);
  const [lam, setLam] = useState(0);
  useStepReset(step, (s, prev) => {
    if (s === 2 || (s === 3 && prev === 2)) {
      setWb({ w: 0, b: 0 });
      setPasos(0);
      setLam(s === 3 ? 0.05 : 0);
    }
  });
  const entrenar = () => {
    let { w, b } = wb;
    for (let i = 0; i < 200; i++) ({ w, b } = gdPaso(SEP, w, b, 2, 4.5, lam));
    setWb({ w, b });
    setPasos((p) => p + 200);
  };
  const pBorde = sig(wb.w * 5.0 + wb.b);
  return (
    <Frame
      readout={<Readout label={`${pasos} pasos${lam > 0 ? `, regularización ${fmt(lam, 2)}` : ", sin regularización"}`} value={`w = ${fmt(wb.w, 2)}`} sub={`al caso más dudoso le da ${fmt(pBorde * 100, 1)} %`} />}
      controls={
        step >= 2 ? (
          <>
            <Btn solid onClick={entrenar}>
              200 pasos más
            </Btn>
            <Btn
              onClick={() => {
                setWb({ w: 0, b: 0 });
                setPasos(0);
              }}
            >
              Reiniciar
            </Btn>
            {step >= 3 && <Range label="Regularización" value={lam} min={0} max={0.2} step={0.01} onChange={setLam} format={(v) => fmt(v, 2)} />}
          </>
        ) : undefined
      }
    >
      <Canvas label="Datos separables y curva logística cada vez más empinada">
        {(w, h) => {
          const s = makeScale(w, h, [0, 10], [-0.12, 1.12], MA);
          return (
            <>
              <Axes s={s} xt={[0, 2, 4, 6, 8, 10]} yt={[0, 0.5, 1]} yf={pct} xl="Variable" yl="Probabilidad de sí" />
              <path d={curva(s, wb.w, wb.b)} fill="none" stroke="#0a0a0a" strokeWidth={2.6} />
              <Puntos pts={SEP} s={s} />
              <Filas s={s} si="sí" no="no" />
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}

/* ═══════════════════════ 11. Caso real: cáncer de mama ═══════════════════════ */

const CAN = cancer();
const FC = fit1(CAN);
const NMAL = CAN.filter((c) => c.y).length;
const C50 = confusion(CAN, FC.w, FC.b, 0.5);

export function EscenaCancer() {
  return (
    <Scene
      id="cancer"
      eyebrow="Caso real"
      title="569 biopsias y un umbral que importa"
      steps={[
        <>
          <p>
            El dataset Breast Cancer Wisconsin (Diagnostic) es público: lo armó la Universidad de Wisconsin, está en el
            repositorio UCI y viene dentro de scikit-learn. Tiene {CAN.length} muestras de tejido mamario, {NMAL}{" "}
            malignas y {CAN.length - NMAL} benignas, con 30 medidas de las células tomadas de una imagen.
          </p>
          <p>
            Acá usamos una sola: el radio medio de los núcleos. Arriba, <span className="ac-c">malignas</span>; abajo,{" "}
            <span className="ac-k">benignas</span>. Son los datos reales.
          </p>
        </>,
        <>
          <p>
            La curva negra es la logística ajustada en tu navegador sobre esas {CAN.length} muestras. Con umbral de 50 %
            acierta {pct(accDe(C50))}.
          </p>
          <p>
            Pero mirá qué se le escapa: {C50.fn} tumores malignos quedan del lado «benigno». En un diagnóstico, ese es
            el error caro.
          </p>
        </>,
        <>
          <p>
            <span className="ac-try">Probá: bajá el umbral</span>
            <br />
            Cada maligno que dejás de perder te cuesta más falsas alarmas, es decir, más biopsias de confirmación a
            personas sanas. Ese intercambio no lo decide el modelo: lo decide el equipo médico.
          </p>
          <p>
            <span className="ac-try">Desafío: menos de 20 malignos sin detectar</span>
          </p>
        </>,
        <>
          <p>
            Con las 30 medidas, con <Term k="escalado">escalado</Term> y separando 20 % para <Term k="train-test">test</Term> (114 muestras), una{" "}
            <code className="font-mono text-[0.9em]">LogisticRegression</code> con sus valores por defecto acierta
            96,5 %: precision 97,5 % y recall 92,9 % sobre los malignos (39 de 42). Lo corrimos con scikit-learn 1.8 y
            random_state = 42; con otra partición los números se mueven un poco.
          </p>
          <p>Una curva S, 31 números aprendidos y un umbral elegido a conciencia.</p>
        </>,
      ]}
      graphic={(step) => <CancerGraphic step={step} />}
    />
  );
}

function CancerGraphic({ step }: { step: number }) {
  const [thr, setThr] = useState(0.5);
  const [done, mark] = useReto("cancer-20");
  useStepReset(step, (s) => {
    if (s < 2) setThr(0.5);
  });
  const c = confusion(CAN, FC.w, FC.b, thr);
  const corte = (Math.log(thr / (1 - thr)) - FC.b) / FC.w;
  const mover = (v: number) => {
    setThr(v);
    if (confusion(CAN, FC.w, FC.b, v).fn < 20) mark();
  };
  return (
    <Frame
      readout={
        step === 0 ? (
          <Readout label="Muestras" value={`${CAN.length}`} sub={`${NMAL} malignas · ${CAN.length - NMAL} benignas`} />
        ) : (
          <Readout
            label={`Umbral ${pct(thr)} · corte en radio ${fmt(corte, 1)}`}
            value={`${c.fn} malignos perdidos`}
            sub={`${c.fp} falsas alarmas · acierta ${pct(accDe(c))}`}
          />
        )
      }
      controls={
        step >= 2 ? (
          <>
            <Range label="Umbral" value={thr} min={0.05} max={0.95} step={0.01} onChange={mover} format={pct} />
            <RetoBadge done={done}>menos de 20 perdidos</RetoBadge>
          </>
        ) : undefined
      }
    >
      <Canvas label="Muestras de Breast Cancer Wisconsin según el radio medio, malignas arriba y benignas abajo">
        {(w, h) => {
          const s = makeScale(w, h, [6, 29], [-0.16, 1.16], MA);
          return (
            <>
              <Clip id="can-clip" s={s} />
              <Axes s={s} xt={[8, 12, 16, 20, 24, 28]} yt={[0, 0.5, 1]} yf={pct} xl="Radio medio de los núcleos (dataset)" yl="Probabilidad de maligno" />
              <Layer on={step >= 1}>
                <g clipPath="url(#can-clip)">
                  <rect x={s.sx(corte)} y={s.T} width={Math.max(0, w - s.R - s.sx(corte))} height={h - s.T - s.B} fill="rgba(8,145,178,.07)" />
                  <line x1={s.sx(corte)} x2={s.sx(corte)} y1={s.T} y2={h - s.B} stroke="var(--cyan)" strokeWidth={1.6} strokeDasharray="5 4" />
                </g>
              </Layer>
              <Puntos pts={CAN} s={s} r={3.4} jit={0.07} />
              <Layer on={step >= 1}>
                <path d={curva(s, FC.w, FC.b)} fill="none" stroke="#0a0a0a" strokeWidth={2.6} />
              </Layer>
              <Filas s={s} si="maligna" no="benigna" />
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}
