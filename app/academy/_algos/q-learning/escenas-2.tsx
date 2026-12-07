"use client";

/** El corazón de Q-Learning: la regla de actualización con números, explorar o aprovechar, y el laboratorio. */

import { useRef, useState } from "react";
import { Btn, Canvas, Frame, Range, Readout, RetoBadge, Scene, Term, fmt, useReto, useStepEffect } from "@/app/academy/_kit";
import { Curva, GrillaQ, cajaGrilla, useVisible } from "../_rl-comun/graficos";
import { Agente, evaluar, suavizar, type Opciones } from "../_rl-comun/mundos";
import { useBucle, useSim } from "../_rl-comun/sim";
import { PanelRegla, casilla, pct } from "./comun";
import { EXP_BASE, EXP_EPISODIOS, EXP_RES, LAGO, LAGO_RESB, OPTIMO_RESB } from "./datos";

/* ═══════════════════════ 4. La regla de actualización ═══════════════════════ */

const REGLA_OPC: Opciones = { algo: "q", alpha: 0.5, gamma: 0.9, eps: 0.3 };

export function EscenaRegla() {
  return (
    <Scene
      id="regla"
      eyebrow="La regla"
      title="Corregir un casillero por paso"
      graphic={(step) => <ReglaGraphic step={step} />}
      steps={[
        <>
          <p>
            Sin mapa, ¿cómo se llena la planilla? El robot da un paso, mira qué pasó y corrige <strong>un solo
            casillero</strong>: el de la casilla donde estaba y la dirección que eligió. El triángulo con borde negro marca
            cuál.
          </p>
          <p>
            <span className="ac-try">Probá: tocá «Paso» varias veces</span>
            <br />
            Abajo ves la cuenta. Mientras no encuentre la meta, todo da 0: no hay nada que aprender todavía.
          </p>
        </>,
        <>
          <p>La cuenta de abajo es esta, y es todo Q-Learning:</p>
          <p className="ac-eq">Q(s,a) ← Q(s,a) + α · ( r + γ · máx Q(s′,·) − Q(s,a) )</p>
          <p>
            Lo del paréntesis es la sorpresa, el <Term k="error-td">error de diferencia temporal</Term>: lo que ahora
            creés que vale la jugada (la recompensa <em>r</em> más lo mejor que podés hacer desde la casilla nueva{" "}
            <em>s′</em>) menos lo que creías antes.
          </p>
          <p>
            α es la <Term k="tasa-de-aprendizaje">tasa de aprendizaje</Term>: con 0,5, corregís la mitad de la sorpresa.
          </p>
        </>,
        <>
          <p>
            Lo clave es el <em>máx</em>: para juzgar una jugada, el robot no espera a que termine la partida. Usa su
            propia tabla para estimar el futuro. Aprender así, un paso por vez, se llama{" "}
            <Term k="diferencia-temporal">diferencia temporal</Term>.
          </p>
          <p>
            <span className="ac-try">Probá: tocá «Episodio» hasta que el inicio se pinte</span>
            <br />
            El premio de la meta viaja hacia atrás: cada partida lo empuja una casilla más lejos.
          </p>
        </>,
        <>
          <p>
            γ es el <Term k="factor-de-descuento">factor de descuento</Term>: cuánto vale un premio que llega un paso
            más tarde. Con 0,9 vale el 90 %. Por eso, en la tabla de antes, cada casilla de distancia multiplicaba por
            0,9.
          </p>
          <p>
            <span className="ac-try">Probá: bajá γ y seguí jugando</span>
            <br />
            Con γ chico, el premio se apaga antes de llegar al inicio. El robot se vuelve corto de vista.
          </p>
          <p>
            Fijate que la regla no menciona el mapa en ningún lado. Por eso Q-Learning es{" "}
            <Term k="sin-modelo">sin modelo</Term>.
          </p>
        </>,
      ]}
    />
  );
}

function ReglaGraphic({ step }: { step: number }) {
  const sim = useSim(() => new Agente(LAGO, REGLA_OPC, 8));
  const [gamma, setGamma] = useState(REGLA_OPC.gamma);
  const [done, mark] = useReto("valor-al-inicio");
  const v = sim.vista;
  const vIni = Math.max(v.Q[0], v.Q[1], v.Q[2], v.Q[3]);

  const paso = () => {
    const t = sim.ref.current.paso();
    sim.sync(t);
  };
  const episodio = () => {
    const t = sim.ref.current.episodio();
    sim.sync(t);
    const Q = sim.ref.current.Q;
    if (Math.max(Q[0], Q[1], Q[2], Q[3]) > 0) mark();
  };
  const reiniciar = () => sim.reiniciar(new Agente(LAGO, { ...REGLA_OPC, gamma }, 8));

  return (
    <Frame
      readout={
        <Readout
          label={`Episodio ${v.episodios + 1} · ${v.rastro.length - 1} pasos`}
          value={`valor del inicio ${fmt(vIni, 3)}`}
          sub={v.ultima ? `última casilla corregida: ${casilla(v.ultima.s)}` : "todos los casilleros en 0"}
        />
      }
      controls={
        <>
          <Btn solid onClick={paso}>
            Paso
          </Btn>
          <Btn onClick={episodio}>Episodio</Btn>
          <Btn onClick={reiniciar}>Reiniciar</Btn>
          {step >= 3 && (
            <Range
              label="γ"
              value={gamma}
              min={0.3}
              max={0.99}
              step={0.01}
              onChange={(g) => {
                setGamma(g);
                sim.ref.current.ajustar({ gamma: g });
              }}
              format={(x) => fmt(x, 2)}
            />
          )}
          {step === 2 && <RetoBadge done={done}>que el valor llegue al inicio</RetoBadge>}
        </>
      }
    >
      <Canvas label="Lago con la tabla Q; se resalta el casillero que se acaba de corregir">
        {(w, h) => {
          const k = cajaGrilla(LAGO, 12, 92, w - 24, h - 92 - 74);
          return <GrillaQ m={LAGO} k={k} Q={v.Q} rango={[0, 1]} robot={v.robot} rastro={v.rastro} marca={v.ultima ? { s: v.ultima.s, a: v.ultima.a } : null} />;
        }}
      </Canvas>
      <PanelRegla t={v.ultima} alpha={REGLA_OPC.alpha} gamma={gamma} />
    </Frame>
  );
}

/* ═══════════════════════ 5. Explorar o aprovechar ═══════════════════════ */

const [R01, R0, R1] = EXP_RES;
const PRESET_EPS = [0.1, 0, 1, 0.1];

export function EscenaExplorar() {
  return (
    <Scene
      id="explorar"
      eyebrow="El dilema"
      title="Probar algo nuevo o ir a lo seguro"
      graphic={(step) => <ExplorarGraphic step={step} />}
      steps={[
        <>
          <p>
            Volvemos al hielo resbaloso. Si el robot siempre va hacia el triángulo más cian, nunca prueba los otros, y
            nunca se entera de si había algo mejor. Si prueba todo el tiempo, nunca cobra lo que aprendió.
          </p>
          <p>
            La salida más usada es <Term k="epsilon-greedy">ε-greedy</Term>: con probabilidad ε elige una dirección al
            azar (<Term k="exploracion">exploración</Term>) y el resto de las veces, la mejor de la tabla (
            <Term k="explotacion">explotación</Term>). Acá ε = 0,1.
          </p>
          <p>
            La curva muestra qué fracción de las últimas 100 partidas llegó a la meta mientras entrenaba. Después de{" "}
            {fmt(EXP_EPISODIOS, 0)} partidas llega al {pct(R01.entrenando)}, y la{" "}
            <Term k="politica-codiciosa">política codiciosa</Term> (sin explorar) llega al {pct(R01.codiciosa)}.
          </p>
        </>,
        <>
          <p>
            Con ε = 0, el robot nunca explora. Encuentra un camino que funciona a veces y se casa con él: termina en{" "}
            {pct(R0.codiciosa)}. Ni siquiera prueba las jugadas que le habrían enseñado algo.
          </p>
          <p>
            <span className="ac-try">Probá: mové ε mientras entrena</span>
            <br />
            Subilo un poco a mitad de camino y mirá cómo despega la curva.
          </p>
        </>,
        <>
          <p>
            Con ε = 1 el robot camina totalmente al azar: mientras entrena llega a la meta el {pct(R1.entrenando)} de las
            veces. La curva queda pegada al piso.
          </p>
          <p>
            Pero la tabla igual aprende. Si después lo dejás jugar sin explorar, llega al {pct(R1.codiciosa)}. Q-Learning
            puede aprender cuál es la mejor jugada mientras hace cualquier cosa. Eso se llama aprender{" "}
            <Term k="off-policy">fuera de política</Term>, y va a ser la diferencia con SARSA.
          </p>
        </>,
        <>
          <p>
            En la práctica se arranca con ε alto y se lo baja de a poco: al principio conviene probar, al final, cobrar. Es
            lo que hice en mi trabajo práctico, de 1 a 0,05.
          </p>
          <p>
            La raya verde es lo mejor posible en este lago, calculado con el mapa: {pct(OPTIMO_RESB)}. Con hielo, ni el
            robot perfecto llega siempre.
          </p>
        </>,
      ]}
    />
  );
}

function ExplorarGraphic({ step }: { step: number }) {
  const stage = useRef<HTMLDivElement>(null);
  const visible = useVisible(stage);
  const sim = useSim(() => new Agente(LAGO_RESB, { ...EXP_BASE, eps: PRESET_EPS[0] }, 21));
  const [eps, setEps] = useState(PRESET_EPS[0]);
  const [run, setRun] = useState(true);
  const [cod, setCod] = useState<number | null>(null);

  useStepEffect(step, (s) => {
    const e = PRESET_EPS[s] ?? 0.1;
    const decae = s === 3;
    setEps(e);
    setCod(null);
    sim.reiniciar(new Agente(LAGO_RESB, { ...EXP_BASE, eps: decae ? 1 : e, epsDecay: decae ? 0.998 : 1, epsMin: 0.05 }, 21));
    setRun(true);
  });

  useBucle(visible && run, () => {
    const a = sim.ref.current;
    a.episodiosN(Math.min(60, EXP_EPISODIOS - a.episodios));
    sim.sync();
    if (a.episodios >= EXP_EPISODIOS) {
      setCod(evaluar(LAGO_RESB, a.Q, 2000, 77).exito);
      setRun(false);
      return false;
    }
    return true;
  });

  const v = sim.vista;
  const ent = v.exitos.length ? v.exitos.slice(-100).reduce((x, y) => x + y, 0) / Math.min(100, v.exitos.length) : 0;
  const curva = suavizar(v.exitos, 100);
  return (
    <div ref={stage} style={{ height: "100%" }}>
      <Frame
        readout={
          <Readout
            label={`ε = ${fmt(v.eps, 2)} · partida ${fmt(v.episodios, 0)} de ${fmt(EXP_EPISODIOS, 0)}`}
            value={`entrenando: ${pct(ent)}`}
            sub={cod === null ? "política codiciosa: al terminar" : `política codiciosa: ${pct(cod)}`}
          />
        }
        controls={
          <>
            <Range
              label="ε"
              value={eps}
              min={0}
              max={1}
              step={0.01}
              onChange={(e) => {
                setEps(e);
                sim.ref.current.ajustar({ eps: e, epsDecay: 1 });
              }}
              format={(x) => fmt(x, 2)}
            />
            <Btn
              solid
              onClick={() => {
                setCod(null);
                sim.reiniciar(new Agente(LAGO_RESB, { ...EXP_BASE, eps }, 21));
                setRun(true);
              }}
            >
              Entrenar de cero
            </Btn>
          </>
        }
      >
        <Canvas label="Lago resbaloso con la tabla Q y la curva de éxito por partida">
          {(w, h) => {
            const ch = Math.max(110, Math.min(170, h * 0.38));
            const k = cajaGrilla(LAGO_RESB, 12, 88, w - 24, h - 88 - ch - 10);
            return (
              <>
                <GrillaQ m={LAGO_RESB} k={k} Q={v.Q} flechas />
                <Curva
                  x={8}
                  y={h - ch - 6}
                  w={w - 16}
                  h={ch}
                  series={[{ data: curva, color: "#0a0a0a" }]}
                  dom={[0, 1]}
                  n={EXP_EPISODIOS}
                  yf={(x) => pct(x)}
                  yl="llegó a la meta (últimas 100)"
                  ref0={{ v: OPTIMO_RESB, label: `lo mejor posible ${pct(OPTIMO_RESB)}` }}
                />
              </>
            );
          }}
        </Canvas>
      </Frame>
    </div>
  );
}

/* ═══════════════════════ 6. Laboratorio ═══════════════════════ */

const LAB = [
  { alpha: 0.1, gamma: 0.99, eps: 0.1 },
  { alpha: 1, gamma: 0.99, eps: 0.1 },
  { alpha: 0.1, gamma: 0.5, eps: 0.1 },
  { alpha: 0.1, gamma: 0.99, eps: 0.1 },
];

export function EscenaLaboratorio() {
  return (
    <Scene
      id="laboratorio"
      eyebrow="Laboratorio"
      title="Tres perillas: α, γ y ε"
      tall
      graphic={(step) => <LabGraphic step={step} />}
      steps={[
        <>
          <p>
            Acá tenés las tres perillas juntas, en el lago resbaloso. Podés ir paso a paso y leer la cuenta de cada
            corrección, o tirar 100 partidas de una.
          </p>
          <p>
            <span className="ac-try">Probá: «100 episodios» unas cuantas veces</span>
            <br />
            Arriba ves cuánto acierta la política codiciosa, probada en 500 partidas nuevas.
          </p>
        </>,
        <>
          <p>
            Con α = 1, cada corrección borra todo lo anterior y se queda con el último resultado. En hielo firme eso
            alcanza. Con hielo, el mismo paso a veces sale bien y a veces te hunde: la tabla salta de un lado a otro con
            cada resbalón.
          </p>
          <p>
            <span className="ac-try">Probá: tirá 100 episodios varias veces</span>
            <br />
            Mirá cómo oscila el porcentaje de arriba. En un mundo con azar conviene un α chico, que promedie.
          </p>
        </>,
        <>
          <p>
            Con γ = 0,5, un premio a seis pasos vale 0,5⁶, menos del 2 %. Los triángulos cerca del inicio quedan casi
            blancos: desde ahí la meta casi no se ve.
          </p>
          <p>
            γ define qué problema resuelve el robot. Con γ cerca de 1 le importa llegar alguna vez. Con γ chico le importa
            llegar ya.
          </p>
        </>,
        <>
          <p>
            Tu turno. El techo de este lago es {pct(OPTIMO_RESB)}: ni con el mapa en la mano se puede más.
          </p>
          <p>
            <span className="ac-try">Probá: llegá al 60 % con la política codiciosa</span>
            <br />
            Combiná las tres perillas y la cantidad de partidas. Si te trabás, volvé a α chico y ε chico, y paciencia.
          </p>
        </>,
      ]}
    />
  );
}

function LabGraphic({ step }: { step: number }) {
  const [cfg, setCfg] = useState(LAB[0]);
  const sim = useSim(() => new Agente(LAGO_RESB, { algo: "q", ...LAB[0] }, 31));
  const [cod, setCod] = useState(0);
  const [done, mark] = useReto("lab-60");

  useStepEffect(step, (s) => {
    const c = LAB[s] ?? LAB[0];
    setCfg(c);
    setCod(0);
    sim.reiniciar(new Agente(LAGO_RESB, { algo: "q", ...c }, 31));
  });

  const medir = () => {
    const e = evaluar(LAGO_RESB, sim.ref.current.Q, 500, 5 + sim.ref.current.episodios).exito;
    setCod(e);
    if (e >= 0.6) mark();
  };
  const set = (p: Partial<typeof cfg>) => {
    setCfg((c) => ({ ...c, ...p }));
    sim.ref.current.ajustar(p);
  };
  const v = sim.vista;
  const curva = suavizar(v.exitos, 100);
  const n = Math.max(500, Math.ceil(v.episodios / 500) * 500);
  return (
    <Frame
      readout={
        <Readout
          label={`Partida ${fmt(v.episodios, 0)}`}
          value={`codiciosa: ${pct(cod)}`}
          sub={`entrenando (últimas 100): ${pct(v.exitos.length ? v.exitos.slice(-100).reduce((x, y) => x + y, 0) / Math.min(100, v.exitos.length) : 0)}`}
        />
      }
      controls={
        <>
          <Btn
            onClick={() => {
              sim.sync(sim.ref.current.paso());
            }}
          >
            Paso
          </Btn>
          <Btn
            onClick={() => {
              sim.sync(sim.ref.current.episodio());
              medir();
            }}
          >
            Episodio
          </Btn>
          <Btn
            solid
            onClick={() => {
              sim.ref.current.episodiosN(100);
              sim.sync();
              medir();
            }}
          >
            100 episodios
          </Btn>
          <Btn
            onClick={() => {
              setCod(0);
              sim.reiniciar(new Agente(LAGO_RESB, { algo: "q", ...cfg }, 31));
            }}
          >
            Reiniciar
          </Btn>
          <Range label="α" value={cfg.alpha} min={0.01} max={1} step={0.01} onChange={(x) => set({ alpha: x })} format={(x) => fmt(x, 2)} />
          <Range label="γ" value={cfg.gamma} min={0.3} max={0.99} step={0.01} onChange={(x) => set({ gamma: x })} format={(x) => fmt(x, 2)} />
          <Range label="ε" value={cfg.eps} min={0} max={1} step={0.01} onChange={(x) => set({ eps: x })} format={(x) => fmt(x, 2)} />
          {step === 3 && <RetoBadge done={done}>codiciosa ≥ 60 %</RetoBadge>}
        </>
      }
    >
      <Canvas label="Laboratorio de Q-Learning: tabla Q sobre el lago resbaloso y curva de éxito">
        {(w, h) => {
          const ch = w < 520 ? 70 : Math.max(96, Math.min(150, h * 0.32));
          const k = cajaGrilla(LAGO_RESB, 12, 80, w - 24, h - 80 - ch - 68);
          return (
            <>
              <GrillaQ m={LAGO_RESB} k={k} Q={v.Q} flechas robot={v.robot} marca={v.ultima ? { s: v.ultima.s, a: v.ultima.a } : null} />
              <Curva x={8} y={h - ch - 62} w={w - 16} h={ch} series={[{ data: curva, color: "#0a0a0a" }]} dom={[0, 1]} n={n} yf={(x) => pct(x)} ref0={{ v: OPTIMO_RESB, label: "techo" }} />
            </>
          );
        }}
      </Canvas>
      <PanelRegla t={v.ultima} alpha={cfg.alpha} gamma={cfg.gamma} compacto />
    </Frame>
  );
}
