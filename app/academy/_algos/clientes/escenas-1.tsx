"use client";

import { useState } from "react";
import {
  Axes,
  Btn,
  Canvas,
  Frame,
  Handle,
  Layer,
  MR,
  Range,
  Readout,
  RetoBadge,
  Scene,
  Term,
  clamp,
  fmt,
  makeScale,
  useAnimated,
  useReto,
  useStepEffect,
  useStepOverride,
  useStepReset,
} from "@/app/academy/_kit";
import { Clip, Cruz, GRIS, GRIS_CLARO, MD, camino, pct, usd } from "./comun";
import { CARTERA, DOCE, EXITO, HOY, MEDIANAS, VALOR, campania, mejorUmbral, quedan } from "./math";

/* ═══════════════════════ 1. El balde que pierde ═══════════════════════ */

export function EscenaIntro() {
  return (
    <Scene
      id="balde"
      eyebrow="Empecemos por vos"
      title="Cada mes se va un poco, y al año se fue la mitad"
      steps={[
        <>
          <p>
            Tenés una PyME que vende café por suscripción y 2.000 suscriptores. Cada mes se da de baja el 6 %. Suena poco:
            94 de cada 100 siguen.
          </p>
          <p>
            La curva sigue a 100 clientes que se suman hoy. Esa baja mensual es la{" "}
            <Term k="churn">tasa de abandono (churn)</Term>, y se compone mes a mes: al año quedan {fmt(quedan(0.06, 12), 0)}.
          </p>
        </>,
        <>
          <p>
            <span className="ac-try">Probá: mové el abandono mensual</span>
            <br />
            Con 3 % al año quedan {fmt(quedan(0.03, 12), 0)}. Bajar tres puntos el abandono te deja 21 clientes más de cada
            100 al cabo de un año. Su contracara es la <Term k="retencion">retención</Term>: los que se quedan.
          </p>
        </>,
        <>
          <p>
            La línea punteada marca cuándo se fue la mitad. Y hay otra cuenta: para no achicarte, cada mes necesitás tantas
            altas como bajas. Con 6 % y 2.000 suscriptores son 120 clientes nuevos por mes sólo para quedarte igual.
          </p>
          <p>Conseguir un cliente nuevo suele costar bastante más que conservar uno que ya tenés.</p>
        </>,
        <>
          <p>Esta lección responde las tres preguntas que siguen a ese número:</p>
          <p>
            <strong>¿Quién</strong> se va a ir (un modelo de clasificación), <strong>¿cuándo?</strong> (las curvas de{" "}
            <Term k="supervivencia">supervivencia</Term>) y <strong>¿cuánto vale</strong> cada uno, para saber cuánto
            gastar en retenerlo.
          </p>
        </>,
      ]}
      graphic={(step) => <IntroGraphic step={step} />}
    />
  );
}

function IntroGraphic({ step }: { step: number }) {
  const [c, setC] = useStepOverride(step, 0.06);
  const mitad = Math.log(0.5) / Math.log(1 - c);
  return (
    <Frame
      readout={
        step === 2 ? (
          <Readout label={`Con ${pct(c, 1)} de abandono mensual`} value={`mitad al mes ${fmt(mitad, 1)}`} sub={`altas para no achicarte: ${fmt(2000 * c, 0)} por mes`} />
        ) : (
          <Readout label={`De 100 clientes, con ${pct(c, 1)} por mes`} value={`${fmt(quedan(c, 12), 0)} al año`} sub={`${fmt(quedan(c, 24), 0)} a los dos años`} />
        )
      }
      controls={step >= 1 ? <Range label="Abandono mensual" value={c} min={0.01} max={0.15} step={0.005} onChange={setC} format={(v) => pct(v, 1)} /> : undefined}
    >
      <Canvas label="Clientes que quedan de 100 mes a mes">
        {(w, h) => {
          const s = makeScale(w, h, [0, 24], [0, 100], MR);
          const pts: [number, number][] = Array.from({ length: 97 }, (_, i) => [i / 4, quedan(c, i / 4)]);
          return (
            <>
              <Clip id="intro-clip" s={s} />
              <Axes s={s} xt={[0, 6, 12, 18, 24]} yt={[0, 25, 50, 75, 100]} xl="Meses desde que se suman" yl="Clientes que quedan" />
              <g clipPath="url(#intro-clip)">
                <path d={`${camino(s, pts)}L${s.sx(24)},${s.sy(0)}L${s.sx(0)},${s.sy(0)}Z`} fill="rgba(8,145,178,.1)" />
                <path d={camino(s, pts)} fill="none" stroke="var(--cyan)" strokeWidth={2.6} />
                <Layer on={step >= 2}>
                  <line x1={s.L} x2={s.sx(mitad)} y1={s.sy(50)} y2={s.sy(50)} stroke="var(--coral)" strokeDasharray="5 4" />
                  <line x1={s.sx(mitad)} x2={s.sx(mitad)} y1={s.sy(50)} y2={h - s.B} stroke="var(--coral)" strokeDasharray="5 4" />
                </Layer>
              </g>
              {Array.from({ length: 25 }, (_, t) => (
                <circle key={t} cx={s.sx(t)} cy={s.sy(quedan(c, t))} r={t === 12 ? 6 : 2.6} fill={t === 12 ? "#0a0a0a" : "var(--cyan)"} />
              ))}
              <Layer on={step === 3}>
                <g fontSize={12.5} fontWeight={700}>
                  <text x={s.sx(1)} y={s.sy(quedan(c, 1)) + 26} fill="var(--fg)">
                    ¿quién?
                  </text>
                  <text x={s.sx(9)} y={s.sy(quedan(c, 9)) - 14} fill="var(--fg)">
                    ¿cuándo?
                  </text>
                  <text x={s.sx(17)} y={s.sy(quedan(c, 17)) - 14} fill="var(--fg)">
                    ¿cuánto vale?
                  </text>
                </g>
              </Layer>
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}

/* ═══════════════════════ 3. ¿A quién llamar? ═══════════════════════ */

const COSTO = 20;
const MEJOR = mejorUmbral(COSTO);

export function EscenaUmbral() {
  return (
    <Scene
      id="umbral"
      eyebrow="¿Quién se va?"
      title="A quién llamar depende de cuánto cuesta equivocarse"
      steps={[
        <>
          <p>
            Antes de saber cuándo, la pregunta urgente es quién. Un modelo de clasificación (una regresión logística o un
            gradient boosting, como en esas lecciones) le da a cada cliente una probabilidad de irse el mes que viene.
          </p>
          <p>
            Los puntos de abajo son 300 clientes ordenados por ese puntaje. Los <span className="ac-k">coral</span> son los
            que de verdad se fueron después (datos ilustrativos). Vas a llamar a los que superen un{" "}
            <Term k="umbral">umbral</Term> para ofrecerles un descuento.
          </p>
        </>,
        <>
          <p>
            Ofrecer el descuento cuesta {usd(COSTO)} por cliente, también a los que se iban a quedar igual (un{" "}
            <Term k="falso-positivo">falso positivo</Term>). Un cliente que se queda vale {usd(VALOR)} de margen futuro y la
            oferta convence a {pct(EXITO)} de los que se iban.
          </p>
          <p>
            <span className="ac-try">Probá: arrastrá el umbral sobre la curva de ganancia</span>
            <br />
            Con el 50 % de costumbre ganás {usd(campania(0.5, COSTO).ganancia)}. Buscá el máximo.
          </p>
        </>,
        <>
          <p>Conviene llamar a un cliente si lo que esperás recuperar supera lo que cuesta llamarlo:</p>
          <div className="ac-eq">p · éxito · valor &gt; costo  →  umbral = costo / (éxito · valor)</div>
          <p>
            Con estos números, {COSTO} / ({fmt(EXITO, 2)} · {VALOR}) = {fmt(COSTO / (EXITO * VALOR), 2)}.{" "}
            <span className="ac-try">Probá: cambiá el costo del descuento</span> y mirá cómo se corre el mejor umbral.
          </p>
        </>,
        <>
          <p>
            El umbral lo decide el negocio: el mismo modelo con otro costo te dice que llames a otra
            gente. Es la misma lógica de <Term k="precision">precision</Term> y <Term k="recall">recall</Term> de la lección
            de regresión logística, puesta en dólares.
          </p>
          <p>
            Y un detalle que vuelve al final: el modelo dice quién se va a ir, pero no si llamarlo sirve. Esa es otra
            pregunta.
          </p>
        </>,
      ]}
      graphic={(step) => <UmbralGraphic step={step} />}
    />
  );
}

function UmbralGraphic({ step }: { step: number }) {
  const [u, setU] = useState(0.5);
  const [costo, setCosto] = useState(COSTO);
  const [done, mark] = useReto("umbral-optimo");
  useStepReset(step, (s) => {
    if (s <= 1) {
      setU(0.5);
      setCosto(COSTO);
    }
  });
  const best = mejorUmbral(costo);
  const r = campania(u, costo);
  const mover = (v: number) => {
    setU(v);
    if (costo === COSTO && campania(v, COSTO).ganancia >= 0.97 * MEJOR.g) mark();
  };
  return (
    <Frame
      readout={
        step === 0 ? (
          <Readout label="Clientes y puntaje del modelo" value={`${CARTERA.length}`} sub={`${CARTERA.filter((c) => c.seVa).length} se fueron de verdad`} />
        ) : (
          <Readout label={`Umbral ${pct(u)} · llamás a ${r.llamados} · ${r.seIban} se iban`} value={usd(r.ganancia)} sub={`el mejor umbral: ${pct(best.u)} → ${usd(best.g)}`} />
        )
      }
      controls={
        step === 1 ? (
          <RetoBadge done={done}>ganancia a menos de 3 % del máximo</RetoBadge>
        ) : step >= 2 ? (
          <Range label="Costo del descuento" value={costo} min={5} max={60} step={1} onChange={setCosto} format={(v) => usd(v)} />
        ) : undefined
      }
    >
      <Canvas label="Ganancia de la campaña según el umbral, con los clientes ordenados por puntaje abajo">
        {(w, h) => {
          const s = makeScale(w, h, [0, 1], [-4000, 7000], MD);
          const curva: [number, number][] = Array.from({ length: 101 }, (_, i) => [i / 100, campania(i / 100, costo).ganancia]);
          const yStrip = (i: number) => s.sy(-3300) + ((i * 37) % 11) * 2.2 - 11;
          return (
            <>
              <Clip id="umb-clip" s={s} />
              <Axes s={s} xt={[0, 0.25, 0.5, 0.75, 1]} yt={[-2000, 0, 2000, 4000, 6000]} xf={(v) => pct(v)} yf={(v) => `${fmt(v / 1000, 0)} mil`} xl="Puntaje del modelo (probabilidad de irse)" yl="Ganancia de la campaña (US$)" />
              <line x1={s.L} x2={w - s.R} y1={s.sy(0)} y2={s.sy(0)} stroke="rgba(10,10,15,.35)" />
              <Layer on={step >= 1}>
                <rect x={s.sx(u)} y={s.T} width={Math.max(0, w - s.R - s.sx(u))} height={h - s.T - s.B} fill="rgba(8,145,178,.06)" />
                <g clipPath="url(#umb-clip)">
                  <path d={camino(s, curva)} fill="none" stroke="#0a0a0a" strokeWidth={2.4} />
                </g>
                <line x1={s.sx(best.u)} x2={s.sx(best.u)} y1={s.sy(best.g)} y2={h - s.B} stroke="var(--cyan)" strokeDasharray="3 3" opacity={step >= 2 ? 1 : 0} />
              </Layer>
              {CARTERA.map((c, i) => (
                <circle key={i} cx={s.sx(c.score)} cy={yStrip(i)} r={3} fill={c.seVa ? "var(--coral)" : GRIS_CLARO} opacity={step >= 1 && c.score < u ? 0.35 : 0.95} />
              ))}
              <Layer on={step >= 1} interactive>
                <line x1={s.sx(u)} x2={s.sx(u)} y1={s.T} y2={h - s.B} stroke="var(--cyan)" strokeWidth={2} />
                <Handle cx={s.sx(u)} cy={s.sy(clamp(r.ganancia, -3800, 6800))} pulse={step === 1} label="Umbral de llamado" onDrag={(px) => mover(Math.round(clamp(s.ix(px), 0, 1) * 100) / 100)} />
              </Layer>
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}

/* ═══════════════════════ 4. Los que todavía no se fueron ═══════════════════════ */

type Metodo = "solo" | "activos" | "km";
const NOMBRE_METODO: Record<Metodo, string> = { solo: "Sólo los que se fueron", activos: "Activos como si se fueran hoy", km: "Kaplan-Meier" };

export function EscenaCensura() {
  return (
    <Scene
      id="censura"
      eyebrow="¿Cuándo se van?"
      title="Los clientes que siguen activos también cuentan"
      steps={[
        <>
          <p>
            Ahora la pregunta es cuánto dura un cliente. Estos son 12 suscriptores de los últimos dos años (ilustrativos).
            Cada barra va del mes en que se sumaron hasta que se fueron (<span className="ac-k">×</span>) o hasta hoy, si
            siguen (○).
          </p>
        </>,
        <>
          <p>
            Para comparar, se alinean por su alta: el eje pasa a ser «meses como cliente». Los que siguen activos están{" "}
            <Term k="censura">censurados</Term>: sabés que duraron <em>por lo menos</em> eso, pero no cuánto más.
          </p>
          <p>Caro lleva 22 meses y sigue. No sabés si se va mañana o en cinco años.</p>
        </>,
        <>
          <p>
            <span className="ac-try">Probá: los tres botones</span>
            <br />
            Tres formas de calcular la vida mediana. Si ignorás a los activos: {MEDIANAS.soloIdos} meses. Si los contás como
            si se hubieran ido hoy: {MEDIANAS.activosComoIdos}. Con el método de Kaplan-Meier, que usa a cada uno mientras lo
            viste: {MEDIANAS.km}.
          </p>
        </>,
        <>
          <p>
            Ignorar a los activos es el error más común, y el más caro: los que siguen activos suelen ser los más fieles.
            Sacarlos de la cuenta es tirar justo a los que más duran, y el número sale pesimista.
          </p>
          <p>Contarlos como bajas de hoy también achica la vida: les cortás la historia antes de tiempo.</p>
        </>,
      ]}
      graphic={(step) => <CensuraGraphic step={step} />}
    />
  );
}

function CensuraGraphic({ step }: { step: number }) {
  const [metodo, setMetodo] = useStepOverride<Metodo>(step, "km");
  const [k, animK] = useAnimated([0]);
  useStepEffect(step, (s) => animK([s >= 1 ? 1 : 0], 900));
  const a = k[0];
  const m = step === 2 ? metodo : step === 3 ? "solo" : null;
  const valor = m === "solo" ? MEDIANAS.soloIdos : m === "activos" ? MEDIANAS.activosComoIdos : MEDIANAS.km;
  return (
    <Frame
      readout={
        m ? (
          <Readout label={NOMBRE_METODO[m]} value={`${fmt(valor ?? 0, 0)} meses`} sub="vida mediana de un cliente" />
        ) : (
          <Readout label={step === 0 ? "12 clientes en el calendario" : "Alineados por su alta"} value={`${DOCE.filter((v) => v.seFue).length} se fueron · ${DOCE.filter((v) => !v.seFue).length} siguen`} />
        )
      }
      controls={
        step === 2 ? (
          <>
            {(["solo", "activos", "km"] as Metodo[]).map((x) => (
              <Btn key={x} active={metodo === x} onClick={() => setMetodo(x)}>
                {x === "solo" ? "Ignorar activos" : x === "activos" ? "Activos = bajas hoy" : "Kaplan-Meier"}
              </Btn>
            ))}
          </>
        ) : undefined
      }
    >
      <Canvas label="Doce clientes como barras desde su alta hasta su baja o hasta hoy">
        {(w, h) => {
          const s = makeScale(w, h, [0, 25], [DOCE.length, -0.2], { L: 52, R: 16, T: 84, B: 42 });
          const lane = (i: number) => s.sy(i + 0.5);
          return (
            <>
              <Axes s={s} xt={[0, 6, 12, 18, 24]} yt={[]} xl={a < 0.5 ? "Mes del calendario" : "Meses como cliente"} />
              <Layer on={a < 0.5}>
                <line x1={s.sx(HOY)} x2={s.sx(HOY)} y1={s.T - 6} y2={h - s.B} stroke="#0a0a0a" strokeDasharray="4 3" />
                <text x={s.sx(HOY) - 4} y={s.T - 10} textAnchor="end" fontSize={12} fill="var(--fg)">
                  hoy
                </text>
              </Layer>
              <Layer on={m !== null && m !== "solo" && valor !== null}>
                <line x1={s.sx(valor ?? 0)} x2={s.sx(valor ?? 0)} y1={s.T - 6} y2={h - s.B} stroke="var(--cyan)" strokeWidth={2} />
              </Layer>
              <Layer on={m === "solo"}>
                <line x1={s.sx(MEDIANAS.soloIdos)} x2={s.sx(MEDIANAS.soloIdos)} y1={s.T - 6} y2={h - s.B} stroke="var(--cyan)" strokeWidth={2} />
              </Layer>
              {DOCE.map((v, i) => {
                const x0 = v.alta * (1 - a);
                const x1 = x0 + v.dur;
                const y = lane(i);
                const tenue = m === "solo" && !v.seFue;
                const comoBaja = m === "activos" && !v.seFue;
                return (
                  <g key={v.id} opacity={tenue ? 0.18 : 1}>
                    <text x={s.L - 6} y={y + 4} textAnchor="end" fontSize={11.5} fill="var(--muted)">
                      {v.id}
                    </text>
                    <line x1={s.sx(x0)} x2={s.sx(x1)} y1={y} y2={y} stroke={v.seFue || comoBaja ? GRIS : "var(--cyan)"} strokeWidth={4} strokeLinecap="round" />
                    {v.seFue || comoBaja ? (
                      <Cruz x={s.sx(x1)} y={y} r={4.5} />
                    ) : (
                      <circle cx={s.sx(x1)} cy={y} r={4.5} fill="#fff" stroke="var(--cyan)" strokeWidth={2.2} />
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

