"use client";

/** Apertura de Q-Learning: cruzar el lago sin mapa, la historia (Watkins, 1989) y la tabla Q. */

import { useState } from "react";
import { Btn, Canvas, Frame, Readout, RetoBadge, Scene, Term, fmt, rng, useReto, useStepOverride, useStepReset } from "@/app/academy/_kit";
import { DIRS, GrillaQ, cajaGrilla } from "../_rl-comun/graficos";
import { HACIA, pasoMundo, type Mundo } from "../_rl-comun/mundos";
import { LAGO, LAGO_RESB, OPTIMO_TABLA, POLITICA_RESB, RESB_EPISODIOS, TABLA_ENTRENADA, TABLA_EPISODIOS } from "./datos";

/* ═══════════════════════ 1. Cruzar el lago sin mapa ═══════════════════════ */

export function EscenaIntro() {
  return (
    <Scene
      id="lago"
      eyebrow="Empecemos por vos"
      title="Un lago congelado y nadie te dio el mapa"
      graphic={(step) => <LagoGraphic step={step} />}
      steps={[
        <>
          <p>
            En la lección de iteración de valor el robot tenía el mapa: sabía dónde estaba cada agujero y con qué
            probabilidad resbalaba. Con eso calculaba cuánto valía cada casilla sin dar un solo paso. Esa lección cerraba
            con una pregunta: <strong>¿y si no conocés las reglas del juego?</strong>
          </p>
          <p>
            Probalo vos. Estás arriba a la izquierda de un lago congelado y querés llegar a la{" "}
            <span style={{ color: "#059669", fontWeight: 600 }}>meta</span>. Hay agujeros, pero no sabés dónde.
          </p>
          <p>
            <span className="ac-try">Probá: mové al robot con las flechas</span>
            <br />
            Si caés en un agujero, aparece en el mapa y volvés a empezar.
          </p>
        </>,
        <>
          <p>
            Ahora el hielo resbala, como en el juego original: la acción sale como querías una vez de cada tres. Las
            otras dos, resbalás hacia un costado.
          </p>
          <p>
            <span className="ac-try">Probá: llegá a la meta con hielo</span>
            <br />
            Vas a notar que el camino más corto deja de ser el mejor. Al lado de un agujero, un resbalón te hunde.
          </p>
        </>,
        <>
          <p>
            Este es el mapa completo. Se llama FrozenLake y viene en <Term k="gymnasium">Gymnasium</Term>, la biblioteca
            de Python con juegos para practicar. Lo usé en el trabajo práctico de refuerzo de Aprendizaje Automático 2,
            en el ISSD.
          </p>
          <p>
            Ya tenés el vocabulario: el robot es el <Term k="agente">agente</Term>, el lago es el{" "}
            <Term k="entorno">entorno</Term>, cada casilla es un <Term k="estado">estado</Term>, cada flecha es una{" "}
            <Term k="accion">acción</Term> y llegar a la meta da una <Term k="recompensa">recompensa</Term> de 1. Todo lo
            demás da 0.
          </p>
        </>,
        <>
          <p>
            Lo que hiciste con las flechas es <Term k="sin-modelo">aprender sin modelo</Term>: probar, caer, recordar. Las
            flechas negras son lo que aprendió Q-Learning después de {fmt(RESB_EPISODIOS, 0)} intentos en este mismo lago
            resbaloso, sin que nadie le mostrara el mapa.
          </p>
          <p>
            Mirá la casilla de la izquierda, en la segunda fila, al lado del primer agujero: la flecha apunta contra la pared. Con hielo, chocar contra la
            pared es la forma más segura de no resbalar hacia el agujero. Eso no lo programó nadie. Lo descubrió.
          </p>
        </>,
      ]}
    />
  );
}

type Juego = { s: number; vistos: number[]; caidas: number; metas: number; pasos: number; msg: string };
const JUEGO0: Juego = { s: 0, vistos: [], caidas: 0, metas: 0, pasos: 0, msg: "Elegí una dirección." };

function LagoGraphic({ step }: { step: number }) {
  const resb = step >= 1;
  const mapa = step >= 2;
  const [j, setJ] = useState<Juego>(JUEGO0);
  const [u] = useState(() => rng(11).next);
  const [done, mark] = useReto("lago-a-mano");
  useStepReset(step, () => setJ(JUEGO0));
  const m = resb ? LAGO_RESB : LAGO;
  // Agujeros que todavía no descubriste: se dibujan como hielo.
  const visible: Mundo = mapa ? m : { ...m, celdas: m.celdas.map((c, i) => (c === "H" && !j.vistos.includes(i) ? "F" : c)) };

  const mover = (a: number) => {
    const r = pasoMundo(m, j.s, a, u());
    const resbalo = r.real !== a;
    const lado = resbalo ? ` Resbalaste: querías ir ${HACIA[a]} y fuiste ${HACIA[r.real]}.` : "";
    if (r.cayo) {
      setJ({ ...j, s: 0, vistos: j.vistos.includes(r.s2) ? j.vistos : [...j.vistos, r.s2], caidas: j.caidas + 1, pasos: 0, msg: `Caíste en un agujero.${lado}` });
    } else if (r.fin) {
      if (resb) mark();
      setJ({ ...j, s: 0, metas: j.metas + 1, pasos: 0, msg: `¡Llegaste a la meta en ${j.pasos + 1} pasos!${lado}` });
    } else {
      setJ({ ...j, s: r.s2, pasos: j.pasos + 1, msg: lado ? lado.trim() : `Te moviste ${HACIA[a]}.` });
    }
  };

  const verPolitica = step >= 3;
  return (
    <Frame
      readout={
        verPolitica ? (
          <Readout label="Lo que aprendió Q-Learning" value="una flecha por casilla" sub={`sin mirar el mapa · ${fmt(RESB_EPISODIOS, 0)} intentos`} />
        ) : (
          <Readout label={resb ? "Hielo resbaloso" : "Hielo firme"} value={`${j.metas} ${j.metas === 1 ? "meta" : "metas"} · ${j.caidas} ${j.caidas === 1 ? "caída" : "caídas"}`} sub={j.msg} />
        )
      }
      controls={
        verPolitica ? undefined : (
          <>
            {DIRS.map((d) => (
              <Btn key={d.a} onClick={() => mover(d.a)}>
                <span aria-hidden>{d.t}</span> {d.l}
              </Btn>
            ))}
            {step === 1 && <RetoBadge done={done}>llegá a la meta con hielo</RetoBadge>}
          </>
        )
      }
    >
      <Canvas label="Lago congelado de 4 por 4 casillas con agujeros y una meta">
        {(w, h) => {
          const k = cajaGrilla(m, 12, 92, w - 24, h - 104);
          return <GrillaQ m={visible} k={k} Q={verPolitica ? POLITICA_RESB : null} tris={false} flechas={verPolitica} robot={verPolitica ? undefined : j.s} />;
        }}
      </Canvas>
    </Frame>
  );
}

/* ═══════════════════════ 2. Historia: Watkins, 1989 ═══════════════════════ */

const HITOS = [
  {
    y: "1989",
    t: "Una tesis en Cambridge",
    d: "Chris Watkins presenta su tesis de doctorado, «Learning from Delayed Rewards» (aprender de recompensas demoradas), en el King's College de Cambridge. Ahí aparece Q-Learning, con un esbozo de por qué funciona.",
  },
  {
    y: "1992",
    t: "La prueba completa",
    d: "Watkins y Peter Dayan publican «Q-learning» en la revista Machine Learning: si cada par estado-acción se prueba una y otra vez y la tasa de aprendizaje baja de a poco, la tabla llega a los valores óptimos.",
  },
  {
    y: "1994",
    t: "La variante prudente",
    d: "Gavin Rummery y Mahesan Niranjan, también en Cambridge, proponen una variante que aprende de lo que el agente hace de verdad. Después se la conoció como SARSA. Es la lección que sigue.",
  },
  {
    y: "2013",
    t: "Atari desde los píxeles",
    d: "DeepMind publica «Playing Atari with Deep Reinforcement Learning»: Q-Learning con una red neuronal en lugar de la tabla, aprendiendo 7 juegos de Atari 2600 mirando sólo la pantalla.",
  },
  {
    y: "2015",
    t: "49 juegos con la misma receta",
    d: "La versión ampliada sale en Nature: el mismo algoritmo, con la misma arquitectura y los mismos ajustes, juega 49 juegos de Atari y en muchos se acerca o supera a un jugador profesional humano.",
  },
];

export function EscenaHistoria() {
  return (
    <Scene
      id="historia"
      eyebrow="De dónde sale"
      title="El premio que llega tarde"
      graphic={(step) => <HistoriaGraphic step={step} />}
      steps={[
        <>
          <span className="ac-year">Mayo de 1989</span>
          <p>
            Chris Watkins entrega en Cambridge su tesis de doctorado: <em>Learning from Delayed Rewards</em>, aprender de
            recompensas que llegan tarde. El problema era el tuyo en el lago: el premio aparece recién al final, y hay
            que darse cuenta de cuáles de todos los pasos anteriores lo hicieron posible.
          </p>
          <p>
            Ahí propone llevar una tabla con el valor de cada acción en cada situación y corregirla de a un paso.
            Q-Learning.
          </p>
        </>,
        <>
          <span className="ac-year">1992</span>
          <p>
            Tres años después, Watkins y Peter Dayan publican la prueba completa en la revista <em>Machine Learning</em>:
            si probás cada acción en cada casilla muchas veces, y vas bajando de a poco cuánto corregís en cada paso, la
            tabla termina en los valores correctos.
          </p>
          <p>
            <span className="ac-try">Probá: tocá los años</span>
            <br />
            Cada hito abre su ficha.
          </p>
        </>,
        <>
          <span className="ac-year">2013 y 2015</span>
          <p>
            Durante años, Q-Learning con tabla se quedó en problemas chicos, porque necesita una fila por cada situación posible. En
            2013 DeepMind cambió la tabla por una <Term k="red-neuronal">red neuronal</Term> y aprendió a jugar Atari
            mirando la pantalla. En 2015 lo publicó en <em>Nature</em> con 49 juegos.
          </p>
          <p>Esa red se llama Deep Q-Network. Por dentro, la regla que corrige es la misma que vas a ver en esta página.</p>
        </>,
      ]}
    />
  );
}

function HistoriaGraphic({ step }: { step: number }) {
  const [sel, setSel] = useStepOverride(step, step === 0 ? 0 : step === 1 ? 1 : 4);
  const h = HITOS[sel];
  return (
    <Frame
      controls={
        <>
          {HITOS.map((x, i) => (
            <Btn key={x.y} active={i === sel} onClick={() => setSel(i)}>
              {x.y}
            </Btn>
          ))}
        </>
      }
    >
      <Canvas label="Línea de tiempo de Q-Learning entre 1989 y 2015">
        {(w) => {
          const L = 28;
          const R = w - 28;
          const x = (y: number) => L + ((y - 1987) / (2017 - 1987)) * (R - L);
          return (
            <g>
              <line x1={L} x2={R} y1={60} y2={60} stroke="rgba(10,10,15,.25)" strokeWidth={2} />
              {HITOS.map((hh, i) => (
                <g key={hh.y} onClick={() => setSel(i)} style={{ cursor: "pointer" }}>
                  <circle cx={x(+hh.y)} cy={60} r={i === sel ? 10 : 7} fill={i === sel ? "#059669" : "#fff"} stroke="#059669" strokeWidth={2.5} />
                  <text x={x(+hh.y)} y={i % 2 ? 94 : 36} textAnchor="middle" fontSize={12} fontWeight={i === sel ? 700 : 500} fill={i === sel ? "#0a0a0a" : "var(--muted)"}>
                    {hh.y}
                  </text>
                </g>
              ))}
            </g>
          );
        }}
      </Canvas>
      <div style={{ position: "absolute", left: 16, right: 16, top: 116, bottom: 12, overflow: "auto" }}>
        <div style={{ background: "#fff", border: "1px solid var(--border)", borderRadius: 12, padding: "14px 16px" }}>
          <div style={{ font: "700 13px var(--font-geist-mono),monospace", color: "#059669" }}>{h.y}</div>
          <div style={{ font: "700 18px/1.25 var(--font-space-grotesk),sans-serif", margin: "4px 0 6px" }}>{h.t}</div>
          <div style={{ fontSize: 14.5, lineHeight: 1.5, color: "rgba(10,10,10,.82)" }}>{h.d}</div>
        </div>
      </div>
    </Frame>
  );
}

/* ═══════════════════════ 3. La tabla Q ═══════════════════════ */

export function EscenaTabla() {
  return (
    <Scene
      id="tabla"
      eyebrow="La idea"
      title="Una planilla de 64 casilleros"
      graphic={(step) => <TablaGraphic step={step} />}
      steps={[
        <>
          <p>
            Para que no resbale la explicación, volvemos al hielo firme. ¿Qué tiene que recordar el robot para decidir?
            Para cada casilla y cada dirección, <em>cuánto le conviene</em>.
          </p>
          <p>
            Eso es la <Term k="tabla-q">tabla Q</Term>: 16 casillas × 4 acciones = 64 números. En el gráfico cada casilla
            está partida en cuatro triángulos, uno por dirección. Al empezar valen todos 0: el robot no sabe nada.
          </p>
        </>,
        <>
          <p>
            Cada número es un <Term k="valor-q">valor Q</Term>: cuánta recompensa espera juntar si en esa casilla va en
            esa dirección y después juega lo mejor que sabe. La Q viene de <em>quality</em>, la calidad de la jugada.
          </p>
          <p>
            Esta es la tabla después de {fmt(TABLA_EPISODIOS, 0)} intentos. Cuanto más{" "}
            <span className="ac-c">cian</span>, más conviene. Los triángulos que apuntan a un agujero quedan blancos.
          </p>
          <p>
            <span className="ac-try">Probá: tocá una casilla</span>
            <br />
            Arriba ves sus cuatro valores.
          </p>
        </>,
        <>
          <p>
            Con la tabla llena, decidir es fácil: en cada casilla, ir hacia el triángulo más cian. Esa regla es la{" "}
            <Term k="politica">política</Term> del robot. Las flechas negras la dibujan.
          </p>
          <p>
            Junto a la meta el valor es 1. Un paso más lejos, 0,9. Dos pasos, 0,81. Cada paso de distancia lo multiplica
            por 0,9: ya vas a ver de dónde sale.
          </p>
        </>,
        <>
          <p>
            En la lección anterior, la <Term k="iteracion-de-valor">iteración de valor</Term> calculaba estos mismos
            números con el mapa en la mano. Q-Learning llegó a casi lo mismo sin conocerlo: la diferencia más grande entre
            las dos tablas es {fmt(OPTIMO_TABLA, 3)}.
          </p>
          <p>
            El precio es la experiencia. Iteración de valor no necesita jugar. Q-Learning necesitó {fmt(TABLA_EPISODIOS, 0)}{" "}
            partidas.
          </p>
        </>,
      ]}
    />
  );
}

function TablaGraphic({ step }: { step: number }) {
  const [sel, setSel] = useStepOverride<number>(step, 14);
  const Q = step === 0 ? null : TABLA_ENTRENADA;
  const vals = Q ? [0, 1, 2, 3].map((a) => Q[sel * 4 + a]) : [0, 0, 0, 0];
  const cel = sel;
  return (
    <Frame
      readout={
        <Readout
          label={`Casilla fila ${Math.floor(cel / 4) + 1}, columna ${(cel % 4) + 1}`}
          value={`← ${fmt(vals[0], 2)}  ↓ ${fmt(vals[1], 2)}  → ${fmt(vals[2], 2)}  ↑ ${fmt(vals[3], 2)}`}
          sub={step === 0 ? "todavía no sabe nada" : "cuánto conviene cada dirección"}
        />
      }
    >
      <Canvas label="Tabla Q dibujada sobre el lago: cuatro triángulos por casilla coloreados según su valor">
        {(w, h) => {
          const k = cajaGrilla(LAGO, 12, 92, w - 24, h - 104);
          return (
            <GrillaQ
              m={LAGO}
              k={k}
              Q={Q ?? new Float64Array(64)}
              rango={[0, 1]}
              flechas={step >= 2}
              sel={step >= 1 ? sel : null}
              onSel={step >= 1 ? setSel : undefined}
            />
          );
        }}
      </Canvas>
    </Frame>
  );
}

