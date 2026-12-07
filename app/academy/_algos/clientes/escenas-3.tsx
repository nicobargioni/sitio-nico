"use client";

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
  useReto,
  useStepOverride,
} from "@/app/academy/_kit";
import { Clip, GRIS, GRIS_CLARO, MD, camino, escalon, pct, usd } from "./comun";
import {
  BGNBD,
  CONTRATOS,
  NOMBRE_CONTRATO,
  PERSONAS,
  T_CDNOW,
  clv,
  estrategia,
  kmTelco,
  logRankTelco,
  margenMes,
  pVivo,
  resumenTelco,
  riesgoMensual,
  type Contrato,
  type Tipo,
} from "./math";

/* ═══════════════════════ 8. Valor de vida ═══════════════════════ */

const MARGEN = 30;
const DESC = 0.01;

export function EscenaCLV() {
  return (
    <Scene
      id="clv"
      eyebrow="¿Cuánto vale?"
      title="Cuánto vale un cliente de acá al final"
      steps={[
        <>
          <p>
            Volvé al café por suscripción. Cada suscriptor te deja {usd(MARGEN)} de margen por mes. ¿Cuánto vale, en total,
            un cliente nuevo? Es el <Term k="clv">valor de vida del cliente (CLV)</Term>.
          </p>
          <p>
            Cada barra es lo que esperás cobrarle en ese mes: el margen por la probabilidad de que siga, achicado un poco
            porque un dólar dentro de un año vale menos que uno hoy (la <Term k="tasa-de-descuento">tasa de descuento</Term>,
            acá 1 % mensual).
          </p>
        </>,
        <>
          <p>Si la retención mensual r es constante, la suma de todas las barras tiene una fórmula cerrada:</p>
          <div className="ac-eq">CLV = m · (1 + d) / (1 + d − r)</div>
          <p>
            <span className="ac-try">Probá: mové la retención</span>
            <br />
            Con 94 % da {usd(clv(MARGEN, 0.94, DESC))}; con 98 %, {usd(clv(MARGEN, 0.98, DESC))}. Cerca de 100 % el valor
            se dispara, porque los clientes casi no se van.
          </p>
        </>,
        <>
          <p>
            Ahora la pregunta de negocio. Si un programa de fidelidad sube la retención de 94 % a 96 %, las barras{" "}
            <span className="ac-c">cian</span> muestran el cliente nuevo y las grises el de antes.
          </p>
          <p>
            La diferencia es {usd(clv(MARGEN, 0.96, DESC) - clv(MARGEN, 0.94, DESC))} por cliente: es lo máximo que
            conviene gastar por cliente en ese programa. Compará con lo que te cuesta conseguir uno nuevo (el{" "}
            <Term k="cac">CAC</Term>).
          </p>
        </>,
        <>
          <p>
            La fórmula supone que r es la misma todos los meses, y las curvas de supervivencia mostraron que no: los
            clientes nuevos se van más que los viejos. Con una curva de Kaplan-Meier podés sumar directamente m · S(t) / (1 +
            d)ᵗ mes a mes.
          </p>
          <p>
            <span className="ac-try">Desafío: que un cliente valga más de US$ 1.000</span>
          </p>
        </>,
      ]}
      graphic={(step) => <CLVGraphic step={step} />}
    />
  );
}

function CLVGraphic({ step }: { step: number }) {
  const [r, setR] = useStepOverride(step, step === 2 ? 0.96 : 0.94);
  const [done, mark] = useReto("clv-1000");
  const v = clv(MARGEN, r, DESC);
  const comparar = step === 2;
  const mover = (x: number) => {
    setR(x);
    if (clv(MARGEN, x, DESC) > 1000) mark();
  };
  return (
    <Frame
      readout={
        comparar ? (
          <Readout label={`Retención 94 % → ${pct(r, 1)}`} value={`+${usd(v - clv(MARGEN, 0.94, DESC))}`} sub="por cliente: tope de lo que conviene gastar" />
        ) : (
          <Readout label={`Margen ${usd(MARGEN)}/mes · retención ${pct(r, 1)}`} value={`CLV ${usd(v)}`} sub={`de eso, ${usd(Array.from({ length: 36 }, (_, t) => margenMes(MARGEN, r, DESC, t)).reduce((a, b) => a + b, 0))} en los primeros 3 años`} />
        )
      }
      controls={
        step >= 1 ? (
          <>
            <Range label="Retención mensual" value={r} min={0.8} max={0.99} step={0.005} onChange={mover} format={(x) => pct(x, 1)} />
            {step === 3 && <RetoBadge done={done}>CLV mayor a US$ 1.000</RetoBadge>}
          </>
        ) : undefined
      }
    >
      <Canvas label="Margen esperado y descontado de un cliente mes a mes">
        {(w, h) => {
          const s = makeScale(w, h, [-0.8, 36], [0, 32], MD);
          const bw = Math.max(2, (s.sx(1) - s.sx(0)) * (comparar ? 0.42 : 0.72));
          return (
            <>
              <Axes s={s} xt={[0, 6, 12, 18, 24, 30, 36]} yt={[0, 10, 20, 30]} yf={(y) => `${fmt(y, 0)}`} xl="Mes" yl="Margen esperado (US$)" />
              {Array.from({ length: 36 }, (_, t) => {
                const y = margenMes(MARGEN, r, DESC, t);
                const y0 = margenMes(MARGEN, 0.94, DESC, t);
                return (
                  <g key={t}>
                    {comparar && <rect x={s.sx(t) - bw} y={s.sy(y0)} width={bw} height={s.sy(0) - s.sy(y0)} fill={GRIS_CLARO} />}
                    <rect x={comparar ? s.sx(t) : s.sx(t) - bw / 2} y={s.sy(y)} width={bw} height={s.sy(0) - s.sy(y)} fill="var(--cyan)" opacity={0.85} />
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

/* ═══════════════════════ 9. BG/NBD: ¿sigue vivo? ═══════════════════════ */

export function EscenaBGNBD() {
  return (
    <Scene
      id="bg-nbd"
      eyebrow="De dónde sale · 2005"
      title="¿Este cliente sigue vivo o ya se fue en silencio?"
      steps={[
        <>
          <span className="ac-year">2005</span>
          <p>
            Peter Fader, Bruce Hardie y Ka Lok Lee publican en <em>Marketing Science</em> «Counting your customers the easy
            way»: el modelo <Term k="bg-nbd">BG/NBD</Term>, para negocios donde nadie avisa que se va, como la tienda de la
            escena RFM.
          </p>
          <p>
            La idea: mientras está «vivo», cada cliente compra a su propio ritmo; después de cada compra hay una chance de
            que se vaya para siempre sin decir nada. El modelo estima esas dos cosas para toda la cartera.
          </p>
        </>,
        <>
          <p>
            En el artículo lo ajustan con CDNOW, una tienda online de discos: 2.357 clientes seguidos durante{" "}
            {T_CDNOW} semanas. Los parámetros publicados son r = {fmt(BGNBD.r, 3)}, α = {fmt(BGNBD.alpha, 3)}, a ={" "}
            {fmt(BGNBD.a, 3)} y b = {fmt(BGNBD.b, 3)}. La curva usa esos números.
          </p>
          <p>
            Muestra la <Term k="probabilidad-vivo">probabilidad de que siga vivo</Term> para un cliente con 5 compras
            repetidas, según la semana de su última compra. Si compró en la semana 38: {pct(pVivo(5, 38))}. Si su última
            compra fue en la 10: {pct(pVivo(5, 10))}.
          </p>
        </>,
        <>
          <p>
            <span className="ac-try">Probá: cambiá las compras y arrastrá la última compra</span>
            <br />
            Lo contraintuitivo: con la última compra en la semana 10, quien compró 1 vez tiene {pct(pVivo(1, 10))} y quien
            compró 5 veces, {pct(pVivo(5, 10))}. Para alguien que compraba cada dos semanas, 29 semanas de silencio dicen
            mucho más.
          </p>
        </>,
        <>
          <p>
            Con la probabilidad de seguir vivo y las compras esperadas (más un segundo modelo, Gamma-Gamma, para el monto)
            sale el valor de vida de cada cliente de una tienda sin contrato.
          </p>
          <p>
            Fíjate que usa justo las letras de RFM: la última compra es la recencia y la cantidad es la frecuencia. Los
            mismos autores publicaron ese mismo año cómo pasar de RFM a CLV.
          </p>
        </>,
      ]}
      graphic={(step) => <BGGraphic step={step} />}
    />
  );
}

function BGGraphic({ step }: { step: number }) {
  const [x, setX] = useStepOverride(step, 5);
  const [tx, setTx] = useStepOverride(step, 10);
  const p = pVivo(x, tx);
  return (
    <Frame
      readout={
        step === 0 ? (
          <Readout label="Tienda sin contrato" value="nadie avisa" sub="sólo ves cuándo compró" />
        ) : step === 1 ? (
          <Readout label="5 compras · última en la semana 38 vs 10" value={`${pct(pVivo(5, 38))} · ${pct(pVivo(5, 10))}`} sub={`observado hasta la semana ${T_CDNOW}`} />
        ) : (
          <Readout label={`${x} compra${x === 1 ? "" : "s"} · última en la semana ${tx}`} value={`${pct(p)} vivo`} sub={`${T_CDNOW - tx} semanas sin comprar`} />
        )
      }
      controls={step >= 2 ? <Range label="Compras repetidas" value={x} min={1} max={10} step={1} onChange={setX} format={(v) => fmt(v, 0)} /> : undefined}
    >
      <Canvas label="Probabilidad de que el cliente siga activo según la semana de su última compra">
        {(w, h) => {
          const s = makeScale(w, h, [0, T_CDNOW], [0, 1.05], MR);
          const curva = (xx: number): [number, number][] => Array.from({ length: 79 }, (_, i) => [i / 2, pVivo(xx, i / 2)]);
          return (
            <>
              <Axes s={s} xt={[0, 10, 20, 30, 39]} yt={[0, 0.25, 0.5, 0.75, 1]} yf={(v) => pct(v)} xl="Semana de la última compra" yl="Probabilidad de seguir vivo" />
              <Layer on={step >= 1}>
                <path d={camino(s, curva(step >= 2 ? x : 5))} fill="none" stroke="var(--cyan)" strokeWidth={2.6} />
              </Layer>
              <Layer on={step === 1}>
                {[38, 10].map((t) => (
                  <g key={t}>
                    <circle cx={s.sx(t)} cy={s.sy(pVivo(5, t))} r={6.5} fill={t === 38 ? "var(--cyan)" : "var(--coral)"} stroke="#fff" strokeWidth={2} />
                    <text x={s.sx(t) + (t === 38 ? -10 : 10)} y={s.sy(pVivo(5, t)) + (t === 38 ? 22 : -10)} textAnchor={t === 38 ? "end" : "start"} fontSize={12} fontWeight={600} fill="var(--fg)">
                      última compra: semana {t}
                    </text>
                  </g>
                ))}
              </Layer>
              <Layer on={step >= 2} interactive>
                <path d={camino(s, curva(1))} fill="none" stroke={GRIS} strokeWidth={1.4} strokeDasharray="4 4" opacity={x === 1 ? 0 : 1} />
                <text x={s.sx(2)} y={s.sy(pVivo(1, 2)) - 8} fontSize={12} fill={GRIS} opacity={x === 1 ? 0 : 1}>
                  1 compra
                </text>
                <Handle cx={s.sx(tx)} cy={s.sy(p)} pulse={step === 2} label="Semana de la última compra" onDrag={(px) => setTx(Math.round(clamp(s.ix(px), 0, T_CDNOW)))} />
              </Layer>
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}

/* ═══════════════════════ 10. Dónde falla ═══════════════════════ */

const COLOR_TIPO: Record<Tipo, string> = { persuadible: "var(--cyan)", seguro: GRIS_CLARO, perdido: "#475569", dormido: "var(--coral)" };
type Modo = "nadie" | "riesgo" | "uplift";
const RIESGO_A = riesgoMensual(1);
const RIESGO_M = riesgoMensual(0);

export function EscenaFalla() {
  const r = estrategia("riesgo");
  const u = estrategia("uplift");
  return (
    <Scene
      id="falla"
      eyebrow="Dónde falla"
      title="Llamar a los que más riesgo tienen puede no servir"
      steps={[
        <>
          <p>
            Volvé a la campaña de llamadas. Frente a una llamada, cada cliente es de uno de cuatro tipos (ilustrativos):
          </p>
          <p>
            <span className="ac-c">Persuadibles</span>: se iban y la llamada los retiene. <strong>Seguros</strong> (gris
            claro): se quedan igual. <strong>Perdidos</strong> (gris oscuro): se van igual. Y los{" "}
            <span className="ac-k">perros dormidos</span>: estaban por quedarse y la llamada les recuerda que pueden cancelar.
          </p>
        </>,
        <>
          <p>
            <span className="ac-try">Probá: llamá a los 60 de mayor riesgo</span>
            <br />
            El modelo de abandono elige bien a los que se van, pero entre ellos hay perdidos y perros dormidos. Resultado:{" "}
            {r.salvados} retenidos y {r.espantados} espantados, neto {r.neto >= 0 ? "+" : ""}
            {r.neto}.
          </p>
        </>,
        <>
          <p>
            La pregunta útil es a quién le cambia la decisión tu llamada: el{" "}
            <Term k="uplift">uplift</Term>. Eso no se ve en un cliente suelto. Se estima con un test A/B de la campaña
            (llamás a una mitad sorteada y comparás), como en la lección de impacto causal, y un modelo que aprende de ese
            test.
          </p>
          <p>
            Con el uplift bien estimado, los mismos 60 llamados dan {u.salvados} retenidos y {u.espantados} espantados.
          </p>
        </>,
        <>
          <p>
            Dos fallas más, en las curvas. El modelo de Cox resume todo en un número, pero en el plan anual el riesgo no es
            parejo: es 1 % casi todos los meses y salta en cada renovación (barras <span className="ac-c">cian</span>). Si los
            riesgos no son proporcionales, ese número promedia cosas distintas.
          </p>
          <p>
            Y en negocios sin contrato hay que definir qué es «irse» (¿90 días sin comprar? ¿180?). Cada definición cambia
            todas las curvas.
          </p>
        </>,
      ]}
      graphic={(step) => <FallaGraphic step={step} />}
    />
  );
}

function FallaGraphic({ step }: { step: number }) {
  const [modo, setModo] = useStepOverride<Modo>(step, step === 2 ? "uplift" : step === 1 ? "riesgo" : "nadie");
  const e = estrategia(modo);
  const barras = step === 3;
  return (
    <Frame
      readout={
        barras ? (
          <Readout label="Riesgo mensual de irse" value="1 % → 25 %" sub="plan anual: meses comunes vs renovación" />
        ) : modo === "nadie" ? (
          <Readout label="200 clientes" value="sin campaña" sub="color = cómo reaccionarían a una llamada" />
        ) : (
          <Readout label={modo === "riesgo" ? "Llamás a los 60 de mayor riesgo" : "Llamás a los 60 de mayor uplift"} value={`neto ${e.neto >= 0 ? "+" : ""}${e.neto}`} sub={`${e.salvados} retenidos · ${e.espantados} espantados`} />
        )
      }
      controls={
        step === 1 || step === 2 ? (
          <>
            <Btn active={modo === "nadie"} onClick={() => setModo("nadie")}>
              Nadie
            </Btn>
            <Btn active={modo === "riesgo"} onClick={() => setModo("riesgo")}>
              Mayor riesgo
            </Btn>
            {step === 2 && (
              <Btn active={modo === "uplift"} onClick={() => setModo("uplift")}>
                Mayor uplift
              </Btn>
            )}
          </>
        ) : undefined
      }
    >
      <Canvas label={barras ? "Riesgo mensual de irse en el plan anual y en el mensual" : "Doscientos clientes coloreados según cómo reaccionan a una llamada de retención"}>
        {(w, h) => {
          if (barras) {
            const s = makeScale(w, h, [0.3, 36.7], [0, 0.32], MR);
            const bw = Math.max(2, (s.sx(1) - s.sx(0)) * 0.4);
            return (
              <>
                <Axes s={s} xt={[1, 6, 12, 18, 24, 30, 36]} yt={[0, 0.1, 0.2, 0.3]} yf={(v) => pct(v)} xl="Mes como cliente" yl="Se van ese mes" />
                {RIESGO_A.map((v, i) => (
                  <rect key={`a${i}`} x={s.sx(i + 1) - bw} y={s.sy(v)} width={bw} height={s.sy(0) - s.sy(v)} fill="var(--cyan)" />
                ))}
                {RIESGO_M.map((v, i) => (
                  <rect key={`m${i}`} x={s.sx(i + 1)} y={s.sy(v)} width={bw} height={s.sy(0) - s.sy(v)} fill="var(--coral)" opacity={0.75} />
                ))}
                <g fontSize={12} fontWeight={700}>
                  <text x={w - s.R - 4} y={s.T + 14} textAnchor="end" fill="var(--cyan)">
                    anual
                  </text>
                  <text x={w - s.R - 4} y={s.T + 30} textAnchor="end" fill="var(--coral)">
                    mensual
                  </text>
                </g>
              </>
            );
          }
          const cols = 20;
          const rows = 10;
          const T = 84;
          const B = 30;
          const cell = Math.min((w - 24) / cols, (h - T - B) / rows);
          const x0 = (w - cols * cell) / 2;
          return (
            <>
              {PERSONAS.map((p, i) => {
                const cx = x0 + (i % cols) * cell + cell / 2;
                const cy = T + Math.floor(i / cols) * cell + cell / 2;
                const llamado = e.llamados.has(i);
                return (
                  <g key={i}>
                    <circle cx={cx} cy={cy} r={cell * 0.32} fill={COLOR_TIPO[p.tipo]} />
                    {llamado && <circle cx={cx} cy={cy} r={cell * 0.44} fill="none" stroke="#0a0a0a" strokeWidth={1.6} />}
                  </g>
                );
              })}
              <text x={w / 2} y={h - 10} textAnchor="middle" fontSize={12} fill="var(--muted)">
                {modo === "nadie" ? "anillo negro = cliente llamado" : `${e.llamados.size} llamados (anillo negro)`}
              </text>
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}

/* ═══════════════════════ 11. Caso real: IBM Telco ═══════════════════════ */

const KMT: Record<Contrato, number[]> = {
  "Month-to-month": kmTelco("Month-to-month"),
  "One year": kmTelco("One year"),
  "Two year": kmTelco("Two year"),
};
const COLOR_CONTRATO: Record<Contrato, string> = { "Month-to-month": "var(--coral)", "One year": "#7c3aed", "Two year": "var(--cyan)" };
const MED_MM = KMT["Month-to-month"].findIndex((v) => v <= 0.5);
const RT = Object.fromEntries(CONTRATOS.map((c) => [c, resumenTelco(c)])) as Record<Contrato, ReturnType<typeof resumenTelco>>;
const TOTAL = CONTRATOS.reduce((a, c) => a + RT[c].n, 0);
const SE = CONTRATOS.reduce((a, c) => a + RT[c].se, 0);
const LR_T = logRankTelco("Month-to-month", "Two year");

export function EscenaTelco() {
  return (
    <Scene
      id="telco"
      eyebrow="Caso real · IBM Telco"
      title="7.043 clientes de una telefónica y el contrato que eligieron"
      steps={[
        <>
          <p>
            IBM publica un dataset de ejemplo muy usado, Telco Customer Churn: {fmt(TOTAL, 0)} clientes de una telefónica
            ficticia de California, con su antigüedad en meses y si se fueron en el último mes. Se fueron {fmt(SE, 0)} (
            {pct(SE / TOTAL, 1)}).
          </p>
          <p>
            Es una foto: quien sigue activo está censurado en su antigüedad. Las curvas de esta escena salen de esos datos,
            agrupados por tipo de contrato.
          </p>
        </>,
        <>
          <p>
            <span className="ac-try">Probá: mové el mes</span>
            <br />
            Al año sigue {pct(KMT["Month-to-month"][12])} de los clientes mes a mes, {pct(KMT["One year"][12])} de los de un
            año y {pct(KMT["Two year"][12])} de los de dos años. La caída del primer mes en el contrato mes a mes es enorme.
          </p>
        </>,
        <>
          <p>
            Las líneas punteadas son la cuenta ingenua: «del contrato mes a mes se fue {pct(RT["Month-to-month"].tasa)}», o
            sea, queda {pct(1 - RT["Month-to-month"].tasa)}. Pero muchos de esos clientes recién llegan y todavía no tuvieron
            tiempo de irse.
          </p>
          <p>
            La curva dice otra cosa: a los 72 meses sigue sólo {pct(KMT["Month-to-month"][72])}. La mitad se fue antes del mes{" "}
            {MED_MM}. <span className="ac-try">Desafío: poné el mes justo donde la curva coral cruza 50 %</span>
          </p>
        </>,
        <>
          <p>
            El log-rank entre mes a mes y dos años da χ² = {fmt(LR_T.chi, 0)}: la diferencia no es azar. Pero ojo con la
            conclusión «pasemos a todos a contratos largos»: el contrato no se sorteó. Quien firma por dos años ya era un
            cliente más estable.
          </p>
          <p>
            Para saber si ofrecer un contrato largo retiene, hay que probarlo: ofrecérselo a una mitad sorteada y comparar
            las curvas. Supervivencia para describir, un test para decidir.
          </p>
        </>,
      ]}
      graphic={(step) => <TelcoGraphic step={step} />}
    />
  );
}

function TelcoGraphic({ step }: { step: number }) {
  const [t, setT] = useStepOverride(step, step === 2 ? 72 : 12);
  const [done, mark] = useReto("mediana-telco");
  const mover = (v: number) => {
    setT(v);
    if (v === MED_MM) mark();
  };
  return (
    <Frame
      readout={
        step === 0 ? (
          <Readout label="IBM Telco Customer Churn" value={`${fmt(TOTAL, 0)} clientes`} sub={`${pct(SE / TOTAL, 1)} se fue en el último mes`} />
        ) : step === 3 ? (
          <Readout label="Log-rank: mes a mes vs dos años" value={`χ² = ${fmt(LR_T.chi, 0)}`} sub="p < 0,001 · pero el contrato no se sorteó" />
        ) : (
          <Readout label={`Siguen al mes ${t}`} value={CONTRATOS.map((c) => pct(KMT[c][t])).join(" · ")} sub="mes a mes · un año · dos años" />
        )
      }
      controls={
        step === 1 || step === 2 ? (
          <>
            <Range label="Mes" value={t} min={0} max={72} step={1} onChange={mover} format={(v) => fmt(v, 0)} />
            {step === 2 && <RetoBadge done={done}>la mediana del mes a mes</RetoBadge>}
          </>
        ) : undefined
      }
    >
      <Canvas label="Curvas de Kaplan-Meier de IBM Telco por tipo de contrato">
        {(w, h) => {
          const s = makeScale(w, h, [0, 72], [0, 1.05], MR);
          return (
            <>
              <Clip id="telco-clip" s={s} />
              <Axes s={s} xt={[0, 12, 24, 36, 48, 60, 72]} yt={[0, 0.25, 0.5, 0.75, 1]} yf={(v) => pct(v)} xl="Meses como cliente (tenure)" yl="Probabilidad de seguir" />
              <g clipPath="url(#telco-clip)">
                <Layer on={step === 2}>
                  {CONTRATOS.map((c) => (
                    <line key={c} x1={s.L} x2={w - s.R} y1={s.sy(1 - RT[c].tasa)} y2={s.sy(1 - RT[c].tasa)} stroke={COLOR_CONTRATO[c]} strokeDasharray="5 4" strokeWidth={1.6} />
                  ))}
                  <line x1={s.L} x2={w - s.R} y1={s.sy(0.5)} y2={s.sy(0.5)} stroke="rgba(10,10,15,.3)" />
                </Layer>
                {CONTRATOS.map((c) => (
                  <path key={c} d={escalon(s, KMT[c].map((S, m) => ({ t: m, S })), 72)} fill="none" stroke={COLOR_CONTRATO[c]} strokeWidth={2.6} />
                ))}
              </g>
              <g fontSize={12} fontWeight={700}>
                {CONTRATOS.map((c) => (
                  <text key={c} x={w - s.R - 4} y={s.sy(KMT[c][72]) - 8} textAnchor="end" fill={COLOR_CONTRATO[c]}>
                    {NOMBRE_CONTRATO[c]}
                  </text>
                ))}
              </g>
              <Layer on={step === 1 || step === 2}>
                <line x1={s.sx(t)} x2={s.sx(t)} y1={s.T} y2={h - s.B} stroke="#0a0a0a" strokeDasharray="3 3" />
                {CONTRATOS.map((c) => (
                  <circle key={c} cx={s.sx(t)} cy={s.sy(KMT[c][t])} r={5} fill="#fff" stroke={COLOR_CONTRATO[c]} strokeWidth={3} />
                ))}
              </Layer>
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}
