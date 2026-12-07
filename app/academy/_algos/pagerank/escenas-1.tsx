"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Btn, Canvas, Frame, Layer, Range, Readout, RetoBadge, Scene, Term, fmt, useReto } from "@/app/academy/_kit";
import { CORAL, CYAN, GrafoSvg, escala, pct, radioPR, tinta } from "./comun";
import { SITIO, crearSurfista, entrantes, pagerank, ranking } from "./math";

const N = SITIO.nodos.length;
export const PR_SITIO = pagerank(N, SITIO.aristas).pr;
const RANK = ranking(PR_SITIO);
const MAXPR = Math.max(...PR_SITIO);
const IN_SITIO = entrantes(N, SITIO.aristas);
const nombre = (i: number) => SITIO.nodos[i].label;

/* ═══════════════════════ 1. ¿Qué página manda? ═══════════════════════ */

export function EscenaVos() {
  return (
    <Scene
      id="pr-vos"
      eyebrow="Empecemos por vos"
      title="¿Qué página de tu sitio tiene más autoridad?"
      graphic={(step) => <VosGraphic step={step} />}
      steps={[
        <>
          <p>
            Trabajás en SEO para un diario. El editor pregunta qué página del sitio «tiene más fuerza» para Google y si
            conviene enlazar la nota del debate desde la portada o desde la sección.
          </p>
          <p>
            Cada círculo es una página y cada flecha, un enlace: la flecha sale de la página que enlaza y apunta a la
            enlazada. Es un <Term k="grafo">grafo</Term>. Este sitio es inventado y chico a propósito: siete páginas,
            catorce enlaces, y las notas no tienen el logo enlazado a Inicio.
          </p>
        </>,
        <>
          <p>
            Antes de ver ninguna fórmula, apostá.
          </p>
          <p>
            <span className="ac-try">Probá: tocá la página que creés que tiene más autoridad</span>
            <br />
            Tu apuesta queda en coral. Podés cambiarla todas las veces que quieras.
          </p>
        </>,
        <>
          <p>
            Ahora cada círculo tiene el tamaño de su <Term k="pagerank">PageRank</Term>: un puntaje que reparte el 100 %
            de la importancia entre las siete páginas. Arriba ves la ganadora y dónde quedó tu apuesta.
          </p>
          <p>
            Ganó <strong>{nombre(RANK[0])}</strong> con {pct(PR_SITIO[RANK[0]])}. Inicio, la portada, quedó en el puesto{" "}
            {RANK.indexOf(0) + 1}.
          </p>
        </>,
        <>
          <p>
            La primera idea que se nos ocurre es contar <Term k="backlink">enlaces entrantes</Term>. Debajo de cada página
            ves cuántos recibe.
          </p>
          <p>
            Inicio recibe 3 y Nota Encuesta, 2. Sin embargo, Nota Encuesta tiene más PageRank. Lo que cuenta es{" "}
            <strong>quién</strong> te enlaza y entre cuántas páginas reparte su voto. Esta lección es sobre esa cuenta.
          </p>
        </>,
      ]}
    />
  );
}

function VosGraphic({ step }: { step: number }) {
  const [apuesta, setApuesta] = useState<number | null>(null);
  const ver = step >= 2;
  const puesto = apuesta === null ? null : RANK.indexOf(apuesta) + 1;
  return (
    <Frame
      readout={
        ver ? (
          <Readout
            label="Más autoridad"
            value={`${nombre(RANK[0])} · ${pct(PR_SITIO[RANK[0]])}`}
            sub={apuesta === null ? "tocá una página para apostar" : `tu apuesta, ${nombre(apuesta)}: puesto ${puesto} de ${N}`}
          />
        ) : (
          <Readout
            label={step === 0 ? "El sitio" : "Tu apuesta"}
            value={step === 0 ? `${N} páginas · ${SITIO.aristas.length} enlaces` : apuesta === null ? "—" : nombre(apuesta)}
            sub={step === 0 ? "cada flecha es un enlace" : "tocá una página"}
          />
        )
      }
    >
      <Canvas label="Grafo de un sitio de siete páginas con sus enlaces">
        {(w, h) => {
          const e = escala(w, h);
          return (
            <GrafoSvg
              e={e}
              nodos={SITIO.nodos}
              aristas={SITIO.aristas}
              radio={(i) => (ver ? radioPR(PR_SITIO[i], N, w, h) : radioPR(1 / N, N, w, h))}
              fill={(i) => (i === apuesta ? CORAL : ver ? tinta(PR_SITIO[i], MAXPR) : "#fff")}
              stroke={(i) => (i === apuesta ? CORAL : "#0a0a0a")}
              sub={(i) => (step >= 3 ? `${IN_SITIO[i]} entrantes` : ver ? pct(PR_SITIO[i]) : null)}
              onNodo={step >= 1 ? setApuesta : undefined}
            />
          );
        }}
      </Canvas>
    </Frame>
  );
}

/* ═══════════════════════ 2. Stanford, 1998 ═══════════════════════ */

const HITOS = [
  { anio: "Años 50", t: "Eugene Garfield", d: "Mide la importancia de un artículo científico por quién lo cita." },
  { anio: "Mar 1996", t: "BackRub", d: "Arranca el rastreador de Page en Stanford, desde su propia página." },
  { anio: "Ene 1998", t: "Patente", d: "Page presenta la solicitud el 9 de enero; Stanford es la titular." },
  { anio: "Abr 1998", t: "Brisbane", d: "Brin y Page presentan Google en la 7.ª conferencia WWW." },
  { anio: "Sep 2001", t: "US 6.285.999", d: "Se otorga la patente «Method for node ranking in a linked database»." },
  { anio: "2005", t: "Stanford vende", d: "Las 1,8 millones de acciones recibidas por la patente: 336 millones de dólares." },
];

/** Ejemplo de la patente: dos páginas citadas una vez cada una, desde una página olvidada o desde una muy citada. */
const CITA = {
  nodos: [
    { label: "Blog olvidado", x: 0.12, y: 0.25 },
    { label: "Página A", x: 0.12, y: 0.82 },
    { label: "Portada respetada", x: 0.68, y: 0.3 },
    { label: "Página B", x: 0.68, y: 0.85 },
    { label: "", x: 0.42, y: 0.0 },
    { label: "", x: 0.56, y: -0.05 },
    { label: "", x: 0.72, y: -0.07 },
    { label: "", x: 0.88, y: -0.05 },
    { label: "", x: 0.98, y: 0.08 },
  ],
  aristas: [
    [0, 1],
    [2, 3],
    [4, 2],
    [5, 2],
    [6, 2],
    [7, 2],
    [8, 2],
    [1, 0],
    [3, 2],
  ] as [number, number][],
};
const PR_CITA = pagerank(CITA.nodos.length, CITA.aristas).pr;
const IN_CITA = entrantes(CITA.nodos.length, CITA.aristas);

export function EscenaHistoria() {
  return (
    <Scene
      id="pr-historia"
      eyebrow="De dónde sale · 1998"
      title="Dos estudiantes de Stanford y un rastreador llamado BackRub"
      graphic={(step) => <HistoriaGraphic step={step} />}
      steps={[
        <>
          <span className="ac-year">Marzo de 1996</span>
          <p>
            Larry Page, estudiante de doctorado en Stanford, larga un programa que recorre la web siguiendo enlaces. Arranca
            desde su propia página. Se suma Sergey Brin. El proyecto se llama <strong>BackRub</strong> porque lo que le
            interesa son los <Term k="backlink">enlaces que vuelven</Term> hacia cada página.
          </p>
          <p>
            La idea venía de la ciencia: desde los años cincuenta, Eugene Garfield medía la importancia de un artículo por
            quién lo cita, el <Term k="analisis-de-citas">análisis de citas</Term>.
          </p>
        </>,
        <>
          <span className="ac-year">14 al 18 de abril de 1998</span>
          <p>
            En la 7.ª conferencia de la World Wide Web, en Brisbane, Australia, Brin y Page presentan «The Anatomy of a
            Large-Scale Hypertextual Web Search Engine». El prototipo se llama Google y tiene 24 millones de páginas y
            mapas con hasta 518 millones de enlaces.
          </p>
          <p>
            <span className="ac-try">Probá: tocá cada hito de la línea de tiempo</span>
            <br />
            Arriba aparece qué pasó en cada uno.
          </p>
        </>,
        <>
          <p>
            La patente de Stanford explica el problema con un ejemplo: contar citas le da el mismo puntaje a una página
            citada una vez desde un sitio oscuro y a otra citada una vez desde una página muy respetada.
          </p>
          <p>
            Acá lo tenés: <strong>Página A</strong> y <strong>Página B</strong> reciben un enlace cada una.
          </p>
        </>,
        <>
          <p>
            <span className="ac-try">Probá: cambiá entre «Contar enlaces» y «PageRank»</span>
            <br />
            Contando, empatan. Con PageRank, el voto de la portada respetada pesa más porque a ella la votan cinco páginas.
          </p>
          <p>
            Según el paper, PageRank para 26 millones de páginas se calculaba en unas pocas horas en una estación de trabajo
            mediana. Veamos cómo.
          </p>
        </>,
      ]}
    />
  );
}

function HistoriaGraphic({ step }: { step: number }) {
  const [hito, setHito] = useState(3);
  const [modo, setModo] = useState<"contar" | "pr">("contar");
  const cita = step >= 2;
  const modoVis = step === 2 ? "contar" : modo;
  const h = HITOS[hito];
  const val = (i: number) => (modoVis === "contar" ? IN_CITA[i] : PR_CITA[i]);
  return (
    <Frame
      readout={
        cita ? (
          <Readout
            label={modoVis === "contar" ? "Enlaces que recibe cada una" : "PageRank de cada una"}
            value={modoVis === "contar" ? `A ${IN_CITA[1]} · B ${IN_CITA[3]}` : `A ${pct(PR_CITA[1])} · B ${pct(PR_CITA[3])}`}
            sub={modoVis === "contar" ? "empate" : `B vale ${fmt(PR_CITA[3] / PR_CITA[1], 1)} veces más que A`}
          />
        ) : (
          <Readout label={h.anio} value={h.t} sub={h.d} />
        )
      }
      controls={
        step >= 3 ? (
          <>
            <Btn active={modo === "contar"} onClick={() => setModo("contar")}>
              Contar enlaces
            </Btn>
            <Btn active={modo === "pr"} onClick={() => setModo("pr")}>
              PageRank
            </Btn>
          </>
        ) : undefined
      }
    >
      <Canvas label={cita ? "Dos páginas con un enlace entrante cada una, desde páginas de distinta importancia" : "Línea de tiempo de PageRank"}>
        {(w, hh) => {
          if (cita) {
            const e = escala(w, hh, { L: 60, R: 60, T: 120, B: 34 });
            const max = Math.max(...CITA.nodos.map((_, i) => val(i)));
            return (
              <GrafoSvg
                e={e}
                nodos={CITA.nodos}
                aristas={CITA.aristas}
                radio={(i) => (modoVis === "contar" ? (i === 1 || i === 3 ? 16 : i >= 4 ? 7 : 13) : radioPR(PR_CITA[i], 4, w, hh))}
                fill={(i) => (i === 1 || i === 3 ? tinta(val(i), max) : i >= 4 ? "#e5e7eb" : "#fff")}
                sub={(i) => (i === 1 || i === 3 ? (modoVis === "contar" ? `${IN_CITA[i]} enlace` : pct(PR_CITA[i])) : null)}
                estilo={(_, [a, b]) => (b === 1 || b === 3 ? { stroke: CYAN, width: 2.6 } : a === 1 || a === 3 ? { opacity: 0.35 } : {})}
              />
            );
          }
          const y = Math.max(130, hh * 0.62);
          const x0 = 40;
          const x1 = w - 40;
          return (
            <g>
              <line x1={x0} x2={x1} y1={y} y2={y} stroke="#0a0a0a" strokeWidth={2} />
              {HITOS.map((hi, i) => {
                const x = x0 + ((x1 - x0) * i) / (HITOS.length - 1);
                const on = i === hito;
                const arriba = i % 2 === 0;
                return (
                  <g
                    key={i}
                    role="button"
                    tabIndex={0}
                    aria-label={`${hi.anio}: ${hi.t}`}
                    className="pr-nodo"
                    style={{ cursor: "pointer", outline: "none" }}
                    onClick={() => setHito(i)}
                    onKeyDown={(ev) => {
                      if (ev.key === "Enter" || ev.key === " ") {
                        ev.preventDefault();
                        setHito(i);
                      }
                    }}
                  >
                    <circle cx={x} cy={y} r={24} fill="transparent" />
                    <circle cx={x} cy={y} r={on ? 10 : 7} fill={on ? CORAL : "#fff"} stroke={on ? CORAL : "#0a0a0a"} strokeWidth={2} />
                    <text x={x} y={arriba ? y - 22 : y + 32} textAnchor="middle" fontSize={11.5} fontWeight={700} fill={on ? CORAL : "#0a0a0a"} fontFamily="var(--font-geist-mono),monospace">
                      {hi.anio}
                    </text>
                    {w > 520 && (
                      <text x={x} y={arriba ? y - 38 : y + 48} textAnchor="middle" fontSize={12} fill="#5b6470">
                        {hi.t}
                      </text>
                    )}
                  </g>
                );
              })}
            </g>
          );
        }}
      </Canvas>
    </Frame>
  );
}

/* ═══════════════════════ 3. El surfista aleatorio ═══════════════════════ */

const D_SURF = 0.85;

export function EscenaSurfista() {
  return (
    <Scene
      id="pr-surfista"
      eyebrow="La idea"
      title="Un surfista que hace clic al azar"
      graphic={(step) => <SurfistaGraphic step={step} />}
      steps={[
        <>
          <p>
            Brin y Page lo explicaron con un personaje: un <Term k="surfista-aleatorio">surfista aleatorio</Term> que entra
            a una página cualquiera y hace clic en enlaces al azar, sin volver nunca atrás.
          </p>
          <p>
            <span className="ac-try">Probá: tocá «Correr» y mirá al muñequito</span>
            <br />
            En cada página elige una de sus flechas de salida, cualquiera, con la misma probabilidad.
          </p>
        </>,
        <>
          <p>
            Ahora contamos. Debajo de cada página aparece qué porcentaje de sus saltos pasó ahí, y el círculo crece con ese
            porcentaje.
          </p>
          <p>
            Al principio los números saltan mucho. Subí la velocidad o tocá «+5000 saltos» y mirá cómo se van quedando
            quietos.
          </p>
        </>,
        <>
          <p>
            Cada tanto el surfista se aburre: en vez de seguir un enlace, aparece en cualquier página al azar. Es el{" "}
            <Term k="teletransporte">salto aleatorio</Term>, la línea punteada coral.
          </p>
          <p>
            Pasa en 15 de cada 100 clics. El 85 % restante sigue enlaces: ese 0,85 es el{" "}
            <Term k="factor-amortiguacion">factor de amortiguación</Term> <em>d</em>, el valor que usaban Brin y Page.
          </p>
        </>,
        <>
          <p>
            Las rayitas negras marcan el PageRank exacto, calculado con la fórmula que viene después. Con suficientes saltos,
            el porcentaje de visitas cae encima de cada rayita.
          </p>
          <p>
            Ese es el significado de PageRank: <strong>la fracción del tiempo que un surfista al azar pasa en cada
            página</strong>. En el lenguaje de la probabilidad es la <Term k="distribucion-estacionaria">distribución
            estacionaria</Term> de una <Term k="cadena-de-markov">cadena de Márkov</Term>.
          </p>
          <p>
            <RetoInline />
          </p>
        </>,
      ]}
    />
  );
}

function RetoInline() {
  const [done] = useReto("surfista-cerca");
  return <RetoBadge done={done}>que ninguna página quede a más de 0,5 puntos de su rayita</RetoBadge>;
}

const SEMILLA = 1998;
type Estado = { visitas: number[]; total: number; pos: number; ultimo: [number, number, boolean] | null };

const INICIO: Estado = { visitas: new Array(N).fill(0), total: 0, pos: crearSurfista(N, SITIO.aristas, SEMILLA).pos, ultimo: null };

function SurfistaGraphic({ step }: { step: number }) {
  const surf = useRef<ReturnType<typeof crearSurfista> | null>(null);
  const [st, setSt] = useState<Estado>(INICIO);
  const [corre, setCorre] = useState(false);
  const [vel, setVel] = useState(3);
  const [done, marcar] = useReto("surfista-cerca");

  const avanzar = useCallback((k: number) => {
    if (!surf.current) surf.current = crearSurfista(N, SITIO.aristas, SEMILLA);
    const sf = surf.current;
    const saltos: [number, number, boolean][] = [];
    for (let i = 0; i < k; i++) saltos.push(sf.saltar(D_SURF));
    setSt((s) => {
      const v = [...s.visitas];
      for (const j of saltos) v[j[1]]++;
      const ult = saltos[saltos.length - 1];
      return { visitas: v, total: s.total + k, pos: ult[1], ultimo: ult };
    });
  }, []);

  useEffect(() => {
    if (!corre) return;
    const porTick = Math.max(1, Math.round(vel / 8));
    const ms = Math.max(60, 1000 / Math.min(vel, 8));
    const id = window.setInterval(() => avanzar(porTick), ms);
    return () => window.clearInterval(id);
  }, [corre, vel, avanzar]);

  const frac = st.visitas.map((v) => (st.total ? v / st.total : 0));
  const dif = Math.max(...frac.map((f, i) => Math.abs(f - PR_SITIO[i])));
  const conteo = step >= 1;
  const exacto = step >= 3;
  const cerca = st.total > 0 && dif < 0.005;

  useEffect(() => {
    if (exacto && cerca && !done) marcar();
  }, [exacto, cerca, done, marcar]);

  const maxF = Math.max(...frac, 0.01);
  const lento = vel <= 8;

  return (
    <Frame
      readout={
        <Readout
          label={exacto ? "Diferencia máxima con PageRank" : "Saltos del surfista"}
          value={exacto ? (st.total ? `${fmt(dif * 100, 2)} puntos` : "—") : fmt(st.total, 0)}
          sub={
            exacto
              ? `${fmt(st.total, 0)} saltos`
              : st.ultimo
                ? `${nombre(st.ultimo[0])} → ${nombre(st.ultimo[1])}${st.ultimo[2] ? " (salto al azar)" : ""}`
                : "tocá Correr"
          }
        />
      }
      controls={
        <>
          <Btn solid={!corre} onClick={() => setCorre((c) => !c)}>
            {corre ? "Pausar" : "Correr"}
          </Btn>
          {conteo && <Btn onClick={() => avanzar(5000)}>+5000 saltos</Btn>}
          <Btn
            onClick={() => {
              surf.current = null;
              setSt(INICIO);
              setCorre(false);
            }}
          >
            Reiniciar
          </Btn>
          {conteo && <Range label="Velocidad" value={vel} min={1} max={400} step={1} onChange={setVel} format={(v) => `${fmt(v, 0)}/s`} />}
        </>
      }
    >
      <Canvas label="El surfista aleatorio salta por los enlaces del sitio y se cuentan sus visitas">
        {(w, h) => {
          const e = escala(w, h);
          const r = (i: number) => (conteo && st.total ? radioPR(frac[i], N, w, h) : radioPR(1 / N, N, w, h));
          const p = SITIO.nodos[st.pos];
          const ult = st.ultimo;
          return (
            <>
              <GrafoSvg
                e={e}
                nodos={SITIO.nodos}
                aristas={SITIO.aristas}
                radio={r}
                fill={(i) => (conteo && st.total ? tinta(frac[i], maxF) : "#fff")}
                sub={(i) => (conteo ? pct(frac[i]) : null)}
                estilo={(_, [a, b]) => (ult && !ult[2] && a === ult[0] && b === ult[1] && lento ? { stroke: CYAN, width: 3 } : {})}
                extra={
                  <Layer on={step >= 2 && !!ult && ult[2] && lento}>
                    {ult && (
                      <line
                        x1={e.px(SITIO.nodos[ult[0]].x)}
                        y1={e.py(SITIO.nodos[ult[0]].y)}
                        x2={e.px(SITIO.nodos[ult[1]].x)}
                        y2={e.py(SITIO.nodos[ult[1]].y)}
                        stroke={CORAL}
                        strokeWidth={2.2}
                        strokeDasharray="5 5"
                      />
                    )}
                  </Layer>
                }
              />
              {exacto &&
                SITIO.nodos.map((n, i) => {
                  const rr = radioPR(PR_SITIO[i], N, w, h);
                  return (
                    <circle key={i} cx={e.px(n.x)} cy={e.py(n.y)} r={rr} fill="none" stroke="#0a0a0a" strokeWidth={1.4} strokeDasharray="3 3" aria-hidden />
                  );
                })}
              <g
                aria-hidden
                style={{ transform: `translate(${e.px(p.x)}px, ${e.py(p.y) - r(st.pos) - 4}px)`, transition: lento ? "transform .35s ease" : "none" }}
              >
                <circle cx={0} cy={-22} r={5} fill={CORAL} />
                <path d="M0,-16 L0,-6 M-6,-13 L6,-13 M0,-6 L-5,0 M0,-6 L5,0" stroke={CORAL} strokeWidth={2.4} strokeLinecap="round" fill="none" />
              </g>
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}

