"use client";

import { useState } from "react";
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
} from "@/app/academy/_kit";
import { GRIS, Grilla, Sel, pct } from "./comun";
import { CONTEO, N_TICKETS, NP, P, PRODUCTOS, TICKETS, bit, metricas } from "./math";

/* ═══════════════════════ 1. Tu almacén ═══════════════════════ */

export function EscenaIntro() {
  return (
    <Scene
      id="almacen"
      eyebrow="Empecemos por vos"
      title="¿Qué pongo al lado de la cerveza?"
      steps={[
        <>
          <p>
            Tenés un almacén en el barrio y este mes vas a reorganizar las góndolas. Querés poner al lado de la heladera
            de cerveza algo que la gente se lleve con ella. ¿Qué?
          </p>
          <p>
            Cada cuadradito del gráfico es un <Term k="transaccion">ticket</Term> de la última semana: 200 compras con
            ocho productos posibles. Son datos ilustrativos, armados para esta lección.
          </p>
        </>,
        <>
          <p>
            Cada producto es un <Term k="item">ítem</Term>, y cada ticket, el conjunto de ítems que alguien compró junto.
          </p>
          <p>
            <span className="ac-try">Probá: tocá productos abajo</span>
            <br />
            Se iluminan en <span className="ac-c">cian</span> los tickets que tienen todos los que elegiste. Con
            cerveza solamente hay 45. Sumale papas y quedan 24.
          </p>
        </>,
        <>
          <p>
            Ahora el gráfico responde tu pregunta de forma directa: entre los tickets con cerveza, qué parte tiene cada
            uno de los otros productos.
          </p>
          <p>
            Gana la bolsa, con 69 %. ¿Ponés bolsas al lado de la cerveza? Algo no cierra: la bolsa aparece en casi todos
            los tickets, con cerveza o sin ella. Antes de decidir vas a necesitar una forma mejor de medir. Ese trabajo tiene nombre:{" "}
            <Term k="analisis-de-canasta">análisis de canasta</Term>.
          </p>
          <p>
            <span className="ac-try">Probá: elegí otro producto</span>
          </p>
        </>,
      ]}
      graphic={(st) => <IntroGraphic step={st} />}
    />
  );
}

function IntroGraphic({ step }: { step: number }) {
  const [sel, setSel] = useState<number[]>([]);
  const [foco, setFoco] = useState<number>(P.cerveza);
  useStepReset(step, (s) => {
    setSel(s === 1 ? [P.cerveza] : []);
    setFoco(P.cerveza);
  });
  const mask = sel.reduce((m, j) => m | bit(j), 0);
  const n = mask ? CONTEO[mask] : N_TICKETS;
  const toggle = (j: number) => setSel((s) => (s.includes(j) ? s.filter((x) => x !== j) : [...s, j]));
  const barras = PRODUCTOS.map((p, j) => ({ p, j, v: CONTEO[bit(foco) | bit(j)] / CONTEO[bit(foco)] }))
    .filter((b) => b.j !== foco)
    .sort((a, b) => b.v - a.v);

  return (
    <Frame
      readout={
        step < 2 ? (
          <Readout
            label={mask ? `Tickets con ${sel.map((j) => PRODUCTOS[j]).join(" y ")}` : "Tu semana"}
            value={mask ? `${n} de ${N_TICKETS}` : `${N_TICKETS} tickets`}
            sub={mask ? pct(n / N_TICKETS, 1) : "8 productos posibles"}
          />
        ) : (
          <Readout label={`En los tickets con ${PRODUCTOS[foco]}`} value={`${CONTEO[bit(foco)]} tickets`} sub="qué parte lleva cada otro producto" />
        )
      }
      controls={
        step >= 1 ? (
          <>
            {PRODUCTOS.map((p, j) => (
              <Btn key={p} active={step === 1 ? sel.includes(j) : foco === j} onClick={() => (step === 1 ? toggle(j) : setFoco(j))}>
                {p}
              </Btn>
            ))}
          </>
        ) : undefined
      }
    >
      <Canvas label="Doscientos tickets de un almacén; se iluminan los que tienen los productos elegidos">
        {(w, h) =>
          step < 2 ? (
            <Grilla
              w={w}
              h={h}
              tickets={TICKETS}
              paint={(t) =>
                !mask ? { fill: INK, op: 0.28 } : (t.items & mask) === mask ? { fill: CYAN, op: 1 } : { fill: GRIS, op: 0.45 }
              }
            />
          ) : (
            <Barras w={w} h={h} barras={barras} />
          )
        }
      </Canvas>
    </Frame>
  );
}

function Barras({ w, h, barras }: { w: number; h: number; barras: { p: string; j: number; v: number }[] }) {
  const L = Math.min(96, w * 0.26);
  const s = makeScale(w, h, [0, 1], [0, barras.length], { L, R: 52, T: MR.T, B: 16 });
  const bh = Math.min(28, (s.sy(0) - s.sy(1)) * 0.7);
  return (
    <g>
      {barras.map((b, i) => {
        const y = s.sy(barras.length - i - 0.5);
        const bolsa = b.j === P.bolsa;
        return (
          <g key={b.p} style={{ transition: "transform .4s" }}>
            <text x={L - 8} y={y + 4} textAnchor="end" fontSize={12.5} fill={INK}>
              {b.p}
            </text>
            <rect x={L} y={y - bh / 2} width={Math.max(1, s.sx(b.v) - L)} height={bh} rx={4} fill={bolsa ? CORAL : CYAN} opacity={0.9} />
            <text x={s.sx(b.v) + 6} y={y + 4} fontSize={12} fill="var(--muted)">
              {pct(b.v)}
            </text>
          </g>
        );
      })}
    </g>
  );
}

/* ═══════════════════════ 2. Historia ═══════════════════════ */

export function EscenaHistoria() {
  return (
    <Scene
      id="historia"
      eyebrow="De dónde sale · 1993"
      title="Las cajas registradoras empezaron a recordar"
      steps={[
        <>
          <span className="ac-year">Mayo de 1993</span>
          <p>
            A comienzos de los noventa, los supermercados ya guardaban cada ticket que pasaba por el lector de código de
            barras del <Term k="punto-de-venta">punto de venta</Term>. Millones de compras, y nadie sabía qué hacer con
            ellas.
          </p>
          <p>
            Rakesh Agrawal, Tomasz Imieliński y Arun Swami presentaron en SIGMOD, la conferencia de bases de datos de la ACM, en Washington,
            un artículo que le puso nombre al problema: encontrar todas las <Term k="regla-de-asociacion">reglas de asociación</Term>{" "}
            en una base de tickets. Acá, cada punto es un ticket, ubicado según la hora de la compra.
          </p>
        </>,
        <>
          <span className="ac-year">Septiembre de 1994</span>
          <p>
            Un año después, en VLDB (por Very Large Data Bases, la conferencia de bases de datos enormes) en Santiago de Chile, Agrawal y Ramakrishnan Srikant publicaron
            «Fast Algorithms for Mining Association Rules». Ahí aparece <Term k="apriori">Apriori</Term>, el algoritmo
            que vas a armar a mano más abajo y que todavía hoy se enseña primero.
          </p>
          <p>
            Los puntos <span className="ac-c">cian</span> son los tickets de tu almacén que tienen pañales.
          </p>
        </>,
        <>
          <span className="ac-year">1992 · la leyenda</span>
          <p>
            Seguro escuchaste la historia de los pañales y la cerveza: un súper descubrió que los padres que salían a
            comprar pañales se llevaban cerveza, puso las dos cosas juntas y vendió más. Es en buena parte una leyenda.
          </p>
          <p>
            Lo que sí está documentado (Daniel Power la rastreó y Mark Whitehorn la contó en The Register en 2006): en
            1992, un grupo de Teradata dirigido por Thomas Blischok analizó 1,2 millones de canastas de las farmacias
            Osco Drug y vio que entre las 17 y las 19 h la cerveza y los pañales salían juntos. En{" "}
            <span className="ac-k">coral</span>, los tickets con las dos cosas.
          </p>
        </>,
        <>
          <p>
            En tus datos ilustrativos ese patrón está plantado a propósito, para que puedas verlo moverse.
          </p>
          <p>
            <span className="ac-try">Probá: corré la franja horaria</span>
            <br />
            Arriba ves qué parte de los tickets con pañales lleva cerveza adentro de la franja y en el resto del día.
            Entre las 17 y las 19 la cuenta sube de golpe.
          </p>
        </>,
        <>
          <p>
            Lo que nadie pudo confirmar es el final feliz. No hay evidencia de que la cadena haya movido las góndolas, y
            la versión que la ubica en Walmart es un adorno posterior.
          </p>
          <p>
            La parte verdadera alcanza para esta lección: contar qué aparece junto, en muchos tickets, te muestra
            patrones que nadie te contó. Decidir qué hacer con ellos es otro trabajo.
          </p>
        </>,
      ]}
      graphic={(st) => <HistoriaGraphic step={st} />}
    />
  );
}

/** Tickets ordenados por hora, para apilarlos en columnas. */
const POR_HORA = (() => {
  const cols: number[][] = Array.from({ length: 14 }, () => []);
  TICKETS.forEach((t, i) => cols[t.hora - 8].push(i));
  const both = (i: number) => (TICKETS[i].items & (bit(P.panales) | bit(P.cerveza))) === (bit(P.panales) | bit(P.cerveza));
  const pan = (i: number) => (TICKETS[i].items & bit(P.panales)) !== 0;
  cols.forEach((c) => c.sort((a, b) => +both(b) - +both(a) || +pan(b) - +pan(a)));
  return cols;
})();
const MAX_COL = Math.max(...POR_HORA.map((c) => c.length));

function franja(desde: number) {
  const PB = bit(P.panales) | bit(P.cerveza);
  const cuenta = (dentro: boolean) => {
    const ts = TICKETS.filter((t) => (t.hora >= desde && t.hora < desde + 2) === dentro && t.items & bit(P.panales));
    return { n: ts.length, k: ts.filter((t) => (t.items & PB) === PB).length };
  };
  return { dentro: cuenta(true), fuera: cuenta(false) };
}

function HistoriaGraphic({ step }: { step: number }) {
  const [desde, setDesde] = useState(12);
  useStepReset(step, (s) => setDesde(s === 2 ? 17 : s === 3 ? 12 : 17));
  const banda = step >= 2;
  const f = franja(desde);
  const r = (x: { n: number; k: number }) => (x.n ? x.k / x.n : 0);

  return (
    <Frame
      readout={
        banda ? (
          <Readout
            label={`Tickets con pañales entre las ${desde} y las ${desde + 2} h`}
            value={`${pct(r(f.dentro))} con cerveza`}
            sub={`${f.dentro.k} de ${f.dentro.n} · el resto del día: ${f.fuera.k} de ${f.fuera.n} (${pct(r(f.fuera))})`}
          />
        ) : (
          <Readout label="Tickets por hora de compra" value={`${N_TICKETS}`} sub={step === 1 ? `${CONTEO[bit(P.panales)]} con pañales` : "de 8 a 22 h"} />
        )
      }
      controls={
        step >= 3 ? (
          <Range label="Franja desde las" value={desde} min={8} max={20} step={1} onChange={setDesde} format={(v) => `${fmt(v, 0)} h`} />
        ) : undefined
      }
    >
      <Canvas label="Tickets apilados por hora de compra; resaltados los que tienen pañales y cerveza">
        {(w, h) => {
          const s = makeScale(w, h, [8, 22], [0, MAX_COL], { L: 22, R: 14, T: MR.T, B: 42 });
          const cw = s.sx(9) - s.sx(8);
          const ch = s.sy(0) - s.sy(1);
          const rr = Math.max(2, Math.min(cw * 0.32, ch * 0.42));
          return (
            <>
              <Layer on={banda}>
                <rect x={s.sx(desde)} y={s.T - 4} width={s.sx(desde + 2) - s.sx(desde)} height={s.sy(0) - s.T + 4} rx={6} fill="rgba(240,82,31,.08)" stroke={CORAL} strokeDasharray="4 3" />
              </Layer>
              <Axes s={s} xt={[8, 10, 12, 14, 16, 18, 20, 22]} yt={[]} xf={(v) => `${fmt(v, 0)} h`} xl="Hora del ticket" />
              {POR_HORA.map((col, c) =>
                col.map((i, k) => {
                  const t = TICKETS[i];
                  const pan = (t.items & bit(P.panales)) !== 0;
                  const cer = (t.items & bit(P.cerveza)) !== 0;
                  const fill = step >= 2 && pan && cer ? CORAL : step >= 1 && pan ? CYAN : GRIS;
                  return <circle key={i} cx={s.sx(8 + c + 0.5)} cy={s.sy(k + 0.5)} r={rr} fill={fill} style={{ transition: "fill .3s" }} />;
                }),
              )}
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}

/* ═══════════════════════ 3. Soporte, confianza y lift ═══════════════════════ */

const OPC = PRODUCTOS.map((t, v) => ({ v, t }));

export function EscenaMetricas() {
  const [done, mark] = useReto("trampa");
  return (
    <Scene
      id="metricas"
      eyebrow="La idea"
      title="Tres números para una regla"
      steps={[
        <>
          <p>
            Primera pregunta: ¿qué tan común es ver cerveza y papas en el mismo ticket? Esa{" "}
            <Term k="co-ocurrencia">co-ocurrencia</Term> se mide con el <Term k="soporte">soporte</Term>: la parte de
            todos los tickets que tiene el <Term k="conjunto-de-items">conjunto</Term> entero.
          </p>
          <div className="ac-eq">soporte(A, B) = tickets con A y B / todos los tickets</div>
          <p>
            En el gráfico, los tickets con las dos cosas están en negro: 24 de 200, un 12 %. En{" "}
            <span className="ac-c">cian</span> los que tienen sólo cerveza y en <span className="ac-k">coral</span>{" "}
            los que tienen sólo papas.
          </p>
        </>,
        <>
          <p>
            Segunda pregunta, la que te importa para la góndola: si alguien lleva cerveza, ¿qué tan seguido lleva papas?
            Eso es la regla {"{cerveza} → {papas}"}: a la izquierda va el <Term k="antecedente">antecedente</Term> y a la
            derecha, el <Term k="consecuente">consecuente</Term>.
          </p>
          <div className="ac-eq">confianza(A → B) = soporte(A, B) / soporte(A)</div>
          <p>
            Mirá sólo los tickets con cerveza (cian y negros): 24 de 45 tienen papas. La <Term k="confianza">confianza</Term> es 53 %. Es una{" "}
            <Term k="probabilidad-condicional">probabilidad condicional</Term>: P(papas | cerveza).
          </p>
          <p>
            <span className="ac-try">Probá: elegí otro par abajo</span>
          </p>
        </>,
        <>
          <p>
            Ahora {"{cerveza} → {bolsa}"}: confianza 69 %, más alta que la de las papas. Según este número, la bolsa
            sería tu mejor compañera de la cerveza.
          </p>
          <p>
            Pero la bolsa va en el 79 % de <strong>todos</strong> los tickets. Entre los que tienen cerveza aparece un
            poco menos que en general. La confianza alta viene de que la bolsa es común, y la cerveza no suma nada.
          </p>
        </>,
        <>
          <p>
            Para sacar ese efecto, dividí la confianza por lo común que es el consecuente. Ese cociente se llama{" "}
            <Term k="lift">lift</Term>:
          </p>
          <div className="ac-eq">lift(A → B) = confianza(A → B) / soporte(B)</div>
          <p>
            Lift 1 quiere decir <Term k="independencia">independencia</Term>: saber A no cambia nada. Cerveza y papas
            dan 2,9: las papas aparecen casi tres veces más de lo esperable. Cerveza y bolsa dan 0,87.
          </p>
          <p>
            <span className="ac-try">Desafío: una regla con confianza &gt; 60 % y lift &lt; 1</span>
          </p>
        </>,
      ]}
      graphic={(st) => <MetricasGraphic step={st} done={done} mark={mark} />}
    />
  );
}

function MetricasGraphic({ step, done, mark }: { step: number; done: boolean; mark: () => void }) {
  const [ab, setAb] = useState<{ a: number; b: number }>({ a: P.cerveza, b: P.papas });
  useStepReset(step, (s) => setAb(s === 2 ? { a: P.cerveza, b: P.bolsa } : { a: P.cerveza, b: P.papas }));
  const { a, b } = ab;
  const m = metricas(CONTEO, bit(a), bit(b));
  const set = (na: number, nb: number) => {
    if (na === nb) nb = (na + 1) % NP;
    setAb({ a: na, b: nb });
    const mm = metricas(CONTEO, bit(na), bit(nb));
    if (step === 3 && mm.confianza > 0.6 && mm.lift < 1) mark();
  };
  const A = PRODUCTOS[a];
  const B = PRODUCTOS[b];

  const readout =
    step === 0 ? (
      <Readout label={`Soporte de {${A}, ${B}}`} value={pct(m.soporte, 1)} sub={`${m.nAB} de ${N_TICKETS} tickets`} />
    ) : step <= 2 ? (
      <Readout
        label={`Confianza de {${A}} → {${B}}`}
        value={pct(m.confianza, 0)}
        sub={step === 2 ? `${B} en todos los tickets: ${pct(m.nB / N_TICKETS, 0)}` : `${m.nAB} de ${m.nA} tickets con ${A}`}
      />
    ) : (
      <Readout
        label={`Lift de {${A}} → {${B}}`}
        value={fmt(m.lift, 2)}
        sub={`confianza ${pct(m.confianza)} / soporte de ${B} ${pct(m.nB / N_TICKETS)}`}
      />
    );

  return (
    <Frame
      readout={readout}
      controls={
        <>
          <Sel label="Si lleva" value={a} options={OPC} onChange={(v) => set(v, b)} />
          <Sel label="¿lleva" value={b} options={OPC.filter((o) => o.v !== a)} onChange={(v) => set(a, v)} />
          {step === 3 && <RetoBadge done={done}>confianza &gt; 60 % y lift &lt; 1</RetoBadge>}
        </>
      }
    >
      <Canvas label="Doscientos tickets: en negro los que tienen los dos productos, en cian sólo el primero, en coral sólo el segundo">
        {(w, h) => (
          <>
            <Grilla
              w={w}
              h={h}
              bottom={30}
              tickets={TICKETS}
              paint={(t) => {
                const ha = (t.items & bit(a)) !== 0;
                const hb = (t.items & bit(b)) !== 0;
                if (ha && hb) return { fill: INK, op: 1 };
                if (ha) return { fill: CYAN, op: 0.9 };
                if (hb) return { fill: CORAL, op: step >= 1 ? 0.35 : 0.85 };
                return { fill: GRIS, op: step >= 1 ? 0.25 : 0.4 };
              }}
            />
            <g fontSize={12} fill="var(--muted)">
              <rect x={12} y={h - 21} width={11} height={11} rx={2} fill={INK} />
              <text x={28} y={h - 11}>los dos</text>
              <rect x={86} y={h - 21} width={11} height={11} rx={2} fill={CYAN} />
              <text x={102} y={h - 11}>sólo {A}</text>
              <rect x={190} y={h - 21} width={11} height={11} rx={2} fill={CORAL} />
              <text x={206} y={h - 11}>sólo {B}</text>
            </g>
          </>
        )}
      </Canvas>
    </Frame>
  );
}
