"use client";

import { useMemo, useState } from "react";
import {
  Btn,
  Canvas,
  CORAL,
  CYAN,
  Frame,
  INK,
  Layer,
  MR,
  Range,
  Readout,
  Scene,
  Term,
  fmt,
  makeScale,
  useStepReset,
} from "@/app/academy/_kit";
import { BOX, EjesCompras } from "./comun";
import { COMPRAS, I_COMUN, I_RARA, N_RARAS, XR, YR, bosque, camino, celda, cortesHastaAislar, cortesPromedio, type Nodo } from "./math";

/* ═══════════════════════ 1. ¿Cuál revisás? ═══════════════════════ */

export function EscenaIntro() {
  return (
    <Scene
      id="compras"
      eyebrow="Empecemos por vos"
      title="Ocho compras para revisar"
      steps={[
        <>
          <p>
            Trabajás en prevención de <Term k="fraude">fraude</Term> de una billetera virtual. Cada punto del gráfico es
            una compra de ayer: a qué hora fue y por cuánto. Son 328.
          </p>
          <p>
            Te da el tiempo para revisar a mano <strong>ocho</strong>. Nadie te pasó una lista de fraudes confirmados:
            tenés los datos y nada más. ¿Cuáles mirás primero?
          </p>
        </>,
        <>
          <p>
            <span className="ac-try">Probá: tocá las 8 compras que revisarías</span>
            <br />
            Se marcan con un aro negro. Si te arrepentís, tocala de nuevo.
          </p>
          <p>
            Fijate qué estás buscando sin decirlo: compras lejos de los tres grupos (el café de la mañana, el almuerzo y
            las compras de la noche).
          </p>
        </>,
        <>
          <p>
            Las compras con aro <span className="ac-k">coral</span> son las ocho que plantamos raras al armar estos datos,
            que son ilustrativos. Arriba ves cuántas encontraste.
          </p>
          <p>
            Con dos columnas tu ojo resuelve. Con treinta columnas y un millón de compras por día, no. Y como nadie te
            dijo cuáles eran fraude, esto es <Term k="no-supervisado">aprendizaje no supervisado</Term>: buscar la{" "}
            <Term k="anomalia">anomalía</Term> sin respuesta de referencia.
          </p>
        </>,
      ]}
      graphic={(st) => <IntroGraphic step={st} />}
    />
  );
}

function IntroGraphic({ step }: { step: number }) {
  const [sel, setSel] = useState<number[]>([]);
  useStepReset(step, (s, prev) => {
    if (s === 0 && prev > 0) setSel([]);
  });
  const reveal = step >= 2;
  const hits = sel.filter((i) => COMPRAS[i].raro).length;
  const toggle = (i: number) =>
    setSel((v) => (v.includes(i) ? v.filter((x) => x !== i) : v.length < N_RARAS ? [...v, i] : v));

  return (
    <Frame
      readout={
        reveal ? (
          <Readout label="Encontraste" value={`${hits} de ${N_RARAS}`} sub={sel.length ? `elegiste ${sel.length} compras` : "no elegiste ninguna: tocá los puntos"} />
        ) : step === 1 ? (
          <Readout label="Para revisar" value={`${sel.length} de ${N_RARAS}`} sub="tocá un punto para elegirlo" />
        ) : (
          <Readout label="Compras de ayer" value={fmt(COMPRAS.length, 0)} sub="cada punto es una compra" />
        )
      }
      controls={
        step >= 1 ? (
          <>
            <Btn onClick={() => setSel([])} disabled={!sel.length}>
              Borrar mi selección
            </Btn>
            <span className="ac-note">{reveal ? "Coral: las raras de verdad" : "Hasta 8 compras"}</span>
          </>
        ) : undefined
      }
    >
      <Canvas label="Compras de ayer: hora en el eje horizontal y monto en el vertical">
        {(w, h) => {
          const s = makeScale(w, h, XR, YR, MR);
          return (
            <>
              <EjesCompras s={s} />
              {COMPRAS.map((p, i) => {
                const on = sel.includes(i);
                return (
                  <g key={i} onClick={() => toggle(i)} style={{ cursor: "pointer" }}>
                    <circle cx={s.sx(p.x)} cy={s.sy(p.y)} r={11} fill="transparent" />
                    <circle cx={s.sx(p.x)} cy={s.sy(p.y)} r={4} fill={CYAN} opacity={0.7} />
                    {on && <circle cx={s.sx(p.x)} cy={s.sy(p.y)} r={8} fill="none" stroke={INK} strokeWidth={2} />}
                  </g>
                );
              })}
              <Layer on={reveal}>
                {COMPRAS.map((p, i) =>
                  p.raro ? <circle key={i} cx={s.sx(p.x)} cy={s.sy(p.y)} r={11} fill="none" stroke={CORAL} strokeWidth={2.5} /> : null,
                )}
              </Layer>
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}

/* ═══════════════════════ 2. Cortar al azar (2008) ═══════════════════════ */

const PROM_RARA = cortesPromedio(COMPRAS, I_RARA, 200, BOX);
const PROM_COMUN = cortesPromedio(COMPRAS, I_COMUN, 200, BOX);

export function EscenaCortes() {
  return (
    <Scene
      id="cortar"
      eyebrow="De dónde sale · 2008"
      title="Lo raro se aísla rápido"
      steps={[
        <>
          <span className="ac-year">Diciembre de 2008</span>
          <p>
            En la conferencia de minería de datos del IEEE (ICDM), en Pisa, Fei Tony Liu y Kai Ming Ting (Universidad
            Monash, Australia) y Zhi-Hua Zhou (Universidad de Nanjing, China) presentaron una idea al revés de lo que se
            hacía.
          </p>
          <p>
            Hasta ahí, la <Term k="deteccion-de-anomalias">detección de anomalías</Term> describía cómo es lo normal
            (distancias, <Term k="densidad">densidad</Term>) y marcaba lo que no encajaba. Ellos propusieron{" "}
            <Term k="aislar">aislar</Term> directamente cada punto y medir cuánto cuesta.
          </p>
        </>,
        <>
          <p>
            La compra marcada en <span className="ac-k">coral</span> es de las 3:30 de la madrugada, por $ 92.000. Vamos a
            dejarla sola con un <Term k="corte-aleatorio">corte al azar</Term> por vez.
          </p>
          <p>
            <span className="ac-try">Probá: tocá «Cortar» varias veces</span>
            <br />
            Cada corte elige hora o monto al azar y un valor al azar. Lo que queda del lado de la compra sigue en juego; el
            resto se apaga.
          </p>
        </>,
        <>
          <p>
            Ahora una compra común del almuerzo (aro <span className="ac-c">cian</span>), rodeada de otras parecidas.
          </p>
          <p>
            <span className="ac-try">Probá: cortá hasta aislarla y pedí otra tirada</span>
            <br />
            Cada tirada da otro número, porque los cortes son al azar. Pero la común casi siempre necesita muchos más.
          </p>
        </>,
        <>
          <p>
            Repetimos 200 tiradas para cada una. La rara se aisló en {fmt(PROM_RARA, 1)} cortes en promedio; la común, en{" "}
            {fmt(PROM_COMUN, 1)}.
          </p>
          <p>
            Esa diferencia es el algoritmo entero: lo raro está en zonas vacías, y un corte al azar tiene mucha chance de
            caer justo entre lo raro y el resto. Cambiá de compra y comparalo con tus propias tiradas.
          </p>
        </>,
      ]}
      graphic={(st) => <CortesGraphic step={st} />}
    />
  );
}

function CortesGraphic({ step }: { step: number }) {
  const [obj, setObj] = useState<"rara" | "comun">("rara");
  const [k, setK] = useState(0);
  const [tirada, setTirada] = useState(0);
  const [tally, setTally] = useState<{ rara: number[]; comun: number[] }>({ rara: [], comun: [] });
  useStepReset(step, (s) => {
    if (s <= 1) setObj("rara");
    if (s === 2) setObj("comun");
    if (s <= 2) setK(0);
  });
  const idx = obj === "rara" ? I_RARA : I_COMUN;
  const seq = useMemo(() => cortesHastaAislar(COMPRAS, idx, 900 + tirada * 7 + (obj === "rara" ? 0 : 3), BOX), [idx, tirada, obj]);
  const kk = Math.min(k, seq.length);
  const done = kk === seq.length;
  const target = COMPRAS[idx];
  const cell = celda(seq, kk, target, BOX);
  const quedan = kk ? seq[kk - 1].quedan : COMPRAS.length;
  const col = obj === "rara" ? CORAL : CYAN;
  const play = step >= 1;

  const anotar = () => setTally((t) => ({ ...t, [obj]: [...t[obj], seq.length].slice(-6) }));
  const cortar = () => {
    if (done) return;
    if (kk + 1 === seq.length) anotar();
    setK(kk + 1);
  };
  const todo = () => {
    if (!done) anotar();
    setK(seq.length);
  };
  const otra = () => {
    setTirada((t) => t + 1);
    setK(0);
  };
  const lista = (v: number[]) => (v.length ? v.join(", ") : "—");

  return (
    <Frame
      readout={
        !play ? (
          <Readout label="Cortes al azar" value="hora o monto" sub="hasta que una compra quede sola" />
        ) : (
          <Readout
            label={done ? `Aislada en ${seq.length} cortes` : `Cortes: ${kk}`}
            value={done ? "sola" : `quedan ${quedan}`}
            sub={step >= 2 ? `tus tiradas · rara: ${lista(tally.rara)} · común: ${lista(tally.comun)}` : `compras en su pedazo del plano`}
          />
        )
      }
      controls={
        play ? (
          <>
            <Btn solid onClick={cortar} disabled={done}>
              Cortar
            </Btn>
            <Btn onClick={todo} disabled={done}>
              Aislar
            </Btn>
            <Btn onClick={otra}>Otra tirada</Btn>
            {step >= 2 && (
              <>
                <Btn
                  active={obj === "rara"}
                  onClick={() => {
                    setObj("rara");
                    setK(0);
                  }}
                >
                  Rara
                </Btn>
                <Btn
                  active={obj === "comun"}
                  onClick={() => {
                    setObj("comun");
                    setK(0);
                  }}
                >
                  Común
                </Btn>
              </>
            )}
          </>
        ) : undefined
      }
    >
      <Canvas label="Compras y cortes al azar que van aislando una compra">
        {(w, h) => {
          const s = makeScale(w, h, XR, YR, MR);
          const inCell = (x: number, y: number) => x >= cell[0] && x <= cell[1] && y >= cell[2] && y <= cell[3];
          return (
            <>
              <EjesCompras s={s} />
              <Layer on={play}>
                <rect
                  x={s.sx(cell[0])}
                  y={s.sy(cell[3])}
                  width={Math.max(0, s.sx(cell[1]) - s.sx(cell[0]))}
                  height={Math.max(0, s.sy(cell[2]) - s.sy(cell[3]))}
                  fill={col}
                  opacity={0.08}
                />
                {seq.slice(0, kk).map((c, i) => {
                  const b = c.box;
                  return c.f === 0 ? (
                    <line key={i} x1={s.sx(c.v)} x2={s.sx(c.v)} y1={s.sy(b[2])} y2={s.sy(b[3])} stroke={INK} strokeWidth={i === kk - 1 ? 2.4 : 1.3} opacity={i === kk - 1 ? 1 : 0.55} />
                  ) : (
                    <line key={i} x1={s.sx(b[0])} x2={s.sx(b[1])} y1={s.sy(c.v)} y2={s.sy(c.v)} stroke={INK} strokeWidth={i === kk - 1 ? 2.4 : 1.3} opacity={i === kk - 1 ? 1 : 0.55} />
                  );
                })}
              </Layer>
              {COMPRAS.map((p, i) => (
                <circle key={i} cx={s.sx(p.x)} cy={s.sy(p.y)} r={3.6} fill={CYAN} opacity={!play || inCell(p.x, p.y) ? 0.7 : 0.13} />
              ))}
              <Layer on={play}>
                <circle cx={s.sx(target.x)} cy={s.sy(target.y)} r={5} fill={col} />
                <circle cx={s.sx(target.x)} cy={s.sy(target.y)} r={10} fill="none" stroke={col} strokeWidth={2.5} />
              </Layer>
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}

/* ═══════════════════════ 3. El árbol de aislamiento ═══════════════════════ */

type NodoDibujo = { n: Nodo; x: number; y: number; padre?: NodoDibujo };

/** Ubica los nodos del árbol hasta la profundidad D: hojas visibles repartidas a lo ancho, padres en el medio. */
function dibujarArbol(raiz: Nodo, D: number): NodoDibujo[] {
  const out: NodoDibujo[] = [];
  let hojas = 0;
  const contar = (n: Nodo): number => (n.hoja || n.depth >= D ? 1 : contar(n.izq) + contar(n.der));
  const total = contar(raiz);
  const rec = (n: Nodo, padre?: NodoDibujo): NodoDibujo => {
    const nd: NodoDibujo = { n, x: 0, y: n.depth, padre };
    out.push(nd);
    if (n.hoja || n.depth >= D) {
      nd.x = total > 1 ? hojas / (total - 1) : 0.5;
      hojas++;
    } else {
      const a = rec(n.izq, nd);
      const b = rec(n.der, nd);
      nd.x = (a.x + b.x) / 2;
    }
    return nd;
  };
  rec(raiz);
  return out;
}

/** Los nodos que recorre el punto (x, y) desde la raíz. */
function recorrido(raiz: Nodo, x: number, y: number) {
  const out: Nodo[] = [raiz];
  let n = raiz;
  while (!n.hoja) {
    n = (n.f === 0 ? x : y) < n.v ? n.izq : n.der;
    out.push(n);
  }
  return out;
}

export function EscenaArbol() {
  return (
    <Scene
      id="arbol"
      eyebrow="La idea"
      title="Un árbol de preguntas al azar"
      tall
      steps={[
        <>
          <p>
            Cada corte es una pregunta: «¿la hora es menor que 9,4?». Las compras que dicen sí van a la izquierda y las que
            dicen no, a la derecha. Si apilás preguntas así, te queda un{" "}
            <Term k="arbol-de-aislamiento">árbol de aislamiento</Term>.
          </p>
          <p>Arriba ves el plano cortado; abajo, el mismo árbol dibujado. Por ahora tiene una sola pregunta.</p>
        </>,
        <>
          <p>
            <span className="ac-try">Probá: mové «Niveles»</span>
            <br />
            Con cada nivel, cada pedazo se vuelve a cortar. Los puntos <span className="ac-k">coral</span> del árbol son{" "}
            <Term k="hoja">hojas</Term> donde una compra ya quedó sola. Mirá en qué nivel aparecen las primeras: casi
            siempre son las compras raras.
          </p>
        </>,
        <>
          <p>
            <span className="ac-try">Probá: tocá cualquier compra</span>
            <br />
            Se marca su camino en el árbol. La cantidad de preguntas hasta su hoja es el{" "}
            <Term k="largo-del-camino">largo del camino</Term>, h(x). Lo raro tiene caminos cortos.
          </p>
        </>,
        <>
          <p>El artículo agrega dos trucos que lo hacen rapidísimo:</p>
          <p>
            Cada árbol usa una <Term k="submuestra">submuestra</Term> de ψ = 256 compras al azar (los puntos grises
            quedaron afuera de este árbol). Y no crece más allá de una{" "}
            <Term k="altura-maxima">altura máxima</Term> de ⌈log₂ 256⌉ = 8 niveles: lo que sigue amontonado ahí es
            normal, y el resto del camino se estima con una fórmula que vas a ver enseguida.
          </p>
          <p>
            <span className="ac-try">Probá: pedí otro árbol</span>
            <br />
            Cada árbol sale distinto. Por eso uno solo no alcanza.
          </p>
        </>,
      ]}
      graphic={(st) => <ArbolGraphic step={st} />}
    />
  );
}

function ArbolGraphic({ step }: { step: number }) {
  const [seed, setSeed] = useState(0);
  const [d, setD] = useState(1);
  const [sel, setSel] = useState<number | null>(null);
  useStepReset(step, (s) => {
    setD(s === 0 ? 1 : s === 1 ? 3 : 8);
    setSel(s >= 2 ? I_RARA : null);
  });
  const bos = useMemo(() => bosque(COMPRAS, 1, 256, 300 + seed, BOX), [seed]);
  const raiz = bos.arboles[0];
  const usados = useMemo(() => {
    const u = new Set<number>();
    const rec = (n: Nodo): void => {
      if (n.hoja) n.idx.forEach((i) => u.add(i));
      else {
        rec(n.izq);
        rec(n.der);
      }
    };
    rec(raiz);
    return u;
  }, [raiz]);
  const D = Math.min(d, 5);
  const nodos = useMemo(() => dibujarArbol(raiz, D), [raiz, D]);
  const cortes = useMemo(() => {
    const out: { f: 0 | 1; v: number; box: [number, number, number, number]; depth: number }[] = [];
    const rec = (n: Nodo) => {
      if (n.hoja || n.depth >= d) return;
      out.push({ f: n.f, v: n.v, box: n.box, depth: n.depth });
      rec(n.izq);
      rec(n.der);
    };
    rec(raiz);
    return out;
  }, [raiz, d]);
  const solas = useMemo(() => {
    const m = new Map<number, number>();
    const rec = (n: Nodo) => {
      if (n.depth > d) return;
      if (n.hoja) {
        if (n.n === 1) m.set(n.idx[0], n.depth);
        return;
      }
      rec(n.izq);
      rec(n.der);
    };
    rec(raiz);
    return m;
  }, [raiz, d]);
  const p = sel !== null ? COMPRAS[sel] : null;
  const path = p ? recorrido(raiz, p.x, p.y) : [];
  const hx = p ? camino(raiz, p.x, p.y) : NaN;
  const hoja = path[path.length - 1];

  return (
    <Frame
      readout={
        p && hoja ? (
          <Readout
            label={p.raro ? "Compra rara: largo del camino" : "Compra común: largo del camino"}
            value={`h = ${fmt(hx, 1)}`}
            sub={hoja.hoja && hoja.n === 1 ? `quedó sola en el nivel ${hoja.depth}` : `nivel ${hoja.depth} con ${hoja.n} compras: + c(${hoja.n}) estimado`}
          />
        ) : (
          <Readout label="Niveles del árbol" value={fmt(d, 0)} sub={`${solas.size} compras ya quedaron solas`} />
        )
      }
      controls={
        <>
          <Range label="Niveles" value={d} min={1} max={8} step={1} onChange={setD} format={(v) => fmt(v, 0)} />
          {step >= 3 && <Btn onClick={() => setSeed((v) => v + 1)}>Otro árbol</Btn>}
        </>
      }
    >
      <Canvas label="Plano de compras partido por los cortes del árbol y, abajo, el árbol dibujado">
        {(w, h) => {
          const hTree = Math.max(70, Math.min(150, h * 0.3));
          const s = makeScale(w, h - hTree, XR, YR, { ...MR, B: 34 });
          const ty0 = h - hTree + 14;
          const ty1 = h - 12;
          const tx = (x: number) => 24 + x * (w - 48);
          const tyy = (dd: number) => ty0 + (dd / Math.max(1, D)) * (ty1 - ty0);
          const enCamino = new Set(path);
          return (
            <>
              <EjesCompras s={s} />
              {cortes.map((c, i) => {
                const b = c.box;
                const sw = Math.max(0.8, 2.6 - c.depth * 0.25);
                const op = Math.max(0.35, 1 - c.depth * 0.08);
                return c.f === 0 ? (
                  <line key={i} x1={s.sx(c.v)} x2={s.sx(c.v)} y1={s.sy(Math.max(b[2], YR[0]))} y2={s.sy(Math.min(b[3], YR[1]))} stroke={INK} strokeWidth={sw} opacity={op} />
                ) : (
                  <line key={i} x1={s.sx(Math.max(b[0], XR[0]))} x2={s.sx(Math.min(b[1], XR[1]))} y1={s.sy(c.v)} y2={s.sy(c.v)} stroke={INK} strokeWidth={sw} opacity={op} />
                );
              })}
              {COMPRAS.map((q, i) => {
                const sola = solas.has(i);
                const enUso = usados.has(i);
                return (
                  <g key={i} onClick={() => setSel(i)} style={{ cursor: "pointer" }}>
                    <circle cx={s.sx(q.x)} cy={s.sy(q.y)} r={10} fill="transparent" />
                    <circle cx={s.sx(q.x)} cy={s.sy(q.y)} r={sola ? 4.6 : 3.4} fill={!enUso ? "#9aa3ad" : sola ? CORAL : CYAN} opacity={!enUso ? 0.35 : sola ? 1 : 0.6} />
                  </g>
                );
              })}
              {p && <circle cx={s.sx(p.x)} cy={s.sy(p.y)} r={9} fill="none" stroke={INK} strokeWidth={2.2} />}
              {/* árbol */}
              <line x1={8} x2={w - 8} y1={h - hTree} y2={h - hTree} stroke="var(--border)" />
              <text x={10} y={h - hTree + 14} fontSize={11} fill="var(--muted)">
                {d > 5 ? "árbol (primeros 5 niveles)" : "árbol"}
              </text>
              {nodos.map((nd, i) =>
                nd.padre ? (
                  <line
                    key={`e${i}`}
                    x1={tx(nd.padre.x)}
                    y1={tyy(nd.padre.y)}
                    x2={tx(nd.x)}
                    y2={tyy(nd.y)}
                    stroke={enCamino.has(nd.n) && enCamino.has(nd.padre.n) ? INK : "#b9c0c8"}
                    strokeWidth={enCamino.has(nd.n) && enCamino.has(nd.padre.n) ? 2.4 : 1}
                  />
                ) : null,
              )}
              {nodos.map((nd, i) => {
                const sola = nd.n.hoja && nd.n.n === 1;
                return (
                  <circle
                    key={`n${i}`}
                    cx={tx(nd.x)}
                    cy={tyy(nd.y)}
                    r={sola ? 4.2 : 2.6}
                    fill={sola ? CORAL : enCamino.has(nd.n) ? INK : "#8a939d"}
                  />
                );
              })}
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}
