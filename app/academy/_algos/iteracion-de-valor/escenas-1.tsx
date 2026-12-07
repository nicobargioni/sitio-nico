"use client";

import { useMemo, useState } from "react";
import { Axes, Btn, CORAL, CYAN, Canvas, Frame, MR, Range, Readout, Scene, Term, fmt, makeScale, rng, useStepReset } from "@/app/academy/_kit";
import { Grilla, geo } from "./comun";
import { CIUDAD, NOMBRE_ACCION, RECOMPENSA, distancias, episodio, esTerminal, politica, resolver, transiciones } from "./math";

const SLIP = 0.2;
const GAMMA = 0.9;
const SOL = resolver(CIUDAD, GAMMA, SLIP);
const POL = politica(CIUDAD, SOL.V, GAMMA, SLIP);
const DIST = distancias(CIUDAD);

/* ═══════════════════════ 1. ¿Cuánto vale estar acá? ═══════════════════════ */

export function EscenaIntro() {
  return (
    <Scene
      id="cadete"
      eyebrow="Empecemos por vos"
      title="¿Cuánto vale estar en esta esquina?"
      graphic={(step) => <CadeteGraphic step={step} />}
      steps={[
        <>
          <p>
            Sos cadete en bicicleta y tenés que llevar un pedido a la casilla cian (+1). Las grises son manzanas
            cerradas y las coral son pozos en la calle: si caés en uno, el pedido se arruina (−1).
          </p>
          <p>
            <span className="ac-try">Probá: tocá una esquina para salir desde ahí</span>
            <br />
            La línea marca el camino más corto y arriba ves cuántas cuadras son.
          </p>
        </>,
        <>
          <p>
            Ahora llueve. Una de cada cinco veces la bici patina y te vas para un costado. La distancia ya no alcanza:
            salir pegado a un pozo es más arriesgado que dar una vuelta.
          </p>
          <p>
            <span className="ac-try">Probá: tocá «Otra salida»</span>
            <br />
            Cada salida es un recorrido con resbalones sorteados. Algunos terminan en el pozo.
          </p>
        </>,
        <>
          <p>
            Lo que querés saber de cada esquina es un número, su <Term k="valor">valor</Term>: <strong>cuánto vale estar ahí</strong>, contando el premio
            al que podés llegar, lo lejos que está y el riesgo del camino. Es lo que ves ahora en cada casilla.
          </p>
          <p>
            Las esquinas cerca de la entrega valen casi 1; las del fondo, poco; las que están al lado de un pozo, menos
            de lo que dice su distancia. Esta lección te muestra cómo se calculan esos números y cómo, con ellos, el
            cadete sabe qué hacer en cada esquina.
          </p>
        </>,
      ]}
    />
  );
}

function CadeteGraphic({ step }: { step: number }) {
  const [desde, setDesde] = useState(CIUDAD.inicio);
  const [salida, setSalida] = useState(0);
  useStepReset(step, () => setSalida(0));
  const camino = useMemo(() => {
    if (step === 0) {
      // camino más corto siguiendo la distancia
      const c = [desde];
      let s = desde;
      while (DIST[s] > 0 && DIST[s] < Infinity && c.length < 60) {
        const vec = [s - CIUDAD.w, s + 1, s + CIUDAD.w, s - 1].filter((n) => n >= 0 && n < CIUDAD.c.length && Math.abs((n % CIUDAD.w) - (s % CIUDAD.w)) <= 1);
        const nx = vec.find((n) => DIST[n] === DIST[s] - 1 || CIUDAD.c[n] === "G");
        if (nx === undefined) break;
        c.push(nx);
        s = nx;
        if (CIUDAD.c[s] === "G") break;
      }
      return c;
    }
    return episodio(CIUDAD, POL, SLIP, 300 + salida * 13, desde);
  }, [step, desde, salida]);
  const fin = CIUDAD.c[camino[camino.length - 1]];
  const d = DIST[desde];
  const onCell = (s: number) => {
    if (CIUDAD.c[s] !== ".") return;
    setDesde(s);
  };
  return (
    <Frame
      readout={
        step === 0 ? (
          <Readout label="Desde la esquina marcada" value={d === Infinity ? "no hay camino" : `${d} cuadras`} sub="sin resbalar" />
        ) : step === 1 ? (
          <Readout label={`Salida ${salida + 1} con lluvia`} value={fin === "G" ? `entregado en ${camino.length - 1} pasos` : fin === "P" ? "cayó en un pozo" : "sigue dando vueltas"} sub="1 de cada 5 movidas patina hacia un costado" />
        ) : (
          <Readout label="Cuánto vale esta esquina" value={fmt(SOL.V[desde], 2)} sub="con lluvia · premio lejano vale menos" />
        )
      }
      controls={
        step === 1 ? (
          <Btn solid onClick={() => setSalida((x) => x + 1)}>
            Otra salida
          </Btn>
        ) : undefined
      }
    >
      <Canvas label="Mapa de la ciudad con la entrega, manzanas cerradas y pozos; tocá una esquina para salir desde ahí">
        {(w, h) => {
          const g = geo(CIUDAD, w, h, 84);
          return <Grilla m={{ ...CIUDAD, inicio: desde }} g={g} V={step >= 2 ? SOL.V : undefined} nums={step >= 2} camino={step < 2 ? camino : undefined} agente={camino[camino.length - 1]} onCell={onCell} etiquetaCelda="Salir desde la esquina" />;
        }}
      </Canvas>
    </Frame>
  );
}

/* ═══════════════════════ 2. Vocabulario ═══════════════════════ */

export function EscenaVocabulario() {
  return (
    <Scene
      id="vocabulario"
      eyebrow="El vocabulario"
      title="Estados, acciones y un premio que llega tarde"
      graphic={(step) => <VocabGraphic step={step} />}
      steps={[
        <>
          <p>
            Esto es <Term k="aprendizaje-por-refuerzo">aprendizaje por refuerzo</Term>: no hay una tabla con respuestas.
            Hay un <Term k="agente">agente</Term> (el cadete) que actúa en un <Term k="entorno">entorno</Term> (la
            ciudad) y aprende de las consecuencias.
          </p>
          <p>
            Cada casilla es un <Term k="estado">estado</Term>. En cada una puede elegir una de cuatro{" "}
            <Term k="accion">acciones</Term>: arriba, derecha, abajo, izquierda. La regla que dice adónde va a parar es
            la <Term k="transicion">transición</Term>. Con lluvia es <Term k="estocastico">estocástica</Term>: 80 % adonde quería y 10 % a cada costado.
          </p>
        </>,
        <>
          <p>
            <span className="ac-try">Probá: mové al cadete con las flechas de abajo</span>
            <br />
            Fijate en la lectura de arriba: la <Term k="recompensa">recompensa</Term> de cada paso es 0. Sólo cambia al
            llegar a la entrega o a un pozo, que son <Term k="estado-terminal">estados terminales</Term>: terminan el{" "}
            <Term k="episodio">episodio</Term>.
          </p>
        </>,
        <>
          <p>
            Ese es el problema nuevo respecto de los bandidos: <strong>la recompensa llega tarde</strong>. Diez pasos
            con 0 y al final un +1. ¿Cuál de esos diez pasos fue el bueno?
          </p>
          <p>
            El valor de un estado responde eso sin mirar pasos sueltos: si el estado vale mucho, llegar a él fue buena
            idea. El mérito del premio final se reparte hacia atrás, casilla por casilla.
          </p>
        </>,
        <>
          <p>
            Todo junto tiene nombre: <Term k="mdp">proceso de decisión de Markov</Term> (MDP, por <em>Markov decision
            process</em>). Son cinco piezas:
          </p>
          <p className="ac-eq">estados S · acciones A · transiciones P · recompensas R · descuento γ</p>
          <p>
            «De Markov» quiere decir que lo que pasa después depende sólo de dónde estás ahora, no de cómo llegaste. La
            γ es la pieza que falta explicar, y es la del capítulo que sigue.
          </p>
        </>,
      ]}
    />
  );
}

type Viaje = { s: number; t: number; G: number; ultR: number; log: string[]; fin: boolean; seed: number };
const VIAJE0: Viaje = { s: CIUDAD.inicio, t: 0, G: 0, ultR: 0, log: [], fin: false, seed: 1 };

function VocabGraphic({ step }: { step: number }) {
  const [v, setV] = useState<Viaje>(VIAJE0);
  useStepReset(step, () => setV(VIAJE0));
  const mover = (a: number) => {
    if (v.fin) return;
    const r = rng(v.seed * 7 + v.t * 131);
    const tr = transiciones(CIUDAD, v.s, a, SLIP);
    let u = r.next();
    let d = tr[tr.length - 1][0];
    for (const [dest, p] of tr) {
      if (u < p) {
        d = dest;
        break;
      }
      u -= p;
    }
    const c = CIUDAD.c[d];
    const rr = RECOMPENSA[c];
    const patino = d !== transiciones(CIUDAD, v.s, a, 0)[0][0];
    setV({ s: d, t: v.t + 1, G: v.G + rr, ultR: rr, log: [...v.log, `${NOMBRE_ACCION[a]}${patino ? " (patinó)" : ""}`], fin: esTerminal(c), seed: v.seed });
  };
  const tarde = step >= 2;
  return (
    <Frame
      readout={
        <Readout
          label={step === 3 ? "MDP: (S, A, P, R, γ)" : `Paso ${v.t}${v.log.length ? ` · ${v.log[v.log.length - 1]}` : ""}`}
          value={step === 3 ? `${CIUDAD.c.filter((c) => c === ".").length} estados · 4 acciones` : `recompensa ${fmt(v.ultR, 0)}`}
          sub={step === 3 ? "con lluvia: 80 % adonde querés, 10 % a cada costado" : v.fin ? (v.ultR > 0 ? "¡entregado! terminó el episodio" : "pozo: terminó el episodio") : `acumulada: ${fmt(v.G, 0)}`}
        />
      }
      controls={
        step === 1 || step === 2 ? (
          <>
            {[3, 0, 2, 1].map((a) => (
              <Btn key={a} onClick={() => mover(a)} disabled={v.fin}>
                {["↑", "→", "↓", "←"][a]}
              </Btn>
            ))}
            <Btn onClick={() => setV({ ...VIAJE0, seed: v.seed + 1 })} disabled={!v.t}>
              Volver a salir
            </Btn>
          </>
        ) : undefined
      }
    >
      <Canvas label="El cadete en el mapa; cada paso da recompensa cero salvo al llegar a la entrega o a un pozo">
        {(w, h) => {
          const g = geo(CIUDAD, w, h, 84, tarde ? 46 : 12);
          return (
            <Grilla m={CIUDAD} g={g} agente={v.s} V={step === 2 ? SOL.V : undefined} nums={step === 2}>
              {tarde && (
                <g>
                  {Array.from({ length: 10 }, (_, i) => {
                    const bw = Math.min(30, (w - 40) / 10 - 4);
                    const x = (w - 10 * (bw + 4)) / 2 + i * (bw + 4);
                    const y = h - 38;
                    return (
                      <g key={i}>
                        <rect x={x} y={y} width={bw} height={26} rx={6} fill={i === 9 ? CYAN : "#e9eef2"} />
                        <text x={x + bw / 2} y={y + 17} textAnchor="middle" fontSize={11.5} fontWeight={700} fill={i === 9 ? "#fff" : "var(--fg)"}>
                          {i === 9 ? "+1" : "0"}
                        </text>
                      </g>
                    );
                  })}
                </g>
              )}
            </Grilla>
          );
        }}
      </Canvas>
    </Frame>
  );
}

/* ═══════════════════════ 3. Descuento ═══════════════════════ */

export function EscenaDescuento() {
  return (
    <Scene
      id="descuento"
      eyebrow="Paciencia"
      title="Un premio mañana vale menos que hoy"
      graphic={(step) => <DescuentoGraphic step={step} />}
      steps={[
        <>
          <p>
            El agente quiere maximizar la suma de todos los premios que vienen, el{" "}
            <Term k="retorno">retorno</Term>. Pero un premio lejano cuenta menos: cada paso de espera lo multiplica por
            un número γ (gamma) entre 0 y 1, el <Term k="descuento">factor de descuento</Term>.
          </p>
          <p className="ac-eq">G = r₁ + γ·r₂ + γ²·r₃ + γ³·r₄ + …</p>
          <p>
            Las barras muestran cuánto vale hoy un premio de 1 que llega dentro de t pasos.
          </p>
        </>,
        <>
          <p>
            <span className="ac-try">Probá: mové γ</span>
            <br />
            Con γ = 0,9, un premio a diez pasos vale 0,9⁹ ≈ 0,39 hoy. Por eso, sin lluvia, la esquina de salida del
            cadete, a diez cuadras de la entrega, valdría 0,39.
          </p>
        </>,
        <>
          <p>
            γ cerca de 0 hace un agente <strong>miope</strong>: sólo le importa lo inmediato. γ cerca de 1, uno{" "}
            <strong>paciente</strong>: el premio a 50 pasos casi vale lo mismo que el de ahora.
          </p>
          <p>
            ¿Por qué descontar? Porque el futuro es incierto (el episodio se puede cortar), porque antes suele ser mejor
            que después, y porque así la suma infinita da un número finito. Una regla útil: γ mira más o menos 1 ÷ (1 −
            γ) pasos hacia adelante. Con 0,9, unos 10.
          </p>
        </>,
      ]}
    />
  );
}

function DescuentoGraphic({ step }: { step: number }) {
  const [gamma, setGamma] = useState(GAMMA);
  useStepReset(step, (s) => setGamma(s === 2 ? 0.5 : GAMMA));
  const T = 20;
  const horiz = gamma >= 0.999 ? Infinity : 1 / (1 - gamma);
  return (
    <Frame
      readout={<Readout label={`γ = ${fmt(gamma, 2)}`} value={`a 10 pasos vale ${fmt(Math.pow(gamma, 9), 2)}`} sub={`mira unos ${horiz === Infinity ? "∞" : fmt(horiz, 0)} pasos hacia adelante`} />}
      controls={step >= 1 ? <Range label="γ" value={gamma} min={0} max={0.99} step={0.01} onChange={setGamma} format={(v) => fmt(v, 2)} /> : undefined}
    >
      <Canvas label="Cuánto vale hoy un premio de 1 según cuántos pasos falten, para el gamma elegido">
        {(w, h) => {
          const s = makeScale(w, h, [-0.5, T - 0.5], [0, 1.05], { ...MR, R: 18 });
          const bw = ((s.w - s.L - s.R) / T) * 0.7;
          return (
            <>
              <Axes s={s} xt={[0, 5, 10, 15]} xf={(v) => fmt(v + 1, 0)} yt={[0, 0.25, 0.5, 0.75, 1]} yf={(v) => fmt(v, 2)} xl="Pasos hasta el premio" yl="Valor hoy" />
              {Array.from({ length: T }, (_, t) => {
                const v = Math.pow(gamma, t);
                return <rect key={t} x={s.sx(t) - bw / 2} y={s.sy(v)} width={bw} height={Math.max(0, s.sy(0) - s.sy(v))} rx={2} fill={t === 9 ? CORAL : CYAN} opacity={t === 9 ? 1 : 0.8} />;
              })}
              <text x={s.sx(9)} y={s.sy(Math.pow(gamma, 9)) - 6} textAnchor="middle" fontSize={12} fontWeight={700} fill={CORAL} stroke="#fff" strokeWidth={3} paintOrder="stroke">
                {fmt(Math.pow(gamma, 9), 2)}
              </text>
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}
