"use client";

import {
  Axes,
  Btn,
  Canvas,
  Frame,
  Layer,
  MR,
  Range,
  Readout,
  RetoBadge,
  Scene,
  Term,
  fmt,
  makeScale,
  useReto,
  useStepOverride,
} from "@/app/academy/_kit";
import { EjesFecha, Franja, Recorte, linea } from "../_series-comun/graf";
import { acf, corr, diff } from "../_series-comun/math";
import { Rotulo, SerieDiaria, START, dominio } from "./comun";
import { FUT, HIST, MAE_REGLA, N, O, SPLITS, Y, modeloCal, type Esquema, type Feat } from "./math";

const V0 = O - 120;
const VENT_Y = dominio([...Y.slice(V0), 1500, 8000]);

/* ═══════════════════════ 6. Autocorrelación y ARIMA ═══════════════════════ */

type Modo = "serie" | "d1" | "d7";
const ANIO = HIST.slice(O - 364);
const SERIES: Record<Modo, { z: number[]; nombre: string }> = {
  serie: { z: ANIO, nombre: "La serie tal cual" },
  d1: { z: diff(ANIO, 1), nombre: "Hoy menos ayer" },
  d7: { z: diff(ANIO, 7), nombre: "Hoy menos hace una semana" },
};
const ACFS: Record<Modo, number[]> = { serie: acf(SERIES.serie.z, 28), d1: acf(SERIES.d1.z, 28), d7: acf(SERIES.d7.z, 28) };

export function EscenaRezagos() {
  return (
    <Scene
      id="rezagos"
      eyebrow="Mirar hacia atrás"
      title="El pasado que se parece al presente"
      steps={[
        <>
          <p>
            Arriba, cada punto es un día del último año: a la izquierda o derecha según cuántos clics tuvo el día
            anterior, arriba o abajo según los de ese día. Si forman una diagonal, ayer sirve para adivinar hoy.
          </p>
          <p>
            Esa correlación entre la serie y ella misma corrida se llama <Term k="autocorrelacion">autocorrelación</Term>
            . Cuánto la corrés es el <Term k="rezago">rezago</Term>. Con rezago 1 da {fmt(ACFS.serie[0], 2)}.
          </p>
        </>,
        <>
          <p>
            <span className="ac-try">Probá: mové el rezago de 1 a 28 días</span>
            <br />
            Las barras de abajo muestran la autocorrelación de cada rezago. Fijate los picos en 7, 14, 21 y 28: la ola
            semanal deja su firma cada siete días.
          </p>
        </>,
        <>
          <p>
            Pero todas las barras son altas: la tendencia y la ola anual hacen que cualquier día se parezca a cualquier
            otro cercano. Para ver la estructura fina hay que <Term k="diferenciar">diferenciar</Term>: trabajar con
            cuánto cambió de un día al otro.
          </p>
          <p>
            <span className="ac-try">Probá: tocá «Hoy menos ayer» y «Hoy menos hace una semana»</span>
            <br />
            Con la diferencia semanal, casi todo lo que se podía predecir desaparece: lo que queda se parece a ruido, y
            eso es lo que se busca, una serie <Term k="estacionaria">estacionaria</Term>.
          </p>
        </>,
        <>
          <span className="ac-year">1970</span>
          <p>
            George Box y Gwilym Jenkins juntaron estas tres ideas en el libro <em>Time Series Analysis: Forecasting and
            Control</em>. El modelo se llama <Term k="arima">ARIMA</Term> y cada letra es una pieza:
          </p>
          <p>
            <strong>AR</strong>: una regresión de hoy contra los días anteriores. <strong>I</strong>: cuántas veces
            diferenciás antes. <strong>MA</strong>: corregir con los errores que el modelo cometió los días anteriores.
          </p>
          <div className="ac-eq">y′(t) = φ₁·y′(t−1) + … + θ₁·e(t−1) + … + e(t)</div>
        </>,
        <>
          <p>
            La versión con estación, <Term k="sarima">SARIMA</Term>, agrega los mismos términos pero en rezagos de 7 (o 12
            en datos mensuales). Box y Jenkins elegían cuántos términos mirando gráficos como estas barras.
          </p>
          <p>
            Hoy lo hace la computadora: prueba combinaciones y se queda con la que mejor equilibra error y simpleza.
            Vas a ver el modelo SARIMA más famoso en el caso real del final.
          </p>
        </>,
      ]}
      graphic={(step) => <RezagosGraphic step={step} />}
    />
  );
}

function RezagosGraphic({ step }: { step: number }) {
  const [k, setK] = useStepOverride(step, step === 0 ? 1 : 7);
  const [modoOv, setModo] = useStepOverride<Modo | null>(step, null);
  const modo: Modo = modoOv ?? (step === 2 ? "d7" : "serie");
  const z = SERIES[modo].z;
  const xs = z.slice(0, z.length - k);
  const ys = z.slice(k);
  const r = corr(xs, ys);
  const A = ACFS[modo];
  const d = dominio(z, 0.05, 3);
  return (
    <Frame
      readout={<Readout label={`${SERIES[modo].nombre} · rezago ${k}`} value={`r = ${fmt(r, 2)}`} sub={k === 1 ? "contra el día anterior" : `contra ${k} días antes`} />}
      controls={
        <>
          <Range label="Rezago" value={k} min={1} max={28} step={1} onChange={setK} format={(v) => `${fmt(v, 0)} d`} />
          {step >= 2 && (
            <>
              <Btn active={modo === "serie"} onClick={() => setModo("serie")}>
                Tal cual
              </Btn>
              <Btn active={modo === "d1"} onClick={() => setModo("d1")}>
                Hoy − ayer
              </Btn>
              <Btn active={modo === "d7"} onClick={() => setModo("d7")}>
                Hoy − semana
              </Btn>
            </>
          )}
        </>
      }
    >
      <Canvas label="Diagrama de dispersión de la serie contra sí misma corrida y barras de autocorrelación por rezago">
        {(w, h) => {
          const split = MR.T + (h - MR.T - 20) * 0.58;
          const side = Math.min(w - 70, split - MR.T - 34);
          const sA = makeScale(w, h, d.d, d.d, { L: Math.max(52, (w - side) / 2), R: Math.max(14, (w - side) / 2 - 38), T: MR.T, B: h - split + 30 });
          const sB = makeScale(w, h, [0.3, 28.7], [-0.6, 1], { L: 52, R: 14, T: split + 12, B: 30 });
          const bw = Math.max(2, (sB.sx(1) - sB.sx(0)) * 0.7);
          return (
            <>
              <Axes s={sA} xt={d.t} yt={d.t} xf={(v) => fmt(v / 1000, 1)} yf={(v) => fmt(v / 1000, 1)} />
              <Rotulo x={w - sA.R} y={sA.T + 4} anchor="end">{`en miles · eje x: ${k} d antes`}</Rotulo>
              {xs.map((x, i) => (
                <circle key={i} cx={sA.sx(x)} cy={sA.sy(ys[i])} r={2} fill="var(--cyan)" fillOpacity={0.55} />
              ))}
              <Axes s={sB} xt={[1, 7, 14, 21, 28]} yt={[-0.5, 0, 0.5, 1]} yf={(v) => fmt(v, 1)} />
              <line x1={sB.L} x2={w - sB.R} y1={sB.sy(0)} y2={sB.sy(0)} stroke="rgba(10,10,15,.35)" />
              {A.map((v, i) => (
                <rect
                  key={i}
                  x={sB.sx(i + 1) - bw / 2}
                  y={Math.min(sB.sy(v), sB.sy(0))}
                  width={bw}
                  height={Math.abs(sB.sy(v) - sB.sy(0))}
                  fill={i + 1 === k ? "var(--coral)" : (i + 1) % 7 === 0 ? "#7c3aed" : "#9aa0a8"}
                />
              ))}
              <Rotulo x={sB.L + 4} y={sB.T + 2} color="#0a0a0a" bold>
                autocorrelación por rezago (días)
              </Rotulo>
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}

/* ═══════════════════════ 7. Variables de calendario ═══════════════════════ */

const FEATS: { k: Feat; nombre: string }[] = [
  { k: "tendencia", nombre: "Tendencia" },
  { k: "semana", nombre: "Día de semana" },
  { k: "anio", nombre: "Ola anual" },
  { k: "fiestas", nombre: "Fiestas" },
];
const ON = (t: boolean, s: boolean, a: boolean, f: boolean): Record<Feat, boolean> => ({ tendencia: t, semana: s, anio: a, fiestas: f });
const PASOS_CAL = [ON(true, false, false, false), ON(true, true, false, false), ON(true, true, true, false), ON(true, true, true, true), ON(true, true, true, true)];
const E = PASOS_CAL.slice(0, 4).map((o) => modeloCal(o).mae);

export function EscenaCalendario() {
  const [done, mark] = useReto("calendario-140");
  return (
    <Scene
      id="calendario"
      eyebrow="Machine learning"
      title="Traducir el calendario a columnas"
      steps={[
        <>
          <p>
            Un modelo de machine learning no sabe qué es un domingo ni una Nochebuena. Hay que dárselo como columnas de
            una tabla: una fila por día, y en cada fila datos que se conocen de antemano. Son las{" "}
            <Term k="variables-de-calendario">variables de calendario</Term>.
          </p>
          <p>
            Empezamos con una sola columna, el número de día, y una <Term k="regresion">regresión lineal</Term>. La línea
            coral es su ajuste y su pronóstico: una recta. Error: {fmt(E[0], 0)} clics por día.
          </p>
        </>,
        <>
          <p>
            Sumamos el día de la semana: seis columnas de sí o no («¿es lunes?», «¿es martes?»…). La línea ya tiene
            dientes, pero el error casi no cambia ({fmt(E[1], 0)}): lo grande que falta es la ola anual.
          </p>
        </>,
        <>
          <p>
            Para la ola anual usamos <Term k="fourier">senos y cosenos</Term> del día del año: curvas suaves que se repiten
            cada 365 días y que la regresión puede sumar con distintos pesos. El error cae a {fmt(E[2], 0)}.
          </p>
        </>,
        <>
          <p>
            Por último, una columna por fecha especial: 24 y 31 de diciembre, 25 y 1 de enero. Ahora el modelo sabe que
            la Nochebuena explota: {fmt(E[3], 0)} clics de error, contra {fmt(MAE_REGLA.anioCrec, 0)} de la mejor regla
            simple. Recién acá le ganamos a la vara.
          </p>
          <p>
            <span className="ac-try">Probá: prendé y apagá columnas abajo</span>
          </p>
        </>,
        <>
          <span className="ac-year">2017</span>
          <p>
            En febrero de 2017 Facebook liberó <Term k="prophet">Prophet</Term>, que es esta misma idea empaquetada:
            tendencia + senos y cosenos + feriados. Lo explicaron Sean Taylor y Ben Letham en el artículo «Forecasting at
            Scale».
          </p>
          <p>
            Con las mismas columnas, más los valores de días anteriores, podés usar <Term k="gradient-boosting">gradient
            boosting</Term>. En la competencia M5 de 2020, con 42.840 series de ventas de Walmart, la mayoría de los
            mejores usó <Term k="lightgbm">LightGBM</Term>. Ojo: los árboles no saben seguir una tendencia más allá de lo
            que vieron, así que la tendencia se modela aparte.
          </p>
        </>,
      ]}
      graphic={(step) => <CalGraphic step={step} mark={mark} done={done} />}
    />
  );
}

function CalGraphic({ step, mark, done }: { step: number; mark: () => void; done: boolean }) {
  const [on, setOn] = useStepOverride(step, PASOS_CAL[step]);
  const m = modeloCal(on);
  const toggle = (k: Feat) => {
    const n = { ...on, [k]: !on[k] };
    setOn(n);
    if (modeloCal(n).mae < 140) mark();
  };
  const gana = m.mae < MAE_REGLA.anioCrec;
  return (
    <Frame
      readout={<Readout label="Error en las 8 semanas" value={`${fmt(m.mae, 0)} clics/día`} sub={gana ? `le gana a la regla (${fmt(MAE_REGLA.anioCrec, 0)})` : `la regla simple: ${fmt(MAE_REGLA.anioCrec, 0)}`} />}
      controls={
        <>
          {FEATS.map((f) => (
            <Btn key={f.k} active={on[f.k]} onClick={() => toggle(f.k)}>
              {f.nombre}
            </Btn>
          ))}
          {step >= 3 && <RetoBadge done={done}>error bajo 140</RetoBadge>}
        </>
      }
    >
      <Canvas label="Regresión con variables de calendario: ajuste y pronóstico contra lo que pasó">
        {(w, h) => {
          const s = makeScale(w, h, [V0, N - 1], VENT_Y.d, MR);
          return (
            <>
              <Recorte id="cal-clip" s={s} />
              <Franja s={s} a={O - 0.5} b={N - 0.5} />
              <EjesFecha s={s} start={START} yt={VENT_Y.t} yl="Clics por día" />
              <g clipPath="url(#cal-clip)">
                <SerieDiaria s={s} ys={HIST.slice(V0)} x0={V0} />
                <SerieDiaria s={s} ys={FUT} x0={O} color="#9aa0a8" r={2} />
                <path d={linea(s, m.pred.slice(V0), V0)} fill="none" stroke="var(--coral)" strokeWidth={2} />
              </g>
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}

/* ═══════════════════════ 8. Validación temporal ═══════════════════════ */

const ESQ: { k: Esquema; nombre: string }[] = [
  { k: "azar", nombre: "Al azar" },
  { k: "fecha", nombre: "Por fecha" },
  { k: "ventana", nombre: "Ventana que avanza" },
];
const HD = dominio(HIST, 0.05, 4);

export function EscenaValidacion() {
  return (
    <Scene
      id="validacion"
      eyebrow="Medir sin hacer trampa"
      title="No mezcles el futuro con el pasado"
      steps={[
        <>
          <p>
            Para saber si un modelo sirve, escondés una parte de los datos, entrenás con el resto y medís el error en lo
            escondido. Lo de siempre es elegir los días escondidos al azar: los puntos coral.
          </p>
          <p>
            Probemos con un modelo muy simple: para cada día escondido, promedia los dos mismos días de la semana más
            cercanos que quedaron a la vista. Error: {fmt(SPLITS.azar.mae, 0)} clics. Parece excelente.
          </p>
        </>,
        <>
          <p>
            Es trampa. Cada día escondido tiene a la vista el domingo anterior <strong>y el siguiente</strong>. El modelo
            está espiando el futuro, algo que en la vida real nunca vas a tener. Es{" "}
            <Term k="data-leakage">fuga de datos</Term>, y en series temporales es el error más común.
          </p>
        </>,
        <>
          <p>
            <span className="ac-try">Probá: tocá «Por fecha»</span>
            <br />
            Ahora se entrena con todo hasta junio y se mide en los días siguientes, como pasaría de verdad. El mismo
            modelo se equivoca en {fmt(SPLITS.fecha.mae, 0)} clics: más de cuatro veces más. Eso es{" "}
            <Term k="validacion-temporal">validación temporal</Term>.
          </p>
        </>,
        <>
          <p>
            Mejor todavía: repetir el ejercicio varias veces, corriendo la fecha de corte hacia adelante. Cada fila de
            abajo es una prueba: entrena con lo gris y mide en las 4 semanas coral siguientes.
          </p>
          <p>
            Promediando las cinco, el error es {fmt(SPLITS.ventana.mae, 0)}. Se llama{" "}
            <Term k="backtesting">backtesting</Term>; en scikit-learn está como <code>TimeSeriesSplit</code>.
          </p>
        </>,
        <>
          <p>Otras fugas que se cuelan sin que te des cuenta:</p>
          <p>
            un promedio móvil centrado (que usa días posteriores), escalar con el promedio de toda la serie, o usar como
            columna algo que se conoce recién al final del día, como las sesiones de GA4 del mismo día.
          </p>
          <p>
            <span className="ac-try">Probá: compará los tres esquemas</span>
          </p>
        </>,
      ]}
      graphic={(step) => <ValGraphic step={step} />}
    />
  );
}

function ValGraphic({ step }: { step: number }) {
  const [esq, setEsq] = useStepOverride<Esquema>(step, step <= 1 ? "azar" : step === 2 ? "fecha" : step === 3 ? "ventana" : "azar");
  const S = SPLITS[esq];
  return (
    <Frame
      readout={<Readout label={`Error medido · ${ESQ.find((e) => e.k === esq)?.nombre.toLowerCase()}`} value={`${fmt(S.mae, 0)} clics/día`} sub={esq === "azar" ? "espía el futuro" : "como en la vida real"} />}
      controls={
        <>
          {ESQ.map((e) => (
            <Btn key={e.k} active={esq === e.k} onClick={() => setEsq(e.k)}>
              {e.nombre}
            </Btn>
          ))}
        </>
      }
    >
      <Canvas label="Qué días se usan para entrenar y cuáles para medir en cada esquema">
        {(w, h) => {
          const folds = esq === "ventana" ? (S.folds ?? []) : [];
          const bottom = folds.length ? 22 + folds.length * 14 : 0;
          const s = makeScale(w, h, [0, O - 1], HD.d, { ...MR, B: MR.B + bottom });
          return (
            <>
              <EjesFecha s={s} start={START} yt={HD.t} yl="Clics por día" />
              {HIST.map((v, i) => {
                const t = esq === "ventana" ? i >= (folds[0]?.[0] ?? O) : S.test.has(i);
                return <circle key={i} cx={s.sx(i)} cy={s.sy(v)} r={t ? 2.3 : 1.5} fill={t ? "var(--coral)" : "#0a0a0a"} fillOpacity={t ? 0.95 : 0.45} />;
              })}
              <Layer on={folds.length > 0}>
                {folds.map(([a, b], k) => {
                  const y = h - bottom + 4 + k * 14;
                  return (
                    <g key={k}>
                      <rect x={s.sx(0)} y={y} width={Math.max(0, s.sx(a) - s.sx(0))} height={9} rx={2} fill="#c9ced6" />
                      <rect x={s.sx(a)} y={y} width={Math.max(1, s.sx(b) - s.sx(a))} height={9} rx={2} fill="var(--coral)" />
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
