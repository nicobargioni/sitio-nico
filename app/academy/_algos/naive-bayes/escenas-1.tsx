"use client";

import { useState } from "react";
import {
  Axes,
  Btn,
  Canvas,
  CORAL,
  CYAN,
  Frame,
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
import { BANDEJA_PALABRAS, MESA_THETA, bandeja, bayes, creencia, tiradasMesa } from "./math";
import { CONTEOS, N_HAM, N_SPAM } from "./datos-sms";

const pct = (v: number, d = 0) => `${fmt(100 * v, d)} %`;

/* ═══════════════════════ 1. ¿Es spam? ═══════════════════════ */

const MSGS = bandeja();

export function EscenaIntro() {
  return (
    <Scene
      id="spam"
      eyebrow="Empecemos por vos"
      title="Te llega un mensaje raro"
      steps={[
        <>
          <p>
            Suena el celular. Un número que no conocés: <strong>«WIN a PRIZE! Call now to claim»</strong>. Antes de
            terminar de leerlo ya sabés que es <Term k="spam">spam</Term>. ¿Cómo lo supiste?
          </p>
          <p>
            Cada cuadradito del gráfico es un mensaje que ya recibiste. Los <span className="ac-k">coral</span> eran
            spam y los <span className="ac-c">cian</span>, legítimos: 26 de 200, un 13 %.
          </p>
        </>,
        <>
          <p>
            Tu cabeza hizo una cuenta sin avisarte: «los mensajes que dicen <em>claim</em> casi siempre eran spam».
            Esa cuenta es una <Term k="probabilidad-condicional">probabilidad condicional</Term>.
          </p>
          <p>
            <span className="ac-try">Probá: tocá una palabra abajo</span>
            <br />
            Se iluminan los mensajes que la tienen y arriba ves qué parte de ellos era spam. Las palabras están en
            inglés porque los datos de esta lección son SMS reales en inglés.
          </p>
        </>,
        <>
          <p>
            Ahora prendé dos o tres palabras a la vez. Para contar necesitás mensajes que tengan <strong>todas</strong>,
            y enseguida no queda ninguno.
          </p>
          <p>
            Ese es el problema que resuelve Naive Bayes: combinar muchas pistas cuando nunca viste esa combinación
            exacta. Los mensajes de este gráfico son ilustrativos, armados con las proporciones de un corpus real que
            vas a ver al final.
          </p>
        </>,
      ]}
      graphic={(st) => <IntroGraphic step={st} />}
    />
  );
}

function IntroGraphic({ step }: { step: number }) {
  const [sel, setSel] = useState<string[]>([]);
  useStepReset(step, (s) => setSel(s === 1 ? ["claim"] : s === 2 ? ["claim", "free"] : []));
  const on = step >= 1 && sel.length > 0;
  const match = MSGS.filter((m) => sel.every((w) => m.words.has(w)));
  const nm = match.length;
  const ns = match.filter((m) => m.spam).length;
  const toggle = (w: string) => setSel((s) => (s.includes(w) ? s.filter((x) => x !== w) : [...s, w]));

  return (
    <Frame
      readout={
        on ? (
          <Readout
            label={`Mensajes con ${sel.map((w) => `“${w}”`).join(" y ")}`}
            value={nm ? `${pct(ns / nm)} spam` : "ninguno"}
            sub={nm ? `${ns} spam de ${nm} mensajes` : "no hay con qué contar"}
          />
        ) : (
          <Readout label="Tu bandeja" value="26 spam de 200" sub="13 %, como en el corpus real" />
        )
      }
      controls={
        step >= 1 ? (
          <>
            {BANDEJA_PALABRAS.map((w) => (
              <Btn key={w} active={sel.includes(w)} onClick={() => toggle(w)}>
                {w}
              </Btn>
            ))}
          </>
        ) : undefined
      }
    >
      <Canvas label="Grilla de 200 mensajes: spam en coral, legítimos en cian">
        {(w, h) => {
          const cols = 20;
          const rows = 10;
          const top = MR.T;
          const cell = Math.min((w - 24) / cols, (h - top - 14) / rows);
          const x0 = (w - cell * cols) / 2;
          return (
            <g>
              {MSGS.map((m, i) => {
                const c = i % cols;
                const r = Math.floor(i / cols);
                const hit = !on || sel.every((x) => m.words.has(x));
                return (
                  <rect
                    key={i}
                    x={x0 + c * cell + 1.5}
                    y={top + r * cell + 1.5}
                    width={cell - 3}
                    height={cell - 3}
                    rx={2.5}
                    fill={m.spam ? CORAL : CYAN}
                    opacity={hit ? (m.spam ? 1 : 0.55) : 0.08}
                    style={{ transition: "opacity .3s" }}
                  />
                );
              })}
            </g>
          );
        }}
      </Canvas>
    </Frame>
  );
}

/* ═══════════════════════ 2. La mesa de Bayes ═══════════════════════ */

const TIROS = tiradasMesa(60);

export function EscenaMesa() {
  return (
    <Scene
      id="mesa"
      eyebrow="De dónde sale · 1763"
      title="Un reverendo y una mesa de billar"
      steps={[
        <>
          <span className="ac-year">1763</span>
          <p>
            Thomas Bayes, un pastor presbiteriano inglés aficionado a la matemática, murió en 1761 sin publicar su idea.
            Dos años después, su amigo Richard Price encontró el manuscrito y lo presentó en la Royal Society de
            Londres.
          </p>
          <p>
            El ensayo arranca con una mesa. Alguien tira una bola y queda en algún lugar que vos no ves. La pregunta:
            ¿dónde está? Por ahora no tenés idea, y la curva de abajo es plana: cualquier lugar es igual de creíble.
          </p>
        </>,
        <>
          <p>
            Después se tiran otras bolas y sólo te dicen si cada una cayó a la izquierda o a la derecha de la primera.
            Las <span className="ac-k">coral</span> cayeron a la izquierda y las <span className="ac-c">cian</span>, a la
            derecha.
          </p>
          <p>
            <span className="ac-try">Probá: tirá bolas con los botones</span>
            <br />
            Con cada bola, la curva de creencia se corre y se afina.
          </p>
        </>,
        <>
          <p>
            Esa curva antes de tirar es la <Term k="probabilidad-a-priori">probabilidad a priori</Term>. Después de ver
            las bolas es la <Term k="probabilidad-a-posteriori">probabilidad a posteriori</Term>. El método para pasar
            de una a otra se llama hoy <Term k="teorema-de-bayes">teorema de Bayes</Term>.
          </p>
          <p>
            Pierre-Simon Laplace llegó a la misma idea por su cuenta en 1774 y la convirtió en una herramienta
            general.
          </p>
        </>,
        <>
          <span className="ac-year">Agosto de 2002</span>
          <p>
            Paul Graham publicó «A Plan for Spam»: tratar cada palabra de un mail como una de esas bolas. Cada una
            empuja un poco la creencia hacia spam o hacia legítimo. Su texto popularizó los filtros bayesianos que
            terminaron en casi todos los correos.
          </p>
          <p>
            <span className="ac-try">Probá: mostrá dónde estaba la bola</span>
            <br />
            La línea punteada es la verdad. ¿Cayó adentro de la curva?
          </p>
        </>,
      ]}
      graphic={(st) => <MesaGraphic step={st} />}
    />
  );
}

function MesaGraphic({ step }: { step: number }) {
  const [n, setN] = useState(0);
  const [reveal, setReveal] = useState(false);
  useStepReset(step, (s) => {
    if (s === 0) setN(0);
    if (s >= 2 && n < 12) setN(20);
    setReveal(false);
  });
  const shown = TIROS.slice(0, n);
  const k = shown.filter((t) => t.izq).length;
  const curve = creencia(k, n);
  const ymax = Math.max(2, ...curve.map((c) => c.d)) * 1.08;
  const best = n ? k / n : NaN;

  return (
    <Frame
      readout={
        <Readout
          label={n ? "Bolas a la izquierda" : "Todavía no tiraste ninguna bola"}
          value={n ? `${k} de ${n}` : "—"}
          sub={n ? `lo más creíble: la bola está al ${fmt(100 * best, 0)} % del ancho` : "cualquier lugar es igual de creíble"}
        />
      }
      controls={
        step >= 1 ? (
          <>
            <Btn solid onClick={() => setN((v) => Math.min(TIROS.length, v + 1))} disabled={n >= TIROS.length}>
              Tirar otra bola
            </Btn>
            <Btn onClick={() => setN((v) => Math.min(TIROS.length, v + 10))} disabled={n >= TIROS.length}>
              Tirar 10
            </Btn>
            <Btn onClick={() => setN(0)}>Empezar de nuevo</Btn>
            {step >= 3 && (
              <Btn active={reveal} onClick={() => setReveal((r) => !r)}>
                Mostrar la bola
              </Btn>
            )}
          </>
        ) : undefined
      }
    >
      <Canvas label="Mesa vista desde arriba y curva de creencia sobre dónde está la primera bola">
        {(w, h) => {
          const top = MR.T;
          const tableH = (h - top - 42) * 0.42;
          const s = makeScale(w, h, [0, 1], [0, ymax], { L: 52, R: 14, T: top + tableH + 18, B: 42 });
          const tx = (x: number) => s.sx(x);
          const ty = (y: number) => top + y * tableH;
          let d = "";
          curve.forEach((c, i) => {
            d += `${i ? "L" : "M"}${s.sx(c.t).toFixed(1)},${s.sy(c.d).toFixed(1)}`;
          });
          const a = `${d}L${s.sx(1)},${s.sy(0)}L${s.sx(0)},${s.sy(0)}Z`;
          return (
            <>
              <rect x={tx(0)} y={top} width={tx(1) - tx(0)} height={tableH} rx={8} fill="#e7f3ec" stroke="#9cc7ae" strokeWidth={2} />
              <text x={tx(0) + 6} y={top + 14} fontSize={11} fill="var(--muted)">
                izquierda
              </text>
              <text x={tx(1) - 6} y={top + 14} fontSize={11} textAnchor="end" fill="var(--muted)">
                derecha
              </text>
              {shown.map((t, i) => (
                <circle key={i} cx={tx(t.x)} cy={ty(t.y)} r={4.5} fill={t.izq ? CORAL : CYAN} stroke="#fff" strokeWidth={1.2} />
              ))}
              <Layer on={reveal}>
                <line x1={tx(MESA_THETA)} x2={tx(MESA_THETA)} y1={top} y2={h - s.B} stroke="#0a0a0a" strokeWidth={2} strokeDasharray="5 4" />
                <circle cx={tx(MESA_THETA)} cy={ty(0.5)} r={7} fill="#fff" stroke="#0a0a0a" strokeWidth={2.5} />
              </Layer>
              <Axes s={s} xt={[0, 0.25, 0.5, 0.75, 1]} yt={[]} xf={(v) => `${fmt(100 * v, 0)} %`} xl="Posición de la primera bola" yl="Creencia" />
              <path d={a} fill="rgba(10,10,15,.07)" />
              <path d={d} fill="none" stroke="#0a0a0a" strokeWidth={2.4} />
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}

/* ═══════════════════════ 3. El teorema con 1.000 mensajes ═══════════════════════ */

const PS_FREE = CONTEOS.free[0] / N_SPAM;
const PH_FREE = CONTEOS.free[1] / N_HAM;
const PRIOR = N_SPAM / (N_SPAM + N_HAM);

export function EscenaBayes() {
  const [done, mark] = useReto("base-1");
  return (
    <Scene
      id="bayes"
      eyebrow="La idea"
      title="Dar vuelta la pregunta"
      steps={[
        <>
          <p>
            Mil SMS, con la proporción real del corpus: 134 spam (el bloque <span className="ac-k">coral</span>) y 866
            legítimos (<span className="ac-c">cian</span>).
          </p>
          <p>
            Querés saber P(spam | free): si un mensaje dice <em>free</em>, qué tan probable es que sea spam. Lo que los
            datos te dan de arriba es lo contrario: en qué parte del spam aparece <em>free</em>.
          </p>
        </>,
        <>
          <p>
            Se encienden los que dicen <em>free</em>: 30 de los 134 spam (23 %) y 11 de los 866 legítimos (apenas más de 1 %).
          </p>
          <p>
            Entre los encendidos, 30 de 41 son spam: un 73 %. Con mil puntos hay que redondear; la cuenta exacta, arriba,
            da 74 %. Para dar vuelta la pregunta alcanzó con contar los encendidos de cada color.
          </p>
        </>,
        <>
          <p>Esa cuenta, escrita con probabilidades, es el teorema de Bayes:</p>
          <div className="ac-eq">P(spam | free) = P(free | spam) · P(spam) / P(free)</div>
          <p>
            Arriba, los encendidos coral. Abajo, todos los encendidos. <span className="ac-try">Probá: mové los tres deslizadores</span>
          </p>
        </>,
        <>
          <p>
            Ahora un buzón donde el spam es raro: 1 de cada 100. La misma palabra, con la misma pista, ya no alcanza.
            Casi todos los encendidos son legítimos porque hay muchísimos más.
          </p>
          <p>
            Olvidarse de la <Term k="tasa-base">tasa base</Term> es el error más común con probabilidades: le pasa a
            médicos con tests y a jurados con pruebas.
          </p>
          <p>
            <span className="ac-try">Desafío: con 1 % de spam, pasá el 90 %</span>
            <br />
            ¿Qué tan distinta tiene que ser la palabra entre las dos clases?
          </p>
        </>,
      ]}
      graphic={(st) => <BayesGraphic step={st} done={done} mark={mark} />}
    />
  );
}

function BayesGraphic({ step, done, mark }: { step: number; done: boolean; mark: () => void }) {
  const [v, setV] = useState({ prior: PRIOR, ps: PS_FREE, ph: PH_FREE });
  useStepReset(step, (s) => setV(s === 3 ? { prior: 0.01, ps: PS_FREE, ph: PH_FREE } : { prior: PRIOR, ps: PS_FREE, ph: PH_FREE }));
  const post = bayes(v.prior, v.ps, v.ph);
  const ns = Math.round(1000 * v.prior);
  const sw = Math.round(ns * v.ps);
  const hw = Math.round((1000 - ns) * v.ph);
  const lit = step >= 1;
  const set = (k: "prior" | "ps" | "ph", x: number) => {
    const nv = { ...v, [k]: x };
    setV(nv);
    if (step === 3 && nv.prior <= 0.0101 && bayes(nv.prior, nv.ps, nv.ph) > 0.9) mark();
  };

  return (
    <Frame
      readout={
        <Readout
          show={lit}
          label="P(spam | la palabra)"
          value={pct(post, 1)}
          sub={`${sw} spam y ${hw} legítimos encendidos`}
        />
      }
      controls={
        step >= 2 ? (
          <>
            <Range label="Spam en general" value={v.prior} min={0.005} max={0.5} step={0.005} onChange={(x) => set("prior", x)} format={(x) => pct(x, 1)} />
            <Range label="P(palabra | spam)" value={v.ps} min={0.01} max={0.9} step={0.005} onChange={(x) => set("ps", x)} format={(x) => pct(x, 1)} />
            <Range label="P(palabra | legítimo)" value={v.ph} min={0.001} max={0.3} step={0.001} onChange={(x) => set("ph", x)} format={(x) => pct(x, 1)} />
            {step === 3 && <RetoBadge done={done}>más de 90 % con 1 % de spam</RetoBadge>}
          </>
        ) : undefined
      }
    >
      <Canvas label="Mil mensajes: spam a la izquierda, legítimos a la derecha; encendidos los que tienen la palabra">
        {(w, h) => {
          const rows = 25;
          const cols = 40;
          const top = MR.T;
          const cell = Math.min((w - 20) / cols, (h - top - 10) / rows);
          const x0 = (w - cell * cols) / 2;
          const dots = [];
          for (let i = 0; i < 1000; i++) {
            const spam = i < ns;
            const j = spam ? i : i - ns;
            const on = spam ? j < sw : j < hw;
            const c = Math.floor(i / rows);
            const r = i % rows;
            dots.push(
              <circle
                key={i}
                cx={x0 + (c + 0.5) * cell}
                cy={top + (r + 0.5) * cell}
                r={cell * 0.36}
                fill={spam ? CORAL : CYAN}
                opacity={lit ? (on ? 1 : 0.13) : spam ? 0.9 : 0.45}
              />,
            );
          }
          return <g>{dots}</g>;
        }}
      </Canvas>
    </Frame>
  );
}
