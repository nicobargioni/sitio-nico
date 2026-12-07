"use client";

import {
  Axes,
  Canvas,
  Frame,
  Handle,
  Layer,
  MR,
  Range,
  Readout,
  Scene,
  Term,
  clamp,
  fmt,
  makeScale,
  useStepOverride,
} from "@/app/academy/_kit";
import { Clip, GRIS, GRIS_CLARO, escalon, pct } from "./comun";
import {
  COMPRADORES,
  COX_PLANES,
  DOCE,
  KM_ANUAL,
  KM_MENSUAL,
  LR_PLANES,
  PLANES,
  Sen,
  kaplanMeier,
  mediana,
  resumenRFM,
  segmento,
  type Segmento,
} from "./math";

/* ═══════════════════════ 5. Kaplan-Meier paso a paso ═══════════════════════ */

const KM = kaplanMeier(DOCE);
const MED = mediana(KM) ?? 0;

export function EscenaKM() {
  return (
    <Scene
      id="kaplan-meier"
      eyebrow="De dónde sale · 1958"
      title="La curva de Kaplan y Meier, escalón por escalón"
      steps={[
        <>
          <span className="ac-year">1958</span>
          <p>
            Edward Kaplan y Paul Meier publican en el <em>Journal of the American Statistical Association</em> cómo
            estimar cuánto vive algo cuando parte de las observaciones están incompletas. Lo habían mandado como dos
            trabajos separados; el editor de la revista les pidió que los unieran. John Tukey, que había dirigido la tesis
            de los dos, fue quien los puso en contacto.
          </p>
          <p>
            Pensaban en pacientes y en lámparas que se queman. Tus suscriptores son lo mismo: la curva negra es la
            probabilidad de seguir siendo cliente después de cada mes.
          </p>
        </>,
        <>
          <p>
            La cuenta es una multiplicación. En cada mes en que alguien se va, mirás cuántos estaban todavía{" "}
            <Term k="en-riesgo">en riesgo</Term> (n) y cuántos se fueron (d), y la curva baja en esa proporción:
          </p>
          <div className="ac-eq">S(t) = ∏ ( 1 − dᵢ / nᵢ )   sobre los meses tᵢ ≤ t</div>
          <p>
            <span className="ac-try">Probá: avanzá mes por mes</span>
            <br />
            En el mes 2 se va Gabi: 1 de 12, S = 11/12 = 0,92.
          </p>
        </>,
        <>
          <p>
            Las marcas <span className="ac-c">+</span> son los censurados. En el mes 5 se va Ana y Lucho (5 meses, activo)
            sale de la cuenta sin hacer bajar la curva: sabemos que llegó hasta ahí, nada más.
          </p>
          <p>
            Por eso en el mes 8 hay 7 en riesgo y no 8, y cada escalón posterior es más grande: cada baja pesa más porque
            quedan menos.
          </p>
        </>,
        <>
          <p>
            La <Term k="vida-mediana">vida mediana</Term> se lee donde la curva cruza 50 %: mes {MED}. Después del mes 14 la
            curva queda plana porque nadie más se fue, y termina en el 22: más allá no hay datos y la curva no inventa.
          </p>
          <p>Con 12 clientes cada escalón es enorme. Con miles, la escalera se vuelve una curva suave.</p>
        </>,
      ]}
      graphic={(step) => <KMGraphic step={step} />}
    />
  );
}

function KMGraphic({ step }: { step: number }) {
  const [t, setT] = useStepOverride(step, step === 1 ? 2 : step === 2 ? 8 : 24);
  const S = Sen(KM, t);
  const ultimo = [...KM].reverse().find((p) => p.t <= t);
  const enRiesgo = DOCE.filter((v) => v.dur >= t).length;
  return (
    <Frame
      readout={
        step === 0 ? (
          <Readout label="12 suscriptores" value="7 bajas · 5 activos" sub="probabilidad de seguir, mes a mes" />
        ) : step === 3 ? (
          <Readout label="Vida mediana (Kaplan-Meier)" value={`${MED} meses`} sub="donde la curva cruza el 50 %" />
        ) : (
          <Readout
            label={`Mes ${t} · en riesgo ${enRiesgo}`}
            value={`S = ${fmt(S, 3)}`}
            sub={ultimo && ultimo.d > 0 ? `último escalón: mes ${ultimo.t}, ${ultimo.d} de ${ultimo.n} se fue` : "todavía nadie se fue"}
          />
        )
      }
      controls={step === 1 || step === 2 ? <Range label="Mes" value={t} min={0} max={24} step={1} onChange={setT} format={(v) => fmt(v, 0)} /> : undefined}
    >
      <Canvas label="Curva de Kaplan-Meier de los doce suscriptores">
        {(w, h) => {
          const s = makeScale(w, h, [0, 24], [0, 1.05], MR);
          const hasta = step === 0 || step === 3 ? 22 : Math.min(t, 22);
          return (
            <>
              <Axes s={s} xt={[0, 6, 12, 18, 24]} yt={[0, 0.25, 0.5, 0.75, 1]} yf={(v) => pct(v)} xl="Meses como cliente" yl="Probabilidad de seguir" />
              <Layer on={step === 3}>
                <line x1={s.L} x2={s.sx(MED)} y1={s.sy(0.5)} y2={s.sy(0.5)} stroke="var(--coral)" strokeDasharray="5 4" />
                <line x1={s.sx(MED)} x2={s.sx(MED)} y1={s.sy(0.5)} y2={h - s.B} stroke="var(--coral)" strokeDasharray="5 4" />
              </Layer>
              <path d={escalon(s, KM, 22)} fill="none" stroke="rgba(10,10,15,.14)" strokeWidth={2} />
              <path d={escalon(s, KM, hasta)} fill="none" stroke="#0a0a0a" strokeWidth={2.6} />
              <Layer on={step >= 2}>
                {DOCE.filter((v) => !v.seFue && v.dur <= hasta).map((v) => {
                  const x = s.sx(v.dur);
                  const y = s.sy(Sen(KM, v.dur));
                  return <path key={v.id} d={`M${x - 6},${y}L${x + 6},${y}M${x},${y - 6}L${x},${y + 6}`} stroke="var(--cyan)" strokeWidth={2.4} />;
                })}
              </Layer>
              <Layer on={step === 1 || step === 2}>
                <line x1={s.sx(t)} x2={s.sx(t)} y1={s.T} y2={h - s.B} stroke="var(--cyan)" strokeDasharray="3 3" />
                <circle cx={s.sx(t)} cy={s.sy(S)} r={6} fill="#fff" stroke="var(--cyan)" strokeWidth={3} />
              </Layer>
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}

/* ═══════════════════════ 6. Mensual vs anual ═══════════════════════ */

const MED_M = mediana(KM_MENSUAL);
const MED_A = mediana(KM_ANUAL);

export function EscenaGrupos() {
  return (
    <Scene
      id="planes"
      eyebrow="Comparar grupos"
      title="¿El plan anual retiene más que el mensual?"
      steps={[
        <>
          <p>
            Ofrecés dos planes. Las curvas son {PLANES.length / 2} clientes de cada uno, con altas repartidas en los últimos
            tres años (ilustrativos): <span className="ac-k">coral</span> el mensual, <span className="ac-c">cian</span> el
            anual.
          </p>
          <p>
            La anual tiene escalones grandes en los meses 12 y 24: es cuando vence el plan y cada cliente decide si renueva.
          </p>
        </>,
        <>
          <p>
            <span className="ac-try">Probá: mové el mes</span>
            <br />
            Al año sigue {pct(Sen(KM_MENSUAL, 12))} de los mensuales y {pct(Sen(KM_ANUAL, 12))} de los anuales. La mitad
            de los mensuales se fue al mes {MED_M}; la de los anuales, al {MED_A}.
          </p>
        </>,
        <>
          <p>
            ¿Puede ser azar? El <Term k="log-rank">test log-rank</Term> compara, mes a mes, las bajas que hubo en cada grupo
            con las que habría si los dos planes fueran iguales, y suma esas diferencias.
          </p>
          <p>
            Acá el plan mensual tuvo {LR_PLANES.O1} bajas contra {fmt(LR_PLANES.E1, 0)} esperadas: χ² = {fmt(LR_PLANES.chi, 1)},
            p &lt; 0,001. La franja entre las curvas no es casualidad.
          </p>
        </>,
        <>
          <span className="ac-year">1972</span>
          <p>
            David Cox publica una forma de hacer regresión con tiempos de supervivencia: el{" "}
            <Term k="modelo-de-cox">modelo de Cox</Term>. Cada variable multiplica el{" "}
            <Term k="riesgo-instantaneo">riesgo</Term> de irse en cualquier mes por un factor fijo.
          </p>
          <div className="ac-eq">riesgo(t | x) = riesgo₀(t) · e^(β·x)</div>
          <p>
            Para el plan mensual, e^β = {fmt(COX_PLANES.hr, 2)}: la <Term k="razon-de-riesgo">razón de riesgo</Term>. Un
            cliente mensual tiene, en promedio, {fmt(COX_PLANES.hr, 1)} veces el riesgo de irse que uno anual.
          </p>
        </>,
      ]}
      graphic={(step) => <GruposGraphic step={step} />}
    />
  );
}

function GruposGraphic({ step }: { step: number }) {
  const [t, setT] = useStepOverride(step, 12);
  const sm = Sen(KM_MENSUAL, t);
  const sa = Sen(KM_ANUAL, t);
  return (
    <Frame
      readout={
        step === 2 ? (
          <Readout label="Test log-rank" value={`χ² = ${fmt(LR_PLANES.chi, 1)}`} sub={`bajas del mensual: ${LR_PLANES.O1} vistas · ${fmt(LR_PLANES.E1, 0)} esperadas`} />
        ) : step === 3 ? (
          <Readout label="Modelo de Cox: mensual vs anual" value={`× ${fmt(COX_PLANES.hr, 2)}`} sub="riesgo de irse en cualquier mes" />
        ) : (
          <Readout label={`Siguen al mes ${t}`} value={`${pct(sm)} · ${pct(sa)}`} sub="mensual · anual" />
        )
      }
      controls={step === 1 ? <Range label="Mes" value={t} min={0} max={36} step={1} onChange={setT} format={(v) => fmt(v, 0)} /> : undefined}
    >
      <Canvas label="Curvas de supervivencia del plan mensual y del anual">
        {(w, h) => {
          const s = makeScale(w, h, [0, 36], [0, 1.05], MR);
          const pts = (km: typeof KM_MENSUAL) => {
            const out: [number, number][] = [];
            for (let m = 0; m <= 36; m += 0.25) out.push([m, Sen(km, m)]);
            return out;
          };
          const pm = pts(KM_MENSUAL);
          const pa = pts(KM_ANUAL);
          const franja = `M${pa.map(([x, y]) => `${s.sx(x)},${s.sy(y)}`).join("L")}L${[...pm]
            .reverse()
            .map(([x, y]) => `${s.sx(x)},${s.sy(y)}`)
            .join("L")}Z`;
          return (
            <>
              <Axes s={s} xt={[0, 6, 12, 18, 24, 30, 36]} yt={[0, 0.25, 0.5, 0.75, 1]} yf={(v) => pct(v)} xl="Meses como cliente" yl="Probabilidad de seguir" />
              <Layer on={step >= 2}>
                <path d={franja} fill="rgba(8,145,178,.12)" />
              </Layer>
              <path d={escalon(s, KM_MENSUAL, 36)} fill="none" stroke="var(--coral)" strokeWidth={2.6} />
              <path d={escalon(s, KM_ANUAL, 36)} fill="none" stroke="var(--cyan)" strokeWidth={2.6} />
              <g fontSize={12} fontWeight={700}>
                <text x={s.sx(30)} y={s.sy(Sen(KM_MENSUAL, 30)) - 8} fill="var(--coral)" textAnchor="middle">
                  mensual
                </text>
                <text x={s.sx(30)} y={s.sy(Sen(KM_ANUAL, 30)) - 8} fill="var(--cyan)" textAnchor="middle">
                  anual
                </text>
              </g>
              <Layer on={step <= 1}>
                <line x1={s.sx(t)} x2={s.sx(t)} y1={s.T} y2={h - s.B} stroke="#0a0a0a" strokeDasharray="3 3" />
                <circle cx={s.sx(t)} cy={s.sy(sm)} r={5.5} fill="#fff" stroke="var(--coral)" strokeWidth={3} />
                <circle cx={s.sx(t)} cy={s.sy(sa)} r={5.5} fill="#fff" stroke="var(--cyan)" strokeWidth={3} />
              </Layer>
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}

/* ═══════════════════════ 7. RFM ═══════════════════════ */

const COLOR_SEG: Record<Segmento, string> = {
  Campeones: "var(--cyan)",
  "Nuevos o prometedores": "#67c6d9",
  "En riesgo": "var(--coral)",
  Dormidos: GRIS_CLARO,
};

export function EscenaRFM() {
  return (
    <Scene
      id="rfm"
      eyebrow="Sin contrato"
      title="RFM: cuándo compró, cuántas veces y cuánto"
      steps={[
        <>
          <p>
            Ahora una tienda online sin suscripción. Acá nadie se da de baja: la gente deja de comprar y listo. Lo que sí
            ves es la historia de compras de cada uno.
          </p>
          <p>
            Cada punto es un cliente (ilustrativo): a la izquierda los que compraron hace poco, arriba los que compran
            seguido, y el tamaño es cuánto gastaron. Son las tres letras de <Term k="rfm">RFM</Term>:{" "}
            <Term k="recencia">recencia</Term>, frecuencia y monto.
          </p>
        </>,
        <>
          <p>
            <span className="ac-try">Probá: arrastrá los dos cortes</span>
            <br />
            La línea vertical separa «compró hace poco» de «hace mucho»; la horizontal, «compra seguido» de «compró una o dos
            veces». Mirá cómo cambia el segmento en riesgo.
          </p>
        </>,
        <>
          <p>Los cuatro cuadrantes piden cosas distintas:</p>
          <p>
            <span className="ac-c">Campeones</span>: cuidarlos y pedirles reseñas. <strong>Nuevos</strong>: lograr la
            segunda compra. <span className="ac-k">En riesgo</span>: compraban seguido y dejaron de venir; es a quién llamar
            primero. <strong>Dormidos</strong>: una campaña barata o dejarlos ir.
          </p>
        </>,
        <>
          <p>
            RFM es una regla: no aprende nada y no predice. Lo habitual es puntuar cada letra del 1 al 5 por
            quintiles y combinar. Es la mejor primera <Term k="segmentacion">segmentación</Term> porque cualquiera la entiende
            y se arma con una planilla.
          </p>
          <p>Lo que no responde es cuánto vale cada cliente de acá en adelante. Para eso, el valor de vida.</p>
        </>,
      ]}
      graphic={(step) => <RFMGraphic step={step} />}
    />
  );
}

function RFMGraphic({ step }: { step: number }) {
  const [rec, setRec] = useStepOverride(step, 90);
  const [frec, setFrec] = useStepOverride(step, 5);
  const res = resumenRFM(rec, frec);
  const riesgo = res.find((r) => r.seg === "En riesgo");
  const segs = step >= 1;
  return (
    <Frame
      readout={
        segs && riesgo ? (
          <Readout label={`En riesgo: más de ${rec} días sin comprar y ${frec}+ compras`} value={`${riesgo.n} clientes`} sub={`${pct(riesgo.monto)} de la facturación del año`} />
        ) : (
          <Readout label="Clientes de la tienda" value={`${COMPRADORES.length}`} sub="tamaño = cuánto gastaron" />
        )
      }
    >
      <Canvas label="Clientes según días desde su última compra y cantidad de compras, con los cortes de RFM">
        {(w, h) => {
          const s = makeScale(w, h, [0, 370], [0, 25], MR);
          return (
            <>
              <Clip id="rfm-clip" s={s} />
              <Axes s={s} xt={[0, 90, 180, 270, 360]} yt={[0, 5, 10, 15, 20, 25]} xl="Días desde la última compra (recencia)" yl="Compras en el año" />
              <g clipPath="url(#rfm-clip)">
                {COMPRADORES.map((c, i) => (
                  <circle
                    key={i}
                    cx={s.sx(c.rec)}
                    cy={s.sy(c.frec)}
                    r={2 + Math.sqrt(c.monto) / 4}
                    fill={segs ? COLOR_SEG[segmento(c, rec, frec)] : GRIS}
                    fillOpacity={0.7}
                    stroke="#fff"
                    strokeWidth={1}
                  />
                ))}
              </g>
              <Layer on={step >= 2}>
                <g fontSize={12} fontWeight={700}>
                  <text x={s.L + 6} y={s.T + 14} fill="var(--cyan)">
                    Campeones
                  </text>
                  <text x={s.L + 6} y={h - s.B - 8} fill="#2a8ea3">
                    Nuevos
                  </text>
                  <text x={w - s.R - 6} y={s.T + 14} textAnchor="end" fill="var(--coral)">
                    En riesgo
                  </text>
                  <text x={w - s.R - 6} y={h - s.B - 8} textAnchor="end" fill={GRIS}>
                    Dormidos
                  </text>
                </g>
              </Layer>
              <Layer on={segs} interactive>
                <line x1={s.sx(rec)} x2={s.sx(rec)} y1={s.T} y2={h - s.B} stroke="#0a0a0a" strokeWidth={1.8} />
                <line x1={s.L} x2={w - s.R} y1={s.sy(frec - 0.5)} y2={s.sy(frec - 0.5)} stroke="#0a0a0a" strokeWidth={1.8} />
                <Handle cx={s.sx(rec)} cy={s.sy(22)} pulse={step === 1} label="Corte de recencia" onDrag={(px) => setRec(Math.round(clamp(s.ix(px), 20, 340) / 5) * 5)} />
                <Handle cx={s.sx(300)} cy={s.sy(frec - 0.5)} pulse={step === 1} color="var(--coral)" label="Corte de frecuencia" onDrag={(_, py) => setFrec(Math.round(clamp(s.iy(py) + 0.5, 2, 20)))} />
              </Layer>
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}
