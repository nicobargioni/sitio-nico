"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Axes, Btn, CORAL, CYAN, Canvas, Frame, MR, Range, Readout, RetoBadge, Scene, Term, fmt, makeScale, useReto, useStepReset } from "@/app/academy/_kit";
import { ThreeView, type Label3D } from "@/app/academy/_kit/ThreeView";
import { Grilla, geo } from "./comun";
import { CIUDAD, FROZEN, distancias, episodio, evaluar, politica, resolver, tasaExito, type Celda, type Mapa } from "./math";

const SLIP = 0.2;
const GAMMA = 0.9;

/* ═══════════════════════ 7. Editor ═══════════════════════ */

type Herramienta = "#" | "P" | "G" | ".";
const NOMBRE_H: Record<Herramienta, string> = { "#": "Pared", P: "Pozo", G: "Entrega", ".": "Borrar" };

export function EscenaEditor() {
  return (
    <Scene
      id="editor"
      eyebrow="Tu laboratorio"
      title="Mové la entrega, poné paredes"
      graphic={(step) => <EditorGraphic step={step} />}
      steps={[
        <>
          <p>
            El mapa es tuyo. Cada vez que cambiás una casilla, la iteración de valor corre entera de nuevo, desde cero
            hasta converger, y las flechas se recalculan.
          </p>
          <p>
            <span className="ac-try">Probá: elegí una herramienta y tocá casillas</span>
            <br />
            Poné una pared en el camino y mirá cómo el valor encuentra la vuelta. Mové la entrega a otra esquina: todo el
            mapa cambia de dirección.
          </p>
        </>,
        <>
          <p>
            Fijate en la lectura: cuántos barridos hicieron falta. Si alejás la entrega, hacen falta más, porque el valor
            avanza una casilla por barrido hasta llegar a la salida (el recuadro punteado).
          </p>
          <p>
            Desafío: armá un laberinto donde el cadete necesite 14 pasos o más para llegar, sin dejarlo encerrado.
          </p>
        </>,
        <>
          <p>
            Encerralo a propósito: rodeá la salida de paredes. Su valor queda en 0 y la flecha apunta a cualquier lado,
            porque ninguna acción lleva a un premio. La iteración de valor no inventa caminos: sólo propaga lo que el
            mapa permite.
          </p>
        </>,
      ]}
    />
  );
}

function EditorGraphic({ step }: { step: number }) {
  const [celdas, setCeldas] = useState<Celda[]>(CIUDAD.c);
  const [h, setH] = useState<Herramienta>("#");
  const [done, mark] = useReto("laberinto-14");
  const mapa: Mapa = useMemo(() => ({ ...CIUDAD, c: celdas }), [celdas]);
  const sol = useMemo(() => resolver(mapa, GAMMA, SLIP), [mapa]);
  const pol = useMemo(() => politica(mapa, sol.V, GAMMA, SLIP), [mapa, sol]);
  const dist = useMemo(() => distancias(mapa)[mapa.inicio], [mapa]);
  const camino = useMemo(() => episodio(mapa, pol, 0, 1), [mapa, pol]);
  useEffect(() => {
    if (dist >= 14 && dist < Infinity) mark();
  }, [dist, mark]);
  const tocar = (s: number) => {
    if (s === mapa.inicio) return;
    setCeldas((c) => {
      const n = c.slice();
      if (h === "G") for (let i = 0; i < n.length; i++) if (n[i] === "G") n[i] = ".";
      n[s] = h;
      return n;
    });
  };
  const hayMeta = celdas.includes("G");
  return (
    <Frame
      readout={
        <Readout
          label={`${sol.deltas.length} barridos hasta converger`}
          value={!hayMeta ? "no hay entrega" : dist === Infinity ? "salida encerrada" : `${dist} pasos sin resbalar`}
          sub={`valor de la salida: ${fmt(sol.V[mapa.inicio], 2)}`}
        />
      }
      controls={
        <>
          {(["#", "P", "G", "."] as Herramienta[]).map((k) => (
            <Btn key={k} active={h === k} onClick={() => setH(k)}>
              {NOMBRE_H[k]}
            </Btn>
          ))}
          <Btn onClick={() => setCeldas(CIUDAD.c)}>Restaurar</Btn>
          {step >= 1 && <RetoBadge done={done}>14 pasos o más</RetoBadge>}
        </>
      }
    >
      <Canvas label="Editor de mapa: tocá casillas para poner paredes, pozos o la entrega; los valores y las flechas se recalculan">
        {(w, hh) => {
          const g = geo(mapa, w, hh, 84);
          return <Grilla m={mapa} g={g} V={sol.V} nums={g.cs >= 44} pol={pol} camino={camino} onCell={tocar} etiquetaCelda={`${NOMBRE_H[h]} en la casilla`} />;
        }}
      </Canvas>
    </Frame>
  );
}

/* ═══════════════════════ 8. El valor como terreno (3D) ═══════════════════════ */

const SOL = resolver(CIUDAD, GAMMA, SLIP);
const ALT = 2.6;

export function EscenaTerreno() {
  return (
    <Scene
      id="terreno"
      eyebrow="Otra forma de mirarlo"
      title="Una montaña con la cima en la entrega"
      tall
      graphic={(step) => <TerrenoGraphic step={step} />}
      steps={[
        <>
          <p>
            Levantá cada casilla tanto como vale. La entrega es la cima, los pozos son hoyos y la salida queda en el
            llano. Es el mismo mapa con los mismos números, ahora como alturas.
          </p>
          <p>
            <span className="ac-try">Probá: girá la ciudad con el deslizador</span>
          </p>
        </>,
        <>
          <p>
            <span className="ac-try">Probá: mové «Barrido»</span>
            <br />
            En el barrido 0 todo es llano. Con cada barrido la montaña crece desde la cima hacia afuera: es el derrame
            que viste en los números, en 3D.
          </p>
        </>,
        <>
          <p>
            Ahora la política se lee sin cuentas: <strong>subí siempre la pendiente</strong>. Cada flecha apunta a la
            vecina más alta (descontando el riesgo de patinar hacia un hoyo).
          </p>
          <p>
            Por eso los algoritmos de refuerzo hablan de <em>escalar</em> el valor: el agente busca la cima de una
            montaña que primero tuvo que construir.
          </p>
        </>,
      ]}
    />
  );
}

function TerrenoGraphic({ step }: { step: number }) {
  const max = SOL.hist.length - 1;
  const [az, setAz] = useState(30);
  const [k, setK] = useState(max);
  useStepReset(step, (s) => setK(s === 1 ? 2 : max));
  const st = useRef({ k });
  useEffect(() => {
    st.current = { k };
  });
  const m = CIUDAD;
  const cs = 1;
  const ox = -((m.w - 1) * cs) / 2;
  const oz = -((m.h - 1) * cs) / 2;
  const pos = (s: number): [number, number] => [ox + (s % m.w) * cs, oz + Math.floor(s / m.w) * cs];

  const setup = ({ scene }: { scene: THREE.Scene }) => {
    const geom = new THREE.BoxGeometry(cs * 0.94, 1, cs * 0.94);
    const cols = m.c.map((c, s) => {
      const color = c === "#" ? 0x3f444b : c === "G" ? CYAN : c === "P" ? CORAL : 0xe9f6f9;
      const mesh = new THREE.Mesh(geom, new THREE.MeshStandardMaterial({ color, roughness: 0.75 }));
      const [x, z] = pos(s);
      mesh.position.set(x, 0, z);
      scene.add(mesh);
      return mesh;
    });
    const base = new THREE.Mesh(new THREE.PlaneGeometry(m.w * cs + 0.6, m.h * cs + 0.6), new THREE.MeshBasicMaterial({ color: 0xf1f3f5, side: THREE.DoubleSide }));
    base.rotation.x = -Math.PI / 2;
    base.position.y = -0.01;
    scene.add(base);
    const col = new THREE.Color();
    return () => {
      const V = SOL.hist[Math.min(st.current.k, max)];
      cols.forEach((mesh, s) => {
        const c = m.c[s];
        let hgt = 0.06;
        if (c === "#") hgt = 0.12;
        else if (c === "G") hgt = ALT;
        else if (c === "P") hgt = -0.5;
        else hgt = Math.max(0.04, V[s] * ALT);
        mesh.scale.y = Math.abs(hgt);
        mesh.position.y = hgt / 2;
        if (c === ".") {
          col.set(0xe9f6f9).lerp(new THREE.Color(CYAN), Math.min(1, V[s]));
          (mesh.material as THREE.MeshStandardMaterial).color.copy(col);
        }
      });
    };
  };
  const [gx, gz] = pos(m.c.indexOf("G"));
  const [sx, sz] = pos(m.inicio);
  const labels: Label3D[] = [
    { text: "entrega", pos: [gx, ALT + 0.45, gz], strong: true },
    { text: "salida", pos: [sx, 1.2, sz] },
  ];
  return (
    <Frame
      readout={<Readout label={`Barrido ${k} de ${max}`} value={`salida a ${fmt(SOL.hist[k][m.inicio], 2)} de altura`} sub="altura = valor de la casilla" />}
      controls={
        <>
          <Range label="Girar" value={az} min={0} max={359} step={1} onChange={setAz} format={(v) => `${fmt(v, 0)}°`} />
          {step >= 1 && <Range label="Barrido" value={k} min={0} max={max} step={1} onChange={setK} format={(v) => fmt(v, 0)} />}
        </>
      }
    >
      <ThreeView setup={setup} label="La ciudad en 3D: cada casilla se eleva tanto como vale" labels={labels} azimuth={az} onAzimuth={setAz} elevation={42} radius={13} target={[0, 0.7, 0]} />
    </Frame>
  );
}

/* ═══════════════════════ 9. Dónde falla ═══════════════════════ */

export function EscenaFalla() {
  return (
    <Scene
      id="falla"
      eyebrow="Dónde falla"
      title="Hay que conocer el mundo entero"
      graphic={(step) => <FallaGraphic step={step} />}
      steps={[
        <>
          <p>
            Cada barrido visita todos los estados y, en cada uno, todas las acciones y todos los destinos posibles. En la
            ciudad son {CIUDAD.c.filter((c) => c === ".").length} casillas: nada. Pero los estados crecen rápido.
          </p>
          <p>
            Si además del cadete hay otras cosas que se mueven (otros autos, un perro), el estado es la posición de
            todas juntas: con k cosas en una grilla de n × n hay (n²)ᵏ⁺¹ estados.
          </p>
        </>,
        <>
          <p>
            <span className="ac-try">Probá: agrandá la grilla y sumá cosas que se mueven</span>
            <br />
            La barra es la cantidad de estados en escala logarítmica: cada marca es diez veces la anterior. A cien
            millones de cuentas por segundo, la lectura dice cuánto tarda un solo barrido.
          </p>
          <p>
            Bellman le puso nombre: la <Term k="maldicion-de-la-dimensionalidad">maldición de la dimensionalidad</Term>.
          </p>
        </>,
        <>
          <p>
            El segundo problema es más profundo: la iteración de valor necesita las{" "}
            <Term k="transicion">transiciones</Term> P y las recompensas R. Necesita el{" "}
            <Term k="modelo-del-entorno">modelo del entorno</Term>: saber que patina 1 de cada 5 veces, dónde están los
            pozos, cuánto paga cada casilla.
          </p>
          <p>
            En un tablero o una grilla de juguete, eso lo escribís vos. En una calle real, una fábrica o el
            comportamiento de los lectores de un sitio, nadie te da P. Lo vas a tener que aprender probando.
          </p>
        </>,
      ]}
    />
  );
}

function FallaGraphic({ step }: { step: number }) {
  const [n, setN] = useState(7);
  const [k, setK] = useState(0);
  useStepReset(step, () => {
    setN(7);
    setK(0);
  });
  const log10S = (k + 1) * Math.log10(n * n);
  // operaciones por barrido ≈ estados × 4 acciones × 3 destinos
  const log10Ops = log10S + Math.log10(12);
  const seg = Math.pow(10, log10Ops - 8);
  const tiempo = seg < 1 ? "menos de 1 segundo" : seg < 60 ? `${fmt(seg, 0)} segundos` : seg < 3600 ? `${fmt(seg / 60, 0)} minutos` : seg < 86400 * 365 ? `${fmt(seg / 86400, 0)} días` : seg < 1e12 * 3.15e7 ? `${fmt(seg / 3.15e7, 0)} años` : `10^${fmt(Math.log10(seg / 3.15e7), 0)} años`;
  const refs = [
    { l: "la ciudad", v: Math.log10(CIUDAD.c.filter((c) => c === ".").length) },
    { l: "mil millones", v: 9 },
  ];
  return (
    <Frame
      readout={<Readout label={`Grilla ${n} × ${n} · ${k} ${k === 1 ? "cosa" : "cosas"} que se mueven`} value={`10^${fmt(log10S, 1)} estados`} sub={`un barrido: ${tiempo}`} />}
      controls={
        step >= 1 ? (
          <>
            <Range label="Lado n" value={n} min={3} max={30} step={1} onChange={setN} format={(v) => fmt(v, 0)} />
            <Range label="Cosas k" value={k} min={0} max={4} step={1} onChange={setK} format={(v) => fmt(v, 0)} />
          </>
        ) : undefined
      }
    >
      <Canvas label="Cantidad de estados en escala logarítmica según el tamaño de la grilla y las cosas que se mueven">
        {(w, h) => {
          const s = makeScale(w, h, [0, 1], [0, 16], { ...MR, L: 58 });
          const x0 = s.sx(0.18);
          const x1 = s.sx(0.62);
          return (
            <>
              <Axes s={s} xt={[]} yt={[0, 4, 8, 12, 16]} yf={(v) => `10^${fmt(v, 0)}`} yl="Estados" />
              <rect x={x0} y={s.sy(Math.min(16, log10S))} width={x1 - x0} height={s.sy(0) - s.sy(Math.min(16, log10S))} rx={4} fill={log10S > 9 ? CORAL : CYAN} />
              {refs.map((r) => (
                <g key={r.l}>
                  <line x1={s.L} x2={s.w - s.R} y1={s.sy(r.v)} y2={s.sy(r.v)} stroke="#0a0a0a" strokeDasharray="4 4" opacity={0.5} />
                  <text x={s.w - s.R - 4} y={s.sy(r.v) - 5} textAnchor="end" fontSize={11.5} fill="var(--muted)">
                    {r.l}
                  </text>
                </g>
              ))}
              {log10S > 16 && (
                <text x={(x0 + x1) / 2} y={s.T + 16} textAnchor="middle" fontSize={12} fontWeight={700} fill="#fff">
                  se sale del gráfico
                </text>
              )}
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}

/* ═══════════════════════ 10. Caso real: FrozenLake ═══════════════════════ */

export function EscenaFrozen() {
  return (
    <Scene
      id="frozenlake"
      eyebrow="Caso real"
      title="FrozenLake: el lago congelado de gymnasium"
      graphic={(step) => <FrozenGraphic step={step} />}
      steps={[
        <>
          <p>
            <Term k="gymnasium">gymnasium</Term>, la biblioteca de entornos de refuerzo que mantiene la Fundación Farama, trae un clásico:{" "}
            <strong>FrozenLake</strong>. Un lago congelado de 4 × 4: salís arriba a la izquierda, la meta está abajo a la
            derecha y los cuadrados azul oscuro son agujeros en el hielo.
          </p>
          <p>
            Llegar a la meta paga 1; caer en un agujero paga 0 y termina el episodio. En la versión por defecto el hielo
            resbala muchísimo: vas adonde querías sólo 1 de cada 3 veces; el resto, a uno de los dos costados.
          </p>
        </>,
        <>
          <p>
            Corrí iteración de valor con γ = 0,99 sobre el modelo exacto del lago. Las flechas son raras a propósito: en
            la salida, la política empuja hacia la izquierda, contra el borde. Como el hielo te desvía a los costados,
            empujar contra la pared es la única forma de no ir nunca hacia un agujero.
          </p>
          <p>
            <span className="ac-try">Probá: apagá el hielo resbaloso</span>
            <br />
            Sin resbalones, las flechas dibujan el camino directo y la probabilidad de llegar es 100 %.
          </p>
        </>,
        <>
          <p>
            Con γ = 1 y premio 1 en la meta, el valor de una casilla es exactamente la{" "}
            <Term k="probabilidad-de-exito">probabilidad de llegar</Term> desde ahí siguiendo la política. Arriba ves la de la salida.
          </p>
          <p>
            <span className="ac-try">Probá: tocá «Simular 1000 episodios»</span>
            <br />
            La <Term k="simulacion-monte-carlo">simulación</Term> corta cada episodio a los 100 pasos, y por eso llega un poco menos que la cuenta: la política
            es tan precavida que a veces se queda dando vueltas. El número del modelo vale para tiempo ilimitado.
          </p>
        </>,
      ]}
    />
  );
}

function FrozenGraphic({ step }: { step: number }) {
  const [resb, setResb] = useState(true);
  const [sims, setSims] = useState<{ tasa: number; n: number } | null>(null);
  useStepReset(step, () => {
    setResb(true);
    setSims(null);
  });
  const slip = resb ? 2 / 3 : 0;
  const sol = useMemo(() => resolver(FROZEN, 0.99, slip, 1e-8, 5000), [slip]);
  const pol = useMemo(() => politica(FROZEN, sol.V, 0.99, slip), [sol, slip]);
  const prob = useMemo(() => evaluar(FROZEN, pol, 1, slip)[FROZEN.inicio], [pol, slip]);
  const sim = () => setSims((x) => ({ tasa: tasaExito(FROZEN, pol, slip, 1000, 7 + (x ? x.n : 0) * 1000), n: (x?.n ?? 0) + 1 }));
  return (
    <Frame
      readout={
        <Readout
          label={resb ? "Hielo resbaloso (1/3 adonde querés)" : "Sin resbalar"}
          value={`llega el ${fmt(prob * 100, 1)} %`}
          sub={sims ? `simulación: ${fmt(sims.tasa * 100, 1)} % de 1000 episodios` : `${sol.deltas.length} barridos con γ = 0,99`}
        />
      }
      controls={
        step >= 1 ? (
          <>
            <Btn active={resb} onClick={() => { setResb(!resb); setSims(null); }}>
              Hielo resbaloso
            </Btn>
            {step >= 2 && (
              <Btn solid onClick={sim}>
                Simular 1000 episodios
              </Btn>
            )}
          </>
        ) : undefined
      }
    >
      <Canvas label="El lago congelado de 4 por 4 con el valor y la acción elegida en cada casilla">
        {(w, h) => {
          const g = geo(FROZEN, w, h, 84);
          return <Grilla m={FROZEN} g={g} V={step >= 1 ? sol.V : undefined} nums={step >= 1} pol={step >= 1 ? pol : undefined} />;
        }}
      </Canvas>
    </Frame>
  );
}

