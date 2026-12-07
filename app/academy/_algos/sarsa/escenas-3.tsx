"use client";

/** Cuándo conviene cada uno, dónde falla SARSA y el caso real con CliffWalking de Gymnasium. */

import { useRef, useState } from "react";
import { Btn, Canvas, Frame, INK, Range, Readout, RetoBadge, Scene, Term, fmt, makeScale, Axes, useReto, useStepOverride, useStepReset } from "@/app/academy/_kit";
import { useVisible } from "../_rl-comun/graficos";
import { caminoCodicioso } from "../_rl-comun/mundos";
import { useBucle } from "../_rl-comun/sim";
import { COL_Q, COL_S, n1 } from "./comun";
import { BARRIDO, CLIFF, EPS_BARRIDO, PY, entrenarPar } from "./datos";

/* ═══════════════════════ 6. ¿Cuál uso? ═══════════════════════ */

const PREGUNTAS = [
  { k: "caro", t: "Equivocarse mientras aprende cuesta caro" },
  { k: "sigue", t: "Va a seguir explorando cuando lo uses" },
  { k: "ajeno", t: "Querés aprender de jugadas que hizo otro" },
] as const;
type Resp = { caro: boolean; sigue: boolean; ajeno: boolean };
const PRESET_R: Resp[] = [
  { caro: true, sigue: false, ajeno: false },
  { caro: false, sigue: false, ajeno: false },
  { caro: false, sigue: false, ajeno: true },
  { caro: true, sigue: true, ajeno: true },
];

function recomendar(r: Resp) {
  if (r.ajeno && (r.caro || r.sigue))
    return {
      a: "Q-Learning, con cuidado",
      c: COL_Q,
      d: "Sólo un método fuera de política puede aprender de jugadas ajenas. Pero si equivocarse es caro, entrená sobre esos datos o en simulación, y al usarlo en el mundo real bajá la exploración al mínimo.",
      ej: "Un sistema de recomendaciones que aprende de los registros de lo que mostró el sistema anterior.",
    };
  if (r.ajeno)
    return {
      a: "Q-Learning",
      c: COL_Q,
      d: "Aprende la mejor política aunque las jugadas las haya hecho otro, con otra regla. Es la base de la repetición de experiencias de la Deep Q-Network: guardar jugadas viejas y volver a aprender de ellas.",
      ej: "Aprender de partidas grabadas de otros jugadores.",
    };
  if (r.caro || r.sigue)
    return {
      a: "SARSA",
      c: COL_S,
      d: "Aprende contando sus propios errores, así que mientras aprende se mantiene lejos de lo que puede salir muy mal. Si en uso va a seguir explorando, además aprende la política que de verdad va a ejecutar.",
      ej: "Un robot físico que aprende a caminar al lado de una escalera; una estrategia que se prueba con plata real.",
    };
  return {
    a: "Q-Learning",
    c: COL_Q,
    d: "Si entrenás en una simulación donde caerse no cuesta nada, y después lo usás sin explorar, querés la mejor ruta posible. Las caídas del entrenamiento no importan.",
    ej: "Un agente que aprende un videojuego en un simulador antes de usarlo.",
  };
}

export function EscenaCuando() {
  return (
    <Scene
      id="cuando"
      eyebrow="En el mundo real"
      title="¿Robot de verdad o simulación?"
      graphic={(step) => <CuandoGraphic step={step} />}
      steps={[
        <>
          <p>
            Un robot de verdad que se cae del acantilado se rompe. Una estrategia que explora con plata real pierde plata
            real. Ahí las caídas del entrenamiento importan tanto como el resultado final, y SARSA, que las cuenta, es la
            opción prudente.
          </p>
          <p>
            <span className="ac-try">Probá: prendé y apagá las preguntas</span>
            <br />
            El gráfico te dice cuál conviene.
          </p>
        </>,
        <>
          <p>
            En una simulación caerse es gratis. Entrenás todo lo que quieras, y cuando lo uses vas a apagar la
            exploración. Ahí querés la ruta óptima, y la aprende Q-Learning.
          </p>
        </>,
        <>
          <p>
            Hay una tercera razón, y es la que hizo famoso a Q-Learning: como aprende <Term k="off-policy">fuera de
            política</Term>, puede aprender de jugadas que hizo otro, o de una memoria de jugadas propias viejas. SARSA no:
            necesita saber qué haría él en el paso siguiente.
          </p>
          <p>
            La Deep Q-Network de Atari se apoya en eso: guarda las jugadas y las vuelve a usar mezcladas, lo que se llama{" "}
            <Term k="repeticion-de-experiencias">repetición de experiencias</Term>.
          </p>
        </>,
        <>
          <p>
            Y cuando las razones chocan, como en un sistema real que aprende de registros viejos pero donde equivocarse
            cuesta, se mezclan: se entrena fuera de línea con Q-Learning y se explora poco y con cuidado al usarlo.
          </p>
          <p>
            Hay una variante intermedia, <Term k="expected-sarsa">Expected SARSA</Term>, que en lugar de sortear a′ usa el
            promedio de lo que podría hacer. Es más estable que SARSA y puede funcionar de las dos maneras.
          </p>
        </>,
      ]}
    />
  );
}

function CuandoGraphic({ step }: { step: number }) {
  const [r, setR] = useStepOverride<Resp>(step, PRESET_R[step] ?? PRESET_R[0]);
  const rec = recomendar(r);
  return (
    <Frame
      controls={
        <>
          {PREGUNTAS.map((p) => (
            <Btn key={p.k} active={r[p.k]} onClick={() => setR({ ...r, [p.k]: !r[p.k] })}>
              {r[p.k] ? "✓ " : ""}
              {p.t}
            </Btn>
          ))}
        </>
      }
    >
      <div style={{ position: "absolute", inset: 0, padding: 16, display: "flex", flexDirection: "column", gap: 12, overflow: "auto" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          {PREGUNTAS.map((p) => (
            <div key={p.k} style={{ display: "flex", gap: 8, alignItems: "center", fontSize: 14, color: r[p.k] ? "var(--fg)" : "var(--muted)" }}>
              <span
                aria-hidden
                style={{
                  width: 20,
                  height: 20,
                  borderRadius: 6,
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  background: r[p.k] ? INK : "#fff",
                  color: "#fff",
                  border: "1px solid var(--border-strong)",
                  fontSize: 12,
                  flexShrink: 0,
                }}
              >
                {r[p.k] ? "✓" : ""}
              </span>
              {p.t}
            </div>
          ))}
        </div>
        <div aria-live="polite" style={{ background: "#fff", border: `2px solid ${rec.c}`, borderRadius: 14, padding: "14px 16px" }}>
          <div style={{ font: "600 12px var(--font-geist-mono),monospace", color: "var(--muted)", letterSpacing: ".06em" }}>CONVIENE</div>
          <div style={{ font: "700 24px/1.15 var(--font-space-grotesk),sans-serif", color: rec.c, margin: "4px 0 8px" }}>{rec.a}</div>
          <div style={{ fontSize: 14.5, lineHeight: 1.5, color: "rgba(10,10,10,.85)" }}>{rec.d}</div>
          <div style={{ fontSize: 13.5, lineHeight: 1.45, color: "var(--muted)", marginTop: 8 }}>Ejemplo: {rec.ej}</div>
        </div>
      </div>
    </Frame>
  );
}

/* ═══════════════════════ 7. Dónde falla ═══════════════════════ */

export function EscenaFalla() {
  return (
    <Scene
      id="falla"
      eyebrow="Dónde falla"
      title="Prudente no es lo mismo que mejor"
      graphic={(step) => <BarridoGraphic step={step} />}
      steps={[
        <>
          <p>
            Para ver cuánto depende todo de ε, entrené los dos con siete valores distintos, tres semillas cada uno, 500
            episodios. El gráfico muestra la recompensa promedio de los últimos 100 episodios de entrenamiento.
          </p>
          <p>
            Con ε = 0 los dos dan {n1(BARRIDO[0].q)}: aprenden la ruta óptima y la caminan sin caerse. La ventaja de SARSA
            existe sólo porque explora.
          </p>
        </>,
        <>
          <p>
            A medida que sube ε, Q-Learning se desploma: con ε = 0,3 promedia {n1(BARRIDO[6].q)} contra{" "}
            {n1(BARRIDO[6].s)} de SARSA.
          </p>
          <p>
            <span className="ac-try">Probá: buscá una ventaja de 100 puntos</span>
            <br />
            Mové ε y mirá la diferencia arriba.
          </p>
        </>,
        <>
          <p>
            Pero mirá el otro lado. <span className="ac-try">Probá: «Largo de la ruta»</span>
          </p>
          <p>
            Con cualquier ε mayor que 0, la ruta de SARSA mide unos {fmt(BARRIDO[2].largoS, 0)} pasos contra los 13 de la
            óptima, aunque explore muy poco. Si después lo usás sin explorar, pagás esos pasos de más para siempre: SARSA
            se cuidó de un riesgo que ya no existe.
          </p>
        </>,
        <>
          <p>
            <strong>«¿Entonces SARSA es más seguro?»</strong> Es más seguro <em>mientras explora</em>, y sólo si en el
            problema hay caídas caras. Sin acantilado, los dos aprenden casi lo mismo.
          </p>
          <p>
            <strong>«¿Y la tabla gigante?»</strong> SARSA tiene el mismo límite que Q-Learning: una fila por estado. Y como
            es <Term k="on-policy">sobre la política</Term>, tampoco puede reciclar jugadas viejas hechas con otra política.
          </p>
        </>,
      ]}
    />
  );
}

function BarridoGraphic({ step }: { step: number }) {
  const [i, setI] = useStepOverride(step, step === 0 ? 0 : step === 1 ? 4 : 2);
  const [modo, setModo] = useState<"r" | "l">("r");
  const [done, mark] = useReto("ventaja-100");
  useStepReset(step, (s) => setModo(s === 2 ? "l" : "r"));
  const b = BARRIDO[i];
  const gap = b.s - b.q;
  return (
    <Frame
      readout={
        modo === "r" ? (
          <Readout label={`ε = ${fmt(b.eps, 2)} · media de 3 semillas`} value={`Q-L ${n1(b.q)} · SARSA ${n1(b.s)}`} sub={`ventaja de SARSA: ${n1(gap)} puntos por episodio`} />
        ) : (
          <Readout label={`ε = ${fmt(b.eps, 2)} · ruta sin explorar`} value={`Q-L 13 · SARSA ${Number.isFinite(b.largoS) ? fmt(b.largoS, 0) : "—"} pasos`} sub="lo que caminás para siempre si dejás de explorar" />
        )
      }
      controls={
        <>
          <Range
            label="ε"
            value={i}
            min={0}
            max={EPS_BARRIDO.length - 1}
            step={1}
            onChange={(v) => {
              setI(v);
              if (BARRIDO[v].s - BARRIDO[v].q >= 100) mark();
            }}
            format={(v) => fmt(EPS_BARRIDO[v], 2)}
          />
          <Btn active={modo === "r"} onClick={() => setModo("r")}>
            Recompensa
          </Btn>
          <Btn active={modo === "l"} onClick={() => setModo("l")}>
            Largo de la ruta
          </Btn>
          {step === 1 && <RetoBadge done={done}>ventaja de 100 puntos</RetoBadge>}
        </>
      }
    >
      <Canvas label="Recompensa de entrenamiento o largo de la ruta de Q-Learning y SARSA según ε">
        {(w, h) => {
          const dom: [number, number] = modo === "r" ? [-200, 0] : [0, 20];
          const s = makeScale(w, h, [0, 0.3], dom, { L: 52, R: 16, T: 104, B: 42 });
          const yq = (x: (typeof BARRIDO)[number]) => (modo === "r" ? x.q : 13);
          const ys = (x: (typeof BARRIDO)[number]) => (modo === "r" ? x.s : x.largoS);
          const pts = (f: (x: (typeof BARRIDO)[number]) => number) =>
            BARRIDO.filter((x) => Number.isFinite(f(x)))
              .map((x) => `${s.sx(x.eps)},${s.sy(Math.max(dom[0], f(x)))}`)
              .join(" ");
          return (
            <>
              <Axes
                s={s}
                xt={[0, 0.1, 0.2, 0.3]}
                yt={modo === "r" ? [-200, -150, -100, -50, 0] : [0, 5, 10, 15, 20]}
                xf={(v) => fmt(v, 1)}
                xl="ε (cuánto explora)"
                yl={modo === "r" ? "recompensa por episodio" : "pasos de la ruta"}
              />
              <line x1={s.sx(b.eps)} x2={s.sx(b.eps)} y1={s.T} y2={h - s.B} stroke="rgba(10,10,15,.3)" strokeDasharray="4 4" />
              <polyline points={pts(yq)} fill="none" stroke={COL_Q} strokeWidth={2.5} />
              <polyline points={pts(ys)} fill="none" stroke={COL_S} strokeWidth={2.5} />
              {BARRIDO.map((x) => (
                <g key={x.eps}>
                  <circle cx={s.sx(x.eps)} cy={s.sy(Math.max(dom[0], yq(x)))} r={x === b ? 6 : 3.5} fill={COL_Q} stroke="#fff" strokeWidth={1.5} />
                  {Number.isFinite(ys(x)) && <circle cx={s.sx(x.eps)} cy={s.sy(Math.max(dom[0], ys(x)))} r={x === b ? 6 : 3.5} fill={COL_S} stroke="#fff" strokeWidth={1.5} />}
                </g>
              ))}
              <text x={w - 18} y={s.T - 14} textAnchor="end" fontSize={12} fontWeight={700} fill={COL_S}>
                SARSA
              </text>
              <text x={w - 18} y={s.T + 2} textAnchor="end" fontSize={12} fontWeight={700} fill={COL_Q}>
                Q-Learning
              </text>
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}

/* ═══════════════════════ 8. Caso real: CliffWalking de Gymnasium ═══════════════════════ */

const N_SEM = 10;
type Fila = { q: number; s: number; cq: number; cs: number; kq: number; ks: number };

export function EscenaCaso() {
  return (
    <Scene
      id="caso"
      eyebrow="Caso real"
      title="El acantilado de Gymnasium, diez veces"
      graphic={(step) => <CasoGraphic step={step} />}
      steps={[
        <>
          <p>
            El acantilado de esta página existe tal cual en <Term k="gymnasium">Gymnasium</Term>: se llama
            CliffWalking-v1, tiene las mismas 4 × 12 casillas, −1 por paso y −100 con vuelta al inicio si caés.
          </p>
          <p>
            Lo corrí en Python con numpy, diez <Term k="semilla">semillas</Term>, 500 episodios cada una, ε = 0,1, α = 0,5
            y γ = 1. Los puntos negros son esos resultados.
          </p>
        </>,
        <>
          <p>
            En los últimos 100 episodios, Q-Learning promedió {n1(PY.q.media)} puntos y SARSA {n1(PY.s.media)}. En 500
            episodios, Q-Learning se cayó en promedio {fmt(PY.q.caidas, 0)} veces y SARSA {fmt(PY.s.caidas, 0)}: más de tres
            veces menos.
          </p>
          <p>
            Las barras son lo mismo corriendo en tu navegador, con otro generador de azar.{" "}
            <span className="ac-try">Probá: «Otras 10 semillas»</span>
          </p>
        </>,
        <>
          <p>
            La ruta sin explorar: Q-Learning aprendió la de 13 pasos en las diez semillas. SARSA aprendió rutas de 17 a 19
            pasos en ocho.
          </p>
          <p>
            En las otras dos, la política de SARSA sin explorar daba vueltas en la fila de arriba y nunca llegaba. Aprendió
            a moverse <em>con</em> exploración, y sin ese empujón al azar se trababa. Moraleja: evaluá al agente tal como lo
            vas a usar.
          </p>
        </>,
      ]}
    />
  );
}

function CasoGraphic({ step }: { step: number }) {
  const stage = useRef<HTMLDivElement>(null);
  const visible = useVisible(stage);
  const [tanda, setTanda] = useState(0);
  const [filas, setFilas] = useState<Fila[]>([]);
  const corriendo = step >= 1 && filas.length < N_SEM;

  useBucle(visible && corriendo, () => {
    const sd = 500 + tanda * 100 + filas.length;
    const p = entrenarPar(0.1, sd);
    const m = (v: number[]) => v.slice(-100).reduce((a, b) => a + b, 0) / 100;
    const ok = (c: number[]) => (CLIFF.celdas[c[c.length - 1]] === "G" ? c.length - 1 : NaN);
    const f: Fila = { q: m(p.q.hist), s: m(p.s.hist), cq: ok(caminoCodicioso(CLIFF, p.q.Q)), cs: ok(caminoCodicioso(CLIFF, p.s.Q)), kq: p.q.caidas, ks: p.s.caidas };
    setFilas((x) => [...x, f]);
    return filas.length + 1 < N_SEM;
  });

  const avg = (v: number[]) => (v.length ? v.reduce((a, b) => a + b, 0) / v.length : NaN);
  const verBarras = step >= 1;
  const mq = avg(filas.map((f) => f.q));
  const ms = avg(filas.map((f) => f.s));
  const caiQ = avg(filas.map((f) => f.kq));
  const caiS = avg(filas.map((f) => f.ks));
  const llegaS = filas.filter((f) => Number.isFinite(f.cs)).length;
  return (
    <div ref={stage} style={{ height: "100%" }}>
      <Frame
        readout={
          verBarras && filas.length ? (
            <Readout
              label={`Tu navegador · ${filas.length} de ${N_SEM} semillas`}
              value={`Q-L ${n1(mq)} · SARSA ${n1(ms)}`}
              sub={`caídas: ${fmt(caiQ, 0)} contra ${fmt(caiS, 0)} · SARSA llega sin explorar en ${llegaS} de ${filas.length}`}
            />
          ) : (
            <Readout label="CliffWalking-v1 · Python, 10 semillas" value={`Q-L ${n1(PY.q.media)} · SARSA ${n1(PY.s.media)}`} sub="recompensa media de los últimos 100 episodios" />
          )
        }
        controls={
          verBarras ? (
            <Btn
              solid
              disabled={corriendo}
              onClick={() => {
                setFilas([]);
                setTanda((t) => t + 1);
              }}
            >
              Otras 10 semillas
            </Btn>
          ) : undefined
        }
      >
        <Canvas label="Recompensa media y caídas de Q-Learning y SARSA en CliffWalking, en Python y en el navegador">
          {(w, h) => {
            const T = 92;
            const B = 46;
            const half = (w - 24) / 2;
            const panel = (x0: number, titulo: string, dom: number, vq: number, vs: number, pq: number, ps: number, neg: boolean) => {
              const y = (v: number) => T + 18 + (Math.min(dom, Math.abs(v)) / dom) * (h - T - B - 18);
              const base = T + 18;
              const bw = Math.min(46, half * 0.26);
              const xq = x0 + half * 0.3;
              const xs = x0 + half * 0.7;
              return (
                <g>
                  <text x={x0 + half / 2} y={T + 6} textAnchor="middle" fontSize={12} fontWeight={600} fill="var(--muted)">
                    {titulo}
                  </text>
                  <line x1={x0 + 6} x2={x0 + half - 6} y1={base} y2={base} stroke="rgba(10,10,15,.3)" />
                  {verBarras && Number.isFinite(vq) && <rect x={xq - bw / 2} y={base} width={bw} height={y(vq) - base} rx={3} fill={COL_Q} opacity={0.85} />}
                  {verBarras && Number.isFinite(vs) && <rect x={xs - bw / 2} y={base} width={bw} height={y(vs) - base} rx={3} fill={COL_S} opacity={0.85} />}
                  <circle cx={xq} cy={y(pq)} r={6} fill={INK} stroke="#fff" strokeWidth={2} />
                  <circle cx={xs} cy={y(ps)} r={6} fill={INK} stroke="#fff" strokeWidth={2} />
                  <text x={xq} y={h - B + 18} textAnchor="middle" fontSize={12} fontWeight={700} fill={COL_Q}>
                    Q-L
                  </text>
                  <text x={xs} y={h - B + 18} textAnchor="middle" fontSize={12} fontWeight={700} fill={COL_S}>
                    SARSA
                  </text>
                  <text x={xq + 9} y={y(pq) + 4} fontSize={11.5} fill={INK}>
                    {neg ? n1(pq) : fmt(pq, 0)}
                  </text>
                  <text x={xs + 9} y={y(ps) + 4} fontSize={11.5} fill={INK}>
                    {neg ? n1(ps) : fmt(ps, 0)}
                  </text>
                </g>
              );
            };
            return (
              <>
                {panel(8, "recompensa media (hacia abajo)", 60, mq, ms, PY.q.media, PY.s.media, true)}
                {panel(16 + half, "caídas en 500 episodios", 200, caiQ, caiS, PY.q.caidas, PY.s.caidas, false)}
                <circle cx={14} cy={h - 12} r={5} fill={INK} />
                <text x={24} y={h - 8} fontSize={11.5} fill="var(--muted)">
                  Python {verBarras ? "· barras: tu navegador" : ""}
                </text>
              </>
            );
          }}
        </Canvas>
      </Frame>
    </div>
  );
}
