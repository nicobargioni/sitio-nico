"use client";

/** Apertura de SARSA: el sendero junto al acantilado, de dónde sale el nombre y la diferencia en una línea. */

import { useMemo, useRef, useState } from "react";
import { Btn, Canvas, Frame, INK, Range, Readout, RetoBadge, Scene, Term, fmt, rng, useReto, useStepOverride, useStepReset } from "@/app/academy/_kit";
import { GrillaQ, cajaGrilla, centro, useVisible } from "../_rl-comun/graficos";
import { ACCIONES, FLECHA, pasoMundo } from "../_rl-comun/mundos";
import { useBucle } from "../_rl-comun/sim";
import { COL_Q, COL_S, RotuloAcantilado, n1 } from "./comun";
import { CLIFF, RUTAS, RUTA_RES, TABLA_Q, caminarRuta, caminoRuta, rutaPolitica } from "./datos";

const [BORDE, MEDIO, LEJOS] = RUTA_RES;
const COLR = ["#7c3aed", "#0a0a0a", "#059669"];

/* ═══════════════════════ 1. El sendero junto al acantilado ═══════════════════════ */

export function EscenaIntro() {
  return (
    <Scene
      id="acantilado"
      eyebrow="Empecemos por vos"
      title="El camino corto pasa por el borde"
      graphic={(step) => <RutasGraphic step={step} />}
      steps={[
        <>
          <p>
            Tenés que cruzar un sendero de montaña. Abajo a la izquierda está la salida; abajo a la derecha, la llegada.
            Entre las dos, un acantilado. Cada paso te cuesta 1 punto, y caerte te cuesta 100 y te manda de vuelta al
            principio.
          </p>
          <p>
            Hay un detalle: vas mirando el celular. Uno de cada diez pasos lo das sin mirar, en cualquier dirección. El
            robot de la grilla ya está caminando así, pegado al borde.
          </p>
        </>,
        <>
          <p>
            <span className="ac-try">Probá: elegí una ruta</span>
            <br />
            Arriba ves el promedio de 200 cruces con esa ruta.
          </p>
          <p>
            Pegada al borde son 13 pasos, la más corta. Pero con distracciones promedia {n1(BORDE.d.media)} puntos, con{" "}
            {BORDE.d.caidas} caídas en 200 cruces. Por el medio: {n1(MEDIO.d.media)}. Lejos del borde:{" "}
            {n1(LEJOS.d.media)}.
          </p>
        </>,
        <>
          <p>
            ¿Y si dejás el celular? Con 0 distracciones la ruta del borde vuelve a ganar: 13 pasos, −13 puntos, y nunca te
            caés.
          </p>
          <p>
            <span className="ac-try">Probá: mové las distracciones</span>
            <br />
            Fijate en qué punto deja de convenir el borde.
          </p>
          <p>La mejor ruta depende de cuánto te vas a seguir equivocando mientras caminás.</p>
        </>,
        <>
          <p>
            Esa es toda la lección. <Term k="q-learning">Q-Learning</Term> aprende la ruta del borde: la mejor si algún día
            dejás de distraerte. Mientras aprende, se cae seguido.
          </p>
          <p>
            <Term k="sarsa">SARSA</Term> aprende la mejor ruta <em>para cómo caminás de verdad</em>, distracciones
            incluidas. Y la diferencia entre los dos es una sola palabra de la fórmula.
          </p>
        </>,
      ]}
    />
  );
}

type Paseo = { s: number; caidas: number; metas: number };

function RutasGraphic({ step }: { step: number }) {
  const stage = useRef<HTMLDivElement>(null);
  const visible = useVisible(stage);
  const [ruta, setRuta] = useStepOverride(step, 0);
  const [eps, setEps] = useStepOverride(step, step === 2 ? 0 : 0.1);
  const [p, setP] = useState<Paseo>({ s: CLIFF.inicio, caidas: 0, metas: 0 });
  const [u] = useState(() => rng(5).next);
  const [done, mark] = useReto("ruta-segura");
  useStepReset(step, () => setP({ s: CLIFF.inicio, caidas: 0, metas: 0 }));
  const fila = RUTAS[ruta].fila;
  const res = useMemo(() => caminarRuta(fila, eps, 200, 4), [fila, eps]);
  const todas = useMemo(() => RUTAS.map((r) => caminarRuta(r.fila, eps, 200, 4).media), [eps]);

  useBucle(
    visible,
    () => {
      const pol = rutaPolitica(fila);
      const a = u() < eps ? Math.floor(u() * 4) : pol(p.s);
      const r = pasoMundo(CLIFF, p.s, a, 0);
      if (r.cayo) setP({ ...p, s: CLIFF.inicio, caidas: p.caidas + 1 });
      else if (r.fin) setP({ ...p, s: CLIFF.inicio, metas: p.metas + 1 });
      else setP({ ...p, s: r.s2 });
      return true;
    },
    150,
  );

  const elegir = (i: number) => {
    setRuta(i);
    setP({ s: CLIFF.inicio, caidas: 0, metas: 0 });
    const mejor = todas.indexOf(Math.max(...todas));
    if (step === 1 && i === mejor && eps >= 0.05) mark();
  };

  return (
    <div ref={stage} style={{ height: "100%" }}>
      <Frame
        readout={
          <Readout
            label={`${RUTAS[ruta].n} · ${fmt(eps * 100, 0)} % de pasos sin mirar`}
            value={`${n1(res.media)} puntos por cruce`}
            sub={`${res.caidas} caídas en 200 cruces · el robot: ${p.metas} ${p.metas === 1 ? "llegada" : "llegadas"}, ${p.caidas} ${p.caidas === 1 ? "caída" : "caídas"}`}
          />
        }
        controls={
          <>
            {RUTAS.map((r, i) => (
              <Btn key={r.n} active={i === ruta} onClick={() => elegir(i)}>
                {r.n}
              </Btn>
            ))}
            {step >= 2 && <Range label="Sin mirar" value={eps} min={0} max={0.3} step={0.01} onChange={setEps} format={(v) => `${fmt(v * 100, 0)} %`} />}
            {step === 1 && <RetoBadge done={done}>la ruta con mejor promedio</RetoBadge>}
          </>
        }
      >
        <Canvas label="Grilla de 4 por 12 con un acantilado abajo y tres rutas posibles">
          {(w, h) => {
            const k = cajaGrilla(CLIFF, 10, 92, w - 20, h - 100);
            return (
              <>
                <GrillaQ m={CLIFF} k={k} tris={false} robot={p.s} />
                <RotuloAcantilado k={k} />
                {RUTAS.map((r, i) => {
                  const cam = caminoRuta(r.fila);
                  return (
                    <polyline
                      key={r.n}
                      points={cam.map((s) => centro(CLIFF, k, s).join(",")).join(" ")}
                      fill="none"
                      stroke={COLR[i]}
                      strokeWidth={i === ruta ? 4 : 2}
                      strokeDasharray={i === ruta ? undefined : "5 5"}
                      opacity={i === ruta ? 0.9 : 0.4}
                      strokeLinejoin="round"
                    />
                  );
                })}
              </>
            );
          }}
        </Canvas>
      </Frame>
    </div>
  );
}

/* ═══════════════════════ 2. Historia: de dónde sale el nombre ═══════════════════════ */

const LETRAS = [
  { l: "S", t: "estado", d: "Dónde estás: la casilla (3, 2), al lado del borde." },
  { l: "A", t: "acción", d: "Lo que hacés: ir a la derecha." },
  { l: "R", t: "recompensa", d: "Lo que te cobra el paso: −1." },
  { l: "S′", t: "estado siguiente", d: "Dónde caíste: la casilla (3, 3)." },
  { l: "A′", t: "acción siguiente", d: "Lo que vas a hacer ahí de verdad. Esta vez tocó explorar: ¡abajo, al acantilado!" },
];
const S0 = 25;
const S1 = 26;

export function EscenaHistoria() {
  return (
    <Scene
      id="historia"
      eyebrow="De dónde sale"
      title="Cinco letras en un informe técnico"
      graphic={(step) => <LetrasGraphic step={step} />}
      steps={[
        <>
          <span className="ac-year">Septiembre de 1994</span>
          <p>
            Gavin Rummery y Mahesan Niranjan, del departamento de ingeniería de la Universidad de Cambridge, publican un
            informe técnico: <em>On-line Q-learning using connectionist systems</em>. Proponen una variante de
            Q-Learning y la llaman, sin mucha gracia, «Q-Learning conexionista modificado».
          </p>
          <p>
            El nombre que quedó se lo sugirió Richard Sutton, uno de los padres del aprendizaje por refuerzo. Según se
            cuenta, aparecía apenas en una nota al pie.
          </p>
        </>,
        <>
          <p>
            SARSA son las cinco cosas que el agente necesita para corregir un casillero: <strong>S</strong>tate,{" "}
            <strong>A</strong>ction, <strong>R</strong>eward, <strong>S</strong>tate, <strong>A</strong>ction.
          </p>
          <p>
            <span className="ac-try">Probá: «Siguiente letra»</span>
            <br />
            Cada letra aparece en la grilla.
          </p>
        </>,
        <>
          <p>
            Q-Learning usa las cuatro primeras. La quinta, A′, es la novedad: la acción que el agente <em>de verdad</em> va
            a hacer en el paso siguiente, aunque sea un manotazo al azar.
          </p>
          <p>
            El libro de texto de Sutton y Andrew Barto adoptó el nombre y lo volvió estándar, con el ejemplo del
            acantilado que viste recién.
          </p>
        </>,
      ]}
    />
  );
}

function LetrasGraphic({ step }: { step: number }) {
  const [n, setN] = useStepOverride(step, step === 0 ? 0 : step === 1 ? 1 : 5);
  const L = LETRAS[Math.max(0, n - 1)];
  return (
    <Frame
      readout={n > 0 ? <Readout label={`${L.l} · ${L.t}`} value={LETRAS.slice(0, n).map((x) => x.l).join(" · ")} sub={L.d} /> : <Readout label="Una transición" value="—" sub="tocá «Siguiente letra»" />}
      controls={
        <>
          <Btn solid onClick={() => setN(n >= 5 ? 0 : n + 1)}>
            {n >= 5 ? "Desde el principio" : "Siguiente letra"}
          </Btn>
        </>
      }
    >
      <Canvas label="Una transición en el acantilado con las cinco letras de SARSA">
        {(w, h) => {
          const k = cajaGrilla(CLIFF, 10, 100, w - 20, h - 108);
          const [x0, y0] = centro(CLIFF, k, S0);
          const [x1, y1] = centro(CLIFF, k, S1);
          const c = k.cel;
          const tag = (x: number, y: number, t: string, col: string) => (
            <g>
              <rect x={x - 15} y={y - 11} width={30} height={22} rx={6} fill={col} />
              <text x={x} y={y + 5} textAnchor="middle" fontSize={13} fontWeight={700} fill="#fff">
                {t}
              </text>
            </g>
          );
          return (
            <>
              <GrillaQ m={CLIFF} k={k} tris={false} />
              <RotuloAcantilado k={k} />
              {n >= 1 && <rect x={x0 - c / 2 + 1} y={y0 - c / 2 + 1} width={c - 2} height={c - 2} fill="none" stroke={INK} strokeWidth={2.5} rx={3} />}
              {n >= 1 && tag(x0, y0 - c * 0.9, "S", INK)}
              {n >= 2 && <line x1={x0 + 4} y1={y0} x2={x1 - c * 0.3} y2={y1} stroke={INK} strokeWidth={2.5} markerEnd="url(#fl-s)" />}
              {n >= 2 && tag((x0 + x1) / 2, y0 + c * 0.95, "A", INK)}
              {n >= 3 && (
                <text x={(x0 + x1) / 2} y={y0 - c * 0.15} textAnchor="middle" fontSize={12} fontWeight={700} fill={COL_Q}>
                  −1
                </text>
              )}
              {n >= 3 && tag((x0 + x1) / 2 + 34, y0 - c * 0.9, "R", COL_Q)}
              {n >= 4 && <rect x={x1 - c / 2 + 1} y={y1 - c / 2 + 1} width={c - 2} height={c - 2} fill="none" stroke={COL_S} strokeWidth={2.5} rx={3} />}
              {n >= 4 && tag(x1 + 38, y1 - c * 0.9, "S′", COL_S)}
              {n >= 5 && <line x1={x1} y1={y1 + 4} x2={x1} y2={y1 + c * 0.75} stroke={COL_S} strokeWidth={2.5} strokeDasharray="4 3" markerEnd="url(#fl-c)" />}
              {n >= 5 && tag(x1 + 38, y1 + c * 0.95, "A′", COL_S)}
              <defs>
                <marker id="fl-s" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                  <path d="M0,0 L10,5 L0,10 z" fill={INK} />
                </marker>
                <marker id="fl-c" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                  <path d="M0,0 L10,5 L0,10 z" fill={COL_S} />
                </marker>
              </defs>
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}

/* ═══════════════════════ 3. La diferencia en una línea ═══════════════════════ */

const SP = 29; // casilla al lado del borde, fila 3, columna 6
const VALS = [0, 1, 2, 3].map((a) => TABLA_Q[SP * 4 + a]);
const MAXV = Math.max(...VALS);
const MEANV = VALS.reduce((a, b) => a + b, 0) / 4;
const objetivoMedioSarsa = (eps: number) => -1 + (1 - eps) * MAXV + eps * MEANV;

export function EscenaDiferencia() {
  return (
    <Scene
      id="diferencia"
      eyebrow="La idea"
      title="Una palabra de diferencia"
      graphic={(step) => <DifGraphic step={step} />}
      steps={[
        <>
          <p>Esta es la regla de Q-Learning, la de la lección anterior:</p>
          <p className="ac-eq">Q(s,a) ← Q(s,a) + α · ( r + γ · máx Q(s′,·) − Q(s,a) )</p>
          <p>
            Para juzgar el paso, imagina que desde <em>s′</em> va a hacer la mejor jugada posible. En el gráfico, el
            robot acaba de llegar a una casilla al lado del borde, y la tabla dice cuánto vale cada dirección desde ahí.
            Q-Learning toma la mejor: {n1(MAXV)}.
          </p>
        </>,
        <>
          <p>Y esta es la de SARSA:</p>
          <p className="ac-eq">Q(s,a) ← Q(s,a) + α · ( r + γ · Q(s′, a′) − Q(s,a) )</p>
          <p>
            Cambia <em>máx Q(s′,·)</em> por <em>Q(s′, a′)</em>: el valor de la acción que el agente{" "}
            <strong>realmente</strong> eligió para el paso siguiente, con su ε-greedy y todo.
          </p>
          <p>
            <span className="ac-try">Probá: «Sortear a′» varias veces</span>
            <br />
            Casi siempre sale la mejor y los dos objetivos coinciden. A veces sale abajo.
          </p>
        </>,
        <>
          <p>
            Cuando el sorteo cae en abajo, el objetivo de SARSA se desploma a {n1(-1 + VALS[1])}: está contando que, desde
            esa casilla, a veces se va a tirar al vacío. Q-Learning nunca lo cuenta.
          </p>
          <p>
            En promedio, con ε = 0,1, el objetivo de SARSA en esta casilla es {n1(objetivoMedioSarsa(0.1))} contra{" "}
            {n1(-1 + MAXV)} de Q-Learning. Las casillas del borde le parecen peores, y su ruta se aleja.
          </p>
          <p>
            <span className="ac-try">Probá: subí ε</span>
            <br />
            Cuanto más explora, más castiga el borde.
          </p>
        </>,
        <>
          <p>
            Por eso SARSA es <Term k="on-policy">sobre la política</Term>: aprende el valor de la misma política con la que
            se mueve, exploración incluida. Q-Learning es <Term k="off-policy">fuera de política</Term>: se mueve
            explorando, pero aprende el valor de la política codiciosa, la que nunca se equivoca.
          </p>
          <p>Ninguno está mal. Responden preguntas distintas.</p>
        </>,
      ]}
    />
  );
}

function DifGraphic({ step }: { step: number }) {
  const [eps, setEps] = useStepOverride(step, 0.1);
  const [sorteos, setSorteos] = useState<number[]>([]);
  const [u] = useState(() => rng(23).next);
  useStepReset(step, (s) => setSorteos(s === 2 ? [1] : []));
  const sortear = () => {
    const a = u() < eps ? Math.floor(u() * 4) : VALS.indexOf(MAXV);
    setSorteos((v) => [...v, a].slice(-30));
  };
  const ult = sorteos.length ? sorteos[sorteos.length - 1] : null;
  const tQ = -1 + MAXV;
  const tS = ult === null ? null : -1 + VALS[ult];
  const media = sorteos.length ? sorteos.reduce((acc, a) => acc + (-1 + VALS[a]), 0) / sorteos.length : null;
  const verS = step >= 1;
  return (
    <Frame
      readout={
        <Readout
          label="Objetivo con r = −1 y γ = 1"
          value={verS ? `Q-L ${n1(tQ)} · SARSA ${tS === null ? "—" : n1(tS)}`: `Q-Learning ${n1(tQ)}`}
          sub={verS ? `SARSA en promedio esperado: ${n1(objetivoMedioSarsa(eps))}${media !== null ? ` · tus ${sorteos.length} sorteos: ${n1(media)}` : ""}` : "−1 + γ · máx Q(s′,·)"}
        />
      }
      controls={
        verS ? (
          <>
            <Btn solid onClick={sortear}>
              Sortear a′
            </Btn>
            <Range label="ε" value={eps} min={0} max={0.5} step={0.01} onChange={setEps} format={(v) => fmt(v, 2)} />
          </>
        ) : undefined
      }
    >
      <Canvas label="Los cuatro valores Q de una casilla al lado del acantilado y la acción sorteada">
        {(w, h) => {
          const T = 96;
          const cx = w / 2;
          const cy = T + (h - T) * 0.38;
          const R = Math.min(92, (h - T) * 0.19, w * 0.17);
          const pos = [
            [-1, 0],
            [0, 1],
            [1, 0],
            [0, -1],
          ];
          return (
            <g>
              <rect x={cx - R * 0.7} y={cy - R * 0.7} width={R * 1.4} height={R * 1.4} rx={8} fill="#eaf4f8" stroke="rgba(10,10,15,.2)" />
              <text x={cx} y={cy + 5} textAnchor="middle" fontSize={13} fontWeight={700} fill={INK}>
                s′
              </text>
              <rect x={cx - R * 2} y={cy + R * 1.65} width={R * 4} height={R * 0.5} rx={4} fill="#465363" />
              <text x={cx} y={cy + R * 1.65 + R * 0.25 + 4} textAnchor="middle" fontSize={11.5} fill="#fff">
                acantilado
              </text>
              {VALS.map((v, a) => {
                const [dx, dy] = pos[a];
                const x = cx + dx * R * 1.45;
                const y = cy + dy * R * 1.2;
                const best = v === MAXV;
                const elegida = verS && ult === a;
                return (
                  <g key={a}>
                    <line x1={cx + dx * R * 0.72} y1={cy + dy * R * 0.72} x2={cx + dx * R * 1.0} y2={cy + dy * R * 1.0} stroke={best ? COL_Q : "rgba(10,10,15,.3)"} strokeWidth={best ? 3 : 1.5} />
                    <rect x={x - 34} y={y - 15} width={68} height={30} rx={8} fill={elegida ? COL_S : "#fff"} stroke={best ? COL_Q : "rgba(10,10,15,.2)"} strokeWidth={best ? 2.5 : 1} />
                    <text x={x} y={y + 5} textAnchor="middle" fontSize={13} fontWeight={600} fill={elegida ? "#fff" : INK}>
                      {FLECHA[a]} {n1(v)}
                    </text>
                  </g>
                );
              })}
              <text x={12} y={h - 14} fontSize={11.5} fill={COL_Q} fontWeight={600}>
                borde coral: la que usa Q-Learning (máx)
              </text>
              {verS && (
                <text x={12} y={h - 30} fontSize={11.5} fill={COL_S} fontWeight={600}>
                  relleno cian: la a′ que sorteó SARSA{ult !== null ? ` (${ACCIONES[ult]})` : ""}
                </text>
              )}
            </g>
          );
        }}
      </Canvas>
    </Frame>
  );
}
