"use client";

import { useMemo, useState, type MouseEvent } from "react";
import {
  Axes,
  Btn,
  CORAL,
  CYAN,
  Canvas,
  Frame,
  INK,
  Layer,
  MR,
  Range,
  Readout,
  RetoBadge,
  Scene,
  Term,
  fmt,
  makeScale,
  useReto,
  useStepReset,
  type Sc,
} from "@/app/academy/_kit";
import { GRIS, pct } from "./comun";
import {
  CONTEO,
  N_TICKETS,
  NIVELES,
  TICKETS,
  aGlobal,
  apriori5,
  barajar,
  conj,
  conteos,
  letras,
  popcount,
  reglas,
  type Estado,
  type Regla,
} from "./math";

/* ═══════════════════════ 4. El retículo y la poda ═══════════════════════ */

export function EscenaReticulo() {
  const [done, mark] = useReto("poda-mitad");
  return (
    <Scene
      id="reticulo"
      eyebrow="Apriori"
      title="Si algo es raro, todo lo que lo contiene también"
      steps={[
        <>
          <p>
            Para encontrar reglas primero necesitás saber qué conjuntos de productos son comunes. Con cinco productos
            (pan, manteca, leche, cerveza y papas fritas, con su inicial) hay 31 conjuntos posibles. Este dibujo con
            todos, ordenados por tamaño, se llama <Term k="reticulo">retículo</Term>. Debajo de cada uno, en cuántos de
            los 200 tickets aparece.
          </p>
          <p>
            Con cinco productos contar todo es fácil. Un súper real tiene cientos: con 169 hay más de 7 × 10⁵⁰
            conjuntos. Esa <Term k="explosion-combinatoria">explosión combinatoria</Term> es el problema que Apriori
            vino a resolver.
          </p>
        </>,
        <>
          <p>
            La idea clave entra en una línea: un conjunto nunca aparece en más tickets que cualquiera de sus partes. Si
            agregás un producto, sólo pueden quedar menos tickets. Esa propiedad se llama{" "}
            <Term k="antimonotonia">antimonotonía</Term>.
          </p>
          <p>
            <span className="ac-try">Probá: tocá un conjunto</span>
            <br />
            Se marcan en negro todos los que lo contienen. Fijate que ninguno tiene un número más grande.
          </p>
        </>,
        <>
          <p>
            Ahora elegís un <Term k="soporte-minimo">soporte mínimo</Term>. El <Term k="principio-apriori">principio Apriori</Term>{" "}
            dice que si un conjunto no llega, ninguno de los que lo contienen va a llegar. Entonces no hace falta
            contarlos.
          </p>
          <p>
            Apriori sube nivel por nivel. Un conjunto es <Term k="candidato">candidato</Term> sólo si todas sus partes
            de un producto menos fueron frecuentes. En <span className="ac-c">cian</span>, los{" "}
            <Term k="conjunto-frecuente">frecuentes</Term>; con borde <span className="ac-k">coral</span>, los que contó
            y no llegaron; en gris punteado, los que <Term k="poda">podó</Term> sin mirar un solo ticket.
          </p>
          <p>
            <span className="ac-try">Probá: mové el soporte mínimo</span>
          </p>
        </>,
        <>
          <p>
            Cuanto más alto el mínimo, más conjuntos se podan y menos tickets recorrés. En un súper real eso es la
            diferencia entre terminar en minutos y no terminar nunca: cada nivel exige una pasada completa por la base. Por eso
            después aparecieron variantes más rápidas, como <Term k="fp-growth">FP-Growth</Term>, que encuentran los
            mismos conjuntos.
          </p>
          <p>
            <span className="ac-try">Desafío: más de la mitad sin contar y al menos 6 frecuentes</span>
          </p>
        </>,
      ]}
      graphic={(st) => <ReticuloGraphic step={st} done={done} mark={mark} />}
    />
  );
}

function ReticuloGraphic({ step, done, mark }: { step: number; done: boolean; mark: () => void }) {
  const [minPct, setMinPct] = useState(0.1);
  const [sel, setSel] = useState<number | null>(null);
  useStepReset(step, (s) => {
    setMinPct(s === 3 ? 0.05 : 0.1);
    setSel(s === 1 ? 0b11000 : null);
  });
  const usaMin = step >= 2;
  const minN = usaMin ? Math.ceil(minPct * N_TICKETS - 1e-9) : 0;
  const { est, contados } = apriori5(CONTEO, minN);
  const frec = [...est.values()].filter((e) => e === "frecuente").length;
  const cambiar = (v: number) => {
    setMinPct(v);
    if (step === 3) {
      const r = apriori5(CONTEO, Math.ceil(v * N_TICKETS - 1e-9));
      const f = [...r.est.values()].filter((e) => e === "frecuente").length;
      if (31 - r.contados > 15.5 && f >= 6) mark();
    }
  };
  const contiene = (m: number) => sel !== null && (m & sel) === sel;

  return (
    <Frame
      readout={
        usaMin ? (
          <Readout label="Conjuntos que contaste" value={`${contados} de 31`} sub={`${frec} frecuentes · ${31 - contados} podados sin contar`} />
        ) : sel !== null ? (
          <Readout label={`{${letras(sel)}} aparece en`} value={`${CONTEO[aGlobal(sel)]} tickets`} sub="los que lo contienen: igual o menos" />
        ) : (
          <Readout label="Conjuntos posibles con 5 productos" value="31" sub="P pan · M manteca · L leche · C cerveza · F papas fritas" />
        )
      }
      controls={
        step >= 2 ? (
          <>
            <Range label="Soporte mínimo" value={minPct} min={0.01} max={0.4} step={0.01} onChange={cambiar} format={(v) => pct(v)} />
            {step === 3 && <RetoBadge done={done}>&gt; 15 sin contar, ≥ 6 frecuentes</RetoBadge>}
          </>
        ) : undefined
      }
    >
      <Canvas label="Retículo de los 31 conjuntos de cinco productos, por tamaño, con cuántos tickets tiene cada uno">
        {(w, h) => {
          const top = MR.T + 4;
          const rowH = (h - top - 10) / 5;
          const pos = new Map<number, [number, number]>();
          NIVELES.forEach((niv, k) => {
            const cw = (w - 16) / niv.length;
            niv.forEach((m, i) => pos.set(m, [8 + cw * (i + 0.5), top + rowH * (k + 0.3)]));
          });
          const nwDe = (m: number) => Math.min(46, (w - 16) / NIVELES[popcount(m) - 1].length - 5);
          const nh = Math.min(24, rowH * 0.48);
          const edges: [number, number][] = [];
          NIVELES.slice(0, 4).forEach((niv) =>
            niv.forEach((m) => {
              for (let i = 0; i < 5; i++) if (!(m & (1 << i))) edges.push([m, m | (1 << i)]);
            }),
          );
          return (
            <>
              {edges.map(([a, b]) => {
                const [x1, y1] = pos.get(a)!;
                const [x2, y2] = pos.get(b)!;
                const hi = sel !== null && contiene(a) && contiene(b);
                const pod = usaMin && est.get(b) === "podado";
                return (
                  <line
                    key={`${a}-${b}`}
                    x1={x1}
                    y1={y1 + nh / 2}
                    x2={x2}
                    y2={y2 - nh / 2}
                    stroke={hi ? INK : "rgba(10,10,15,.14)"}
                    strokeWidth={hi ? 1.6 : 1}
                    strokeDasharray={pod ? "3 3" : undefined}
                  />
                );
              })}
              {NIVELES.flat().map((m) => {
                const [x, y] = pos.get(m)!;
                const nw = nwDe(m);
                const e: Estado | "todo" = usaMin ? est.get(m)! : "todo";
                const n = CONTEO[aGlobal(m)];
                const fill = e === "frecuente" ? CYAN : e === "podado" ? "#f3f4f6" : "#fff";
                const stroke = sel === m ? INK : contiene(m) && !usaMin ? INK : e === "raro" ? CORAL : e === "podado" ? GRIS : "rgba(10,10,15,.3)";
                return (
                  <g key={m} onClick={() => setSel(sel === m ? null : m)} style={{ cursor: "pointer" }}>
                    <rect x={x - nw / 2 - 2} y={y - nh / 2 - 2} width={nw + 4} height={nh + 18} fill="transparent" />
                    <rect
                      x={x - nw / 2}
                      y={y - nh / 2}
                      width={nw}
                      height={nh}
                      rx={6}
                      fill={fill}
                      stroke={stroke}
                      strokeWidth={sel === m || (contiene(m) && !usaMin) || e === "raro" ? 2.2 : 1.2}
                      strokeDasharray={e === "podado" ? "3 2" : undefined}
                      style={{ transition: "fill .3s, stroke .3s" }}
                    />
                    <text x={x} y={y + 4} textAnchor="middle" fontSize={popcount(m) > 3 ? 11 : 12} fontWeight={600} fill={e === "frecuente" ? "#fff" : e === "podado" ? "#9aa1ab" : INK}>
                      {letras(m)}
                    </text>
                    <text x={x} y={y + nh / 2 + 13} textAnchor="middle" fontSize={11} fill={e === "podado" ? "#9aa1ab" : "var(--muted)"}>
                      {e === "podado" ? "—" : n}
                    </text>
                  </g>
                );
              })}
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}

/* ═══════════════════════ 5. De conjuntos a reglas ═══════════════════════ */

const TODAS = reglas(CONTEO, 2);
const XMAX = Math.ceil(Math.max(...TODAS.map((r) => r.soporte)) * 20) / 20;
const colorLift = (l: number) => (l >= 1.5 ? CYAN : l < 0.9 ? CORAL : "#8b929c");
const textoRegla = (r: Regla) => `${conj(r.a)} → ${conj(r.b)}`;

/** Punto más cercano a un clic, en píxeles. */
function masCercano<T>(e: MouseEvent<SVGRectElement>, pts: T[], xy: (p: T) => [number, number], maxD = 26) {
  const svg = e.currentTarget.ownerSVGElement;
  if (!svg) return null;
  const rect = svg.getBoundingClientRect();
  const px = e.clientX - rect.left;
  const py = e.clientY - rect.top;
  let best: T | null = null;
  let bd = maxD * maxD;
  for (const p of pts) {
    const [x, y] = xy(p);
    const d = (x - px) ** 2 + (y - py) ** 2;
    if (d < bd) {
      bd = d;
      best = p;
    }
  }
  return best;
}

export function EscenaReglas() {
  return (
    <Scene
      id="reglas"
      eyebrow="De conjuntos a reglas"
      title="Cada conjunto frecuente se parte en reglas"
      steps={[
        <>
          <p>
            Con los conjuntos frecuentes en la mano, armar reglas es repartir: {"{cerveza, papas}"} da{" "}
            {"{cerveza} → {papas}"} y {"{papas} → {cerveza}"}. Un conjunto de tres productos da seis reglas.
          </p>
          <p>
            Cada punto es una regla de tus 200 tickets con al menos dos tickets de soporte: {TODAS.length} en total. A la
            derecha, las más comunes; arriba, las de más confianza.
          </p>
          <p>
            <span className="ac-try">Probá: tocá un punto</span>
          </p>
        </>,
        <>
          <p>
            La mayoría no te sirve. El primer filtro es la <Term k="confianza-minima">confianza mínima</Term>: la línea
            horizontal. Las reglas de abajo aciertan muy poco como para tomar una decisión.
          </p>
          <p>
            <span className="ac-try">Probá: subí la confianza mínima</span>
          </p>
        </>,
        <>
          <p>
            El segundo filtro es el soporte mínimo, la línea vertical. Una regla que se cumple en tres tickets puede ser
            casualidad, y aunque sea real no mueve tus ventas.
          </p>
          <p>
            <span className="ac-try">Probá: mové los dos deslizadores</span>
            <br />
            Son dos números que elegís vos. No hay uno correcto: dependen de cuántos tickets tenés y de qué querés
            hacer con las reglas.
          </p>
        </>,
        <>
          <p>
            El color es el <Term k="lift">lift</Term>: <span className="ac-c">cian</span> si pasa de 1,5, gris cerca de 1 y{" "}
            <span className="ac-k">coral</span> si está debajo de 0,9.
          </p>
          <p>
            Fijate en los grises de arriba a la derecha: mucha confianza, mucho soporte y lift cerca de 1. Casi todos
            terminan en {"{bolsa}"}. Si filtrás sólo por confianza, tu lista de «hallazgos» se llena de bolsas. Por eso
            conviene ordenar por lift lo que pasó los dos filtros.
          </p>
        </>,
      ]}
      graphic={(st) => <ReglasGraphic step={st} />}
    />
  );
}

function ReglasGraphic({ step }: { step: number }) {
  const [minConf, setMinConf] = useState(0);
  const [minSop, setMinSop] = useState(0.01);
  const [sel, setSel] = useState<Regla | null>(null);
  useStepReset(step, (s) => {
    setMinConf(s >= 1 ? 0.4 : 0);
    setMinSop(s >= 2 ? 0.05 : 0.01);
    setSel(null);
  });
  const pasa = (r: Regla) => r.confianza >= minConf - 1e-9 && r.soporte >= minSop - 1e-9;
  const nPasa = TODAS.filter(pasa).length;
  const nLift = TODAS.filter((r) => pasa(r) && r.lift >= 1.5).length;
  const verLift = step >= 3;

  return (
    <Frame
      readout={
        sel ? (
          <Readout
            label={textoRegla(sel)}
            value={`lift ${fmt(sel.lift, 2)}`}
            sub={`soporte ${pct(sel.soporte, 1)} · confianza ${pct(sel.confianza)}`}
          />
        ) : (
          <Readout label="Reglas que pasan los filtros" value={`${nPasa} de ${TODAS.length}`} sub={verLift ? `${nLift} con lift ≥ 1,5` : "tocá un punto para ver su regla"} />
        )
      }
      controls={
        step >= 1 ? (
          <>
            <Range label="Confianza mín." value={minConf} min={0} max={0.9} step={0.05} onChange={setMinConf} format={(v) => pct(v)} />
            {step >= 2 && <Range label="Soporte mín." value={minSop} min={0.01} max={0.2} step={0.01} onChange={setMinSop} format={(v) => pct(v)} />}
          </>
        ) : undefined
      }
    >
      <Canvas label="Dispersión de reglas: soporte en el eje horizontal y confianza en el vertical">
        {(w, h) => {
          const s = makeScale(w, h, [0, XMAX], [0, 1], { ...MR, L: 46 });
          const xy = (r: Regla): [number, number] => [s.sx(r.soporte), s.sy(r.confianza)];
          return (
            <>
              <Axes s={s} xt={[0, 0.1, 0.2, 0.3, 0.4].filter((v) => v <= XMAX)} yt={[0, 0.25, 0.5, 0.75, 1]} xf={(v) => pct(v)} yf={(v) => pct(v)} xl="Soporte" yl="Confianza" />
              <Layer on={step >= 1}>
                <rect x={s.L} y={s.sy(minConf)} width={s.sx(minSop) - s.L} height={s.sy(0) - s.sy(minConf)} fill="rgba(10,10,15,.04)" />
                <rect x={s.sx(minSop)} y={s.sy(minConf)} width={Math.max(0, s.sx(XMAX) - s.sx(minSop))} height={s.sy(0) - s.sy(minConf)} fill="rgba(10,10,15,.04)" />
                <line x1={s.L} x2={s.sx(XMAX)} y1={s.sy(minConf)} y2={s.sy(minConf)} stroke={INK} strokeDasharray="5 4" />
              </Layer>
              <Layer on={step >= 2}>
                <line x1={s.sx(minSop)} x2={s.sx(minSop)} y1={s.T} y2={s.sy(0)} stroke={INK} strokeDasharray="5 4" />
              </Layer>
              {TODAS.map((r, i) => {
                const [x, y] = xy(r);
                const ok = pasa(r);
                return (
                  <circle
                    key={i}
                    cx={x}
                    cy={y}
                    r={sel === r ? 6 : 3.6}
                    fill={verLift ? colorLift(r.lift) : INK}
                    opacity={ok ? (verLift ? 0.85 : 0.55) : 0.1}
                    stroke={sel === r ? INK : "none"}
                    strokeWidth={2}
                    style={{ transition: "fill .3s, opacity .3s" }}
                  />
                );
              })}
              <rect
                x={s.L}
                y={s.T}
                width={s.sx(XMAX) - s.L}
                height={s.sy(0) - s.T}
                fill="transparent"
                onClick={(e) => setSel(masCercano(e, TODAS, xy))}
              />
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}

/* ═══════════════════════ 6. Dónde engaña ═══════════════════════ */

const LIFT_MAX = 6;

export function EscenaBarajar() {
  const [done, mark] = useReto("sin-falsas");
  return (
    <Scene
      id="barajar"
      eyebrow="Dónde falla"
      title="Reglas que aparecen por azar"
      steps={[
        <>
          <p>
            Ahora el eje vertical es el lift. Cada punto <span className="ac-c">cian</span> es una <Term k="regla-de-asociacion">regla</Term> de tus tickets;
            la línea marca lift 2, «el doble de lo esperable». Arriba de la línea hay muchas, y las más altas están
            casi todas a la izquierda, con poquito soporte.
          </p>
          <p>¿Cuántas de esas serían reales si los productos no tuvieran ninguna relación entre sí?</p>
        </>,
        <>
          <p>
            Para averiguarlo, barajá: cada producto se reparte al azar entre los tickets, manteniendo cuántas veces se
            vendió. Así se rompe toda relación. Esa es una <Term k="permutacion">prueba de permutación</Term>.
          </p>
          <p>
            <span className="ac-try">Probá: barajá varias veces</span>
            <br />
            Los puntos <span className="ac-k">coral</span> son reglas de tickets barajados. Con poco soporte, el azar
            fabrica lifts de 2, 3 y más.
          </p>
        </>,
        <>
          <p>
            El soporte mínimo es tu defensa: con dos o tres tickets, un lift alto es ruido. Cuando lo subís, las reglas
            falsas desaparecen primero, y las verdaderas, como {"{cerveza} → {papas}"}, siguen ahí.
          </p>
          <p>
            <span className="ac-try">Desafío: que lo barajado no dé ninguna regla con lift &gt; 2</span>
          </p>
        </>,
        <>
          <p>Tres dudas que seguro ya tenés, y son justas:</p>
          <p>
            <strong>¿Cerveza causa papas?</strong> No lo sabés. Una regla mide <Term k="correlacion">correlación</Term>,
            no <Term k="causalidad">causa</Term>: quizás los dos productos los compra quien arma una juntada.
          </p>
          <p>
            <strong>¿Si los pongo juntos vendo más?</strong> Puede pasar lo contrario: la{" "}
            <Term k="canibalizacion">canibalización</Term>. Si la gente ya los compra juntos, acercarlos puede ahorrarle
            el paseo por el pasillo donde descubría otras cosas. Eso se prueba con un experimento.
          </p>
          <p>
            <strong>¿Y si reviso cientos de reglas?</strong> Son <Term k="comparaciones-multiples">comparaciones múltiples</Term>:
            algunas te van a sorprender de pura suerte. Barajar te da una idea de cuántas.
          </p>
        </>,
      ]}
      graphic={(st) => <BarajarGraphic step={st} done={done} mark={mark} />}
    />
  );
}

function BarajarGraphic({ step, done, mark }: { step: number; done: boolean; mark: () => void }) {
  const [seed, setSeed] = useState(4);
  const [minSop, setMinSop] = useState(0.01);
  useStepReset(step, (s) => {
    setMinSop(0.01);
    if (s === 0) setSeed(4);
  });
  const conteoBar = useMemo(() => conteos(barajar(TICKETS, seed)), [seed]);
  const minN = Math.ceil(minSop * N_TICKETS - 1e-9);
  const reales = useMemo(() => reglas(CONTEO, minN), [minN]);
  const falsas = useMemo(() => reglas(conteoBar, minN), [conteoBar, minN]);
  const ver = step >= 1;
  const nR = reales.filter((r) => r.lift > 2).length;
  const nF = falsas.filter((r) => r.lift > 2).length;
  const sop = (v: number) => {
    setMinSop(v);
    if (step === 2) {
      const n = Math.ceil(v * N_TICKETS - 1e-9);
      const f = reglas(conteoBar, n).filter((r) => r.lift > 2).length;
      const r = reglas(CONTEO, n).filter((x) => x.lift > 2).length;
      if (f === 0 && r > 0) mark();
    }
  };
  const xmax = 0.3;

  return (
    <Frame
      readout={
        <Readout
          label={`Reglas con lift > 2 y soporte ≥ ${pct(minSop)}`}
          value={ver ? `${nR} reales · ${nF} por azar` : `${nR}`}
          sub={ver ? `tickets barajados, versión ${seed - 3}` : `de ${reales.length} reglas en tus tickets`}
        />
      }
      controls={
        step >= 1 ? (
          <>
            <Btn solid onClick={() => setSeed((v) => v + 1)}>
              Barajar otra vez
            </Btn>
            {step >= 2 && <Range label="Soporte mín." value={minSop} min={0.01} max={0.1} step={0.005} onChange={sop} format={(v) => pct(v, 1)} />}
            {step === 2 && <RetoBadge done={done}>0 reglas falsas con lift &gt; 2</RetoBadge>}
          </>
        ) : undefined
      }
    >
      <Canvas label="Lift contra soporte de cada regla: en cian las de los tickets reales, en coral las de tickets barajados">
        {(w, h) => {
          const s: Sc = makeScale(w, h, [0, xmax], [0, LIFT_MAX], { ...MR, L: 40 });
          const pt = (r: Regla, c: string, k: string) =>
            r.soporte <= xmax && (
              <circle key={k} cx={s.sx(r.soporte)} cy={s.sy(Math.min(LIFT_MAX, r.lift))} r={3.6} fill={c} opacity={r.lift > 2 ? 0.9 : 0.35} />
            );
          return (
            <>
              <Axes s={s} xt={[0, 0.1, 0.2, 0.3]} yt={[0, 1, 2, 3, 4, 5, 6]} xf={(v) => pct(v)} yf={(v) => fmt(v, 0)} xl="Soporte de la regla" yl="Lift" />
              <rect x={s.L} y={s.T} width={Math.max(0, s.sx(minSop) - s.L)} height={s.sy(0) - s.T} fill="rgba(10,10,15,.05)" />
              <line x1={s.L} x2={s.sx(xmax)} y1={s.sy(2)} y2={s.sy(2)} stroke={INK} strokeDasharray="5 4" />
              <text x={s.sx(xmax) - 4} y={s.sy(2) - 6} textAnchor="end" fontSize={12} fill={INK}>
                lift 2
              </text>
              <line x1={s.L} x2={s.sx(xmax)} y1={s.sy(1)} y2={s.sy(1)} stroke="rgba(10,10,15,.25)" />
              <text x={s.sx(xmax) - 4} y={s.sy(1) - 6} textAnchor="end" fontSize={11} fill="var(--muted)">
                sin relación
              </text>
              {reales.map((r, i) => pt(r, CYAN, `r${i}`))}
              <Layer on={ver}>{falsas.map((r, i) => pt(r, CORAL, `f${i}`))}</Layer>
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}
