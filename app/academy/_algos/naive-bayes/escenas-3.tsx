"use client";

import { useMemo } from "react";
import {
  Axes,
  Btn,
  Canvas,
  CORAL,
  CYAN,
  Frame,
  Layer,
  M,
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
} from "@/app/academy/_kit";
import { CURVA, MATRIZ } from "./datos-sms";
import { gaussiano, gnbScore } from "./math";

const pct = (v: number, d = 0) => `${fmt(100 * v, d)} %`;

/* ═══════════════════════ 7. Con números: el gaussiano ═══════════════════════ */

const XD: [number, number] = [-4.6, 4.6];
const YD: [number, number] = [-3.6, 3.6];

export function EscenaGaussiano() {
  const [done, mark] = useReto("rho-10");
  return (
    <Scene
      id="gaussiano"
      eyebrow="Más allá del texto"
      title="Cuando las columnas son números"
      steps={[
        <>
          <p>
            Naive Bayes también sirve para columnas numéricas. Imaginá dos mediciones de una máquina, A y B, y dos
            tipos de falla: <span className="ac-k">coral</span> y <span className="ac-c">cian</span>. Los puntos son
            ilustrativos, generados con una semilla fija.
          </p>
          <p>Las dos fallas se distinguen sobre todo por la medición A (eje horizontal).</p>
        </>,
        <>
          <p>
            El <Term k="naive-bayes-gaussiano">Naive Bayes gaussiano</Term> ajusta, para cada clase, una{" "}
            <Term k="distribucion-normal">campana</Term> por columna, cada una por su lado. Las elipses muestran esas
            campanas: siempre quedan derechas, alineadas con los ejes, porque el modelo supone que A y B no tienen
            nada que ver entre sí.
          </p>
          <p>
            El fondo pintado es su <Term k="frontera-de-decision">frontera</Term>: de qué lado diría coral y de qué
            lado cian.
          </p>
        </>,
        <>
          <p>
            Ahora las mediciones se mueven juntas: cuando A sale alta por ruido, B también. Esa{" "}
            <Term k="correlacion">correlación</Term> es información: mirando B podés descontar el ruido de A.
          </p>
          <p>
            La línea negra es una <Term k="regresion-logistica">regresión logística</Term>. Se inclina y la usa. Naive
            Bayes, con sus elipses derechas, no puede.
          </p>
          <p>
            <span className="ac-try">Probá: mové la correlación</span>
          </p>
        </>,
        <>
          <p>
            Son dos filosofías. Naive Bayes es un <Term k="modelo-generativo">modelo generativo</Term>: describe cómo es
            cada clase y después pregunta de cuál vino el punto. La logística es un{" "}
            <Term k="modelo-discriminativo">modelo discriminativo</Term>: va directo a la frontera.
          </p>
          <p>
            <span className="ac-try">Desafío: que la logística le saque 10 puntos de exactitud</span>
          </p>
        </>,
      ]}
      graphic={(st) => <GaussGraphic step={st} done={done} mark={mark} />}
    />
  );
}

function GaussGraphic({ step, done, mark }: { step: number; done: boolean; mark: () => void }) {
  const [rho, setRho] = useStepOverride(step, step >= 2 ? 0.85 : 0);
  const G = useMemo(() => gaussiano(rho), [rho]);
  const change = (v: number) => {
    setRho(v);
    if (step === 3) {
      const g = gaussiano(v);
      if (g.accLog - g.accNB >= 0.1) mark();
    }
  };

  return (
    <Frame
      readout={
        <Readout
          show={step >= 1}
          label="Exactitud con datos nuevos"
          value={`NB ${pct(G.accNB, 0)}${step >= 2 ? ` · logística ${pct(G.accLog, 0)}` : ""}`}
          sub={`correlación entre A y B: ${fmt(rho, 2)}`}
        />
      }
      controls={
        step >= 1 ? (
          <>
            <Range label="Correlación" value={rho} min={0} max={0.95} step={0.05} onChange={change} format={(v) => fmt(v, 2)} />
            {step === 3 && <RetoBadge done={done}>logística 10 puntos arriba</RetoBadge>}
          </>
        ) : undefined
      }
    >
      <Canvas label="Dos clases en dos mediciones, con las campanas de Naive Bayes y la frontera de la logística">
        {(w, h) => {
          const s = makeScale(w, h, XD, YD, step >= 1 ? MR : M);
          const cells = [];
          const nx = 46;
          const ny = 30;
          const cw = (w - s.L - s.R) / nx;
          const chh = (h - s.T - s.B) / ny;
          for (let i = 0; i < nx; i++)
            for (let j = 0; j < ny; j++) {
              const x = s.ix(s.L + (i + 0.5) * cw);
              const y = s.iy(s.T + (j + 0.5) * chh);
              const c = gnbScore(G.g, x, y) > 0;
              cells.push(<rect key={`${i}-${j}`} x={s.L + i * cw} y={s.T + j * chh} width={cw + 0.5} height={chh + 0.5} fill={c ? "rgba(240,82,31,.10)" : "rgba(8,145,178,.08)"} />);
            }
          const { w1, w2, b } = G.lg;
          // w1·x + w2·y + b = 0 → y = −(w1·x + b) / w2
          const ly = (x: number) => -(w1 * x + b) / w2;
          return (
            <>
              <defs>
                <clipPath id="nb-g-clip">
                  <rect x={s.L} y={s.T} width={w - s.L - s.R} height={h - s.T - s.B} />
                </clipPath>
              </defs>
              <Layer on={step >= 1}>
                <g>{cells}</g>
              </Layer>
              <Axes s={s} xt={[-4, -2, 0, 2, 4]} yt={[-3, 0, 3]} xl="Medición A" yl="Medición B" />
              <g clipPath="url(#nb-g-clip)">
                {G.tr.map((p, i) => (
                  <circle key={i} cx={s.sx(p.x)} cy={s.sy(p.y)} r={3.8} fill={p.c ? CORAL : CYAN} stroke="#fff" strokeWidth={1} />
                ))}
                <Layer on={step >= 1}>
                  {[0, 1].map((c) => (
                    <ellipse
                      key={c}
                      cx={s.sx(G.g.mx[c])}
                      cy={s.sy(G.g.my[c])}
                      rx={Math.abs(s.sx(2 * G.g.sx[c]) - s.sx(0))}
                      ry={Math.abs(s.sy(2 * G.g.sy[c]) - s.sy(0))}
                      fill="none"
                      stroke={c ? CORAL : CYAN}
                      strokeWidth={2.4}
                    />
                  ))}
                </Layer>
                <Layer on={step >= 2}>
                  <line x1={s.sx(XD[0])} x2={s.sx(XD[1])} y1={s.sy(ly(XD[0]))} y2={s.sy(ly(XD[1]))} stroke="#0a0a0a" strokeWidth={2.6} />
                </Layer>
              </g>
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}

/* ═══════════════════════ 8. Con pocos datos ═══════════════════════ */

export function EscenaPocosDatos() {
  return (
    <Scene
      id="pocos-datos"
      eyebrow="Su gran ventaja"
      title="Aprende rápido con poco"
      steps={[
        <>
          <span className="ac-year">2001</span>
          <p>
            Andrew Ng y Michael Jordan compararon los dos enfoques en un congreso de aprendizaje automático (NIPS). Su
            conclusión: Naive Bayes llega antes a su mejor nivel; la logística necesita más ejemplos, pero con muchos
            suele terminar más arriba.
          </p>
          <p>
            Lo probamos con SMS reales. El eje vertical es el <Term k="f1">F1</Term> en mensajes que ningún modelo vio.
          </p>
        </>,
        <>
          <p>
            Esta es la <Term k="curva-de-aprendizaje">curva de aprendizaje</Term>. Con 20 mensajes de entrenamiento,
            Naive Bayes ya marca un F1 de 0,36. La logística, 0,03: con tan pocos spam casi siempre responde «no es
            spam».
          </p>
          <p>
            <span className="ac-try">Probá: mové cuántos SMS ven al entrenar</span>
          </p>
        </>,
        <>
          <p>
            Con todo el entrenamiento (4.459 SMS) quedan casi empatados: 0,94 contra 0,94. La distancia se cierra a
            medida que hay más datos.
          </p>
          <p>
            ¿Por qué? Naive Bayes sólo estima conteos por palabra, y para eso alcanzan pocos ejemplos. La logística
            ajusta todos sus pesos a la vez buscando la frontera, y eso pide más datos.
          </p>
        </>,
      ]}
      graphic={(st) => <PocosGraphic step={st} />}
    />
  );
}

function PocosGraphic({ step }: { step: number }) {
  const [k, setK] = useStepOverride(step, step === 2 ? CURVA.length - 1 : step === 1 ? 0 : CURVA.length - 1);
  const cur = CURVA[k];
  const lx = (n: number) => Math.log10(n);

  return (
    <Frame
      readout={<Readout label={`Entrenando con ${fmt(cur.n, 0)} SMS`} value={`NB ${fmt(cur.nb, 2)} · log ${fmt(cur.log, 2)}`} sub="F1 en 1.115 SMS de test" />}
      controls={
        step >= 1 ? (
          <Range label="SMS de entrenamiento" value={k} min={0} max={CURVA.length - 1} step={1} onChange={setK} format={(v) => fmt(CURVA[v].n, 0)} />
        ) : undefined
      }
    >
      <Canvas label="F1 en test de Naive Bayes y de regresión logística según la cantidad de SMS de entrenamiento">
        {(w, h) => {
          const s = makeScale(w, h, [lx(15), lx(6000)], [0, 1], MR);
          const vis = step === 0 ? CURVA : CURVA.slice(0, k + 1);
          const line = (key: "nb" | "log") => vis.map((c, i) => `${i ? "L" : "M"}${s.sx(lx(c.n))},${s.sy(c[key])}`).join("");
          const XT = [20, 100, 1000, 4459];
          return (
            <>
              <Axes s={s} xt={XT.map(lx)} yt={[0, 0.25, 0.5, 0.75, 1]} xf={(v) => fmt(Math.round(Math.pow(10, v)), 0)} yf={(v) => fmt(v, 2)} xl="SMS de entrenamiento (escala logarítmica)" yl="F1 en test" />
              <path d={line("nb")} fill="none" stroke={CORAL} strokeWidth={2.6} />
              <path d={line("log")} fill="none" stroke={CYAN} strokeWidth={2.6} />
              {vis.map((c) => (
                <g key={c.n}>
                  <circle cx={s.sx(lx(c.n))} cy={s.sy(c.nb)} r={c === cur ? 6.5 : 4} fill={CORAL} stroke="#fff" strokeWidth={1.5} />
                  <circle cx={s.sx(lx(c.n))} cy={s.sy(c.log)} r={c === cur ? 6.5 : 4} fill={CYAN} stroke="#fff" strokeWidth={1.5} />
                </g>
              ))}
              <text x={w - s.R - 4} y={h - s.B - 30} textAnchor="end" fontSize={12} fontWeight={700} fill={CORAL}>
                Naive Bayes
              </text>
              <text x={w - s.R - 4} y={h - s.B - 12} textAnchor="end" fontSize={12} fontWeight={700} fill={CYAN}>
                Regresión logística
              </text>
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}

/* ═══════════════════════ 9. Caso real: SMS Spam Collection ═══════════════════════ */

export function EscenaSMS() {
  return (
    <Scene
      id="caso-sms"
      eyebrow="Caso real"
      title="5.574 SMS de verdad"
      steps={[
        <>
          <p>
            El <Term k="corpus">corpus</Term> SMS Spam Collection (repositorio UCI; Almeida, Gómez Hidalgo y Yamakami,
            2011) tiene 5.574 mensajes en inglés: 747 spam y 4.827 legítimos. Es el que usamos en toda la lección.
          </p>
          <p>
            Separamos 20 % para probar (1.115 SMS) y entrenamos un Naive Bayes multinomial con el resto. El gráfico es
            su <Term k="matriz-de-confusion">matriz de confusión</Term>.
          </p>
        </>,
        <>
          <p>
            Acertó el 98,5 %. Antes de aplaudir: un filtro que nunca marca nada como spam ya acierta el 86,6 %. La{" "}
            <Term k="exactitud">exactitud</Term> sola engaña cuando una clase es mucho más común.
          </p>
          <p>
            Mirá los errores: 14 spam se le escaparon (<Term k="falso-negativo">falsos negativos</Term>) y 3 mensajes
            legítimos fueron a parar a spam (<Term k="falso-positivo">falsos positivos</Term>).
          </p>
        </>,
        <>
          <p>
            Con el mismo corte de datos, una regresión logística no tira ningún mensaje bueno, pero deja pasar 18 spam.
          </p>
          <p>
            <span className="ac-try">Probá: cambiá de modelo con los botones</span>
            <br />
            La <Term k="precision">precision</Term> dice cuánto creerle cuando marca spam; el <Term k="recall">recall</Term>,
            cuánto spam atrapa.
          </p>
        </>,
        <>
          <p>
            ¿Cuál preferís? Depende de qué duele más. Perder un mensaje de tu banco en la carpeta de spam suele ser
            peor que ver un spam más. Pero en este caso los dos están muy cerca, y Naive Bayes entrena en milisegundos
            con una tabla de conteos.
          </p>
        </>,
      ]}
      graphic={(st) => <SMSGraphic step={st} />}
    />
  );
}

function SMSGraphic({ step }: { step: number }) {
  const [mod, setMod] = useStepOverride<"nb" | "log">(step, "nb");
  const R = MATRIZ[mod];
  const [[tn, fp], [fn, tp]] = R.m;
  const errores = step >= 1;

  return (
    <Frame
      readout={
        <Readout
          label={mod === "nb" ? "Naive Bayes multinomial" : "Regresión logística"}
          value={`exactitud ${pct(R.acc, 1)}`}
          sub={`precision ${fmt(R.prec, 3)} · recall ${fmt(R.rec, 3)}`}
        />
      }
      controls={
        step >= 2 ? (
          <>
            <Btn active={mod === "nb"} onClick={() => setMod("nb")}>
              Naive Bayes
            </Btn>
            <Btn active={mod === "log"} onClick={() => setMod("log")}>
              Regresión logística
            </Btn>
          </>
        ) : undefined
      }
    >
      <Canvas label="Matriz de confusión en 1.115 SMS de test">
        {(w, h) => {
          const top = MR.T + 22;
          const left = Math.min(110, w * 0.28);
          const size = Math.min((w - left - 16) / 2, (h - top - 16) / 2);
          const x0 = left + (w - left - 16 - 2 * size) / 2;
          const cell = (r: number, c: number, v: number, t: string, kind: "ok" | "fp" | "fn") => {
            const hl = errores && kind !== "ok";
            const fill = kind === "ok" ? "rgba(10,10,15,.05)" : hl ? (kind === "fn" ? "rgba(240,82,31,.2)" : "rgba(8,145,178,.2)") : "rgba(10,10,15,.05)";
            const stroke = hl ? (kind === "fn" ? CORAL : CYAN) : "var(--border)";
            return (
              <g key={`${r}${c}`}>
                <rect x={x0 + c * size + 3} y={top + r * size + 3} width={size - 6} height={size - 6} rx={10} fill={fill} stroke={stroke} strokeWidth={hl ? 2.4 : 1} />
                <text x={x0 + (c + 0.5) * size} y={top + (r + 0.5) * size + 4} textAnchor="middle" fontSize={Math.max(18, size * 0.22)} fontWeight={700} fill="var(--fg)">
                  {fmt(v, 0)}
                </text>
                <text x={x0 + (c + 0.5) * size} y={top + (r + 0.5) * size + Math.max(18, size * 0.22) * 0.5 + 14} textAnchor="middle" fontSize={11.5} fill="var(--muted)">
                  {t}
                </text>
              </g>
            );
          };
          return (
            <>
              <text x={x0 + size} y={top - 10} textAnchor="middle" fontSize={12} fontWeight={600} fill="var(--muted)">
                Lo que dijo el modelo
              </text>
              <text x={left - 10} y={top + size * 0.5} textAnchor="end" fontSize={12} fontWeight={600} fill="var(--fg)">
                era legítimo
              </text>
              <text x={left - 10} y={top + size * 1.5} textAnchor="end" fontSize={12} fontWeight={600} fill="var(--fg)">
                era spam
              </text>
              {cell(0, 0, tn, "dijo legítimo", "ok")}
              {cell(0, 1, fp, "dijo spam", "fp")}
              {cell(1, 0, fn, "dijo legítimo", "fn")}
              {cell(1, 1, tp, "dijo spam", "ok")}
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}
