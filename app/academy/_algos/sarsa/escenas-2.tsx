"use client";

/** La carrera lado a lado en el acantilado y qué pasa cuando cambia ε. */

import { useRef, useState } from "react";
import { Btn, Canvas, Frame, Range, Readout, RetoBadge, Scene, Term, fmt, useReto, useStepEffect } from "@/app/academy/_kit";
import { Curva, GrillaQ, cajaGrilla, useVisible, type Caja } from "../_rl-comun/graficos";
import { Agente, caminoCodicioso, suavizar } from "../_rl-comun/mundos";
import { useBucle, useSim } from "../_rl-comun/sim";
import { COL_Q, COL_S, RotuloAcantilado, n1 } from "./comun";
import { CARRERA, CARRERA_EP, CARRERA_RES, CLIFF, SEMILLA_CARRERA, entrenarPar } from "./datos";

const media = (v: number[]) => (v.length ? v.reduce((a, b) => a + b, 0) / v.length : 0);
const largo = (c: number[]) => (CLIFF.celdas[c[c.length - 1]] === "G" ? `${c.length - 1} pasos` : "no llega");

/* ═══════════════════════ 4. La carrera ═══════════════════════ */

export function EscenaCarrera() {
  return (
    <Scene
      id="carrera"
      eyebrow="Lado a lado"
      title="Dos alumnos, el mismo acantilado"
      tall
      graphic={(step) => <CarreraGraphic step={step} />}
      steps={[
        <>
          <p>
            Pongamos a los dos a aprender en el mismo acantilado, con la misma semilla y los mismos ajustes: ε = 0,1, α =
            0,5 y γ = 1. Arriba, Q-Learning en <span className="ac-k">coral</span>; abajo, SARSA en{" "}
            <span className="ac-c">cian</span>.
          </p>
          <p>Ninguno conoce el mapa. Arrancan con la tabla en 0 y aprenden a los golpes.</p>
        </>,
        <>
          <p>
            <span className="ac-try">Probá: «Correr 500»</span>
            <br />
            Mirá las curvas de abajo: la recompensa de cada episodio, promediada de a 20.
          </p>
          <p>
            Las dos empiezan muy abajo, porque al principio los dos se caen todo el tiempo. Después se separan: la cian
            queda arriba.
          </p>
        </>,
        <>
          <p>
            Ahora mirá las líneas gruesas: la ruta que cada uno haría si dejara de explorar. Q-Learning aprendió la ruta
            pegada al borde, {CARRERA_RES.q.camino} pasos, la óptima. SARSA aprendió una que sube y cruza lejos:{" "}
            {CARRERA_RES.s.camino} pasos.
          </p>
          <p>
            Es lo mismo que te pasó a vos con el celular. Q-Learning eligió la ruta del que nunca se distrae; SARSA, la del
            que sabe que se va a distraer.
          </p>
        </>,
        <>
          <p>
            El costo de la ruta óptima se paga mientras se aprende. En los últimos 100 episodios, Q-Learning promedió{" "}
            {n1(CARRERA_RES.q.media)} puntos por episodio y SARSA {n1(CARRERA_RES.s.media)}. En los 500, Q-Learning se cayó{" "}
            {CARRERA_RES.q.caidas} veces y SARSA {CARRERA_RES.s.caidas}.
          </p>
          <p>
            Q-Learning sabe el mejor camino y lo camina mal. SARSA camina bien un camino peor. Esa es la diferencia entre
            aprender <Term k="off-policy">fuera de política</Term> y <Term k="on-policy">sobre la política</Term>.
          </p>
        </>,
      ]}
    />
  );
}

function CarreraGraphic({ step }: { step: number }) {
  const stage = useRef<HTMLDivElement>(null);
  const visible = useVisible(stage);
  const crearQ = () => new Agente(CLIFF, { ...CARRERA, algo: "q" }, SEMILLA_CARRERA);
  const crearS = () => new Agente(CLIFF, { ...CARRERA, algo: "sarsa" }, SEMILLA_CARRERA);
  const q = useSim(crearQ);
  const s = useSim(crearS);
  const [run, setRun] = useState(false);

  useStepEffect(step, (st) => {
    if (st === 1 && q.ref.current.episodios === 0) setRun(true);
    if (st >= 2 && q.ref.current.episodios < CARRERA_EP) {
      q.ref.current.episodiosN(CARRERA_EP - q.ref.current.episodios);
      s.ref.current.episodiosN(CARRERA_EP - s.ref.current.episodios);
      q.sync();
      s.sync();
    }
  });

  useBucle(visible && run, () => {
    const n = Math.min(5, CARRERA_EP - q.ref.current.episodios);
    q.ref.current.episodiosN(n);
    s.ref.current.episodiosN(n);
    q.sync();
    s.sync();
    if (q.ref.current.episodios >= CARRERA_EP) {
      setRun(false);
      return false;
    }
    return true;
  });

  const vq = q.vista;
  const vs = s.vista;
  const cq = caminoCodicioso(CLIFF, vq.Q);
  const cs = caminoCodicioso(CLIFF, vs.Q);
  const listo = vq.episodios >= CARRERA_EP;
  return (
    <div ref={stage} style={{ height: "100%" }}>
      <Frame
        readout={
          <Readout
            label={`Episodio ${vq.episodios}${vq.episodios <= CARRERA_EP ? ` de ${CARRERA_EP}` : ""} · media de los últimos 50`}
            value={`Q-L ${n1(media(vq.hist.slice(-50)))} · SARSA ${n1(media(vs.hist.slice(-50)))}`}
            sub={`caídas: Q-Learning ${vq.caidas} · SARSA ${vs.caidas}`}
          />
        }
        controls={
          <>
            <Btn
              onClick={() => {
                q.ref.current.episodiosN(1);
                s.ref.current.episodiosN(1);
                q.sync();
                s.sync();
              }}
            >
              1 episodio
            </Btn>
            <Btn solid disabled={listo} onClick={() => setRun((r) => !r)}>
              {run ? "Pausar" : "Correr 500"}
            </Btn>
            <Btn
              onClick={() => {
                setRun(false);
                q.reiniciar(crearQ());
                s.reiniciar(crearS());
              }}
            >
              Reiniciar
            </Btn>
          </>
        }
      >
        <Canvas label="Q-Learning y SARSA aprendiendo en el acantilado, con sus rutas y sus curvas de recompensa">
          {(w, h) => {
            const top = 84;
            const ch = Math.max(92, Math.min(150, (h - top) * 0.34));
            const gh = (h - top - ch - 26) / 2;
            const kq = cajaGrilla(CLIFF, 10, top + 14, w - 20, gh - 14);
            const ks = cajaGrilla(CLIFF, 10, top + gh + 26, w - 20, gh - 14);
            return (
              <>
                <text x={kq.x} y={kq.y - 4} fontSize={12} fontWeight={700} fill={COL_Q}>
                  Q-Learning · ruta: {largo(cq)}
                </text>
                <GrillaQ m={CLIFF} k={kq} Q={vq.Q} camino={vq.episodios ? cq : undefined} caminoColor={COL_Q} robot={vq.robot} />
                <RotuloAcantilado k={kq} />
                <text x={ks.x} y={ks.y - 4} fontSize={12} fontWeight={700} fill={COL_S}>
                  SARSA · ruta: {largo(cs)}
                </text>
                <GrillaQ m={CLIFF} k={ks} Q={vs.Q} camino={vs.episodios ? cs : undefined} caminoColor={COL_S} robot={vs.robot} />
                <RotuloAcantilado k={ks} />
                <Curva
                  x={8}
                  y={h - ch - 6}
                  w={w - 16}
                  h={ch}
                  series={[
                    { data: suavizar(vq.hist, 20), color: COL_Q },
                    { data: suavizar(vs.hist, 20), color: COL_S },
                  ]}
                  dom={[-100, 0]}
                  n={CARRERA_EP}
                  yl="recompensa por episodio"
                  ref0={{ v: -13, label: "ruta óptima −13", color: "#6b7280" }}
                />
              </>
            );
          }}
        </Canvas>
      </Frame>
    </div>
  );
}

/* ═══════════════════════ 5. ¿Y si bajo ε? ═══════════════════════ */

type Res = { cq: number[]; cs: number[]; mq: number; ms: number; eps: number; decae: boolean };
function correr(eps: number, decae: boolean): Res {
  const p = entrenarPar(eps, SEMILLA_CARRERA, CARRERA_EP, decae);
  return {
    cq: caminoCodicioso(CLIFF, p.q.Q),
    cs: caminoCodicioso(CLIFF, p.s.Q),
    mq: media(p.q.hist.slice(-100)),
    ms: media(p.s.hist.slice(-100)),
    eps,
    decae,
  };
}
const PRESET = [
  { eps: 0.1, decae: false },
  { eps: 0.3, decae: false },
  { eps: 0.1, decae: true },
  { eps: 0.1, decae: false },
];

export function EscenaEpsilon() {
  return (
    <Scene
      id="epsilon"
      eyebrow="La perilla"
      title="Cuánto te distraés decide qué aprendés"
      graphic={(step) => <EpsGraphic step={step} />}
      steps={[
        <>
          <p>
            Las dos rutas en la misma grilla: <span className="ac-k">coral</span> la de Q-Learning,{" "}
            <span className="ac-c">cian</span> la de SARSA, después de 500 episodios con ε = 0,1.
          </p>
          <p>
            <span className="ac-try">Probá: mové ε y tocá «Entrenar»</span>
            <br />
            Cada vez se entrenan los dos de cero, con la misma semilla.
          </p>
        </>,
        <>
          <p>
            Con ε = 0,3 la ruta de Q-Learning no cambia: sigue pegada al borde, porque aprende lo que haría si no
            explorara. La de SARSA ya estaba en la fila de arriba y ahí se queda.
          </p>
          <p>Lo que cambia es el precio: mirá cuánto peor le va a Q-Learning mientras entrena.</p>
        </>,
        <>
          <p>
            Ahora ε arranca en 0,1 y se multiplica por 0,99 en cada episodio, así que hacia el final casi no explora. A
            medida que SARSA deja de distraerse, el borde le da menos miedo: su ruta baja a la fila del medio.
          </p>
          <p>
            <span className="ac-try">Probá: hacé que las dos rutas coincidan</span>
            <br />
            Pista: ¿qué pasa si ε es 0 desde el principio?
          </p>
        </>,
        <>
          <p>
            Esto es lo que dice la teoría: si ε baja a cero con el tiempo, SARSA también llega a la ruta óptima. Q-Learning
            aprende la mejor política para cuando dejes de explorar; SARSA, la mejor para cómo explorás ahora.
          </p>
          <p>
            ¿Y ε = 0 no era mala idea? Acá no tanto: cada paso cuesta −1 y la tabla arranca en 0, así que lo que todavía no
            probó siempre parece mejor que lo que ya probó. Eso lo empuja a explorar sin necesidad de azar.
          </p>
        </>,
      ]}
    />
  );
}

function EpsGraphic({ step }: { step: number }) {
  const [eps, setEps] = useState(0.1);
  const [decae, setDecae] = useState(false);
  const [r, setR] = useState<Res>(() => correr(0.1, false));
  const [done, mark] = useReto("mismo-camino");

  const entrenar = (e: number, d: boolean) => {
    const x = correr(e, d);
    setR(x);
    if (x.cq.join() === x.cs.join() && CLIFF.celdas[x.cq[x.cq.length - 1]] === "G") mark();
  };
  useStepEffect(step, (s) => {
    const p = PRESET[s] ?? PRESET[0];
    setEps(p.eps);
    setDecae(p.decae);
    if (p.eps !== r.eps || p.decae !== r.decae) entrenar(p.eps, p.decae);
  });
  const igual = r.cq.join() === r.cs.join();
  return (
    <Frame
      readout={
        <Readout
          label={`ε = ${fmt(r.eps, 2)}${r.decae ? " y bajando" : ""} · 500 episodios`}
          value={igual ? "las dos rutas coinciden" : `Q-L ${largo(r.cq)} · SARSA ${largo(r.cs)}`}
          sub={`media de los últimos 100: Q-L ${n1(r.mq)} · SARSA ${n1(r.ms)}`}
        />
      }
      controls={
        <>
          <Range label="ε" value={eps} min={0} max={0.3} step={0.01} onChange={setEps} format={(v) => fmt(v, 2)} />
          <Btn active={decae} onClick={() => setDecae(!decae)}>
            ε que baja
          </Btn>
          <Btn solid onClick={() => entrenar(eps, decae)}>
            Entrenar
          </Btn>
          {step === 2 && <RetoBadge done={done}>que las rutas coincidan</RetoBadge>}
        </>
      }
    >
      <Canvas label="Rutas aprendidas por Q-Learning y por SARSA en el acantilado según ε">
        {(w, h) => {
          const k = cajaGrilla(CLIFF, 10, 96, w - 20, h - 104);
          const off = Math.max(2, k.cel * 0.08);
          return (
            <>
              <GrillaQ m={CLIFF} k={k} tris={false} />
              <RotuloAcantilado k={k} />
              <Ruta k={k} c={r.cs} color={COL_S} dy={-off} />
              <Ruta k={k} c={r.cq} color={COL_Q} dy={off} />
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}

function Ruta({ k, c, color, dy }: { k: Caja; c: number[]; color: string; dy: number }) {
  return (
    <polyline
      points={c.map((s) => `${k.x + ((s % 12) + 0.5) * k.cel},${k.y + (Math.floor(s / 12) + 0.5) * k.cel + dy}`).join(" ")}
      fill="none"
      stroke={color}
      strokeWidth={Math.max(2.5, k.cel * 0.09)}
      strokeLinejoin="round"
      strokeLinecap="round"
    />
  );
}
