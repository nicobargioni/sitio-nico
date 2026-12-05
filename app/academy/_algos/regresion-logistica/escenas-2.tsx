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
  useReto,
  useStepReset,
  type Sc,
} from "@/app/academy/_kit";
import { Clip, Filas, MA, Puntos, XD, XL, XT, YD, curva, pct } from "./comun";
import { ALUMNOS, FIT } from "./escenas-1";
import { confusion, gdPaso, logloss, msep, precisionDe, recallDe, sig, type Conf } from "./math";

const LL_MIN = logloss(ALUMNOS, FIT.w, FIT.b);
const X50 = -FIT.b / FIT.w;

/* ═══════════════════════ 6. Cómo castigar una probabilidad ═══════════════════════ */

const lossLog = (p: number) => -Math.log(Math.max(p, 1e-9));
const lossSq = (p: number) => (1 - p) ** 2;
/** Corte del paisaje: w libre y b para que la frontera quede en el mismo lugar. */
const llDeW = (w: number) => logloss(ALUMNOS, w, -w * X50);
const mseDeW = (w: number) => msep(ALUMNOS, w, -w * X50);
const WR: [number, number] = [-3, 4];
const rango = (f: (w: number) => number) => {
  let lo = Infinity;
  let hi = -Infinity;
  for (let w = WR[0]; w <= WR[1]; w += 0.05) {
    const v = f(w);
    lo = Math.min(lo, v);
    hi = Math.max(hi, v);
  }
  return [lo, hi] as const;
};
const RLL = rango(llDeW);
const RMSE = rango(mseDeW);
const pend = (f: (w: number) => number, w: number) => (f(w + 0.01) - f(w - 0.01)) / 0.02;

export function EscenaPerdida() {
  return (
    <Scene
      id="log-loss"
      eyebrow="La regla"
      title="Cómo castigar una probabilidad equivocada"
      steps={[
        <>
          <p>
            Para elegir la mejor curva necesitás medir qué tan mal le fue a cada una. Pensá en un alumno que aprobó.
            Si el modelo le daba 95 %, bien; si le daba 2 %, muy mal. ¿Cuánto castigar cada caso?
          </p>
          <p>
            En el eje de abajo está la probabilidad que el modelo le dio a lo que <strong>de verdad</strong> pasó.
            Hacia la derecha, más acertado.
          </p>
        </>,
        <>
          <p>
            La curva <span className="ac-c">cian</span> es el error al cuadrado, el de la regresión lineal. La{" "}
            <span className="ac-k">coral</span> es la <Term k="log-loss">pérdida logarítmica</Term>: −log(p).
          </p>
          <p>
            <span className="ac-try">Probá: arrastrá el círculo hacia la izquierda</span>
            <br />
            El cuadrado nunca pasa de 1. El logaritmo se dispara: decir 1 % cuando pasó cuesta 4,6, y 0,1 % cuesta 6,9.
            Equivocarse muy seguro sale carísimo.
          </p>
        </>,
        <>
          <p>Para un alumno con respuesta y (1 o 0) y probabilidad p, el castigo es:</p>
          <div className="ac-eq">−[ y · log(p) + (1 − y) · log(1 − p) ]</div>
          <p>
            Si aprobó, cuenta log(p); si no, log(1 − p). El promedio sobre todos los alumnos es la{" "}
            <Term k="funcion-de-perdida">función de pérdida</Term> que la logística minimiza. Es la{" "}
            <Term k="verosimilitud">verosimilitud</Term> de los datos pasada a logaritmo y con el signo dado vuelta: minimizarla es buscar la <Term k="maxima-verosimilitud">máxima verosimilitud</Term>.
          </p>
        </>,
        <>
          <p>
            ¿Y si usaba el error al cuadrado igual? El gráfico ahora muestra las dos pérdidas sobre los 40 alumnos
            según el peso w (cada una escalada a su propio rango).
          </p>
          <p>
            <span className="ac-try">Probá: llevá el círculo a la izquierda, a un w muy malo</span>
            <br />
            La cian se aplana: su pendiente es casi cero y el entrenamiento no sabe para dónde ir. La coral sigue
            empinada y empuja de vuelta. Además la log-loss es <Term k="convexa">convexa</Term>: tiene un solo valle, sin pozos falsos.
          </p>
        </>,
      ]}
      graphic={(step) => <PerdidaGraphic step={step} />}
    />
  );
}

function PerdidaGraphic({ step }: { step: number }) {
  const [p, setP] = useState(0.8);
  const [w0, setW0] = useState(-2.2);
  if (step >= 3) {
    const nLL = (w: number) => (llDeW(w) - RLL[0]) / (RLL[1] - RLL[0]);
    const nMS = (w: number) => (mseDeW(w) - RMSE[0]) / (RMSE[1] - RMSE[0]);
    return (
      <Frame
        readout={
          <Readout
            label={`Pendiente en w = ${fmt(w0, 1)}`}
            value={`log-loss ${fmt(pend(llDeW, w0), 2)}`}
            sub={`cuadrado ${fmt(pend(mseDeW, w0), 3)}`}
          />
        }
      >
        <Canvas label="Pérdida total según el peso w, con log-loss y con error al cuadrado">
          {(w, h) => {
            const s = makeScale(w, h, WR, [-0.05, 1.08], MR);
            const path = (f: (x: number) => number) => curva(s, 0, 0, WR[0], WR[1], f);
            return (
              <>
                <Axes s={s} xt={[-3, -2, -1, 0, 1, 2, 3, 4]} yt={[0, 0.5, 1]} yf={(v) => (v === 0 ? "mín" : v === 1 ? "máx" : "")} xl="Peso w (la frontera queda fija)" yl="Pérdida (escalada)" />
                <path d={path(nMS)} fill="none" stroke="var(--cyan)" strokeWidth={2.6} />
                <path d={path(nLL)} fill="none" stroke="var(--coral)" strokeWidth={2.8} />
                <text x={s.sx(-1.4)} y={s.sy(nMS(-1.4)) - 8} fontSize={12} fill="var(--cyan)" fontWeight={600}>
                  cuadrado
                </text>
                <text x={s.sx(-1.4)} y={s.sy(nLL(-1.4)) + 20} fontSize={12} fill="var(--coral)" fontWeight={600}>
                  log-loss
                </text>
                <line x1={s.sx(w0)} x2={s.sx(w0)} y1={s.T} y2={h - s.B} stroke="rgba(10,10,15,.3)" strokeDasharray="3 4" />
                <circle cx={s.sx(w0)} cy={s.sy(nMS(w0))} r={5} fill="var(--cyan)" stroke="#fff" strokeWidth={1.5} />
                <Handle cx={s.sx(w0)} cy={s.sy(nLL(w0))} color="var(--coral)" pulse label="Peso w de partida" onDrag={(px) => setW0(clamp(s.ix(px), -2.9, 3.9))} />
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
        <Readout
          label={`El modelo le dio ${pct(p)} a lo que pasó`}
          value={step >= 1 ? `log-loss ${fmt(lossLog(p), 2)}` : `castigo ¿?`}
          sub={step >= 1 ? `cuadrado ${fmt(lossSq(p), 2)}` : "arrastrá el círculo"}
        />
      }
    >
      <Canvas label="Castigo según la probabilidad asignada a lo que pasó">
        {(w, h) => {
          const s = makeScale(w, h, [0, 1], [0, 5.2], MR);
          return (
            <>
              <Clip id="loss-clip" s={s} />
              <Axes s={s} xt={[0, 0.25, 0.5, 0.75, 1]} yt={[0, 1, 2, 3, 4, 5]} xf={pct} yf={(v) => fmt(v, 0)} xl="Probabilidad que le dio a lo que pasó" yl="Castigo" />
              <g clipPath="url(#loss-clip)">
                <Layer on={step >= 1}>
                  <path d={curva(s, 0, 0, 0.001, 1, lossSq)} fill="none" stroke="var(--cyan)" strokeWidth={2.6} />
                  <path d={curva(s, 0, 0, 0.004, 1, lossLog)} fill="none" stroke="var(--coral)" strokeWidth={2.8} />
                  <circle cx={s.sx(p)} cy={s.sy(lossSq(p))} r={5} fill="var(--cyan)" stroke="#fff" strokeWidth={1.5} />
                </Layer>
              </g>
              <line x1={s.sx(p)} x2={s.sx(p)} y1={s.T} y2={h - s.B} stroke="rgba(10,10,15,.3)" strokeDasharray="3 4" />
              <Handle
                cx={s.sx(p)}
                cy={step >= 1 ? s.sy(Math.min(5.2, lossLog(p))) : h - s.B}
                color="var(--coral)"
                pulse
                label="Probabilidad asignada"
                onDrag={(px) => setP(clamp(s.ix(px), 0.006, 1))}
              />
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}

/* ═══════════════════════ 7. Entrenar ═══════════════════════ */

const XC = 5;

export function EscenaEntrenar() {
  return (
    <Scene
      id="entrenar"
      eyebrow="Entrenar"
      title="Bajar la pérdida de a pasos"
      steps={[
        <>
          <p>
            Arrancás sin saber nada: w = 0 y b = 0. La curva es una línea plana en 50 %: a todos les da lo mismo. La
            log-loss vale log 2 = 0,693.
          </p>
          <p>
            A diferencia de la regresión lineal, acá no hay una fórmula que dé la respuesta de una. Hay que bajar de a
            pasos con el <Term k="descenso-de-gradiente">descenso de gradiente</Term>.
          </p>
        </>,
        <>
          <p>La pendiente de la log-loss tiene una forma sorprendentemente simple:</p>
          <div className="ac-eq">∂pérdida/∂w = promedio( (p − y) · horas )</div>
          <p>
            Cada alumno empuja según cuánto le erró (p − y), igual que el residuo de la regresión lineal. El{" "}
            <Term k="gradiente">gradiente</Term> de b es el mismo promedio sin multiplicar por las horas.
          </p>
          <p>
            <span className="ac-try">Probá: tocá «1 paso» varias veces</span>
          </p>
        </>,
        <>
          <p>
            El tamaño de cada paso es la <Term k="tasa-de-aprendizaje">tasa de aprendizaje</Term>. Chica, avanza
            seguro pero lento; grande, llega en pocos pasos o se pasa de largo.
          </p>
          <p>
            <span className="ac-try">Probá: reiniciá, cambiá la tasa y llegá al fondo en 6 pasos o menos</span>
            <br />
            «Fondo» quiere decir a menos de 1 % de la log-loss mínima ({fmt(LL_MIN, 3)}).
          </p>
        </>,
        <>
          <p>
            En la práctica nadie elige los pasos a mano. <code className="font-mono text-[0.9em]">LogisticRegression</code>{" "}
            usa por defecto un método llamado <Term k="lbfgs">lbfgs</Term>, que mira también la curvatura y llega en pocas vueltas. El valle es
            el mismo; cambia la forma de bajar.
          </p>
        </>,
      ]}
      graphic={(step) => <EntrenarGraphic step={step} />}
    />
  );
}

function EntrenarGraphic({ step }: { step: number }) {
  const [wb, setWb] = useState({ w: 0, b: 0 });
  const [hist, setHist] = useState<number[]>([logloss(ALUMNOS, 0, 0)]);
  const [lr, setLr] = useState(0.3);
  const [done, mark] = useReto("pocos-pasos");
  const ll = logloss(ALUMNOS, wb.w, wb.b);
  const pasos = hist.length - 1;
  const reset = () => {
    setWb({ w: 0, b: 0 });
    setHist([logloss(ALUMNOS, 0, 0)]);
  };
  useStepReset(step, (s) => {
    if (s === 0) reset();
    if (s === 3) {
      setWb(FIT);
      setHist((h) => [...h, LL_MIN]);
    }
  });
  const avanzar = (n: number) => {
    let { w, b } = wb;
    const nh = [...hist];
    for (let i = 0; i < n; i++) {
      ({ w, b } = gdPaso(ALUMNOS, w, b, lr, XC));
      if (!Number.isFinite(w) || Math.abs(w) > 60) break;
      nh.push(logloss(ALUMNOS, w, b));
    }
    setWb({ w, b });
    setHist(nh);
    const fin = nh[nh.length - 1];
    if (step === 2 && fin <= LL_MIN * 1.01 && nh.length - 1 <= 6) mark();
  };
  return (
    <Frame
      readout={
        <Readout
          label={step === 0 ? "Sin entrenar" : `Paso ${pasos}`}
          value={`log-loss ${fmt(ll, 3)}`}
          sub={`mínimo ${fmt(LL_MIN, 3)} · w = ${fmt(wb.w, 2)}`}
        />
      }
      controls={
        step === 1 || step === 2 ? (
          <>
            <Btn solid onClick={() => avanzar(1)}>
              1 paso
            </Btn>
            <Btn onClick={() => avanzar(10)}>10 pasos</Btn>
            <Btn onClick={reset}>Reiniciar</Btn>
            {step === 2 && <Range label="Tasa" value={lr} min={0.1} max={10} step={0.1} onChange={setLr} format={(v) => fmt(v, 1)} />}
            {step === 2 && <RetoBadge done={done}>fondo en 6 pasos o menos</RetoBadge>}
          </>
        ) : undefined
      }
    >
      <Canvas label="Curva logística durante el entrenamiento">
        {(w, h) => {
          const s = makeScale(w, h, XD, YD, MA);
          const mini = w >= 340;
          return (
            <>
              <Axes s={s} xt={XT} yt={[0, 0.5, 1]} yf={pct} xl={XL} yl="Probabilidad de aprobar" />
              <Puntos pts={ALUMNOS} s={s} />
              <path d={curva(s, wb.w, wb.b)} fill="none" stroke="#0a0a0a" strokeWidth={2.8} />
              {mini && <Historial hist={hist} x={w - s.R - 124} y={12} />}
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}

/** Mini gráfico de la log-loss por paso, arriba a la derecha. */
function Historial({ hist, x, y }: { hist: number[]; x: number; y: number }) {
  const W = 120;
  const H = 56;
  const n = Math.max(hist.length - 1, 6);
  const top = Math.max(0.72, ...hist.filter(Number.isFinite).map((v) => Math.min(v, 3)));
  const px = (i: number) => x + 8 + (i / n) * (W - 16);
  const py = (v: number) => y + 18 + (1 - (Math.min(v, top) - LL_MIN * 0.9) / (top - LL_MIN * 0.9)) * (H - 26);
  const d = hist.map((v, i) => `${i ? "L" : "M"}${px(i).toFixed(1)},${py(v).toFixed(1)}`).join("");
  return (
    <g>
      <rect x={x} y={y} width={W} height={H} rx={8} fill="rgba(255,255,255,.94)" stroke="var(--border)" />
      <text x={x + 8} y={y + 13} fontSize={11} fill="var(--muted)">
        log-loss por paso
      </text>
      <line x1={x + 8} x2={x + W - 8} y1={py(LL_MIN)} y2={py(LL_MIN)} stroke="var(--cyan)" strokeDasharray="3 3" />
      <path d={d} fill="none" stroke="var(--coral)" strokeWidth={2} />
    </g>
  );
}

/* ═══════════════════════ 8. El umbral ═══════════════════════ */

export function EscenaUmbral() {
  return (
    <Scene
      id="umbral"
      eyebrow="Decidir"
      title="El umbral lo elegís vos"
      steps={[
        <>
          <p>
            La curva da probabilidades. Para decidir quién va a tutorías necesitás un <Term k="umbral">umbral</Term>:
            si la probabilidad de aprobar es mayor, decís «aprueba»; si no, lo mandás a tutoría. El de fábrica es 50 %.
          </p>
          <p>
            Arriba a la derecha está la <Term k="matriz-de-confusion">matriz de confusión</Term>: cruza lo que dijiste
            con lo que pasó. Los alumnos con aro negro son los errores.
          </p>
        </>,
        <>
          <p>
            Hay dos errores distintos. Decir «aprueba» a alguien que después desaprobó es un <Term k="falso-positivo">falso positivo</Term>: deja a un alumno sin la tutoría
            que necesitaba. Mandar a tutoría a alguien que iba a aprobar es un <Term k="falso-negativo">falso negativo</Term>: gasta una hora de tutoría.
          </p>
          <p>
            <span className="ac-try">Probá: arrastrá la línea del umbral hacia arriba y hacia abajo</span>
          </p>
        </>,
        <>
          <p>
            Dos números lo resumen. La <Term k="precision">precision</Term>: de los que dijiste que aprueban, cuántos
            aprobaron. El <Term k="recall">recall</Term>: de los que aprobaron, a cuántos reconociste.
          </p>
          <p>
            Subir el umbral te hace más exigente: sube la precision y baja el recall. A vos te importa que nadie que
            necesite tutoría se quede afuera, así que te conviene un umbral alto.
          </p>
          <p>
            <span className="ac-try">Desafío: precision de 100 % con recall de al menos 60 %</span>
          </p>
        </>,
        <>
          <p>
            No existe un umbral correcto en abstracto. Depende de cuánto cuesta cada error. En un detector de fraude o
            en un análisis médico la cuenta es otra, y el umbral también.
          </p>
          <p>
            Lo que sí conviene es elegirlo a propósito y con datos que el modelo no vio, en lugar de dejar el 50 % por
            costumbre.
          </p>
        </>,
      ]}
      graphic={(step) => <UmbralGraphic step={step} />}
    />
  );
}

function UmbralGraphic({ step }: { step: number }) {
  const [thr, setThr] = useState(0.5);
  const [done, mark] = useReto("precision-100");
  const c = confusion(ALUMNOS, FIT.w, FIT.b, thr);
  const prec = precisionDe(c);
  const rec = recallDe(c);
  const mover = (v: number) => {
    setThr(v);
    const k = confusion(ALUMNOS, FIT.w, FIT.b, v);
    if (step >= 2 && k.fp === 0 && k.tp > 0 && recallDe(k) >= 0.6) mark();
  };
  const corte = (Math.log(thr / (1 - thr)) - FIT.b) / FIT.w;
  return (
    <Frame
      readout={
        <Readout
          label={`Umbral ${pct(thr)}`}
          value={step >= 2 ? `P ${fmt(prec * 100, 0)} % · R ${fmt(rec * 100, 0)} %` : `${c.fp} sin tutoría`}
          sub={step >= 2 ? "precision · recall" : `${c.fn} con tutoría de más`}
        />
      }
      controls={step >= 2 ? <RetoBadge done={done}>precision 100 % con recall ≥ 60 %</RetoBadge> : undefined}
    >
      <Canvas label="Umbral de decisión sobre la curva logística y matriz de confusión">
        {(w, h) => {
          const s = makeScale(w, h, XD, YD, { ...MA, T: 112 });
          return (
            <>
              <Clip id="umb-clip" s={s} />
              <Axes s={s} xt={XT} yt={[0, 0.5, 1]} yf={pct} xl={XL} yl="Probabilidad de aprobar" />
              <g clipPath="url(#umb-clip)">
                <rect x={s.L} y={s.T} width={Math.max(0, s.sx(corte) - s.L)} height={h - s.T - s.B} fill="rgba(240,82,31,.06)" />
              </g>
              <path d={curva(s, FIT.w, FIT.b)} fill="none" stroke="#0a0a0a" strokeWidth={2.4} />
              <Puntos pts={ALUMNOS} s={s} />
              {ALUMNOS.map((p, i) =>
                (sig(FIT.w * p.x + FIT.b) >= thr ? 1 : 0) !== p.y ? (
                  <circle key={i} cx={s.sx(p.x)} cy={s.sy(p.y + p.j * 0.035)} r={8.5} fill="none" stroke="#0a0a0a" strokeWidth={1.8} />
                ) : null,
              )}
              <Filas s={s} />
              <line x1={s.L} x2={w - s.R} y1={s.sy(thr)} y2={s.sy(thr)} stroke="var(--cyan)" strokeWidth={2} strokeDasharray="6 4" />
              <text x={s.L + 6} y={s.sy(thr) - 6} fontSize={12} fill="var(--cyan)" fontWeight={600}>
                umbral
              </text>
              <Matriz c={c} s={s} />
              <Handle cx={w - s.R - 26} cy={s.sy(thr)} pulse label="Umbral de probabilidad" onDrag={(_, py) => mover(Math.round(clamp(s.iy(py), 0.02, 0.98) * 100) / 100)} />
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}

function Matriz({ c, s }: { c: Conf; s: Sc }) {
  const cw = 46;
  const chh = 30;
  const x0 = s.w - s.R - cw * 2 - 4;
  const y0 = 22;
  const cells: [number, number, number, string][] = [
    [0, 0, c.tp, "rgba(8,145,178,.16)"],
    [1, 0, c.fn, "rgba(10,10,15,.06)"],
    [0, 1, c.fp, "rgba(240,82,31,.2)"],
    [1, 1, c.tn, "rgba(8,145,178,.16)"],
  ];
  return (
    <g fontSize={11}>
      <text x={x0 + cw / 2} y={y0 - 6} textAnchor="middle" fill="var(--muted)">
        dijo sí
      </text>
      <text x={x0 + cw * 1.5} y={y0 - 6} textAnchor="middle" fill="var(--muted)">
        dijo no
      </text>
      <text x={x0 - 5} y={y0 + chh / 2 + 4} textAnchor="end" fill="var(--cyan)" fontWeight={600}>
        aprobó
      </text>
      <text x={x0 - 5} y={y0 + chh * 1.5 + 4} textAnchor="end" fill="var(--coral)" fontWeight={600}>
        no
      </text>
      {cells.map(([cx, cy, v, fill]) => (
        <g key={`${cx}${cy}`}>
          <rect x={x0 + cx * cw} y={y0 + cy * chh} width={cw - 2} height={chh - 2} rx={5} fill={fill} />
          <text x={x0 + cx * cw + cw / 2 - 1} y={y0 + cy * chh + chh / 2 + 4} textAnchor="middle" fontSize={13} fontWeight={700} fill="#0a0a0a">
            {v}
          </text>
        </g>
      ))}
    </g>
  );
}
