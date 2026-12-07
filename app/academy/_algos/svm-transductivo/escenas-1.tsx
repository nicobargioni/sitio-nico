"use client";

import { useMemo, useState } from "react";
import { Btn, Canvas, Frame, Handle, Layer, Range, Readout, Scene, Term, clamp, fmt, useStepOverride } from "@/app/academy/_kit";
import { CORAL, CYAN } from "@/app/academy/_kit";
import { Clip, Etiqueta, MS, PuntosSemi, Recta, escalaIgual, pct } from "../_semi-comun/dibujo";
import { SIN, decision, type Lin } from "../_semi-comun/math";
import { BOX, E, FINAL, SVM4, acc, correr, dentro } from "./datos";

export const VIOLETA = "#7c3aed";
const XD: [number, number] = [BOX[0], BOX[1]];
const YD: [number, number] = [BOX[2], BOX[3]];
/** Etiquetas visibles: sólo las 4 leídas; el resto, gris. */
export const LAB4 = (() => {
  const l = new Int8Array(E.pts.length).fill(SIN);
  E.L.forEach((i) => (l[i] = E.pts[i].c));
  return l;
})();

/** Recta que pasa por dos puntos, escrita como w·x + b con la calle de media anchura `m` (en unidades del dato). */
function rectaPor(a: [number, number], b: [number, number], m = 0.45): Lin {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const L = Math.hypot(dx, dy) || 1;
  const nx = -dy / L;
  const ny = dx / L;
  // Orientada para que las leídas cian queden del lado positivo.
  const sgn = E.L.reduce((s, i, k) => s + E.yl[k] * (nx * (E.X[i][0] - a[0]) + ny * (E.X[i][1] - a[1])), 0) >= 0 ? 1 : -1;
  const w: [number, number] = [(sgn * nx) / m, (sgn * ny) / m];
  return { w, b: -(w[0] * a[0] + w[1] * a[1]) };
}

/* ═══════════════════════ 1. Cuatro noticias leídas ═══════════════════════ */

export function EscenaVos() {
  return (
    <Scene
      id="tsvm-vos"
      eyebrow="Empecemos por vos"
      title="Cuatro noticias leídas y un pasillo vacío"
      graphic={(step) => <VosGraphic step={step} />}
      steps={[
        <>
          <p>
            Querés separar {E.pts.length} noticias en dos secciones, deportes y economía, y leíste 4: dos de deportes en{" "}
            <span className="ac-c">cian</span> y dos de economía en <span className="ac-k">coral</span>. Cada punto es una
            noticia ubicada según dos números que resumen su texto. (Son datos ilustrativos.)
          </p>
          <p>Mirá las grises: forman dos nubes alargadas, con un pasillo vacío en diagonal entre ellas.</p>
        </>,
        <>
          <p>
            Una <Term k="svm">SVM</Term> común sólo mira las 4 leídas y traza la recta que las separa con la calle más ancha
            posible. Con 4 puntos en las puntas, la recta queda parada y corta las dos nubes. Acierta{" "}
            {pct(acc(E, SVM4))} de las grises.
          </p>
        </>,
        <>
          <p>
            Vos, mirando las grises, la pondrías en otro lado.
          </p>
          <p>
            <span className="ac-try">Probá: arrastrá los dos extremos de tu recta</span>
            <br />
            Llevala por el pasillo. Arriba ves cuántas grises quedan pegadas a tu recta y cuánto acierta.
          </p>
        </>,
        <>
          <p>
            La recta violeta es la del <Term k="svm-transductivo">SVM transductivo</Term>: usa las mismas 4 etiquetas y
            además pide que las grises queden lejos de la frontera. Acierta {pct(acc(E, FINAL))}.
          </p>
          <p>
            Responde la pregunta de esta lección: ¿por dónde pasa la frontera si mirás todos los datos y no únicamente los
            etiquetados?
          </p>
        </>,
      ]}
    />
  );
}

function VosGraphic({ step }: { step: number }) {
  const [a, setA] = useState<[number, number]>([-0.6, -2.6]);
  const [b, setB] = useState<[number, number]>([0.9, 2.8]);
  const mia = rectaPor(a, b);
  const pegadas = dentro(E, mia);
  return (
    <Frame
      readout={
        step === 0 ? (
          <Readout label="Noticias leídas" value={`4 de ${E.pts.length}`} sub="2 de deportes · 2 de economía" />
        ) : step === 1 ? (
          <Readout label="SVM común, con las 4 leídas" value={`acierta ${pct(acc(E, SVM4))}`} sub={`${dentro(E, SVM4)} grises dentro de su calle`} />
        ) : step === 2 ? (
          <Readout label="Tu recta" value={`acierta ${pct(acc(E, mia))}`} sub={`${pegadas} grises a menos de 0,45 de tu recta`} />
        ) : (
          <Readout label="SVM transductivo" value={`acierta ${pct(acc(E, FINAL))}`} sub={`la común: ${pct(acc(E, SVM4))}`} />
        )
      }
    >
      <Canvas label="Noticias en dos nubes alargadas con cuatro leídas; la recta de una SVM común, la tuya y la del SVM transductivo">
        {(w, h) => {
          const s = escalaIgual(w, h, XD, YD, MS);
          return (
            <>
              <Clip id="tsvm-vos-clip" s={s} />
              <rect x={s.L} y={s.T} width={w - s.L - s.R} height={h - s.T - s.B} fill="none" stroke="rgba(10,10,15,.1)" rx={6} />
              <Layer on={step >= 1}>
                <Recta m={SVM4} s={s} clip="tsvm-vos-clip" calle={step === 1} punteada={step >= 2} ancho={step >= 2 ? 1.8 : 2.6} />
              </Layer>
              <Layer on={step === 3}>
                <Recta m={FINAL} s={s} clip="tsvm-vos-clip" color={VIOLETA} />
              </Layer>
              <PuntosSemi pts={E.pts} s={s} lab={LAB4} semillas={E.setL} />
              <Layer on={step === 2} interactive={step === 2}>
                <Recta m={mia} s={s} clip="tsvm-vos-clip" color={VIOLETA} />
                <Handle cx={s.sx(a[0])} cy={s.sy(a[1])} pulse color={VIOLETA} label="Extremo 1 de tu recta" onDrag={(x, y) => setA([clamp(s.ix(x), XD[0], XD[1]), clamp(s.iy(y), YD[0], YD[1])])} />
                <Handle cx={s.sx(b[0])} cy={s.sy(b[1])} pulse color={VIOLETA} label="Extremo 2 de tu recta" onDrag={(x, y) => setB([clamp(s.ix(x), XD[0], XD[1]), clamp(s.iy(y), YD[0], YD[1])])} />
              </Layer>
              <Layer on={step === 1}>
                <Etiqueta x={s.sx(-0.2)} y={s.T + 18} anchor="middle">
                  SVM común
                </Etiqueta>
              </Layer>
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}

/* ═══════════════════════ 2. Vapnik y Joachims ═══════════════════════ */

export function EscenaHistoria() {
  return (
    <Scene
      id="tsvm-historia"
      eyebrow="De dónde sale · 1999"
      title="No resuelvas un problema más difícil que el tuyo"
      graphic={(step) => <HistoriaGraphic step={step} />}
      steps={[
        <>
          <span className="ac-year">Años 70 · 1998</span>
          <p>
            Vladimir Vapnik, uno de los padres de la SVM, propuso desde los años 70 una forma distinta de aprender, que
            desarrolló en su libro <em>Statistical Learning Theory</em> (1998). La resumía con un principio: si querés
            resolver un problema, no resuelvas como paso intermedio uno más general.
          </p>
          <p>
            Lo de siempre es la <Term k="induccion">inducción</Term>: de los ejemplos sacás una regla general, y después la
            aplicás a los casos que te interesan.
          </p>
        </>,
        <>
          <p>
            Si los casos que te interesan ya los tenés delante, sin etiqueta, ¿para qué una regla que sirva para cualquier
            caso del universo? Etiquetá esos. Eso es la <Term k="transduccion">transducción</Term>.
          </p>
          <p>
            <span className="ac-try">Probá: cambiá entre «Inducción» y «Transducción»</span>
          </p>
        </>,
        <>
          <span className="ac-year">1999</span>
          <p>
            Thorsten Joachims lo llevó a la práctica en la conferencia ICML de Bled, Eslovenia: un SVM transductivo para
            clasificar textos, con un método de entrenamiento que se podía correr sobre miles de documentos.
          </p>
          <p>
            En el conjunto de noticias Reuters-21578, con sólo 17 documentos etiquetados y 3299 de prueba que el método usaba como datos sin etiqueta, su{" "}
            <Term k="breakeven">punto de equilibrio entre precisión y recall</Term> promedio subió de 48,4 con una SVM común a
            60,8 con la transductiva. Lo probó también en páginas web (WebKB) y en resúmenes médicos (Ohsumed).
          </p>
        </>,
      ]}
    />
  );
}

function HistoriaGraphic({ step }: { step: number }) {
  const [trans, setTrans] = useStepOverride(step, step >= 1);
  const barras = step >= 2;
  return (
    <Frame
      readout={
        barras ? (
          <Readout label="Reuters-21578, 17 documentos etiquetados" value="48,4 → 60,8" sub="punto de equilibrio precisión-recall, promedio (Joachims, 1999)" />
        ) : (
          <Readout label={trans ? "Transducción" : "Inducción"} value={trans ? "ejemplos + casos → etiquetas" : "ejemplos → regla → casos"} />
        )
      }
      controls={
        !barras && step >= 1 ? (
          <>
            <Btn active={!trans} onClick={() => setTrans(false)}>
              Inducción
            </Btn>
            <Btn active={trans} onClick={() => setTrans(true)}>
              Transducción
            </Btn>
          </>
        ) : undefined
      }
    >
      <Canvas label={barras ? "Barras con el resultado de Joachims en Reuters" : "Diagrama de inducción y transducción"}>
        {(w, h) => {
          if (barras) {
            const top = 100;
            const bot = h - 40;
            const y = (v: number) => bot - (v / 70) * (bot - top);
            const bw = Math.min(110, w / 4);
            const xs = [w / 2 - bw - 16, w / 2 + 16];
            const vals = [48.4, 60.8];
            const cols = ["#0a0a0a", VIOLETA];
            const names = ["SVM común", "SVM transductivo"];
            return (
              <>
                <line x1={24} x2={w - 24} y1={bot} y2={bot} stroke="#c4c8ce" />
                {vals.map((v, k) => (
                  <g key={k}>
                    <rect x={xs[k]} y={y(v)} width={bw} height={bot - y(v)} rx={6} fill={cols[k]} opacity={k ? 0.85 : 0.75} />
                    <text x={xs[k] + bw / 2} y={y(v) - 8} textAnchor="middle" fontSize={16} fontWeight={700} fill={cols[k]}>
                      {fmt(v, 1)}
                    </text>
                    <text x={xs[k] + bw / 2} y={bot + 18} textAnchor="middle" fontSize={12.5} fill="#555">
                      {names[k]}
                    </text>
                  </g>
                ))}
              </>
            );
          }
          const box = (x: number, y: number, bw: number, t: string, c = "#0a0a0a", fill = "#fff") => (
            <g>
              <rect x={x - bw / 2} y={y - 20} width={bw} height={40} rx={10} fill={fill} stroke={c} strokeWidth={1.8} />
              <text x={x} y={y + 5} textAnchor="middle" fontSize={13} fontWeight={600} fill={c}>
                {t}
              </text>
            </g>
          );
          const bw = Math.min(150, w * 0.36);
          const cx = w / 2;
          const y1 = 130;
          const y2 = Math.min(h - 150, 240);
          const y3 = Math.min(h - 50, y2 + 110);
          const flecha = (x1: number, ya: number, x2: number, yb: number, c = "#555") => (
            <g>
              <line x1={x1} y1={ya} x2={x2} y2={yb} stroke={c} strokeWidth={2} markerEnd="url(#tsvm-fl)" />
            </g>
          );
          return (
            <>
              <defs>
                <marker id="tsvm-fl" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                  <path d="M0,0L10,5L0,10z" fill="#555" />
                </marker>
              </defs>
              {trans ? (
                <>
                  {box(cx - bw * 0.62, y1, bw, "4 noticias leídas", CYAN)}
                  {box(cx + bw * 0.62, y1, bw, "156 sin leer", "#6b7079")}
                  {flecha(cx - bw * 0.62, y1 + 20, cx - 10, y3 - 22)}
                  {flecha(cx + bw * 0.62, y1 + 20, cx + 10, y3 - 22)}
                  {box(cx, y3, bw * 1.3, "etiquetas para las 156", VIOLETA, "#f5f0ff")}
                </>
              ) : (
                <>
                  {box(cx, y1, bw, "4 noticias leídas", CYAN)}
                  {flecha(cx, y1 + 20, cx, y2 - 22)}
                  {box(cx, y2, bw * 1.3, "regla para cualquier noticia", "#0a0a0a", "#f4f5f7")}
                  {flecha(cx, y2 + 20, cx, y3 - 22)}
                  {box(cx, y3, bw, "las 156 sin leer", CORAL)}
                </>
              )}
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}

/* ═══════════════════════ 3. La calle que no pisa a nadie ═══════════════════════ */

const PESOS = [0, 0.001, 0.01, 0.03, 0.1, 0.3, 1];
const POR_PESO = PESOS.map((cu) => (cu === 0 ? SVM4 : (() => {
  const F = correr(E, cu);
  return F[F.length - 1].m;
})()));

export function EscenaCalle() {
  return (
    <Scene
      id="tsvm-calle"
      eyebrow="La teoría"
      title="Una calle que no pise a nadie"
      graphic={(step) => <CalleGraphic step={step} />}
      steps={[
        <>
          <p>Recordá qué minimiza una SVM común, con las n noticias etiquetadas:</p>
          <p className="ac-eq">½‖w‖² + C · Σ ξᵢ</p>
          <p>
            El primer término ensancha la calle; el segundo, ξᵢ (xi), es la multa de cada etiquetada que queda del lado
            equivocado o adentro de la calle. Acá {dentro(E, SVM4)} grises quedan adentro de la calle: a la SVM común no le
            importa.
          </p>
        </>,
        <>
          <p>El SVM transductivo le suma una multa por cada gris j que quede adentro de la calle, de cualquier lado:</p>
          <p className="ac-eq">+ C* · Σ max(0, 1 − |f(xⱼ)|)</p>
          <p>
            f(x) = w·x + b es el puntaje: vale ±1 en los bordes de la calle y 0 en la frontera. Como las grises no tienen
            etiqueta, no importa de qué lado caen; importa que no queden en el medio. Las grises con anillo son las que hoy
            pagan multa.
          </p>
        </>,
        <>
          <p>
            <span className="ac-try">Probá: subí el peso de las grises, C*</span>
            <br />
            Con C* = 0 es la SVM común. A medida que sube, la recta gira hasta meterse en el pasillo, la calle se angosta para
            no pisar a nadie y las grises con anillo desaparecen.
          </p>
        </>,
        <>
          <p>
            El problema: cada gris puede quedar de un lado o del otro, y con 156 grises hay 2¹⁵⁶ combinaciones de lados.
            La función a minimizar ya no es <Term k="convexo">convexa</Term>, tiene muchos valles, y probar todo es
            imposible. La siguiente escena muestra el atajo de Joachims.
          </p>
        </>,
      ]}
    />
  );
}

function CalleGraphic({ step }: { step: number }) {
  const [k, setK] = useStepOverride(step, step >= 3 ? PESOS.length - 1 : 0);
  const m = POR_PESO[k];
  const anillo = useMemo(() => (step >= 1 ? new Set(E.U.filter((i) => Math.abs(decision(m, E.X[i])) < 1)) : undefined), [m, step]);
  const multa = E.U.reduce((s, i) => s + Math.max(0, 1 - Math.abs(decision(m, E.X[i]))), 0);
  return (
    <Frame
      readout={
        <Readout
          label={`C* = ${fmt(PESOS[k], PESOS[k] < 0.01 && PESOS[k] > 0 ? 3 : 2)}${k === 0 ? " (SVM común)" : ""}`}
          value={`${anillo ? anillo.size : dentro(E, m)} grises en la calle`}
          sub={`multa de las grises ${fmt(multa, 1)} · acierta ${pct(acc(E, m))}`}
        />
      }
      controls={step >= 2 ? <Range label="C*" value={k} min={0} max={PESOS.length - 1} step={1} onChange={setK} format={(v) => fmt(PESOS[v], PESOS[v] < 0.01 && PESOS[v] > 0 ? 3 : 2)} /> : undefined}
    >
      <Canvas label="La calle de la SVM y las noticias sin etiqueta que quedan adentro, según el peso de las grises">
        {(w, h) => {
          const s = escalaIgual(w, h, XD, YD, MS);
          return (
            <>
              <Clip id="tsvm-calle-clip" s={s} />
              <rect x={s.L} y={s.T} width={w - s.L - s.R} height={h - s.T - s.B} fill="none" stroke="rgba(10,10,15,.1)" rx={6} />
              <Recta m={m} s={s} clip="tsvm-calle-clip" color={k === 0 ? "#0a0a0a" : VIOLETA} />
              <PuntosSemi pts={E.pts} s={s} lab={LAB4} semillas={E.setL} anillo={anillo} />
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}
