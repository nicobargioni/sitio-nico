"use client";

import { useEffect, useMemo, useState } from "react";
import { Btn, Canvas, Frame, Range, Readout, RetoBadge, Scene, Term, fmt, rng, useReto, useStepOverride, useStepReset } from "@/app/academy/_kit";
import { COLOR, Clip, Digito, MS, PuntosSemi, Recta, escalaIgual, pct } from "../_semi-comun/dibujo";
import { DIG_X, DIG_Y } from "../_semi-comun/math";
import { BOX, E, acc, correr, digitos } from "./datos";
import { LAB4, VIOLETA } from "./escenas-1";

const XD: [number, number] = [BOX[0], BOX[1]];
const YD: [number, number] = [BOX[2], BOX[3]];

/* ═══════════════════════ 6. Dónde falla ═══════════════════════ */

const FRACS = [0.2, 0.3, 0.4, 0.45, 0.5, 0.55, 0.6, 0.7, 0.8];
const cacheFrac = new Map<number, ReturnType<typeof correr>[number]["m"]>();
function porFrac(f: number) {
  let m = cacheFrac.get(f);
  if (!m) {
    const F = correr(E, 1, f);
    m = F[F.length - 1].m;
    cacheFrac.set(f, m);
  }
  return m;
}

export function EscenaFalla() {
  const m3 = porFrac(0.3);
  return (
    <Scene
      id="tsvm-falla"
      eyebrow="Dónde falla"
      title="Si le decís mal la proporción, te obedece"
      graphic={(step) => <FallaGraphic step={step} />}
      steps={[
        <>
          <p>
            El método necesita saber qué proporción de las grises es de cada clase, y por defecto usa la de las leídas. Con 4
            noticias, esa proporción es casi un sorteo.
          </p>
          <p>
            Si le decís que 30 % son de deportes cuando en realidad es la mitad, mete la frontera adentro de la nube cian para
            cumplir. Acierta {pct(acc(E, m3))}.
          </p>
        </>,
        <>
          <p>
            <span className="ac-try">Probá: mové la proporción</span>
            <br />
            Sólo entre 45 % y 55 % la recta queda en el pasillo. Fuera de ese rango, el método prefiere romper una nube antes
            que desobedecer.
          </p>
        </>,
        <>
          <p>Las dudas que seguramente tenés:</p>
          <p>
            <strong>«¿Por qué scikit-learn no lo trae?»</strong> No hay una clase de SVM transductivo en scikit-learn. Al no
            ser convexo, cada implementación da resultados distintos según cómo arranca. El código del final arma la versión
            de Joachims en 30 líneas, sobre <code>SVC</code> con pesos por muestra.
          </p>
          <p>
            <strong>«¿Es lento?»</strong> Cada intercambio reentrena la SVM entera, y puede haber cientos. Con miles de puntos
            se nota.
          </p>
          <p>
            <strong>«¿Y con fronteras curvas?»</strong> Funciona igual con un <Term k="kernel">kernel</Term>, como en la SVM
            común: la idea de no cortar zonas densas no depende de que la frontera sea recta.
          </p>
        </>,
      ]}
    />
  );
}

function FallaGraphic({ step }: { step: number }) {
  const [k, setK] = useStepOverride(step, 1);
  const f = FRACS[k];
  const m = porFrac(f);
  const [done, mark] = useReto("proporcion");
  const a = acc(E, m);
  useEffect(() => {
    if (step >= 1 && f !== 0.5 && a >= 0.97 && !done) mark();
  }, [step, f, a, done, mark]);
  return (
    <Frame
      readout={<Readout label={`Le decís: ${fmt(f * 100, 0)} % son de deportes`} value={`acierta ${pct(a)}`} sub="en realidad es 50 %" />}
      controls={
        step >= 1 ? (
          <>
            <Range label="Proporción cian" value={k} min={0} max={FRACS.length - 1} step={1} onChange={setK} format={(v) => `${fmt(FRACS[v] * 100, 0)} %`} />
            <RetoBadge done={done}>97 % con una proporción distinta de 50 %</RetoBadge>
          </>
        ) : undefined
      }
    >
      <Canvas label="Recta del SVM transductivo según la proporción de clases que se le indica">
        {(w, h) => {
          const s = escalaIgual(w, h, XD, YD, MS);
          return (
            <>
              <Clip id="tsvm-falla-clip" s={s} />
              <rect x={s.L} y={s.T} width={w - s.L - s.R} height={h - s.T - s.B} fill="none" stroke="rgba(10,10,15,.1)" rx={6} />
              <Recta m={m} s={s} clip="tsvm-falla-clip" color={VIOLETA} />
              <PuntosSemi pts={E.pts} s={s} lab={LAB4} semillas={E.setL} r={4} />
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}

/* ═══════════════════════ 7. Caso real: dígitos ═══════════════════════ */

type Par = [number, number];
const PARES: Par[] = [
  [3, 8],
  [1, 8],
];
/** Para cada par, un ejemplo de cada dígito (para dibujar en el rótulo). */
const EJEMPLO = (d: number) => DIG_Y.findIndex((v) => v === d);

export function EscenaCaso() {
  const r1 = digitos(3, 8, 1);
  const r4 = digitos(3, 8, 4);
  const q1 = digitos(1, 8, 1);
  return (
    <Scene
      id="tsvm-caso"
      eyebrow="Caso real · dígitos de scikit-learn"
      title="Distinguir un 3 de un 8 con dos ejemplos"
      graphic={(step) => <CasoGraphic step={step} />}
      steps={[
        <>
          <p>
            De los 600 dígitos de <code>load_digits</code> que usamos en las otras dos lecciones, tomamos los 3 y los 8: 120
            imágenes de 64 grises. Etiquetamos uno de cada uno.
          </p>
          <p>
            Cada punto de la franja de arriba es una imagen sin etiqueta, ubicada según el puntaje f(x) de una SVM común
            entrenada con esas 2. A la derecha de la línea dice 3; a la izquierda, 8. El color es el dígito verdadero: los que
            tienen anillo están del lado equivocado. Acierta {pct(r1.acc0)}.
          </p>
        </>,
        <>
          <p>
            La franja de abajo es el SVM transductivo con las mismas 2 etiquetas: {pct(r1.acc1)}. Mirá el medio: quedó un hueco
            alrededor de la línea. Las imágenes se apartaron de la frontera, que es justo lo que pide el método.
          </p>
        </>,
        <>
          <p>
            <span className="ac-try">Probá: mové las etiquetas por dígito y cambiá de par</span>
            <br />
            Con 4 etiquetas por dígito la SVM común ya llega a {pct(r4.acc0)} y el transductivo queda en {pct(r4.acc1)}: con
            suficientes etiquetas la ventaja desaparece.
          </p>
          <p>
            Con 1 contra 8, el transductivo empeora: de {pct(q1.acc0)} a {pct(q1.acc1)}. Unos y ochos se confunden seguido en este dataset (es la confusión más común del ejemplo oficial de
            scikit-learn), no queda un hueco limpio entre los dos y el supuesto de baja densidad no se cumple.
          </p>
        </>,
      ]}
    />
  );
}

function CasoGraphic({ step }: { step: number }) {
  const [pc, setPc] = useStepOverride(step, 1);
  const [par, setPar] = useState(0);
  useStepReset(step, (s) => s < 2 && setPar(0));
  const [a, b] = PARES[par];
  const r = digitos(a, b, pc);
  const jit = useMemo(() => {
    const g = rng(5);
    return r.yu.map(() => g.next());
  }, [r]);
  return (
    <Frame
      readout={<Readout label={`${a} contra ${b} · ${pc} etiqueta${pc > 1 ? "s" : ""} por dígito`} value={`${pct(r.acc0)} → ${pct(r.acc1)}`} sub="SVM común → SVM transductivo" />}
      controls={
        step >= 2 ? (
          <>
            {PARES.map(([x, y], k) => (
              <Btn key={k} active={par === k} onClick={() => setPar(k)}>
                {x} contra {y}
              </Btn>
            ))}
            <Range label="Etiquetas por dígito" value={pc} min={1} max={4} step={1} onChange={setPc} format={(v) => fmt(v, 0)} />
          </>
        ) : undefined
      }
    >
      <Canvas label="Puntaje de cada imagen sin etiqueta según la SVM común y la transductiva, coloreado por el dígito verdadero">
        {(w, h) => {
          const L = 16;
          const R = 16;
          const top = MS.T + 8;
          const alto = (h - top - 46) / 2;
          const X = (v: number) => L + ((Math.max(-3, Math.min(3, v)) + 3) / 6) * (w - L - R);
          const fila = (f: number[], y0: number, titulo: string, col: string, on: boolean) => (
            <g opacity={on ? 1 : 0.15}>
              <text x={L} y={y0 + 13} fontSize={12} fontWeight={600} fill={col}>
                {titulo}
              </text>
              <rect x={L} y={y0 + 20} width={w - L - R} height={alto - 28} rx={6} fill="rgba(10,10,15,.03)" />
              <rect x={X(-1)} y={y0 + 20} width={X(1) - X(-1)} height={alto - 28} fill={col === VIOLETA ? "rgba(124,58,237,.07)" : "rgba(10,10,15,.06)"} />
              <line x1={X(0)} x2={X(0)} y1={y0 + 18} y2={y0 + alto - 6} stroke={col} strokeWidth={2} />
              {f.map((v, j) => {
                const x = X(v);
                const y = y0 + 26 + jit[j] * (alto - 40);
                const mal = (v > 0 ? 1 : 0) !== r.yu[j];
                return (
                  <g key={j}>
                    {mal && <circle cx={x} cy={y} r={7} fill="none" stroke="#0a0a0a" strokeWidth={1.6} />}
                    <circle cx={x} cy={y} r={3.8} fill={COLOR[r.yu[j]]} stroke="#fff" strokeWidth={0.8} />
                  </g>
                );
              })}
            </g>
          );
          const lado = 26;
          return (
            <>
              {fila(r.f0, top, "SVM común", "#0a0a0a", true)}
              {fila(r.f1, top + alto, "SVM transductivo", VIOLETA, step >= 1)}
              <g>
                <Digito px={DIG_X[EJEMPLO(b)]} x={L} y={h - lado - 10} lado={lado} borde={COLOR[0]} />
                <text x={L + lado + 6} y={h - 18} fontSize={12} fill="#555">
                  ← dice {b}
                </text>
                <Digito px={DIG_X[EJEMPLO(a)]} x={w - R - lado} y={h - lado - 10} lado={lado} borde={COLOR[1]} />
                <text x={w - R - lado - 6} y={h - 18} textAnchor="end" fontSize={12} fill="#555">
                  dice {a} →
                </text>
                <text x={w / 2} y={h - 18} textAnchor="middle" fontSize={11.5} fill="#8a8f98">
                  puntaje f(x)
                </text>
              </g>
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}
