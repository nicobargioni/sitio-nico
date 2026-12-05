"use client";

import { useState, type ReactNode } from "react";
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
  useStepOverride,
  useStepReset,
} from "@/app/academy/_kit";
import { CONTEOS, N_HAM, N_SPAM } from "./datos-sms";
import { LOG_PRIOR, logRatio, pWord, posterior, sigmoid } from "./math";

const pct = (v: number, d = 0) => `${fmt(100 * v, d)} %`;

/** Probabilidad legible: 99,99 % y 0,01 % en los extremos en lugar de 100 % y 0 %. */
function pctFino(p: number) {
  if (p > 0.9999) return "> 99,99 %";
  if (p < 0.0001) return "< 0,01 %";
  if (p > 0.99 || p < 0.01) return pct(p, 2);
  return pct(p, 1);
}

/* ═══════════════════════ 4. Contar palabras ═══════════════════════ */

const FREQ_WORDS = ["free", "prize", "claim", "txt", "call", "you", "ok", "home", "lol", "later"];

function veces(w: string, alpha: number) {
  const p = pWord(w, alpha);
  if (p.h === 0 && p.s === 0) return "sin datos";
  if (p.h === 0) return "infinitas veces más en spam";
  if (p.s === 0) return "nunca en spam: cociente 0";
  const r = p.s / p.h;
  return r >= 1 ? `${fmt(r, r < 10 ? 1 : 0)} veces más en spam` : `${fmt(1 / r, 1 / r < 10 ? 1 : 0)} veces más en legítimos`;
}

export function EscenaFrecuencias() {
  return (
    <Scene
      id="contar"
      eyebrow="Entrenar es contar"
      title="Una tabla de frecuencias"
      steps={[
        <>
          <p>
            Entrenar un Naive Bayes de texto es casi sólo contar. Cada mensaje se convierte en una{" "}
            <Term k="bolsa-de-palabras">bolsa de palabras</Term>: qué palabras tiene, sin importar el orden.
          </p>
          <p>
            Las barras son datos reales: de 747 SMS de spam y 4.827 legítimos, qué porcentaje contiene cada palabra.{" "}
            <span className="ac-k">Coral</span>, en spam; <span className="ac-c">cian</span>, en legítimos.
          </p>
        </>,
        <>
          <p>
            Lo que importa de cada palabra es el <Term k="cociente-de-verosimilitud">cociente</Term>: cuántas veces más
            aparece en una clase que en la otra. <em>free</em> está en 23 % del spam y en 1,2 % de lo legítimo: 18 veces
            más en spam.
          </p>
          <p>
            <span className="ac-try">Probá: tocá una fila del gráfico</span>
            <br />
            <em>you</em> aparece mucho en los dos lados, así que casi no dice nada.
          </p>
        </>,
        <>
          <p>
            Mirá <em>prize</em> y <em>claim</em>: nunca aparecieron en un mensaje legítimo. Y <em>lol</em> y{" "}
            <em>later</em> nunca en spam.
          </p>
          <p>
            Con estos conteos, un SMS que diga «lol» tiene probabilidad cero de spam, haga lo que haga el resto. Un solo
            cero en una multiplicación borra todo lo demás. Y que algo no haya pasado en 747 mensajes no quiere decir
            que no pueda pasar.
          </p>
        </>,
        <>
          <p>
            El arreglo es el <Term k="suavizado-de-laplace">suavizado de Laplace</Term>: sumar un conteo chico, α, a
            cada palabra en cada clase. Con α = 1, <em>lol</em> se cuenta como si hubiera aparecido una vez en spam.
          </p>
          <div className="ac-eq">P(palabra | spam) = (conteo + α) / (mensajes de spam + 2α)</div>
          <p>
            <span className="ac-try">Probá: mové α</span>
            <br />
            Los ceros dejan de ser absolutos y las palabras comunes casi no cambian.
          </p>
        </>,
      ]}
      graphic={(st) => <FreqGraphic step={st} />}
    />
  );
}

function FreqGraphic({ step }: { step: number }) {
  const [word, setWord] = useStepOverride(step, step === 2 ? "lol" : "free");
  const [alpha, setAlpha] = useStepOverride(step, step >= 3 ? 1 : 0);
  const [cs, ch] = CONTEOS[word];
  const p = pWord(word, alpha);

  return (
    <Frame
      readout={
        <Readout
          label={`“${word}” · ${cs} de ${fmt(N_SPAM, 0)} spam y ${ch} de ${fmt(N_HAM, 0)} legítimos`}
          value={veces(word, alpha)}
          sub={`P(${word} | spam) = ${pct(p.s, 2)} · P(${word} | legítimo) = ${pct(p.h, 2)}`}
        />
      }
      controls={
        step >= 3 ? (
          <Range label="α (suavizado)" value={alpha} min={0} max={3} step={0.1} onChange={setAlpha} format={(v) => fmt(v, 1)} />
        ) : (
          <span className="ac-note">Tocá una fila para ver el cociente de esa palabra.</span>
        )
      }
    >
      <Canvas label="Porcentaje de mensajes de spam y legítimos que contienen cada palabra">
        {(w, h) => {
          const s = makeScale(w, h, [0, 0.5], [0, 1], { L: 74, R: 18, T: MR.T, B: 42 });
          const n = FREQ_WORDS.length;
          const rowH = (h - s.T - s.B) / n;
          const bh = Math.max(4, Math.min(11, rowH * 0.32));
          return (
            <>
              <Axes s={s} xt={[0, 0.1, 0.2, 0.3, 0.4, 0.5]} yt={[]} xf={(v) => `${fmt(100 * v, 0)} %`} xl="% de mensajes que la contienen" />
              {FREQ_WORDS.map((wd, i) => {
                const q = pWord(wd, alpha);
                const y = s.T + i * rowH;
                const cy = y + rowH / 2;
                const sel = wd === word;
                const zero = CONTEOS[wd][0] === 0 || CONTEOS[wd][1] === 0;
                return (
                  <g
                    key={wd}
                    data-word={wd}
                    role="button"
                    tabIndex={0}
                    aria-label={`Ver la palabra ${wd}`}
                    aria-pressed={sel}
                    style={{ cursor: "pointer", outline: "none" }}
                    onClick={() => setWord(wd)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setWord(wd);
                      }
                    }}
                  >
                    <rect x={0} y={y} width={w} height={rowH} fill={sel ? "rgba(8,145,178,.09)" : "transparent"} />
                    <text x={s.L - 8} y={cy + 4} textAnchor="end" fontSize={12.5} fontWeight={sel ? 700 : 500} fill={step === 2 && zero ? "var(--coral)" : "var(--fg)"}>
                      {wd}
                    </text>
                    <rect x={s.L} y={cy - bh - 1} width={Math.max(0, s.sx(q.s) - s.L)} height={bh} rx={2} fill={CORAL} />
                    <rect x={s.L} y={cy + 1} width={Math.max(0, s.sx(q.h) - s.L)} height={bh} rx={2} fill={CYAN} />
                    {step === 2 && zero && (
                      <text x={s.L + 6 + Math.max(s.sx(q.s), s.sx(q.h)) - s.L} y={cy + 4} fontSize={11.5} fontWeight={700} fill="var(--coral)">
                        un cero
                      </text>
                    )}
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

/* ═══════════════════════ 5. El supuesto ingenuo ═══════════════════════ */

const MSG_WORDS = ["win", "prize", "claim", "call", "now", "free", "you", "ok", "home", "later"];
const SMS_INICIAL = ["win", "prize", "call", "now", "claim"];
const LO = -10;
const HI = 22;
const PROB_TICKS = [0.001, 0.01, 0.1, 0.5, 0.9, 0.99, 0.999, 0.99999, 0.9999999];
const logit = (p: number) => Math.log(p / (1 - p));
const tickTxt = (p: number) => (p >= 0.99 ? `${fmt(100 * p, Math.max(0, String(p).length - 4))} %` : p < 0.01 ? `${fmt(100 * p, 1)} %` : `${fmt(100 * p, 0)} %`);

export function EscenaIngenuo() {
  const [done, mark] = useReto("free-legitimo");
  return (
    <Scene
      id="ingenuo"
      eyebrow="Por qué se llama ingenuo"
      title="Cada palabra empuja por su cuenta"
      steps={[
        <>
          <p>
            Volvamos a tu SMS: <strong>«WIN a PRIZE! Call now to claim»</strong>. Con varias palabras no hay mensajes
            para contar. Naive Bayes hace una suposición atrevida: dentro del spam, cada palabra aparece sin importar
            las otras.
          </p>
          <p>
            Esa es la <Term k="independencia-condicional">independencia condicional</Term>. Con ella, la probabilidad
            del mensaje es el producto de las probabilidades de sus palabras.
          </p>
          <div className="ac-eq">P(spam | palabras) ∝ P(spam) · P(win | spam) · P(prize | spam) · …</div>
        </>,
        <>
          <p>
            En el gráfico, cada flecha es una palabra. Arranca de la flecha gris (lo que creés antes de leer: 13 % de
            spam) y empuja hacia la derecha si es más común en spam o hacia la izquierda si es más común en legítimos.
          </p>
          <p>
            <span className="ac-try">Probá: prendé y apagá palabras abajo</span>
            <br />
            El punto negro final es la probabilidad de spam de tu mensaje.
          </p>
        </>,
        <>
          <p>
            ¿Por qué flechas que se suman y no factores que se multiplican? Porque el{" "}
            <Term k="logaritmo">logaritmo</Term> convierte productos en sumas. Además salva a la computadora: un mail
            de 400 palabras multiplica 400 números chicos y el resultado es tan diminuto que se redondea a cero. Eso se
            llama <Term k="underflow">underflow</Term>.
          </p>
          <div className="ac-eq">log P(spam | m) − log P(legítimo | m) = log a priori + Σ log cocientes</div>
          <p>Por eso el eje de abajo no es parejo: del 99 % al 99,9 % hay tanto espacio como del 50 % al 90 %.</p>
        </>,
        <>
          <p>
            Ninguna palabra decide sola: <em>free</em> empuja fuerte, pero otras pueden tirar para el otro lado.
          </p>
          <p>
            <span className="ac-try">Desafío: un mensaje con «free» que quede legítimo</span>
            <br />
            Dejá <em>free</em> prendida y bajá la probabilidad de spam de 50 %.
          </p>
        </>,
      ]}
      graphic={(st) => <IngenuoGraphic step={st} done={done} mark={mark} />}
    />
  );
}

function IngenuoGraphic({ step, done, mark }: { step: number; done: boolean; mark: () => void }) {
  const [sel, setSel] = useState<string[]>(SMS_INICIAL);
  useStepReset(step, (s) => setSel(s === 3 ? ["free"] : SMS_INICIAL));
  const { p } = posterior(sel);
  const toggle = (w: string) => {
    const next = sel.includes(w) ? sel.filter((x) => x !== w) : [...sel, w];
    setSel(next);
    if (step === 3 && next.includes("free") && posterior(next).p < 0.5) mark();
  };

  return (
    <Frame
      readout={<Readout label="P(spam | tu mensaje)" value={pctFino(p)} sub={sel.length ? sel.join(" · ") : "mensaje vacío: queda el a priori"} />}
      controls={
        <>
          {MSG_WORDS.map((w) => (
            <Btn key={w} active={sel.includes(w)} onClick={() => toggle(w)}>
              {w}
            </Btn>
          ))}
          {step === 3 && <RetoBadge done={done}>con «free» y menos de 50 %</RetoBadge>}
        </>
      }
    >
      <Canvas label="Flechas de cada palabra que empujan la probabilidad hacia spam o hacia legítimo">
        {(w, h) => {
          const s = makeScale(w, h, [LO, HI], [0, 1], { L: 16, R: 22, T: MR.T, B: 44 });
          const rows = sel.length + 1;
          const rowH = Math.min(30, (h - s.T - s.B - 10) / Math.max(rows, 6));
          const items: ReactNode[] = [];
          let z = 0;
          const arrow = (key: string, a: number, b: number, y: number, color: string, label: string) => {
            const xa = s.sx(Math.max(LO, Math.min(HI, a)));
            const xb = s.sx(Math.max(LO, Math.min(HI, b)));
            const dir = xb >= xa ? 1 : -1;
            const right = Math.max(xa, xb) + 6 < w - 70;
            return (
              <g key={key}>
                <line x1={xa} x2={xb - dir * 5} y1={y} y2={y} stroke={color} strokeWidth={Math.max(4, rowH * 0.32)} strokeLinecap="round" />
                <path d={`M${xb},${y} l${-dir * 8},-6 l0,12z`} fill={color} />
                <text x={right ? Math.max(xa, xb) + 8 : Math.min(xa, xb) - 8} y={y + 4} textAnchor={right ? "start" : "end"} fontSize={12} fontWeight={600} fill="var(--fg)">
                  {label}
                </text>
              </g>
            );
          };
          items.push(arrow("prior", 0, LOG_PRIOR, s.T + rowH / 2, "#9aa0a8", "a priori"));
          z = LOG_PRIOR;
          sel.forEach((wd, i) => {
            const r = logRatio(wd);
            items.push(arrow(wd, z, z + r, s.T + (i + 1.5) * rowH, r >= 0 ? CORAL : CYAN, `${wd} ×${fmt(Math.exp(r), Math.exp(r) < 10 ? 1 : 0)}`));
            z += r;
          });
          const yb = h - s.B;
          return (
            <>
              <g className="ac-ax" aria-hidden>
                {PROB_TICKS.map((pt) => (
                  <g key={pt}>
                    <line x1={s.sx(logit(pt))} x2={s.sx(logit(pt))} y1={s.T} y2={yb} stroke="rgba(10,10,15,.06)" />
                    {(w > 520 || [0.01, 0.5, 0.99, 0.99999].includes(pt)) && (
                      <text x={s.sx(logit(pt))} y={yb + 17} textAnchor="middle">
                        {tickTxt(pt)}
                      </text>
                    )}
                  </g>
                ))}
                <text className="ac-axl" x={w / 2} y={h - 6} textAnchor="middle">
                  Probabilidad de spam (escala de log-cocientes)
                </text>
              </g>
              <line x1={s.sx(0)} x2={s.sx(0)} y1={s.T - 4} y2={yb} stroke="#0a0a0a" strokeWidth={1.4} strokeDasharray="4 4" />
              <text x={s.sx(0) + 5} y={yb - 6} fontSize={11.5} fill="var(--muted)">
                50 %
              </text>
              {items}
              <Layer on>
                <circle cx={s.sx(Math.max(LO, Math.min(HI, z)))} cy={yb - 2} r={7} fill="#0a0a0a" stroke="#fff" strokeWidth={2} />
              </Layer>
              <text x={s.sx(Math.max(LO, Math.min(HI, z)))} y={yb - 14} textAnchor="middle" fontSize={12} fontWeight={700} fill="var(--fg)">
                {pctFino(sigmoid(z))}
              </text>
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}

/* ═══════════════════════ 6. Dónde falla ═══════════════════════ */

export function EscenaFalla() {
  return (
    <Scene
      id="falla"
      eyebrow="Dónde se rompe"
      title="Cuando las pistas se repiten"
      steps={[
        <>
          <p>
            Tu tía te escribe: <strong>«Call me. Call me back. CALL!»</strong>. Es un mensaje legítimo, pero dice{" "}
            <em>call</em> tres veces.
          </p>
          <p>
            En la versión de Naive Bayes que cuenta apariciones, la{" "}
            <Term k="naive-bayes-multinomial">multinomial</Term>, cada aparición vuelve a multiplicar por el cociente
            de <em>call</em> (unas 9,5 veces). Con una sola, 59 % de spam.
          </p>
        </>,
        <>
          <p>
            Con tres, 99,2 %. El modelo trata cada repetición como una pista nueva e independiente, aunque es la misma
            pista dicha tres veces.
          </p>
          <p>
            <span className="ac-try">Probá: mové cuántas veces aparece la palabra</span>
            <br />
            Cambiá a <em>home</em> para ver el mismo efecto hacia el otro lado.
          </p>
        </>,
        <>
          <p>
            Lo mismo pasa con palabras que vienen juntas. <em>prize</em> y <em>claim</em> suelen aparecer en los mismos
            mensajes: de los 84 spam con <em>prize</em>, 48 también dicen <em>claim</em> (57 %), cuando entre todos los
            spam <em>claim</em> aparece en 14 %. Son casi la misma pista, y el modelo la cuenta dos veces.
          </p>
          <p>
            El resultado son probabilidades exageradas: más de 99,99 %, como si fueran dos pruebas independientes. Un modelo con probabilidades
            que no se cumplen está mal <Term k="calibracion">calibrado</Term>.
          </p>
        </>,
        <>
          <h3>¿No es absurdo el supuesto?</h3>
          <p>
            Es falso casi siempre, y aun así el filtro acierta. Para decidir spam o no alcanza con que el spam quede
            por encima de lo legítimo, aunque los números estén inflados. Naive Bayes ordena bien y exagera la
            confianza.
          </p>
          <p>
            Si necesitás la probabilidad en sí (para decidir cuánto arriesgar, por ejemplo), recalibrala con datos o
            usá otro modelo.
          </p>
        </>,
      ]}
      graphic={(st) => <FallaGraphic step={st} />}
    />
  );
}

function FallaGraphic({ step }: { step: number }) {
  const [n, setN] = useStepOverride(step, step === 0 ? 1 : step === 2 ? 2 : 3);
  const [word, setWord] = useStepOverride(step, "call");
  const wd = step === 2 ? "prize" : word;
  const r = logRatio(wd);
  const pAt = (k: number) => sigmoid(LOG_PRIOR + k * r);
  const NS = [1, 2, 3, 4, 5, 6, 7, 8];
  const label = step === 2 ? "“prize” + “claim”, contadas como dos pistas" : `“${wd}” × ${n}`;
  const pv = step === 2 ? posterior(["prize", "claim"]).p : pAt(n);

  return (
    <Frame
      readout={<Readout label={label} value={`${pctFino(pv)} spam`} sub={`cada aparición multiplica las chances por ${fmt(Math.exp(r), Math.exp(r) < 1 ? 2 : 1)}`} />}
      controls={
        step >= 1 && step !== 2 ? (
          <>
            <Range label="Apariciones" value={n} min={1} max={8} step={1} onChange={setN} format={(v) => `×${fmt(v, 0)}`} />
            <Btn active={word === "call"} onClick={() => setWord("call")}>
              call
            </Btn>
            <Btn active={word === "home"} onClick={() => setWord("home")}>
              home
            </Btn>
          </>
        ) : step === 2 ? (
          <span className="ac-note">La curva es «prize» repetida: sumar «claim» es casi como decir «prize» dos veces.</span>
        ) : undefined
      }
    >
      <Canvas label="Probabilidad de spam según cuántas veces se repite una palabra">
        {(w, h) => {
          const s = makeScale(w, h, [0.5, 8.5], [0, 1], MR);
          const path = NS.map((k, i) => `${i ? "L" : "M"}${s.sx(k)},${s.sy(pAt(k))}`).join("");
          const color = r >= 0 ? CORAL : CYAN;
          return (
            <>
              <Axes s={s} xt={NS} yt={[0, 0.25, 0.5, 0.75, 1]} xf={(v) => `×${v}`} yf={(v) => `${fmt(100 * v, 0)} %`} xl="Veces que aparece la palabra" yl="P(spam)" />
              <line x1={s.L} x2={w - s.R} y1={s.sy(0.5)} y2={s.sy(0.5)} stroke="#0a0a0a" strokeDasharray="4 4" strokeWidth={1.2} />
              <path d={path} fill="none" stroke={color} strokeWidth={2.4} />
              {NS.map((k) => (
                <circle key={k} cx={s.sx(k)} cy={s.sy(pAt(k))} r={k === n && step !== 2 ? 8 : 4.5} fill={k === n && step !== 2 ? color : "#fff"} stroke={color} strokeWidth={2.4} />
              ))}
              <Layer on={step === 2}>
                <circle cx={s.sx(2)} cy={s.sy(pv)} r={8} fill={CORAL} stroke="#0a0a0a" strokeWidth={2} />
                <text x={s.sx(2) + 12} y={s.sy(pv) + 18} fontSize={12} fontWeight={600} fill="var(--fg)">
                  prize + claim
                </text>
              </Layer>
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}
