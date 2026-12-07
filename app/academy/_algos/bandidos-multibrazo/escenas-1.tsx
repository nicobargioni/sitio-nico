"use client";

import { useEffect, useMemo, useState } from "react";
import { Btn, CORAL, CYAN, Canvas, Frame, Layer, Readout, RetoBadge, Scene, Term, fmt, rng, useReto, useStepReset } from "@/app/academy/_kit";
import { Maquinas, completarPartida, reiniciarPartida, tirar, usePartida } from "./comun";
import { BUDGET, NAMES, PROBS, P_STAR, aplicar, elegir, estadoInicial, type Estado } from "./math";

/* ═══════════════════════ 1. Cinco máquinas, cien fichas ═══════════════════════ */

export function EscenaIntro() {
  return (
    <Scene
      id="jugar"
      eyebrow="Empecemos por vos"
      title="Cinco máquinas y cien fichas"
      graphic={(step) => <JugarGraphic step={step} />}
      steps={[
        <>
          <p>
            Entrás a un bar con cinco tragamonedas, de la A a la E. Cada una paga un premio con una probabilidad
            distinta, fija, que nadie te dice. Tenés 100 fichas y querés salir con la mayor cantidad de premios.
          </p>
          <p>
            <span className="ac-try">Probá: tocá una máquina para tirar</span>
            <br />
            Cada toque gasta una ficha. Abajo de cada máquina ves cuántas veces pagó sobre cuántas la jugaste.
          </p>
        </>,
        <>
          <p>
            Después de unas tiradas aparece la tensión: una máquina viene pagando bien. ¿Te quedás con ella o probás
            las otras, por si alguna paga más?
          </p>
          <p>
            Si probás mucho, gastás fichas en máquinas malas. Si probás poco, quizás nunca descubras la buena. Seguí
            jugando hasta gastar las 100, o tocá «Jugar las que faltan» para repartirlas parejo.
          </p>
        </>,
        <>
          <p>
            Ahora te muestro la verdad: las rayas coral son las probabilidades reales. La mejor era la{" "}
            <strong>{NAMES[3]}</strong>, con 60 %.
          </p>
          <p>
            Jugando siempre la D habrías esperado 60 premios. La diferencia entre eso y lo que esperabas con tus
            elecciones se llama <Term k="arrepentimiento">arrepentimiento</Term> (en inglés, <em>regret</em>): el
            precio de no saber.
          </p>
        </>,
        <>
          <p>
            Este dilema aparece cada vez que tenés que decidir muchas veces entre opciones que no conocés bien: qué
            titular mostrar en la portada, qué anuncio, qué precio, qué tratamiento. En la jerga se llama el problema
            del <Term k="bandido-multibrazo">bandido multibrazo</Term>.
          </p>
          <p>
            La pregunta de esta lección es la tuya de recién: <strong>¿pruebo algo nuevo o voy a lo seguro?</strong>{" "}
            Al final vas a enfrentar tu partida contra tres algoritmos que resuelven ese dilema con números.
          </p>
        </>,
      ]}
    />
  );
}

function JugarGraphic({ step }: { step: number }) {
  const p = usePartida();
  const usadas = p.seq.length;
  const premios = p.s.reduce((a, b) => a + b, 0);
  const esperado = p.seq.reduce((a, i) => a + PROBS[i], 0);
  const reveal = step >= 2;
  const ultima = usadas ? p.seq[usadas - 1] : -1;
  const [done, mark] = useReto("cien-fichas");
  useEffect(() => {
    if (usadas >= BUDGET && p.regret < 8) mark();
  }, [usadas, p.regret, mark]);
  return (
    <Frame
      readout={
        <Readout
          label={reveal ? "Tu arrepentimiento" : `Fichas usadas: ${usadas} de ${BUDGET}`}
          value={reveal ? `${fmt(p.regret, 1)} premios` : `${premios} premios`}
          sub={
            reveal
              ? usadas
                ? `esperabas ${fmt(esperado, 1)} con tus ${usadas} tiradas; con la D, ${fmt(P_STAR * usadas, 1)}`
                : "todavía no jugaste: subí y tocá las máquinas"
              : usadas >= BUDGET
                ? "se terminaron las fichas"
                : "tocá una máquina"
          }
        />
      }
      controls={
        <>
          <Btn onClick={completarPartida} disabled={usadas >= BUDGET}>
            Jugar las que faltan
          </Btn>
          <Btn onClick={reiniciarPartida} disabled={!usadas}>
            Empezar de nuevo
          </Btn>
          {step >= 1 && <RetoBadge done={done}>100 fichas perdiendo menos de 8</RetoBadge>}
        </>
      }
    >
      <Canvas label="Cinco tragamonedas: tocá una para tirar; debajo, cuántos premios dio cada una">
        {(w, h) => <Maquinas w={w} h={h} top={86} n={p.n} s={p.s} ultima={ultima} ultimoPremio={p.ultimo} reveal={reveal} onTirar={usadas < BUDGET ? tirar : undefined} />}
      </Canvas>
    </Frame>
  );
}

/* ═══════════════════════ 2. Qué cambia ═══════════════════════ */

const FILAS_SUP = [
  [22, 31],
  [27, 58],
  [30, 71],
  [33, 84],
];
const FILAS_NOSUP = [
  [1.2, 3.1, 0],
  [1.0, 2.8, 0],
  [4.1, 0.9, 1],
  [3.8, 1.2, 1],
];

export function EscenaCambia() {
  return (
    <Scene
      id="que-cambia"
      eyebrow="Un paradigma nuevo"
      title="Nadie te da la tabla con las respuestas"
      graphic={(step) => <CambiaGraphic step={step} />}
      steps={[
        <>
          <p>
            En el aprendizaje supervisado arrancás con una tabla donde cada fila ya trae la respuesta correcta: la
            temperatura de cada sábado y los kilos de helado que se vendieron. El <Term k="modelo">modelo</Term> aprende
            a copiar esa columna coral.
          </p>
        </>,
        <>
          <p>
            En el no supervisado la tabla no trae respuesta. El algoritmo busca estructura por su cuenta: grupos,
            casos raros. Igual hay una tabla quieta, que existía antes de que llegaras.
          </p>
        </>,
        <>
          <p>
            En el <Term k="aprendizaje-por-refuerzo">aprendizaje por refuerzo</Term> no hay tabla. Hay un{" "}
            <Term k="agente">agente</Term> (vos frente a las máquinas) que elige una <Term k="accion">acción</Term>, y un{" "}
            <Term k="entorno">entorno</Term> (el bar) que le devuelve una <Term k="recompensa">recompensa</Term>: premio o
            nada.
          </p>
          <p>El agente quiere juntar la mayor recompensa posible a lo largo de muchas decisiones.</p>
        </>,
        <>
          <p>
            <span className="ac-try">Probá: tocá «Dar un paso» varias veces</span>
            <br />
            El agente elige una máquina, el entorno contesta y la fila nueva aparece abajo. La regla con la que el
            agente decide se llama <Term k="politica">política</Term>.
          </p>
          <p>
            Fijate lo raro: <strong>los datos los fabrica el agente con sus decisiones</strong>. Si nunca juega la C,
            jamás va a saber cuánto paga. Por eso explorar es parte del aprendizaje.
          </p>
        </>,
        <>
          <p>
            Los bandidos son el caso más simple del refuerzo: un solo <Term k="estado">estado</Term> (el bar no
            cambia) y la recompensa llega enseguida.
          </p>
          <p>
            En un juego o un laberinto, en cambio, la recompensa llega <strong>tarde</strong>: hacés veinte movidas y
            recién al final sabés si ganaste. Ese problema, el de repartir el mérito entre movidas, es el de la lección
            siguiente.
          </p>
        </>,
      ]}
    />
  );
}

function CambiaGraphic({ step }: { step: number }) {
  const [hist, setHist] = useState<{ e: Estado; log: { a: number; r: number }[]; seed: number }>(() => ({ e: estadoInicial(), log: [], seed: 0 }));
  useStepReset(step, () => setHist({ e: estadoInicial(), log: [], seed: 0 }));
  const r = useMemo(() => rng(4242), []);
  const dar = (veces: number) => {
    let { e, log } = hist;
    for (let i = 0; i < veces; i++) {
      const { a } = elegir(e, "epsilon", r, 0.1);
      const premio = r.next() < PROBS[a] ? 1 : 0;
      e = aplicar(e, a, premio);
      log = [...log, { a, r: premio }];
    }
    setHist({ e, log: log.slice(-60), seed: hist.seed + veces });
  };
  const modo = step === 0 ? "sup" : step === 1 ? "nosup" : step === 4 ? "tarde" : "rl";
  return (
    <Frame
      readout={
        <Readout
          label={modo === "sup" ? "Supervisado" : modo === "nosup" ? "No supervisado" : modo === "tarde" ? "Recompensa tardía" : "Refuerzo"}
          value={modo === "sup" ? "la tabla trae la respuesta" : modo === "nosup" ? "la tabla no trae respuesta" : modo === "tarde" ? "el premio llega al final" : `${hist.log.length} pasos · ${hist.e.premios} premios`}
          sub={modo === "rl" ? "el agente genera sus propios datos" : undefined}
        />
      }
      controls={
        step === 3 ? (
          <>
            <Btn solid onClick={() => dar(1)}>
              Dar un paso
            </Btn>
            <Btn onClick={() => dar(10)}>10 pasos</Btn>
            <Btn onClick={() => setHist({ e: estadoInicial(), log: [], seed: 0 })} disabled={!hist.log.length}>
              Reiniciar
            </Btn>
          </>
        ) : undefined
      }
    >
      <Canvas label="Comparación entre una tabla de datos y el ciclo agente, acción, entorno y recompensa">
        {(w, h) => {
          const top = 84;
          const cw = Math.min(w - 32, 420);
          const x0 = (w - cw) / 2;
          const rowH = 30;
          if (modo === "sup" || modo === "nosup") {
            const cols = modo === "sup" ? ["Temperatura", "Kilos (respuesta)"] : ["Variable 1", "Variable 2"];
            const filas = modo === "sup" ? FILAS_SUP : FILAS_NOSUP;
            const colW = cw / cols.length;
            return (
              <g>
                {cols.map((c, j) => (
                  <g key={c}>
                    <rect x={x0 + j * colW} y={top} width={colW} height={rowH} fill={modo === "sup" && j === 1 ? "#fde3d9" : "#e9eef2"} />
                    <text x={x0 + j * colW + colW / 2} y={top + 20} textAnchor="middle" fontSize={12.5} fontWeight={700} fill={modo === "sup" && j === 1 ? CORAL : "var(--fg)"}>
                      {c}
                    </text>
                  </g>
                ))}
                {filas.map((f, i) => (
                  <g key={i}>
                    {cols.map((_, j) => (
                      <g key={j}>
                        <rect x={x0 + j * colW} y={top + rowH * (i + 1)} width={colW} height={rowH} fill={modo === "nosup" ? (f[2] ? "#e0f4f8" : "#fff4ee") : "#fff"} stroke="rgba(10,10,15,.08)" />
                        <text x={x0 + j * colW + colW / 2} y={top + rowH * (i + 1) + 20} textAnchor="middle" fontSize={13} fill={modo === "sup" && j === 1 ? CORAL : "var(--fg)"} fontWeight={modo === "sup" && j === 1 ? 700 : 400}>
                          {modo === "sup" ? (j === 0 ? `${f[0]} °C` : `${f[1]} kg`) : fmt(f[j], 1)}
                        </text>
                      </g>
                    ))}
                  </g>
                ))}
                <text x={w / 2} y={top + rowH * 6 + 4} textAnchor="middle" fontSize={12.5} fill="var(--muted)">
                  {modo === "sup" ? "el modelo aprende a reproducir la columna coral" : "el algoritmo descubre dos grupos por su cuenta"}
                </text>
              </g>
            );
          }
          if (modo === "tarde") {
            const n = 8;
            const bw = Math.min(46, (w - 40) / n - 6);
            const y = top + 50;
            return (
              <g>
                {Array.from({ length: n }, (_, i) => {
                  const x = (w - n * (bw + 6)) / 2 + i * (bw + 6);
                  const ult = i === n - 1;
                  return (
                    <g key={i}>
                      <rect x={x} y={y} width={bw} height={bw} rx={8} fill={ult ? CYAN : "#e9eef2"} />
                      <text x={x + bw / 2} y={y + bw / 2 + 5} textAnchor="middle" fontSize={13} fontWeight={700} fill={ult ? "#fff" : "var(--fg)"}>
                        {ult ? "+1" : "0"}
                      </text>
                      <text x={x + bw / 2} y={y + bw + 16} textAnchor="middle" fontSize={11} fill="var(--muted)">
                        {i + 1}
                      </text>
                    </g>
                  );
                })}
                <text x={w / 2} y={y - 14} textAnchor="middle" fontSize={12.5} fill="var(--muted)">
                  recompensa en cada movida de una partida
                </text>
                <text x={w / 2} y={y + bw + 50} textAnchor="middle" fontSize={13} fontWeight={600} fill="var(--fg)">
                  ¿Cuál de las 8 movidas ganó la partida?
                </text>
              </g>
            );
          }
          // Ciclo agente ↔ entorno + registro
          const boxW = Math.min(130, (w - 130) / 2);
          const boxH = 52;
          const yb = top + 22;
          const xa = w / 2 - boxW - 50;
          const xe = w / 2 + 50;
          const ult = hist.log[hist.log.length - 1];
          const filasVis = Math.max(0, Math.floor((h - (yb + boxH + 70) - 10) / 24));
          const vis = hist.log.slice(-filasVis);
          return (
            <g>
              <defs>
                <marker id="flecha-rl" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                  <path d="M0,0 L10,5 L0,10 z" fill="var(--fg)" />
                </marker>
              </defs>
              <rect x={xa} y={yb} width={boxW} height={boxH} rx={12} fill="#0b1117" />
              <text x={xa + boxW / 2} y={yb + 31} textAnchor="middle" fontSize={14} fontWeight={700} fill="#fff">
                Agente
              </text>
              <rect x={xe} y={yb} width={boxW} height={boxH} rx={12} fill="#e9eef2" stroke="rgba(10,10,15,.15)" />
              <text x={xe + boxW / 2} y={yb + 31} textAnchor="middle" fontSize={14} fontWeight={700} fill="var(--fg)">
                Entorno
              </text>
              <path d={`M${xa + boxW},${yb + 14} L${xe},${yb + 14}`} stroke="var(--fg)" strokeWidth={2} markerEnd="url(#flecha-rl)" />
              <text x={w / 2} y={yb + 6} textAnchor="middle" fontSize={11.5} fill="var(--muted)">
                acción{ult ? `: ${NAMES[ult.a]}` : ""}
              </text>
              <path d={`M${xe},${yb + boxH - 12} L${xa + boxW},${yb + boxH - 12}`} stroke={ult?.r ? CYAN : "var(--fg)"} strokeWidth={2} markerEnd="url(#flecha-rl)" />
              <text x={w / 2} y={yb + boxH + 6} textAnchor="middle" fontSize={11.5} fill={ult?.r ? CYAN : "var(--muted)"} fontWeight={ult?.r ? 700 : 400}>
                recompensa{ult ? `: ${ult.r}` : ""}
              </text>
              <Layer on={step >= 3}>
                <text x={w / 2} y={yb + boxH + 40} textAnchor="middle" fontSize={12} fontWeight={700} fill="var(--fg)">
                  paso · acción · recompensa
                </text>
                {vis.map((row, i) => {
                  const t = hist.log.length - vis.length + i + 1;
                  return (
                    <text key={t} x={w / 2} y={yb + boxH + 64 + i * 24} textAnchor="middle" fontSize={12.5} fill={row.r ? CYAN : "var(--muted)"} fontWeight={row.r ? 700 : 400}>
                      {t} · {NAMES[row.a]} · {row.r}
                    </text>
                  );
                })}
                {!hist.log.length && (
                  <text x={w / 2} y={yb + boxH + 64} textAnchor="middle" fontSize={12.5} fill="var(--muted)">
                    la tabla arranca vacía
                  </text>
                )}
              </Layer>
            </g>
          );
        }}
      </Canvas>
    </Frame>
  );
}

/* ═══════════════════════ 3. Historia ═══════════════════════ */

const HITOS = [
  { y: 1933, t: "Thompson, Yale", d: "¿Cuál de dos tratamientos es mejor? Propone asignar cada paciente según la probabilidad de que cada uno sea el mejor." },
  { y: 1952, t: "Robbins", d: "Plantea el problema de elegir en secuencia entre dos poblaciones como un problema matemático propio." },
  { y: 1956, t: "Nace el nombre", d: "Aparece en un artículo la expresión «bandido de dos brazos», por las tragamonedas." },
  { y: 2002, t: "UCB1", d: "Auer, Cesa-Bianchi y Fischer publican una regla simple con garantías para cualquier cantidad de tiradas." },
  { y: 2010, t: "Yahoo!", d: "Li y coautores eligen noticias de portada con un bandido contextual: 12,5 % más clics que un bandido sin contexto." },
  { y: 2016, t: "Washington Post", d: "Lanza Bandito, una herramienta interna que prueba titulares y muestra más el que mejor funciona en ese momento." },
];

export function EscenaHistoria() {
  return (
    <Scene
      id="historia"
      eyebrow="De dónde sale · 1933"
      title="Un médico, dos tratamientos y un dilema ético"
      graphic={(step) => <HistoriaGraphic step={step} />}
      steps={[
        <>
          <span className="ac-year">1933</span>
          <p>
            William R. Thompson, de la Universidad de Yale, publicó en la revista <em>Biometrika</em> un artículo
            sobre una pregunta de <Term k="ensayo-clinico">ensayo clínico</Term>: si tenés dos tratamientos y no sabés cuál funciona mejor, ¿a cuál mandás al
            próximo paciente?
          </p>
          <p>
            Darle la mitad a cada uno hasta terminar el estudio es limpio, pero mientras tanto la mitad de los pacientes
            recibe el peor. Su propuesta: elegir para cada paciente según la probabilidad de que cada tratamiento sea
            el mejor, con lo que se sabe hasta ese momento.
          </p>
        </>,
        <>
          <span className="ac-year">1952</span>
          <p>
            Herbert Robbins, sin conocer el trabajo de Thompson, planteó el mismo problema como pregunta matemática en
            el <em>Bulletin of the American Mathematical Society</em>: cómo repartir pruebas en secuencia entre dos
            opciones para que, a la larga, casi todas vayan a la mejor.
          </p>
          <p>
            Ninguno de los dos habló de bandidos. El nombre apareció en 1956, por las tragamonedas, que en inglés
            se apodan <em>one-armed bandits</em>: bandidos de un brazo, por la palanca y por lo que te sacan.
          </p>
        </>,
        <>
          <p>
            La idea de Thompson quedó medio olvidada durante décadas y se redescubrió varias veces. Hoy se llama{" "}
            <Term k="muestreo-de-thompson">muestreo de Thompson</Term> y es una de las reglas más usadas en la práctica.
          </p>
          <p>
            <span className="ac-try">Probá: tocá cada año de la línea</span>
            <br />
            Del hospital a la portada de un diario: los mismos cálculos.
          </p>
        </>,
      ]}
    />
  );
}

function HistoriaGraphic({ step }: { step: number }) {
  const [sel, setSel] = useState<number | null>(null);
  useStepReset(step, () => setSel(null));
  const activo = sel ?? (step === 0 ? 0 : step === 1 ? 1 : 5);
  const h0 = HITOS[activo];
  const visibles = step === 0 ? 1 : step === 1 ? 3 : HITOS.length;
  return (
    <Frame readout={<Readout label={`${h0.y} · ${h0.t}`} value={h0.y === 1933 ? "el dilema nace en un hospital" : h0.y === 1952 ? "un problema matemático" : h0.y === 1956 ? "«bandido de dos brazos»" : h0.y === 2002 ? "una cota simple" : h0.y === 2010 ? "portada personalizada" : "titulares en vivo"} sub={h0.d} />}>
      <Canvas label="Línea de tiempo de los bandidos multibrazo, de 1933 a 2016">
        {(w, h) => {
          const y = h * 0.62;
          const x0 = 34;
          const x1 = w - 34;
          const sx = (yr: number) => x0 + ((yr - 1925) / (2022 - 1925)) * (x1 - x0);
          return (
            <g>
              <line x1={x0} x2={x1} y1={y} y2={y} stroke="var(--fg)" strokeWidth={2} />
              {[1940, 1960, 1980, 2000, 2020].map((t) => (
                <text key={t} x={sx(t)} y={y + 40} textAnchor="middle" fontSize={11} fill="var(--muted)">
                  {t}
                </text>
              ))}
              {HITOS.map((hi, i) => {
                const on = i < visibles;
                const act = i === activo;
                const arriba = i % 2 === 0;
                return (
                  <g key={hi.y} opacity={on ? 1 : 0.18} style={{ cursor: on ? "pointer" : "default" }}>
                    <g
                      role="button"
                      tabIndex={on ? 0 : -1}
                      aria-label={`${hi.y}: ${hi.t}`}
                      onClick={() => on && setSel(i)}
                      onKeyDown={(e) => {
                        if (on && (e.key === "Enter" || e.key === " ")) {
                          e.preventDefault();
                          setSel(i);
                        }
                      }}
                    >
                      <circle cx={sx(hi.y)} cy={y} r={22} fill="transparent" />
                      <circle cx={sx(hi.y)} cy={y} r={act ? 10 : 7} fill={act ? CORAL : "#fff"} stroke={act ? CORAL : "var(--fg)"} strokeWidth={2.5} />
                      <line x1={sx(hi.y)} x2={sx(hi.y)} y1={arriba ? y - 12 : y + 12} y2={arriba ? y - 30 : y + 52} stroke="rgba(10,10,15,.25)" />
                      <text x={sx(hi.y)} y={arriba ? y - 36 : y + 68} textAnchor="middle" fontSize={12.5} fontWeight={700} fill={act ? CORAL : "var(--fg)"}>
                        {hi.y}
                      </text>
                    </g>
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
