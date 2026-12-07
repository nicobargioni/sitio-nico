"use client";

import { useMemo, useState } from "react";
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
  clamp,
  fmt,
  makeScale,
  useAnimated,
  useReto,
  useStepEffect,
  Term,
} from "@/app/academy/_kit";
import {
  CERES_RETURN,
  CERES_SIGMA,
  ceresCurve,
  ceresFit,
  ceresObs,
  ceresTrue,
  CERES_C,
  heladoKg,
  metrics,
  ols,
  relLikelihood,
  sse,
  type P,
} from "./math";

const HELADO = heladoKg();
const FIT = ols(HELADO);
const XD: [number, number] = [14, 36];
const YD: [number, number] = [0, 110];
const XT = [15, 20, 25, 30, 35];
const YT = [0, 25, 50, 75, 100];
const XL = "Temperatura (°C)";
const YL = "Kilos de helado vendidos";
const deg = (v: number) => `${fmt(v, 0)}°`;

function Dots({ pts, sx, sy, r = 5.5 }: { pts: P[]; sx: (x: number) => number; sy: (y: number) => number; r?: number }) {
  return (
    <g>
      {pts.map((p, i) => (
        <circle key={i} cx={sx(p.x)} cy={sy(p.y)} r={r} fill="#0a0a0a" stroke="#fff" strokeWidth={1.5} />
      ))}
    </g>
  );
}

/* ═══════════════════════ 1. Querés adivinar un número ═══════════════════════ */

export function EscenaIntro() {
  const [guess, setGuess] = useState<[number, number]>([62, 48]);
  const GX: [number, number] = [17, 32];
  const userAt = (x: number) => guess[0] + ((guess[1] - guess[0]) / (GX[1] - GX[0])) * (x - GX[0]);
  const fitAt = (x: number) => FIT.w * x + FIT.b;

  return (
    <Scene
      id="adivinar"
      eyebrow="Empecemos por vos"
      title="Querés adivinar un número"
      steps={[
        <>
          <p>
            Cuánto va a salir el departamento que estás mirando. Cuántos kilos de helado vas a vender el sábado si
            pronostican 34 grados. Las dos preguntas piden un número, y para las dos tenés datos del pasado.
          </p>
          <p>
            Cada punto del gráfico es un sábado de verano que ya pasó: más a la derecha, más calor; más arriba, más
            kilos vendidos. La línea punteada es este sábado. Falta el número.
          </p>
        </>,
        <>
          <p>
            Si alguna vez trazaste con el dedo la línea que pasa por el medio de una nube de puntos, ya hiciste
            <Term k="regresion">regresión lineal</Term> a ojo.
          </p>
          <p>
            <span className="ac-try">Probá: arrastrá los dos círculos cian</span>
            <br />
            Dejá la recta donde te parezca. Arriba a la izquierda ves cuánto predice tu recta para los 34 grados.
          </p>
        </>,
        <>
          <p>
            La recta negra es la que calcula la computadora. La tuya quedó punteada para comparar. ¿Qué tan cerca
            estuviste?
          </p>
          <p>
            Esta lección te muestra cómo la encuentra, por qué lo hace así y, lo más importante, cuándo no le tenés
            que creer.
          </p>
        </>,
      ]}
      graphic={(step) => (
        <Frame
          readout={
            <Readout
              show={step >= 1}
              label={step >= 2 ? "Predicción para 34 °C" : "Tu recta predice para 34 °C"}
              value={step >= 2 ? `${fmt(fitAt(34), 0)} kg` : `${fmt(userAt(34), 0)} kg`}
              sub={step >= 2 ? `la tuya: ${fmt(userAt(34), 0)} kg` : "arrastrá los círculos"}
            />
          }
        >
          <Canvas label="Kilos de helado vendidos según la temperatura de cada sábado">
            {(w, h) => {
              const s = makeScale(w, h, XD, YD, MR);
              return (
                <>
                  <Axes s={s} xt={XT} yt={YT} xf={deg} xl={XL} yl={YL} />
                  <line x1={s.sx(34)} x2={s.sx(34)} y1={s.T} y2={h - s.B} stroke="var(--coral)" strokeWidth={2} strokeDasharray="5 5" />
                  <text x={s.sx(34) - 6} y={s.T + 14} textAnchor="end" fontSize={12.5} fontWeight={600} fill="var(--coral)">
                    sábado, 34°
                  </text>
                  <Layer on={step === 0}>
                    <text x={s.sx(34)} y={s.sy(fitAt(34)) + 8} textAnchor="middle" fontSize={26} fontWeight={700} fill="var(--coral)">
                      ?
                    </text>
                  </Layer>
                  <Layer on={step >= 2}>
                    <line x1={s.sx(XD[0])} x2={s.sx(XD[1])} y1={s.sy(fitAt(XD[0]))} y2={s.sy(fitAt(XD[1]))} stroke="#0a0a0a" strokeWidth={2.6} />
                    <circle cx={s.sx(34)} cy={s.sy(fitAt(34))} r={6} fill="var(--coral)" stroke="#fff" strokeWidth={2} />
                  </Layer>
                  <Layer on={step >= 1} interactive={step === 1}>
                    <line
                      x1={s.sx(XD[0])}
                      x2={s.sx(XD[1])}
                      y1={s.sy(userAt(XD[0]))}
                      y2={s.sy(userAt(XD[1]))}
                      stroke={step >= 2 ? "#9aa0a8" : "var(--cyan)"}
                      strokeWidth={2.4}
                      strokeDasharray={step >= 2 ? "6 5" : undefined}
                    />
                    {step === 1 &&
                      GX.map((gx, i) => (
                        <Handle
                          key={gx}
                          cx={s.sx(gx)}
                          cy={s.sy(guess[i])}
                          pulse
                          label={`Punto ${i + 1} de tu recta`}
                          onDrag={(_, py) => {
                            const v = clamp(s.iy(py), YD[0], YD[1]);
                            setGuess((g) => (i === 0 ? [v, g[1]] : [g[0], v]));
                          }}
                        />
                      ))}
                  </Layer>
                  <Dots pts={HELADO} sx={s.sx} sy={s.sy} />
                </>
              );
            }}
          </Canvas>
        </Frame>
      )}
    />
  );
}

/* ═══════════════════════ 2. Gauss y Ceres ═══════════════════════ */

const OBS = ceresObs();
const GAUSS = ceresFit(OBS);
const gaussF = ceresCurve(GAUSS.a, GAUSS.b);
const SSE_MIN = sse(OBS, gaussF);
const T1 = 2;
const T2 = 38;
const WIDE = [-8, 372, 0, 9.4];
const ZOOM = [-3, 44, 1.2, 4.9];

/** Curva con la curvatura fija que pasa por v1 en T1 y por v2 en T2. */
function curveFrom(v1: number, v2: number) {
  const b = (v2 - CERES_C * T2 * T2 - (v1 - CERES_C * T1 * T1)) / (T2 - T1);
  const a = v1 - CERES_C * T1 * T1 - b * T1;
  return ceresCurve(a, b);
}

export function EscenaCeres() {
  return (
    <Scene
      id="gauss"
      eyebrow="De dónde sale · 1801"
      title="Un astrónomo perdió un planeta"
      steps={[
        <>
          <span className="ac-year">1 de enero de 1801</span>
          <p>
            Giuseppe Piazzi vio desde Palermo un punto de luz que se movía entre las estrellas. Lo siguió unas seis
            semanas: son los puntos negros de la izquierda.
          </p>
          <p>
            Después el resplandor del Sol lo tapó (la franja amarilla). Las mediciones tenían error y nadie sabía
            dónde iba a reaparecer. Lo dieron por perdido.
          </p>
        </>,
        <>
          <p>
            Carl Friedrich Gauss tenía 24 años. Tomó esas pocas observaciones imperfectas y buscó la órbita que hacía
            más chica la <strong>suma de los errores al cuadrado</strong>.
          </p>
          <p>
            El 31 de diciembre, Franz von Zach apuntó el telescopio adonde decía la curva negra y encontró a Ceres casi
            exactamente ahí: la estrella coral.
          </p>
        </>,
        <>
          <p>
            ¿Por qué al cuadrado? En 1809 Gauss lo justificó suponiendo que el error de cada medición sigue una <Term k="distribucion-normal">campana</Term>: los errores chicos son
            comunes y los grandes, raros. Cada campana cian muestra eso alrededor de la curva.
          </p>
          <p>
            <span className="ac-try">Arrastrá los dos círculos y mové la curva</span>
            <br />
            La raya coral de cada punto es su probabilidad. Multiplicadas dan la probabilidad de los datos (la{" "}
            <strong><Term k="verosimilitud">verosimilitud</Term></strong>). Su máximo cae justo en la curva de mínimos cuadrados.
          </p>
        </>,
        <>
          <p>
            Ahora mirá diciembre con tu curva, la cian. Un error chiquito en enero se vuelve enorme once meses después.
          </p>
          <p>
            Adrien-Marie Legendre publicó el método en 1805 y Gauss en 1809. Se llama <strong><Term k="minimos-cuadrados">mínimos cuadrados</Term></strong>,
            tiene más de 220 años y sigue adentro de cada <code className="font-mono text-[0.9em]">LinearRegression()</code>.
          </p>
        </>,
      ]}
      graphic={(st) => <CeresGraphic step={st} />}
    />
  );
}

function CeresGraphic({ step: st }: { step: number }) {
  const [dom, setDom] = useAnimated(WIDE);
  const [hv, setHv] = useState<[number, number]>([gaussF(T1) + 0.1, gaussF(T2) - 0.07]);
  const userF = curveFrom(hv[0], hv[1]);
  const lik = relLikelihood(sse(OBS, userF), SSE_MIN, CERES_SIGMA);

  useStepEffect(st, (s) => setDom(s === 2 ? ZOOM : WIDE, 900));

  // Verosimilitud relativa a la curva de mínimos cuadrados, dicha como "N veces menos probable".
  const ratio = 1 / Math.max(lik, 1e-300);
  const pctTxt =
    ratio < 1.05
      ? "la más probable"
      : ratio < 10
        ? `${fmt(ratio, 1)} veces menos probable`
        : ratio < 1e6
          ? `${Math.round(ratio).toLocaleString("es-AR")} veces menos probable`
          : "más de un millón de veces menos probable";

    const userOn = st >= 2;
    return (
      <Frame
        readout={
          st >= 2 ? (
            <Readout
              label={st === 2 ? "Tus datos con tu curva, contra la de mínimos cuadrados" : "Tu curva en diciembre"}
              value={st === 2 ? pctTxt : `le erra por ${fmt(Math.abs(userF(CERES_RETURN) - ceresTrue(CERES_RETURN)), 2)}`}
              sub={st === 2 ? `suma de cuadrados ${fmt(sse(OBS, userF), 3)} · mínimo ${fmt(SSE_MIN, 3)}` : `en enero le erraba por ${fmt(Math.abs(userF(20) - gaussF(20)), 2)}`}
            />
          ) : undefined
        }
        controls={
          st >= 2 ? (
            <>
              <Btn onClick={() => setHv([gaussF(T1), gaussF(T2)])}>Poner la curva de Gauss</Btn>
              <span className="ac-note">Escala del esquema: unidades de posición, no grados reales.</span>
            </>
          ) : undefined
        }
      >
        <Canvas label="Posición de Ceres en el cielo según el día de 1801 (esquema)">
          {(w, h) => {
            const [x0, x1, y0, y1] = dom;
            const s = makeScale(w, h, [x0, x1], [y0, y1], MR);
            const zoomed = x1 - x0 < 100;
            const xt = zoomed ? [0, 10, 20, 30, 40] : [0, 60, 120, 180, 240, 300, 360];
            const yt = zoomed ? [2, 3, 4] : [0, 2, 4, 6, 8];
            const path = (f: (t: number) => number, a: number, b: number) => {
              let d = "";
              for (let t = a; t <= b; t += (b - a) / 120) d += `${d ? "L" : "M"}${s.sx(t).toFixed(1)},${s.sy(f(t)).toFixed(1)}`;
              return d;
            };
            const sigPx = Math.abs(s.sy(0) - s.sy(CERES_SIGMA));
            const amp = Math.min(34, Math.abs(s.sx(3.4) - s.sx(0)));
            return (
              <>
                <defs>
                  <clipPath id="ceres-clip">
                    <rect x={s.L} y={s.T} width={w - s.L - s.R} height={h - s.T - s.B} />
                  </clipPath>
                </defs>
                <Axes s={s} xt={xt} yt={yt} xl="Día de 1801" yl="Posición en el cielo (esquema)" />
                <g clipPath="url(#ceres-clip)">
                  <rect x={s.sx(45)} y={s.T} width={Math.max(0, s.sx(330) - s.sx(45))} height={h - s.T - s.B} fill="rgba(250,204,21,.16)" />
                  <Layer on={!zoomed}>
                    <circle cx={s.sx(187)} cy={s.T + 34} r={14} fill="#facc15" />
                    <text x={s.sx(187)} y={s.T + 66} textAnchor="middle" fontSize={12.5} fill="var(--muted)">
                      detrás del Sol
                    </text>
                  </Layer>
                  <Layer on={st >= 1}>
                    <path d={path(gaussF, 0, 372)} fill="none" stroke="#0a0a0a" strokeWidth={2.4} />
                  </Layer>
                  <Layer on={st >= 1 && !zoomed}>
                    <path
                      d={`M${s.sx(CERES_RETURN)},${s.sy(ceresTrue(CERES_RETURN)) - 11} l3,7 l8,1 l-6,5 l2,8 l-7,-4 l-7,4 l2,-8 l-6,-5 l8,-1z`}
                      fill="var(--coral)"
                    />
                    <text x={s.sx(CERES_RETURN) - 4} y={s.sy(ceresTrue(CERES_RETURN)) - 24} textAnchor="end" fontSize={12.5} fontWeight={600} fill="var(--coral)">
                      31 dic: reaparece
                    </text>
                  </Layer>
                  <Layer on={userOn}>
                    <path d={path(userF, -10, 372)} fill="none" stroke="var(--cyan)" strokeWidth={2.4} />
                  </Layer>
                  <Layer on={st === 2}>
                    {OBS.map((p, i) => {
                      const c = userF(p.x);
                      let d = "";
                      for (let z = -3; z <= 3.001; z += 0.2) d += `${d ? "L" : "M"}${(s.sx(p.x) + amp * Math.exp((-z * z) / 2)).toFixed(1)},${(s.sy(c) - z * sigPx).toFixed(1)}`;
                      const zi = (p.y - c) / CERES_SIGMA;
                      return (
                        <g key={i}>
                          <path d={`${d}L${s.sx(p.x)},${s.sy(c) - 3 * sigPx}Z`} fill="rgba(8,145,178,.14)" stroke="var(--cyan)" strokeWidth={1.1} />
                          <line x1={s.sx(p.x)} x2={s.sx(p.x) + amp * Math.exp((-zi * zi) / 2)} y1={s.sy(p.y)} y2={s.sy(p.y)} stroke="var(--coral)" strokeWidth={3} strokeLinecap="round" />
                        </g>
                      );
                    })}
                  </Layer>
                  <Dots pts={OBS} sx={s.sx} sy={s.sy} r={zoomed ? 5 : 4} />
                </g>
                <Layer on={st === 2} interactive>
                  {[T1, T2].map((t, i) => (
                    <Handle
                      key={t}
                      cx={s.sx(t)}
                      cy={s.sy(hv[i])}
                      pulse
                      label={`Mover la curva en el día ${t}`}
                      onDrag={(_, py) => {
                        const v = clamp(s.iy(py), 1.3, 4.8);
                        setHv((o) => (i === 0 ? [v, o[1]] : [o[0], v]));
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

/* ═══════════════════════ 3. La recta y el residuo ═══════════════════════ */

const BEST = metrics(HELADO, FIT.w, FIT.b);

export function EscenaRecta() {
  const [wb, setWb] = useState<[number, number]>([1.2, 22]);
  const [w, b] = wb;
  const m = metrics(HELADO, w, b);
  const [done, mark] = useReto("mse-cerca");
  const near = m.mse <= BEST.mse * 1.05;
  const change = (nw: number, nb: number) => {
    setWb([nw, nb]);
    if (metrics(HELADO, nw, nb).mse <= BEST.mse * 1.05) mark();
  };

  return (
    <Scene
      id="recta"
      eyebrow="La idea"
      title="Una recta y una regla para elegirla"
      steps={[
        <>
          <p>Una regresión lineal con una sola variable es la ecuación de una recta:</p>
          <div className="ac-eq">ŷ = w · x + b</div>
          <p>
            <strong>x</strong> es lo que conocés (los grados): una <Term k="variable">variable</Term>. <strong>ŷ</strong>, que se lee «y sombrero», es lo que
            la recta predice (los kilos, el <Term k="target">target</Term>). La recta cian del gráfico es una con w y b elegidos al azar.
          </p>
        </>,
        <>
          <p>
            <strong>w</strong> es el <em><Term k="peso">peso</Term></em> o pendiente: cuántos kilos suma cada grado de más. El triángulo lo
            muestra con 5 grados. <strong>b</strong> es el <em><Term k="sesgo">sesgo</Term></em>: lo que diría la recta a 0 grados.
          </p>
          <p>
            <span className="ac-try">Mové los controles de abajo</span>
            <br />
            w gira la recta y b la sube o la baja.
          </p>
        </>,
        <>
          <p>
            Para cada punto medimos el <Term k="error">error</Term>, que acá se llama <strong><Term k="residuo">residuo</Term></strong>: la distancia vertical entre el valor real y lo que dice
            la recta.
          </p>
          <div className="ac-eq">eᵢ = yᵢ − ŷᵢ</div>
          <p>
            Barras <span className="ac-c">cian</span>: la recta se quedó corta. Barras <span className="ac-k">coral</span>:
            se pasó.
          </p>
        </>,
        <>
          <p>
            La regla de Gauss: la mejor recta es la que hace más chica la suma de los residuos al cuadrado. Cada
            cuadrado gris tiene de lado el residuo; su área es el residuo al cuadrado.
          </p>
          <p>
            <span className="ac-try">Desafío: dejá el error a menos de 5 % del mínimo</span>
            <br />
            Usá sólo los controles. El número de arriba es el promedio de las áreas.
          </p>
        </>,
      ]}
      graphic={(st) => (
        <Frame
          readout={
            st >= 3 ? (
              <Readout label="Promedio de los cuadrados" value={`${fmt(m.mse, 0)} kg²`} sub={`el mínimo posible es ${fmt(BEST.mse, 0)} kg²`} />
            ) : (
              <Readout label="Tu recta" value={`ŷ = ${fmt(w, 2)}·x ${b < 0 ? "−" : "+"} ${fmt(Math.abs(b), 0)}`} sub="w en kg por grado · b en kg" />
            )
          }
          controls={
            <>
              <Range label="w" value={w} min={0} max={6} step={0.05} onChange={(v) => change(v, b)} format={(v) => fmt(v, 2)} />
              <Range label="b" value={b} min={-120} max={60} step={1} onChange={(v) => change(w, v)} format={(v) => fmt(v, 0)} />
              {st >= 3 && <RetoBadge done={done || near}>MSE a menos de 5 % del mínimo</RetoBadge>}
            </>
          }
        >
          <Canvas label="Recta ajustable sobre los datos de helado, con residuos">
            {(cw, ch) => {
              const s = makeScale(cw, ch, XD, YD, MR);
              const at = (x: number) => w * x + b;
              const clipId = "recta-clip";
              return (
                <>
                  <defs>
                    <clipPath id={clipId}>
                      <rect x={s.L} y={s.T} width={cw - s.L - s.R} height={ch - s.T - s.B} />
                    </clipPath>
                  </defs>
                  <Axes s={s} xt={XT} yt={YT} xf={deg} xl={XL} yl={YL} />
                  <g clipPath={`url(#${clipId})`}>
                    <Layer on={st >= 3}>
                      {HELADO.map((p, i) => {
                        const side = Math.abs(s.sy(p.y) - s.sy(at(p.x)));
                        const x0 = s.sx(p.x) + side > cw - s.R ? s.sx(p.x) - side : s.sx(p.x);
                        return <rect key={i} x={x0} y={Math.min(s.sy(p.y), s.sy(at(p.x)))} width={side} height={side} fill="rgba(10,10,15,.06)" stroke="rgba(10,10,15,.25)" />;
                      })}
                    </Layer>
                    <Layer on={st >= 2}>
                      {HELADO.map((p, i) => {
                        const e = p.y - at(p.x);
                        return (
                          <rect
                            key={i}
                            x={s.sx(p.x) - 2}
                            width={4}
                            rx={1}
                            y={Math.min(s.sy(p.y), s.sy(at(p.x)))}
                            height={Math.abs(s.sy(p.y) - s.sy(at(p.x)))}
                            fill={e >= 0 ? "var(--cyan)" : "var(--coral)"}
                          />
                        );
                      })}
                    </Layer>
                    <line x1={s.sx(XD[0])} x2={s.sx(XD[1])} y1={s.sy(at(XD[0]))} y2={s.sy(at(XD[1]))} stroke="var(--cyan)" strokeWidth={2.8} />
                    <Layer on={st === 1}>
                      <path
                        d={`M${s.sx(20)},${s.sy(at(20))} H${s.sx(25)} V${s.sy(at(25))}`}
                        fill="none"
                        stroke="var(--coral)"
                        strokeWidth={2}
                        strokeDasharray="4 3"
                      />
                      <text x={(s.sx(20) + s.sx(25)) / 2} y={s.sy(at(20)) + 17} textAnchor="middle" fontSize={12} fill="var(--coral)" fontWeight={600}>
                        +5°
                      </text>
                      <text x={s.sx(25) + 6} y={(s.sy(at(20)) + s.sy(at(25))) / 2 + 4} fontSize={12} fill="var(--coral)" fontWeight={600}>
                        +{fmt(5 * w, 0)} kg
                      </text>
                    </Layer>
                    <Dots pts={HELADO} sx={s.sx} sy={s.sy} />
                  </g>
                </>
              );
            }}
          </Canvas>
        </Frame>
      )}
    />
  );
}

/* ═══════════════════════ 4. Por qué al cuadrado ═══════════════════════ */

const XM = HELADO.reduce((a, p) => a + p.x, 0) / HELADO.length;
const YM = HELADO.reduce((a, p) => a + p.y, 0) / HELADO.length;
const BAD_SLOPE = -2.5;
const viaMean = (m: number): [number, number] => [m, YM - m * XM];
const OUT0: P = { x: 33.5, y: 14 };
const ED: [number, number] = [-3, 3];

export function EscenaCuadrado() {
  return (
    <Scene
      id="cuadrado"
      eyebrow="La decisión más importante"
      title="Por qué el error va al cuadrado"
      steps={[
        <>
          <h3>Sumemos los errores</h3>
          <p>
            Esta recta baja: dice que con calor se vende menos. Está mal. Para medir qué tan mala es, lo primero que se
            nos ocurre es sumar los errores.
          </p>
          <p>
            <span className="ac-try">Arrastrá el círculo y girá la recta</span>
            <br />
            La suma de arriba queda en cero siempre: las barras cian cancelan a las coral.
          </p>
        </>,
        <>
          <h3>Sacarles el signo</h3>
          <p>
            Primer arreglo: el valor absoluto, |e|. Segundo: el cuadrado, e². El gráfico muestra las dos curvas según
            el tamaño del error.
          </p>
          <p>
            <span className="ac-try">Arrastrá el punto sobre el eje</span>
            <br />
            La pendiente de |e| vale −1 o +1 y salta de golpe en el cero. La de e² es 2·e: se achica a medida que te
            acercás al fondo, y eso permite encontrar el mínimo con una fórmula.
          </p>
        </>,
        <>
          <h3>Elevarlos al cuadrado</h3>
          <p>Cada barra se vuelve un cuadrado de verdad: el lado es el error y el área, el error al cuadrado.</p>
          <p>
            Mirá cómo rueda la recta buscando el área total más chica. Donde frena está la recta de{" "}
            <strong>mínimos cuadrados</strong>.
          </p>
        </>,
        <>
          <h3>Ponerle nombre</h3>
          <p>
            El promedio de esas áreas se llama <strong><Term k="mse">MSE</Term></strong>, error cuadrático medio (en inglés,{" "}
            <em>mean squared error</em>). Es el número que la regresión lineal hace lo más chico posible:
          </p>
          <div className="ac-eq">MSE = (1/n) · Σ (yᵢ − ŷᵢ)²</div>
          <p>El cuadrado coral tiene esa área. Su lado es la raíz del MSE, la <Term k="rmse">RMSE</Term>, y se mide en kilos.</p>
        </>,
        <>
          <h3>El precio del cuadrado</h3>
          <p>Un error del doble pesa cuatro veces más. Un error de 10 pesa 100.</p>
          <p>
            <span className="ac-try">Arrastrá el punto coral</span>
            <br />
            Es un <Term k="outlier">sábado de lluvia</Term> en pleno calor. Mirá cómo crece su cuadrado y tuerce la recta; la punteada es la de
            antes. Con muchos datos así se usan pérdidas más robustas, como la de <Term k="huber">Huber</Term>.
          </p>
        </>,
      ]}
      graphic={(st) => <CuadradoGraphic step={st} />}
    />
  );
}

function CuadradoGraphic({ step: st }: { step: number }) {
  const [line, setLine, jumpLine] = useAnimated(viaMean(BAD_SLOPE));
  const [slope, setSlope] = useState(BAD_SLOPE);
  const [err, setErr] = useState(1.6);
  const [out, setOut] = useState<P>(OUT0);
  const step = st;
  const withOut = useMemo(() => [...HELADO, out], [out]);
  const fitOut = useMemo(() => ols(withOut), [withOut]);

  // El arrastre del outlier actualiza la recta aparte; acá sólo reaccionamos al cambio de paso.
  useStepEffect(step, (s) => {
    if (s === 0) setLine(viaMean(slope), 600);
    else if (s === 2) {
      jumpLine(viaMean(BAD_SLOPE));
      setLine([FIT.w, FIT.b], 2200);
    } else if (s === 3) setLine([FIT.w, FIT.b], 600);
    else if (s === 4) setLine([fitOut.w, fitOut.b], 900);
  });

  const pts = step === 4 ? withOut : HELADO;
  const [m, b] = line;
  let se = 0;
  let sq = 0;
  let sqOut = 0;
  pts.forEach((p, i) => {
    const e = p.y - (m * p.x + b);
    se += e;
    sq += e * e;
    if (i === HELADO.length) sqOut = e * e;
  });
  const mse = sq / pts.length;

  const readout = (() => {
    if (step === 0) return <Readout label="Suma de los errores · Σe" value={fmt(se, 1)} sub="cian y coral se cancelan" />;
    if (step === 1)
      return (
        <Readout
          label={`Error e = ${fmt(err, 2)}`}
          value={
            <span>
              <span style={{ color: "var(--coral)" }}>|e| = {fmt(Math.abs(err), 2)}</span> · <span style={{ color: "var(--cyan)" }}>e² = {fmt(err * err, 2)}</span>
            </span>
          }
          sub={`pendiente de |e|: ${Math.abs(err) < 0.02 ? "salta de −1 a +1" : err > 0 ? "+1" : "−1"} · de e²: ${fmt(2 * err, 2)}`}
        />
      );
    if (step === 2) return <Readout label="Área total · Σe²" value={`${fmt(sq, 0)} kg²`} sub="la recta rueda hasta el área más chica" />;
    if (step === 3) return <Readout label="MSE · error cuadrático medio" value={`${fmt(mse, 0)} kg²`} sub={`lado del cuadrado coral: RMSE = ${fmt(Math.sqrt(mse), 1)} kg`} />;
    return <Readout label="MSE con el día de lluvia" value={`${fmt(mse, 0)} kg²`} sub={`ese día aporta ${fmt(sq ? (100 * sqOut) / sq : 0, 0)} % del área`} />;
  })();

    return (
      <Frame
        readout={readout}
        controls={
          st === 2 ? (
            <Btn
              onClick={() => {
                jumpLine(viaMean(BAD_SLOPE));
                setLine([FIT.w, FIT.b], 2200);
              }}
            >
              ↻ Rodar otra vez
            </Btn>
          ) : st === 4 ? (
            <Btn
              onClick={() => {
                setOut(OUT0);
                const f = ols([...HELADO, OUT0]);
                setLine([f.w, f.b], 500);
              }}
            >
              Volver el punto a su lugar
            </Btn>
          ) : undefined
        }
      >
        <Canvas label="Errores de una recta sobre los datos de helado">
          {(w, h) => {
            const s = makeScale(w, h, XD, YD, MR);
            const at = (x: number) => m * x + b;
            const HX = 33;
            // Plano del error: |e| y e² según e.
            const f = makeScale(w, h, ED, [-0.6, 9.4], MR);
            const curve = (g: (e: number) => number) => {
              let d = "";
              for (let e = ED[0]; e <= ED[1] + 1e-9; e += 0.05) d += `${d ? "L" : "M"}${f.sx(e).toFixed(1)},${f.sy(g(e)).toFixed(1)}`;
              return d;
            };
            const tan = (y0: number, k: number, color: string) => (
              <line x1={f.sx(err - 0.9)} x2={f.sx(err + 0.9)} y1={f.sy(y0 - 0.9 * k)} y2={f.sy(y0 + 0.9 * k)} stroke={color} strokeWidth={2} strokeDasharray="5 4" />
            );
            const scatter = st !== 1;
            const rmsePx = Math.abs(s.sy(0) - s.sy(Math.sqrt(mse)));
            return (
              <>
                <defs>
                  <clipPath id="cuad-clip">
                    <rect x={s.L} y={s.T} width={w - s.L - s.R} height={h - s.T - s.B} />
                  </clipPath>
                </defs>
                <Layer on={scatter}>
                  <Axes s={s} xt={XT} yt={YT} xf={deg} xl={XL} yl={YL} />
                  <g clipPath="url(#cuad-clip)">
                    <Layer on={st >= 2}>
                      {pts.map((p, i) => {
                        const side = Math.abs(s.sy(p.y) - s.sy(at(p.x)));
                        const x0 = s.sx(p.x) + side > w - s.R ? s.sx(p.x) - side : s.sx(p.x);
                        const isOut = i === HELADO.length;
                        return (
                          <rect
                            key={i}
                            x={x0}
                            y={Math.min(s.sy(p.y), s.sy(at(p.x)))}
                            width={side}
                            height={side}
                            fill={isOut ? "rgba(240,82,31,.2)" : "rgba(8,145,178,.14)"}
                            stroke={isOut ? "var(--coral)" : "var(--cyan)"}
                            strokeWidth={1.1}
                          />
                        );
                      })}
                    </Layer>
                    <Layer on={st === 0}>
                      {HELADO.map((p, i) => {
                        const e = p.y - at(p.x);
                        return (
                          <rect key={i} x={s.sx(p.x) - 2} width={4} rx={1} y={Math.min(s.sy(p.y), s.sy(at(p.x)))} height={Math.abs(s.sy(p.y) - s.sy(at(p.x)))} fill={e >= 0 ? "var(--cyan)" : "var(--coral)"} />
                        );
                      })}
                    </Layer>
                    <Layer on={st === 4}>
                      <line x1={s.sx(XD[0])} x2={s.sx(XD[1])} y1={s.sy(FIT.w * XD[0] + FIT.b)} y2={s.sy(FIT.w * XD[1] + FIT.b)} stroke="#9aa0a8" strokeWidth={2} strokeDasharray="6 5" />
                    </Layer>
                    <line x1={s.sx(XD[0])} x2={s.sx(XD[1])} y1={s.sy(at(XD[0]))} y2={s.sy(at(XD[1]))} stroke="#0a0a0a" strokeWidth={2.6} />
                    <Dots pts={HELADO} sx={s.sx} sy={s.sy} />
                  </g>
                  <Layer on={st === 3}>
                    <rect x={w - s.R - rmsePx - 10} y={h - s.B - rmsePx - 10} width={rmsePx} height={rmsePx} fill="rgba(240,82,31,.22)" stroke="var(--coral)" strokeWidth={1.6} />
                    <text x={w - s.R - rmsePx / 2 - 10} y={h - s.B - rmsePx - 16} textAnchor="middle" fontSize={12} fontWeight={600} fill="var(--coral)">
                      área = MSE
                    </text>
                  </Layer>
                  <Layer on={st === 0} interactive>
                    <path d={`M${s.sx(XM) - 5},${s.sy(YM)}h10M${s.sx(XM)},${s.sy(YM) - 5}v10`} stroke="var(--cyan)" strokeWidth={2} />
                    <Handle
                      cx={s.sx(HX)}
                      cy={s.sy(at(HX))}
                      pulse
                      label="Girar la recta"
                      onDrag={(_, py) => {
                        const yd = clamp(s.iy(py), YD[0] - 40, YD[1] + 40);
                        const ns = clamp((yd - YM) / (HX - XM), -12, 14);
                        setSlope(ns);
                        jumpLine(viaMean(ns));
                      }}
                    />
                  </Layer>
                  <Layer on={st === 4} interactive>
                    <Handle
                      cx={s.sx(out.x)}
                      cy={s.sy(out.y)}
                      color="var(--coral)"
                      fill="var(--coral)"
                      pulse
                      label="Mover el sábado de lluvia"
                      onDrag={(px, py) => {
                        const np = { x: clamp(s.ix(px), 15, 35.5), y: clamp(s.iy(py), 2, 108) };
                        setOut(np);
                        const fo = ols([...HELADO, np]);
                        jumpLine([fo.w, fo.b]);
                      }}
                    />
                  </Layer>
                </Layer>
                <Layer on={st === 1} interactive>
                  <Axes s={f} xt={[-3, -2, -1, 0, 1, 2, 3]} yt={[0, 2, 4, 6, 8]} xl="Error e" yl="Cuánto pesa ese error" />
                  <line x1={f.sx(0)} x2={f.sx(0)} y1={f.T} y2={h - f.B} stroke="rgba(10,10,15,.25)" />
                  <path d={curve((e) => Math.abs(e))} fill="none" stroke="var(--coral)" strokeWidth={3} />
                  <path d={curve((e) => e * e)} fill="none" stroke="var(--cyan)" strokeWidth={3} />
                  <text x={f.sx(-2.95)} y={f.sy(3.4)} fontSize={13} fontWeight={700} fill="var(--coral)">
                    |e|
                  </text>
                  <text x={f.sx(-2.6)} y={f.sy(8.4)} fontSize={13} fontWeight={700} fill="var(--cyan)">
                    e²
                  </text>
                  <line x1={f.sx(err)} x2={f.sx(err)} y1={f.sy(0)} y2={f.sy(Math.max(err * err, Math.abs(err)))} stroke="rgba(10,10,15,.3)" strokeDasharray="3 3" />
                  {tan(Math.abs(err), Math.abs(err) < 0.02 ? 0 : Math.sign(err), "var(--coral)")}
                  {tan(err * err, 2 * err, "var(--cyan)")}
                  <circle cx={f.sx(err)} cy={f.sy(Math.abs(err))} r={5} fill="var(--coral)" />
                  <circle cx={f.sx(err)} cy={f.sy(err * err)} r={5} fill="var(--cyan)" />
                  <Handle
                    cx={f.sx(err)}
                    cy={f.sy(0)}
                    pulse
                    color="#0a0a0a"
                    label="Tamaño del error"
                    onDrag={(px) => {
                      let e = clamp(f.ix(px), -2.9, 2.9);
                      if (Math.abs(e) < 0.04) e = 0;
                      setErr(e);
                    }}
                  />
                </Layer>
              </>
            );
          }}
        </Canvas>
      </Frame>
    );
}
