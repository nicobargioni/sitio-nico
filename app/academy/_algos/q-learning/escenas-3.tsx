"use client";

/** Dónde falla Q-Learning (la tabla que no entra) y el caso real: mi trabajo práctico con FrozenLake. */

import { useRef, useState } from "react";
import { Btn, CORAL, Canvas, Frame, INK, Readout, Scene, Term, fmt, useStepOverride } from "@/app/academy/_kit";
import { VERDE, useVisible } from "../_rl-comun/graficos";
import { Agente, evaluar } from "../_rl-comun/mundos";
import { useBucle } from "../_rl-comun/sim";
import { pct } from "./comun";
import { LAGO_RESB, OPTIMO_RESB, TP_EPISODIOS, TP_OPC, TP_PY } from "./datos";

/* ═══════════════════════ 7. La tabla que no entra ═══════════════════════ */

type Ej = { n: string; estados: string; acciones: number; log: number; nota: string };
const log10 = Math.log10;
const EJEMPLOS: Ej[] = [
  { n: "Lago 4 × 4", estados: "16", acciones: 4, log: log10(16 * 4), nota: "Entra en una servilleta." },
  { n: "Lago 8 × 8", estados: "64", acciones: 4, log: log10(64 * 4), nota: "Sigue siendo chico." },
  { n: "Taxi", estados: "500", acciones: 6, log: log10(500 * 6), nota: "El entorno de Gymnasium con un taxi que busca y deja pasajeros." },
  {
    n: "Brazo robot",
    estados: "100⁶ = 10¹²",
    acciones: 729,
    log: 12 + log10(729),
    nota: "6 articulaciones con 100 posiciones cada una, y cada una puede subir, bajar o quedarse (3⁶ = 729 acciones).",
  },
  {
    n: "Pantalla de Atari",
    estados: "128^(210·160)",
    acciones: 18,
    log: 210 * 160 * log10(128) + log10(18),
    nota: "Cada pantalla distinta es un estado: 210 × 160 píxeles con 128 colores posibles cada uno.",
  },
];
const TOPE = 20;

function grande(log: number) {
  if (log < 6) return fmt(Math.round(Math.pow(10, log)), 0);
  const e = Math.floor(log);
  return `${fmt(Math.pow(10, log - e), 1)} × 10^${e}`;
}
function memoria(log: number) {
  const b = log + log10(8);
  if (b < 3) return `${fmt(Math.pow(10, b), 0)} bytes`;
  if (b < 6) return `${fmt(Math.pow(10, b - 3), 0)} KB`;
  if (b < 9) return `${fmt(Math.pow(10, b - 6), 1)} MB`;
  if (b < 18) return `${fmt(Math.pow(10, b - 15), 1)} petabytes`;
  return "más bytes que átomos en el universo";
}

export function EscenaFalla() {
  return (
    <Scene
      id="falla"
      eyebrow="Dónde falla"
      title="La planilla que no entra en ninguna memoria"
      graphic={(step) => <FallaGraphic step={step} />}
      steps={[
        <>
          <p>
            La tabla necesita un casillero por cada estado y cada acción. En el lago son 64. Pero cada variable que
            agregás al estado multiplica la cuenta: es la <Term k="maldicion-dimensionalidad">maldición de la
            dimensionalidad</Term>.
          </p>
          <p>
            <span className="ac-try">Probá: tocá cada ejemplo</span>
            <br />
            Las barras están en escala de potencias de 10: cada raya es diez veces más que la anterior.
          </p>
        </>,
        <>
          <p>
            Y guardar la tabla no es lo peor. La prueba de Watkins y Dayan pide visitar cada casillero muchas veces. Un
            brazo robot con casi 10¹⁵ casilleros, a mil pruebas por segundo, tardaría más de 20 000 años en tocar cada uno una
            sola vez.
          </p>
          <p>
            Además, la tabla no generaliza: lo que aprendió en una casilla no le dice nada de la de al lado, aunque sean
            casi iguales.
          </p>
        </>,
        <>
          <p>
            La salida fue cambiar la tabla por una función que adivina el valor Q a partir del estado, y que aprende que
            dos pantallas parecidas valen parecido. En 2013 DeepMind usó una red neuronal: la{" "}
            <Term k="dqn">Deep Q-Network</Term>. La pantalla de Atari, que como tabla se sale de cualquier escala,
            pasó a ser la entrada de la red.
          </p>
          <p>La regla de corrección sigue siendo la de esta página. Eso queda para otra lección.</p>
        </>,
        <>
          <p>
            <strong>«Si tengo el mapa, ¿para qué Q-Learning?»</strong> No hace falta: con el mapa, iteración de valor
            llega a la respuesta sin jugar. Q-Learning sirve cuando las reglas no se conocen o son demasiado complicadas
            para escribirlas.
          </p>
          <p>
            <strong>«Cortar la partida a los 100 pasos, ¿es lo mismo que caer?»</strong> No. Si se cortó por tiempo, el
            futuro seguía existiendo: el objetivo tiene que seguir sumando γ · máx Q(s′). Tratarlo como un final (un{" "}
            <Term k="truncado">episodio truncado</Term> confundido con uno terminado) es un error común que ensucia la
            tabla.
          </p>
        </>,
      ]}
    />
  );
}

function FallaGraphic({ step }: { step: number }) {
  const [sel, setSel] = useStepOverride(step, step === 0 ? 2 : step === 1 ? 3 : step === 2 ? 4 : 0);
  const e = EJEMPLOS[sel];
  return (
    <Frame
      readout={
        <Readout
          label={e.n}
          value={`${grande(e.log)} casilleros`}
          sub={`${e.estados} estados × ${e.acciones} acciones · ${memoria(e.log)}`}
        />
      }
      controls={
        <>
          {EJEMPLOS.map((x, i) => (
            <Btn key={x.n} active={i === sel} onClick={() => setSel(i)}>
              {x.n}
            </Btn>
          ))}
        </>
      }
    >
      <Canvas label="Tamaño de la tabla Q en distintos problemas, en escala de potencias de diez">
        {(w, h) => {
          const L = Math.min(130, w * 0.32);
          const R = 18;
          const T = 96;
          const B = 58;
          const bh = Math.min(34, (h - T - B) / EJEMPLOS.length - 10);
          const x = (v: number) => L + (Math.min(v, TOPE) / TOPE) * (w - L - R);
          const gy = (i: number) => T + i * ((h - T - B) / EJEMPLOS.length);
          return (
            <g>
              {[0, 5, 10, 15, 20].map((t) => (
                <g key={t}>
                  <line x1={x(t)} x2={x(t)} y1={T - 8} y2={h - B + 4} stroke="rgba(10,10,15,.08)" />
                  <text x={x(t)} y={h - B + 20} textAnchor="middle" fontSize={11.5} fill="var(--muted)">
                    10^{t}
                  </text>
                </g>
              ))}
              <text x={L + (w - L - R) / 2} y={h - 12} textAnchor="middle" fontSize={12} fill="var(--muted)">
                casilleros de la tabla
              </text>
              {EJEMPLOS.map((ej, i) => {
                const on = i === sel;
                const y = gy(i);
                const sale = ej.log > TOPE;
                return (
                  <g key={ej.n} onClick={() => setSel(i)} style={{ cursor: "pointer" }}>
                    <title>{ej.nota}</title>
                    <text x={L - 8} y={y + bh / 2 + 4} textAnchor="end" fontSize={12} fontWeight={on ? 700 : 500} fill={on ? INK : "var(--muted)"}>
                      {ej.n}
                    </text>
                    <rect x={L} y={y} width={Math.max(2, x(ej.log) - L)} height={bh} rx={4} fill={sale ? CORAL : on ? "#059669" : "#9ccfbf"} />
                    {sale && (
                      <text x={w - R - 6} y={y + bh / 2 + 4} textAnchor="end" fontSize={11.5} fontWeight={700} fill="#fff">
                        se sale →
                      </text>
                    )}
                  </g>
                );
              })}
            </g>
          );
        }}
      </Canvas>
    </Frame>
  );
}

/* ═══════════════════════ 8. Caso real: mi trabajo práctico ═══════════════════════ */

const SEMILLAS = TP_PY.semillas;

export function EscenaCaso() {
  return (
    <Scene
      id="caso"
      eyebrow="Caso real"
      title="Mismo código, cinco semillas, cinco resultados"
      graphic={(step) => <CasoGraphic step={step} />}
      steps={[
        <>
          <p>
            En el trabajo práctico de refuerzo de Aprendizaje Automático 2, en el ISSD, entrené un agente Q-Learning en
            FrozenLake de Gymnasium, el lago de 4 × 4 con hielo resbaloso que usamos en toda esta página.
          </p>
          <p>
            La configuración: α = 0,1, γ = 0,95, ε arrancando en 1 y multiplicado por 0,9995 en cada partida hasta un
            piso de 0,05, y 30 000 partidas. Como referencia, un robot que se mueve al azar llega a la meta el{" "}
            {pct(TP_PY.azar)} de las veces.
          </p>
        </>,
        <>
          <p>
            Para esta página volví a correr ese código en Python con cinco <Term k="semilla">semillas</Term> distintas, y
            probé cada política en 1000 partidas sin explorar. Con la semilla 42, la que tenía el notebook, llega al{" "}
            {pct(TP_PY.exito[0])}. Con las otras cuatro: {TP_PY.exito.slice(1).map(pct).join(", ")}.
          </p>
          <p>
            Los puntos negros son esos resultados. Lo mejor posible, calculado con el mapa, ronda el {pct(TP_PY.optimo)}.
            Mismo código, misma configuración: de 7 % a 73 % según la suerte.
          </p>
        </>,
        <>
          <p>
            Las barras son la misma configuración corriendo ahora en tu navegador, con otro generador de azar: los números
            no coinciden uno a uno con los de Python, pero mirá cuánto se separan entre sí.
          </p>
          <p>
            <span className="ac-try">Probá: «Otras 5 semillas»</span>
            <br />
            Cada tanda son 150 000 partidas. Se entrenan sólo mientras el gráfico está en pantalla.
          </p>
        </>,
        <>
          <p>
            ¿Por qué tanto? El hielo hace que cada jugada a veces salga bien y a veces mal, y un α fijo de 0,1 sigue
            moviendo la tabla con cada resbalón hasta el último episodio. Cuando el entrenamiento se corta, la política
            queda donde la agarró el último vaivén.
          </p>
          <p>
            Lo que cambiaría hoy: bajar α con el tiempo, como pide la prueba de 1992, y reportar el promedio de varias
            semillas en lugar de una. Con una sola corrida no sabés si tenés un buen agente o un agente con suerte.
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
  const [res, setRes] = useState<number[]>([]);
  const [prog, setProg] = useState(0);
  const ag = useRef<Agente | null>(null);
  const semillas = SEMILLAS.map((s) => s + tanda * 1000);
  const corriendo = step >= 2 && res.length < 5;

  useBucle(visible && corriendo, () => {
    const i = res.length;
    if (!ag.current) ag.current = new Agente(LAGO_RESB, TP_OPC, semillas[i]);
    const a = ag.current;
    a.episodiosN(Math.min(2500, TP_EPISODIOS - a.episodios));
    setProg(a.episodios / TP_EPISODIOS);
    if (a.episodios >= TP_EPISODIOS) {
      const e = evaluar(LAGO_RESB, a.Q, 1000, 99 + i).exito;
      ag.current = null;
      setRes((r) => [...r, e]);
      setProg(0);
      return false;
    }
    return true;
  });

  const verPy = step >= 1;
  const verBarras = step >= 2;
  const min = res.length ? Math.min(...res) : 0;
  const max = res.length ? Math.max(...res) : 0;
  return (
    <div ref={stage} style={{ height: "100%" }}>
      <Frame
        readout={
          verBarras ? (
            <Readout
              label={res.length < 5 ? `Entrenando semilla ${res.length + 1} de 5 · ${pct(prog)}` : "En tu navegador, 5 semillas"}
              value={res.length ? `de ${pct(min)} a ${pct(max)}` : "…"}
              sub={`en Python: de ${pct(Math.min(...TP_PY.exito))} a ${pct(Math.max(...TP_PY.exito))}`}
            />
          ) : (
            <Readout label="FrozenLake 4 × 4, resbaloso" value={verPy ? `semilla 42: ${pct(TP_PY.exito[0])}` : `al azar: ${pct(TP_PY.azar)}`} sub="política probada en 1000 partidas" />
          )
        }
        controls={
          verBarras ? (
            <Btn
              solid
              disabled={corriendo}
              onClick={() => {
                ag.current = null;
                setRes([]);
                setTanda((t) => t + 1);
              }}
            >
              Otras 5 semillas
            </Btn>
          ) : undefined
        }
      >
        <Canvas label="Éxito de la política aprendida con cinco semillas distintas, comparado con el azar y con el óptimo">
          {(w, h) => {
            const L = 46;
            const R = 14;
            const T = 92;
            const B = 44;
            const y = (v: number) => h - B - v * (h - T - B);
            const cols = 6;
            const cw = (w - L - R) / cols;
            const cx = (i: number) => L + cw * (i + 0.5);
            const bw = Math.min(40, cw * 0.55);
            return (
              <g>
                {[0, 0.25, 0.5, 0.75, 1].map((t) => (
                  <g key={t}>
                    <line x1={L} x2={w - R} y1={y(t)} y2={y(t)} stroke="rgba(10,10,15,.08)" />
                    <text x={L - 6} y={y(t) + 4} textAnchor="end" fontSize={11.5} fill="var(--muted)">
                      {pct(t)}
                    </text>
                  </g>
                ))}
                <line x1={L} x2={w - R} y1={y(OPTIMO_RESB)} y2={y(OPTIMO_RESB)} stroke={VERDE} strokeDasharray="5 4" strokeWidth={1.5} />
                <text x={w - R - 2} y={y(OPTIMO_RESB) - 6} textAnchor="end" fontSize={11.5} fill={VERDE}>
                  lo mejor posible
                </text>
                <rect x={cx(0) - bw / 2} y={y(TP_PY.azar)} width={bw} height={Math.max(1, h - B - y(TP_PY.azar))} fill="#9aa0a8" />
                <text x={cx(0)} y={h - B + 17} textAnchor="middle" fontSize={11.5} fill="var(--muted)">
                  azar
                </text>
                {SEMILLAS.map((s, i) => {
                  const xi = cx(i + 1);
                  const b = res[i];
                  return (
                    <g key={s}>
                      {verBarras && b !== undefined && <rect x={xi - bw / 2} y={y(b)} width={bw} height={h - B - y(b)} rx={3} fill="#059669" opacity={0.85} />}
                      {verBarras && b === undefined && i === res.length && (
                        <rect x={xi - bw / 2} y={h - B - 4} width={bw * prog} height={4} fill="#059669" />
                      )}
                      {verPy && <circle cx={xi} cy={y(TP_PY.exito[i])} r={6} fill={INK} stroke="#fff" strokeWidth={2} />}
                      <text x={xi} y={h - B + 17} textAnchor="middle" fontSize={11.5} fill="var(--muted)">
                        {tanda === 0 ? `s${s}` : `s${semillas[i]}`}
                      </text>
                    </g>
                  );
                })}
                {verPy && (
                  <g>
                    <circle cx={L + 8} cy={h - 12} r={5} fill={INK} />
                    <text x={L + 18} y={h - 8} fontSize={11.5} fill="var(--muted)">
                      Python
                    </text>
                    {verBarras && (
                      <>
                        <rect x={L + 80} y={h - 17} width={10} height={10} fill="#059669" />
                        <text x={L + 96} y={h - 8} fontSize={11.5} fill="var(--muted)">
                          tu navegador
                        </text>
                      </>
                    )}
                    <text x={w - R} y={h - 8} textAnchor="end" fontSize={11.5} fill={CORAL}>
                      {tanda > 0 && verBarras ? "las barras usan otras semillas" : ""}
                    </text>
                  </g>
                )}
              </g>
            );
          }}
        </Canvas>
      </Frame>
    </div>
  );
}
