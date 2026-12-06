"use client";

import { useEffect, useState } from "react";
import {
  Axes,
  Btn,
  Canvas,
  Frame,
  Layer,
  MR,
  Range,
  Readout,
  RetoBadge,
  Scene,
  Term,
  fmt,
  useReto,
  useStepOverride,
  useStepReset,
} from "@/app/academy/_kit";
import { Centro, Etiqueta, GRUPO, MiniCurva, Puntos, SIN, Zonas, escalaIgual, pct, ticksEn } from "./comun";
import {
  CODO,
  CORRIDA_MALA,
  CUATRO,
  CUATRO_MEJOR,
  CUATRO_X,
  CUATRO_Y,
  EXPERIMENTO,
  INICIO_MALO,
  asignar,
  correr,
  inercia,
  inicioAzar,
  inicioPP,
  pesosPP,
  siluetaDe,
  type C,
} from "./math";

const J_BEST = CUATRO_MEJOR.J;
const atascada = (J: number) => J > J_BEST * 1.05;
const MALOS_AZAR = EXPERIMENTO.azar.filter(atascada).length;
const MALOS_PP = EXPERIMENTO.pp.filter(atascada).length;
const N_EXP = EXPERIMENTO.azar.length;
const chance = (v: number) => (v < 0.001 ? "menos de 1 en 1000" : v < 0.01 ? `${fmt(v * 1000, 0)} en 1000` : pct(v));

/* ═══════════════════════ 4. Dónde arrancás importa ═══════════════════════ */

export function EscenaInicio() {
  return (
    <Scene
      id="km-inicio"
      eyebrow="Laboratorio"
      title="Dónde arrancás decide dónde terminás"
      graphic={(step) => <InicioGraphic step={step} />}
      steps={[
        <>
          <p>
            Mismos puntos, cuatro centros, pero esta vez arrancan mal: dos caen en el grupo de la derecha y ninguno arriba a
            la derecha. Los círculos huecos marcan dónde empezó cada uno y la línea, su recorrido.
          </p>
          <p>
            <span className="ac-try">Probá: tocá «Correr»</span>
            <br />
            K-Means converge en {CORRIDA_MALA.iters} vueltas con inercia {fmt(CORRIDA_MALA.J, 1)}, casi el triple de la mejor ({fmt(J_BEST, 1)}).
            Los dos grupos de arriba quedaron fundidos en uno y el de la derecha, partido al medio.
          </p>
        </>,
        <>
          <p>
            Quedó en un <Term k="minimo-local">mínimo local</Term>: un pozo del que ningún paso lo saca, porque mover un
            solo centro un poquito empeora la cuenta. El algoritmo garantiza que baja, no que llega al mejor fondo.
          </p>
          <p>
            <span className="ac-try">Probá: tocá «Otro inicio al azar» varias veces</span>
            <br />
            Cada vez elige 4 puntos al azar como centros iniciales. De {N_EXP} intentos, {MALOS_AZAR} quedan atascados.
            Desafío: encontrá uno.
          </p>
        </>,
        <>
          <span className="ac-year">2007</span>
          <p>
            David Arthur y Sergei Vassilvitskii publicaron <Term k="k-means-pp">k-means++</Term>: una forma más astuta de
            elegir los centros iniciales. El primero, al azar. Cada uno de los siguientes se sortea con probabilidad
            proporcional a la distancia al cuadrado al centro más cercano ya elegido.
          </p>
          <p>
            <span className="ac-try">Probá: tocá «Siguiente centro»</span>
            <br />
            El tamaño de cada punto es su chance de salir sorteado: los lejanos son enormes y los vecinos de un centro, casi
            invisibles. Así los centros tienden a caer en grupos distintos.
          </p>
        </>,
        <>
          <p>
            Cada fila de abajo muestra la inercia final de {N_EXP} corridas: al azar quedan atascadas {MALOS_AZAR}; con
            k-means++, {MALOS_PP}. Mejora, pero no alcanza.
          </p>
          <p>
            El otro truco es repetir: correr K-Means varias veces con distintas <Term k="semilla">semillas</Term> y quedarte
            con la de menor inercia. Es el parámetro <Term k="n-init"><code>n_init</code></Term> de sklearn.{" "}
            <span className="ac-try">Probá: mové n_init</span>
          </p>
        </>,
      ]}
    />
  );
}

type Run = { hist: C[][]; idx: number; init: C[] };
const runDe = (init: C[]): Run => ({ hist: correr(CUATRO, init).hist, idx: 0, init });

function InicioGraphic({ step }: { step: number }) {
  const [run, setRun] = useState<Run>(() => runDe(INICIO_MALO));
  const [playing, setPlaying] = useState(false);
  const [seed, setSeed] = useState(0);
  const [ppN, setPpN] = useState(1);
  const [nInit, setNInit] = useState(1);
  const [done, mark] = useReto("minimo-malo");
  useStepReset(step, (s) => {
    setPlaying(false);
    if (s <= 1) setRun(runDe(INICIO_MALO));
    if (s === 2) setPpN(1);
  });
  useEffect(() => {
    if (!playing) return;
    if (run.idx >= run.hist.length - 1) {
      const t0 = setTimeout(() => setPlaying(false), 0);
      return () => clearTimeout(t0);
    }
    const t = setTimeout(() => setRun((r) => ({ ...r, idx: r.idx + 1 })), 520);
    return () => clearTimeout(t);
  }, [playing, run]);

  const cs = run.hist[run.idx];
  const lab = asignar(CUATRO, cs);
  const J = inercia(CUATRO, lab, cs);
  const terminado = run.idx >= run.hist.length - 1;
  useEffect(() => {
    if (step === 1 && seed > 0 && terminado && atascada(J) && !done) mark();
  }, [step, seed, terminado, J, done, mark]);

  const PP = inicioPP(CUATRO, 4, 4242);
  const ppCs = PP.slice(0, ppN);
  const pesos = pesosPP(CUATRO, ppCs);
  const pmax = Math.max(...pesos);

  const tasaPP = MALOS_PP / N_EXP;
  const tasaAzar = MALOS_AZAR / N_EXP;

  const otro = () => {
    const ns = seed + 1;
    setSeed(ns);
    setRun(runDe(inicioAzar(CUATRO, 4, ns + 3)));
    setPlaying(true);
  };

  let readout;
  if (step === 2) readout = <Readout label="Centros elegidos con k-means++" value={`${ppN} de 4`} sub="tamaño del punto = chance de salir" />;
  else if (step === 3)
    readout = (
      <Readout
        label={`Chance de quedar atascado con n_init = ${nInit}`}
        value={chance(Math.pow(tasaPP, nInit))}
        sub={`con k-means++; al azar: ${chance(Math.pow(tasaAzar, nInit))}`}
      />
    );
  else
    readout = (
      <Readout
        label={terminado ? (atascada(J) ? "Atascado en un mínimo local" : "Llegó al mejor fondo") : `Vuelta ${run.idx}`}
        value={`inercia ${fmt(J, 1)}`}
        sub={`la mejor: ${fmt(J_BEST, 1)}`}
      />
    );

  return (
    <Frame
      readout={readout}
      controls={
        step <= 1 ? (
          <>
            {step === 0 && (
              <Btn solid onClick={() => (terminado ? (setRun(runDe(INICIO_MALO)), setPlaying(true)) : setPlaying(true))} disabled={playing}>
                Correr
              </Btn>
            )}
            {step === 1 && (
              <>
                <Btn solid onClick={otro} disabled={playing}>
                  Otro inicio al azar
                </Btn>
                <RetoBadge done={done}>quedar atascado</RetoBadge>
              </>
            )}
          </>
        ) : step === 2 ? (
          <>
            <Btn solid onClick={() => setPpN(Math.min(4, ppN + 1))} disabled={ppN >= 4}>
              Siguiente centro
            </Btn>
            <Btn onClick={() => setPpN(1)}>Reiniciar</Btn>
          </>
        ) : (
          <Range label="n_init" value={nInit} min={1} max={10} step={1} onChange={setNInit} format={(v) => fmt(v, 0)} />
        )
      }
    >
      <Canvas label="Cuatro grupos de puntos y el recorrido de los centros de K-Means desde su punto de partida">
        {(w, h) => {
          const s = escalaIgual(w, h, CUATRO_X, CUATRO_Y, MR);
          if (step === 3) return <Experimento w={w} h={h} />;
          return (
            <>
              <Axes s={s} xt={ticksEn(0, 12, s.x0, s.x1, 4)} yt={ticksEn(0, 10, s.y0, s.y1, 4)} xl="x₁" yl="x₂" />
              {step <= 1 && (
                <>
                  <Zonas cs={cs} s={s} opacidad={0.1} />
                  <Puntos pts={CUATRO} s={s} lab={lab} />
                  {run.init.map((c, k) => (
                    <g key={k} aria-hidden>
                      <polyline
                        points={run.hist
                          .slice(0, run.idx + 1)
                          .map((hc) => `${s.sx(hc[k][0])},${s.sy(hc[k][1])}`)
                          .join(" ")}
                        fill="none"
                        stroke={GRUPO[k]}
                        strokeWidth={2}
                        strokeDasharray="5 4"
                      />
                      <circle cx={s.sx(c[0])} cy={s.sy(c[1])} r={7} fill="#fff" stroke={GRUPO[k]} strokeWidth={2} />
                    </g>
                  ))}
                  {cs.map((c, k) => (
                    <Centro key={k} c={c} s={s} k={k} />
                  ))}
                </>
              )}
              {step === 2 && (
                <>
                  <g aria-hidden>
                    {CUATRO.map((p, i) => (
                      <circle
                        key={i}
                        cx={s.sx(p.x)}
                        cy={s.sy(p.y)}
                        r={ppN >= 4 ? 4 : 1.5 + 9 * Math.sqrt(pesos[i] / pmax)}
                        fill={SIN}
                        fillOpacity={0.55}
                        stroke="#fff"
                        strokeWidth={1}
                        style={{ transition: "r .45s ease" }}
                      />
                    ))}
                  </g>
                  {ppCs.map((c, k) => (
                    <Centro key={k} c={c} s={s} k={k} />
                  ))}
                  {ppN >= 4 && (
                    <Etiqueta x={s.sx(CUATRO_X[1]) - 4} y={s.sy(CUATRO_Y[0]) - 8} anchor="end" color="#565f6b" size={11.5}>
                      un centro por grupo
                    </Etiqueta>
                  )}
                </>
              )}
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}

/** Dos filas de puntos: la inercia final de cada corrida al azar y con k-means++. */
function Experimento({ w, h }: { w: number; h: number }) {
  const L = 92;
  const R = 22;
  const top = MR.T + 10;
  const lo = 40;
  const hi = 360;
  const sp = w < 500 ? 6 : 8.5;
  const per = 6;
  const x = (J: number) => L + ((J - lo) / (hi - lo)) * (w - L - R);
  const filas = [
    { t: "al azar", data: EXPERIMENTO.azar, y: top + (h - top) * 0.28 },
    { t: "k-means++", data: EXPERIMENTO.pp, y: top + (h - top) * 0.6 },
  ];
  return (
    <g>
      <line x1={x(J_BEST * 1.05)} x2={x(J_BEST * 1.05)} y1={top} y2={h - 46} stroke={CORAL_D} strokeDasharray="4 4" />
      <text x={x(J_BEST * 1.05) + 5} y={top + 12} fontSize={11.5} fill={CORAL_D}>
        a la derecha: atascadas
      </text>
      {filas.map((f) => (
        <g key={f.t}>
          <text x={L - 10} y={f.y + 4} textAnchor="end" fontSize={12.5} fontWeight={600} fill="#0a0a0a">
            {f.t}
          </text>
          <line x1={L} x2={w - R} y1={f.y} y2={f.y} stroke="rgba(10,10,15,.1)" />
          {apilar(f.data).map((g) => (
            <g key={g.izq ? "ok" : "mal"}>
              {g.n.map((_, j) => (
                <circle
                  key={j}
                  cx={x(g.J) + (g.izq ? -1 : 1) * Math.floor(j / per) * sp}
                  cy={f.y + ((j % per) - 2.5) * sp}
                  r={sp * 0.42}
                  fill={atascada(g.J) ? CORAL_D : GRUPO[0]}
                  stroke="#fff"
                  strokeWidth={0.8}
                />
              ))}
              <text x={x(g.J) + (g.izq ? -1 : 1) * Math.floor((g.n.length - 1) / (2 * per)) * sp} y={f.y - 3 * sp - 8} textAnchor="middle" fontSize={11.5} fontWeight={700} fill={atascada(g.J) ? CORAL_D : GRUPO[0]}>
                {g.n.length}
              </text>
            </g>
          ))}
        </g>
      ))}
      <g className="ac-ax">
        {[100, 200, 300].map((t) => (
          <text key={t} x={x(t)} y={h - 28} textAnchor="middle">
            {t}
          </text>
        ))}
        <text className="ac-axl" x={L + (w - L - R) / 2} y={h - 8} textAnchor="middle">
          Inercia final de cada corrida
        </text>
      </g>
    </g>
  );
}
const CORAL_D = "#f0521f";

/** Parte las corridas en dos montones: las que llegaron al mejor fondo y las atascadas. */
function apilar(data: number[]) {
  const ok = data.filter((J) => !atascada(J));
  const mal = data.filter(atascada);
  return [
    { J: Math.min(...ok), n: ok, izq: true },
    { J: Math.min(...mal), n: mal, izq: false },
  ].filter((g) => g.n.length > 0);
}

/* ═══════════════════════ 5. Cuántos grupos ═══════════════════════ */

const K_ET = CODO.map((c) => `${c.k}`);

export function EscenaK() {
  return (
    <Scene
      id="km-k"
      eyebrow="Laboratorio"
      title="¿Cuántos grupos hay? Nadie te lo va a decir"
      graphic={(step) => <KGraphic step={step} />}
      steps={[
        <>
          <p>
            K-Means necesita que le digas k antes de empezar: es un <Term k="hiperparametro">hiperparámetro</Term>. ¿Por qué
            no elegir el k que deja la inercia más chica?
          </p>
          <p>
            <span className="ac-try">Probá: mové k</span>
            <br />
            La inercia baja siempre que sumás grupos. Con un grupo por punto llegaría a cero, y no te diría nada.
          </p>
        </>,
        <>
          <p>
            La curva de arriba es la inercia para cada k. Baja en picada hasta 4 y después casi se aplana: de 3 a 4 cae de{" "}
            {fmt(CODO[2].J, 0)} a {fmt(CODO[3].J, 0)}; de 4 a 5, apenas a {fmt(CODO[4].J, 0)}.
          </p>
          <p>
            Ese quiebre es el <Term k="metodo-del-codo">codo</Term>: a partir de ahí, cada grupo extra parte un grupo que ya
            estaba bien. El problema es que muchas veces la curva baja suave y el codo no se ve.
          </p>
        </>,
        <>
          <span className="ac-year">1987</span>
          <p>
            Peter Rousseeuw propuso la <Term k="silueta">silueta</Term>. Para cada punto mide a, su distancia media a los de
            su grupo, y b, la distancia media al grupo vecino más cercano:
          </p>
          <div className="ac-eq">s = (b − a) / máx(a, b)</div>
          <p>
            Cerca de 1, el punto está bien metido en su grupo. Cerca de 0, está en el borde. Negativa, estaría mejor en el de
            al lado. <span className="ac-try">Probá: tocá un punto</span> para ver su a, su b y su s.
          </p>
          <p>Desafío: encontrá un punto con silueta negativa (vas a tener que cambiar k).</p>
        </>,
        <>
          <p>
            El promedio de las siluetas da una nota por cada k (la segunda curva). Acá el máximo está en k = 4, con{" "}
            {fmt(CODO[3].sil, 2)}: codo y silueta coinciden.
          </p>
          <p>
            Pero ninguna de las dos te dice la verdad, porque no hay una verdad escrita en los datos. Miden qué tan
            apretados y separados quedan los grupos. Si tu presupuesto da para tres campañas, k = 3 puede ser la respuesta
            correcta para vos aunque la silueta prefiera 4.
          </p>
        </>,
      ]}
    />
  );
}

function KGraphic({ step }: { step: number }) {
  const [k, setK] = useStepOverride(step, step === 0 ? 2 : 4);
  const [sel, setSel] = useState<number | null>(null);
  const [done, mark] = useReto("silueta-negativa");
  useStepReset(step, () => setSel(null));
  const fit = CODO[k - 1];
  const info = sel !== null && k > 1 ? siluetaDe(CUATRO, fit.c.lab, k, sel) : null;
  useEffect(() => {
    if (step === 2 && info && info.s < 0 && !done) mark();
  }, [step, info, done, mark]);

  return (
    <Frame
      readout={
        step === 2 && info && sel !== null ? (
          <Readout label="Silueta del punto tocado" value={fmt(info.s, 2)} sub={`a = ${fmt(info.a, 2)} · b = ${fmt(info.b, 2)}`} />
        ) : (
          <Readout
            label={`k = ${k}`}
            value={`inercia ${fmt(fit.J, 0)}`}
            sub={step >= 2 ? (k > 1 ? `silueta media ${fmt(fit.sil, 2)}` : "con 1 grupo no hay silueta") : `${k} ${k === 1 ? "grupo" : "grupos"}`}
          />
        )
      }
      controls={
        <>
          <Range
            label="k"
            value={k}
            min={1}
            max={8}
            step={1}
            onChange={(v) => {
              setK(v);
              setSel(null);
            }}
            format={(v) => fmt(v, 0)}
          />
          {step === 2 && <RetoBadge done={done}>silueta negativa</RetoBadge>}
        </>
      }
    >
      <Canvas label="Los puntos agrupados con k centros y las curvas de inercia y silueta para cada k">
        {(w, h) => {
          const mw = Math.min(200, (w - 24) / 2 - 4);
          const showS = step >= 2;
          const s = escalaIgual(w, h, CUATRO_X, CUATRO_Y, { ...MR, T: step >= 1 ? 160 : 76 });
          const selP = sel !== null ? CUATRO[sel] : null;
          return (
            <>
              <Zonas cs={fit.c.cs} s={s} opacidad={0.1} />
              <Axes s={s} xt={ticksEn(0, 12, s.x0, s.x1, 4)} yt={ticksEn(0, 10, s.y0, s.y1, 4)} xl="x₁" yl="x₂" />
              {info && selP && (
                <g aria-hidden>
                  {CUATRO.map((q, j) =>
                    j !== sel && (fit.c.lab[j] === fit.c.lab[sel as number] || fit.c.lab[j] === info.vecino) ? (
                      <line key={j} x1={s.sx(selP.x)} y1={s.sy(selP.y)} x2={s.sx(q.x)} y2={s.sy(q.y)} stroke={GRUPO[fit.c.lab[j]]} strokeOpacity={0.22} />
                    ) : null,
                  )}
                </g>
              )}
              <Puntos pts={CUATRO} s={s} lab={k > 1 ? fit.c.lab : undefined} alpha={info ? (i) => (fit.c.lab[i] === fit.c.lab[sel as number] || fit.c.lab[i] === info.vecino ? 1 : 0.3) : undefined} />
              {fit.c.cs.map((c, j) => (
                <Centro key={j} c={c} s={s} k={j} size={7} />
              ))}
              {selP && <circle cx={s.sx(selP.x)} cy={s.sy(selP.y)} r={8} fill="none" stroke="#0a0a0a" strokeWidth={2.2} />}
              {step === 2 && (
                <g>
                  {CUATRO.map((p, i) => (
                    <circle key={i} cx={s.sx(p.x)} cy={s.sy(p.y)} r={9} fill="transparent" style={{ cursor: "pointer" }} onClick={() => setSel(i)} />
                  ))}
                </g>
              )}
              <Layer on={step >= 1}>
                <MiniCurva x={w - 12 - (showS ? 2 * mw + 8 : mw)} y={84} w={mw} h={68} data={CODO.map((c) => c.J)} titulo="inercia" etiquetas={K_ET} marca={k - 1} color={SIN} />
                {showS && (
                  <MiniCurva
                    x={w - 12 - mw}
                    y={84}
                    w={mw}
                    h={68}
                    data={CODO.map((c) => c.sil)}
                    titulo="silueta media"
                    etiquetas={K_ET}
                    marca={k - 1}
                    color={GRUPO[0]}
                    min={0.3}
                    max={0.8}
                  />
                )}
              </Layer>
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}
