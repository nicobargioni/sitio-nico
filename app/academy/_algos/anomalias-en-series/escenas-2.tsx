"use client";

import { useEffect } from "react";
import { Axes, Btn, Canvas, Frame, Handle, Layer, MR, Range, Readout, RetoBadge, Scene, Term, clamp, fmt, makeScale, useReto, useStepOverride } from "@/app/academy/_kit";
import { MED_START } from "../_series-comun/datos";
import { banda, EjesFecha, linea, Recorte } from "../_series-comun/graf";
import { fechaCorta } from "../_series-comun/math";
import { diaTxt, Leyenda, Puntos, YD_MED, YL_MED, YT_MED } from "./comun";
import { ANOM, ANOM_SET, DET, DET_FER, FERIADOS, MED_Y, N, PICO, conPico, detectar, esFeriado, medir } from "./math";

const pc = (v: number) => `${fmt(100 * v, 0)} %`;

/* ═══════════════════════ 5. Dos errores que se pelean ═══════════════════════ */

const UMBRALES = Array.from({ length: 56 }, (_, k) => 1.5 + k * 0.1);
const CURVA = UMBRALES.map((u) => medir(DET.z, u));
const M3 = medir(DET.z, 3);
const M5 = medir(DET.z, 5);

export function EscenaUmbral() {
  return (
    <Scene
      id="umbral"
      eyebrow="Laboratorio"
      title="Dos errores que se pelean"
      steps={[
        <>
          <p>
            Toda alarma se equivoca de dos maneras. La <Term k="falso-positivo">falsa alarma</Term> suena sin que pase
            nada. La <Term k="alerta-perdida">alerta perdida</Term> se queda callada mientras algo se rompe.
          </p>
          <p>
            Con umbral 3, la alarma atrapa {M3.tp} de las {ANOM.length} anomalías y suena {M3.fp} veces de más. Abajo ves las dos
            cuentas para cada umbral posible: la línea <span className="ac-c">cian</span> son las reales atrapadas y la{" "}
            <span className="ac-k">coral</span>, las falsas.
          </p>
        </>,
        <>
          <p>
            <span className="ac-try">Probá: subí el umbral hasta 5</span>
            <br />
            Las falsas alarmas bajan a {M5.fp}, pero se te escapan {M5.perdidas} anomalías reales. No hay umbral que gane en las
            dos cuentas a la vez.
          </p>
        </>,
        <>
          <p>
            Para comparar umbrales se usan dos proporciones. La <Term k="precision">precision</Term>: de lo que avisaste,
            cuánto era real. El <Term k="recall">recall</Term>: de lo real, cuánto avisaste.
          </p>
          <div className="ac-eq">precision = reales avisadas / alarmas</div>
          <div className="ac-eq">recall = reales avisadas / reales</div>
          <p>
            El umbral lo elige el costo de cada error en tu equipo. Si perder un día de medición rota te arruina el informe
            del mes, bajalo. Si cada aviso despierta a alguien un domingo, subilo.
          </p>
        </>,
      ]}
      graphic={(step) => <UmbralGraphic step={step} />}
    />
  );
}

function UmbralGraphic({ step }: { step: number }) {
  const [u, setU] = useStepOverride(step, 3);
  const m = medir(DET.z, u);
  const al = new Set(m.al);
  const maxF = Math.max(...CURVA.map((c) => c.fp), ANOM.length);
  return (
    <Frame
      readout={
        step < 2 ? (
          <Readout label={`Umbral |z| > ${fmt(u, 1)}`} value={`${m.tp} de ${ANOM.length} reales`} sub={`${m.fp} falsas alarmas · ${m.perdidas} perdidas`} />
        ) : (
          <Readout label="Precision · recall" value={`${pc(m.precision)} · ${pc(m.recall)}`} sub={`${fmt(m.porMes, 1)} alarmas por mes`} />
        )
      }
      controls={<Range label="umbral z" value={u} min={1.5} max={7} step={0.1} onChange={setU} format={(v) => fmt(v, 1)} />}
    >
      <Canvas label="Arriba la serie con las alarmas; abajo cuántas reales y cuántas falsas da cada umbral">
        {(w, h) => {
          const split = Math.round(h * 0.56);
          const s = makeScale(w, h, [-1, N], YD_MED, { L: 52, R: 14, T: 76, B: h - split + 22 });
          const c = makeScale(w, h, [1.5, 7], [0, maxF + 1], { L: 52, R: 14, T: split + 10, B: 34 });
          const pts = (f: (k: number) => number) => UMBRALES.map((x, k) => `${k ? "L" : "M"}${c.sx(x).toFixed(1)},${c.sy(f(k)).toFixed(1)}`).join("");
          return (
            <>
              <Recorte id="umb-clip" s={s} />
              <EjesFecha s={s} start={MED_START} yt={YT_MED} />
              <Axes s={c} xt={[2, 3, 4, 5, 6, 7]} yt={[0, 3, 6, 9, 12].filter((v) => v <= maxF + 1)} xf={(v) => fmt(v, 0)} xl="umbral z" />
              <g clipPath="url(#umb-clip)">
                <path d={linea(s, MED_Y)} fill="none" stroke="rgba(10,10,15,.22)" strokeWidth={1} />
                <Puntos s={s} y={MED_Y} r={2} alarmas={al} anillos={ANOM_SET} />
              </g>
              <path d={pts((k) => CURVA[k].tp)} fill="none" stroke="var(--cyan)" strokeWidth={2.4} />
              <path d={pts((k) => CURVA[k].fp)} fill="none" stroke="var(--coral)" strokeWidth={2.4} />
              <line x1={c.sx(u)} x2={c.sx(u)} y1={c.T} y2={h - c.B} stroke="#0a0a0a" strokeWidth={1.5} strokeDasharray="4 3" />
              <circle cx={c.sx(u)} cy={c.sy(m.tp)} r={5} fill="var(--cyan)" stroke="#fff" strokeWidth={1.5} />
              <circle cx={c.sx(u)} cy={c.sy(m.fp)} r={5} fill="var(--coral)" stroke="#fff" strokeWidth={1.5} />
              <text x={w - c.R - 4} y={c.T + 10} textAnchor="end" fontSize={11.5} fill="var(--cyan)" fontWeight={600}>
                reales atrapadas
              </text>
              <text x={w - c.R - 4} y={c.T + 26} textAnchor="end" fontSize={11.5} fill="var(--coral)" fontWeight={600}>
                falsas alarmas
              </text>
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}

/* ═══════════════════════ 6. STL y la mediana: no dejar que un día arrastre todo ═══════════════════════ */

function contar(f: number, robusto: boolean) {
  const y = conPico(f);
  const d = detectar(y, { robusto });
  const al = medir(d.z, 3).al.filter((i) => i !== PICO);
  const reales = al.filter((i) => ANOM_SET.has(i)).length;
  return { y, d, al, reales };
}
const PROM1 = contar(1, false);
const PROM4 = contar(4, false);
const ROB4 = contar(4, true);

export function EscenaRobusta() {
  return (
    <Scene
      id="robusta"
      eyebrow="De dónde sale · 1990"
      title="Que un día loco no arrastre a los demás"
      steps={[
        <>
          <span className="ac-year">1990</span>
          <p>
            Robert B. Cleveland, William S. Cleveland, Jean McRae e Irma Terpenning publicaron en el <em>Journal of
            Official Statistics</em> un método para partir una serie en tendencia, estacionalidad y resto: <Term k="stl">STL</Term>.
          </p>
          <p>
            Lo arma con <Term k="loess">loess</Term>, curvas hechas de rectas chiquitas, y trae una versión{" "}
            <Term k="robusto">robusta</Term>: después de una pasada, les baja el peso a los días que quedaron muy lejos y
            vuelve a calcular. La idea de fondo es la misma que la mediana de esta lección.
          </p>
        </>,
        <>
          <p>
            ¿Por qué importa? Mirá qué pasa si calculás lo esperado con el promedio y el ruido con el desvío estándar.
          </p>
          <p>
            <span className="ac-try">Probá: arrastrá hacia arriba el viernes 3 de octubre</span>
            <br />
            Con «Promedio y desvío», cuanto más alto el pico, más se ensancha la banda y menos anomalías reales atrapa.
          </p>
        </>,
        <>
          <p>
            Pasan dos cosas. El pico infla el desvío, la banda se ensancha y las demás anomalías quedan adentro: es el{" "}
            <Term k="enmascaramiento">enmascaramiento</Term>. Con el pico al cuádruple atrapa {PROM4.reales} de {ANOM.length}; sin pico
            atrapaba {PROM1.reales}, porque las mismas anomalías ya inflaban el desvío.
          </p>
          <p>
            Y el pico entra en el promedio de los tres viernes siguientes, que pasan a parecer bajos: es el{" "}
            <Term k="eco">eco</Term>. Tocá «Mediana y MAD»: con el mismo pico atrapa {ROB4.reales} de {ANOM.length}.
          </p>
        </>,
        <>
          <span className="ac-year">enero de 2015</span>
          <p>
            Twitter publicó como código abierto su detector, AnomalyDetection, basado en el método{" "}
            <Term k="seasonal-hybrid-esd">Seasonal Hybrid ESD</Term> que Owen Vallis, Jordan Hochenbaum y Arun Kejariwal
            presentaron en 2014. Saca la estacionalidad y mide el resto con mediana y MAD, por la misma razón que viste acá.
          </p>
          <p>
            El 1,4826 de la fórmula tiene una razón: hace que la MAD coincida con el desvío estándar cuando el ruido tiene
            forma de <Term k="distribucion-normal">campana</Term>. Frank Hampel defendió el uso de la MAD en 1974.
          </p>
        </>,
      ]}
      graphic={(step) => <RobustaGraphic step={step} />}
    />
  );
}

function RobustaGraphic({ step }: { step: number }) {
  const [f, setF] = useStepOverride(step, step >= 2 ? 4 : 1);
  const [rob, setRob] = useStepOverride(step, step === 0 || step === 3);
  const robusto = rob;
  const { y, d, al, reales } = contar(f, robusto);
  const lo = d.esp.map((e) => e * Math.exp(d.centro - 3 * d.escala));
  const hi = d.esp.map((e) => e * Math.exp(d.centro + 3 * d.escala));
  return (
    <Frame
      readout={<Readout label={robusto ? "Mediana y MAD" : "Promedio y desvío"} value={`${reales} de ${ANOM.length} reales`} sub={`ruido típico medido: ${fmt(100 * d.escala, 1)} %`} />}
      controls={
        step >= 1 ? (
          <>
            <Btn active={!robusto} onClick={() => setRob(false)}>
              Promedio y desvío
            </Btn>
            <Btn active={robusto} onClick={() => setRob(true)}>
              Mediana y MAD
            </Btn>
            <span className="ac-note">pico ×{fmt(f, 1)}</span>
          </>
        ) : undefined
      }
    >
      <Canvas label="Serie con un pico que el lector agranda y la banda de alarma">
        {(w, h) => {
          const yMax = Math.max(YD_MED[1], y[PICO] * 1.08);
          const s = makeScale(w, h, [-1, N], [YD_MED[0], yMax], MR);
          const base = MED_Y[PICO];
          return (
            <>
              <Recorte id="rob-clip" s={s} />
              <EjesFecha s={s} start={MED_START} yt={yMax > 300 ? [100, 200, 300, 400, 500].filter((v) => v < yMax) : YT_MED} yl={YL_MED} />
              <g clipPath="url(#rob-clip)">
                <path d={banda(s, lo, hi)} fill="rgba(8,145,178,.14)" />
                <path d={linea(s, d.esp)} fill="none" stroke="var(--cyan)" strokeWidth={1.3} />
                <path d={linea(s, y)} fill="none" stroke="rgba(10,10,15,.22)" strokeWidth={1} />
                <Puntos s={s} y={y} r={2} alarmas={new Set(al)} anillos={ANOM_SET} />
                {[1, 2, 3].map((k) => (
                  <circle key={k} cx={s.sx(PICO + 7 * k)} cy={s.sy(d.esp[PICO + 7 * k])} r={4} fill="none" stroke="var(--coral)" strokeWidth={1.6} strokeDasharray="2 2" />
                ))}
              </g>
              <Layer on={step >= 1} interactive>
                <Handle
                  cx={s.sx(PICO)}
                  cy={s.sy(y[PICO])}
                  color="var(--coral)"
                  pulse={step === 1}
                  label="Altura del pico del viernes 3 de octubre"
                  onDrag={(_, py) => setF(clamp(s.iy(py) / base, 1, 4.5))}
                />
              </Layer>
              <Leyenda
                s={s}
                items={[
                  { color: "var(--coral)", txt: "alarma" },
                  { color: "var(--cyan)", txt: "anomalía real", anillo: true },
                ]}
              />
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}

/* ═══════════════════════ 7. Feriados ═══════════════════════ */

const XF: [number, number] = [100, 176];
const FER_IDX = Object.keys(FERIADOS).map(Number);
const SIN = medir(DET.z, 3);
const SIN_FER = SIN.al.filter((i) => esFeriado(i)).length;
const ECOS = SIN.al.filter((i) => !esFeriado(i) && !ANOM_SET.has(i));
const CON = medir(DET_FER.z, 3, esFeriado);

export function EscenaFeriados() {
  const [done, mark] = useReto("feriados-cero");
  return (
    <Scene
      id="feriados"
      eyebrow="Lo que el calendario ya sabía"
      title="El 25 de diciembre no es un incidente"
      steps={[
        <>
          <p>
            Volvé a las falsas alarmas del umbral 3: de las {SIN.fp}, {SIN_FER} son <Term k="feriado">feriados</Term>. Un
            jueves 25 de diciembre se lee como un domingo, y el detector, que compara contra jueves normales, grita.
          </p>
          <p>Las etiquetas grises marcan cada feriado de la ventana.</p>
        </>,
        <>
          <p>
            Las otras {ECOS.length} son más traicioneras: el {ECOS.map((i) => diaTxt(i)).join(" y el ")}. Para esos jueves, lo esperado
            sale de la mediana de tres jueves, y dos de ellos fueron Navidad y Año Nuevo.
          </p>
          <p>La mediana aguanta un día raro entre tres, pero no dos. El feriado deja eco.</p>
        </>,
        <>
          <p>
            La solución es contarle al modelo el calendario: los feriados no se avisan y no cuentan como referencia para los
            días siguientes. Prophet, la librería que Facebook liberó en 2017, trae para eso una lista de feriados por país.
          </p>
          <p>
            <span className="ac-try">Probá: tocá «Conoce los feriados» y mové el umbral</span>
            <br />
            Con umbral 3 atrapa {CON.tp} de {ANOM.length} con {CON.fp} falsas alarmas.
          </p>
        </>,
      ]}
      graphic={(step) => <FeriadosGraphic step={step} done={done} mark={mark} />}
    />
  );
}

function FeriadosGraphic({ step, done, mark }: { step: number; done: boolean; mark: () => void }) {
  const [conoce, setConoce] = useStepOverride(step, false);
  const [u, setU] = useStepOverride(step, 3);
  const det = conoce ? DET_FER : DET;
  const m = medir(det.z, u, conoce ? esFeriado : undefined);
  const logrado = conoce && m.tp === ANOM.length && m.fp === 0;
  useEffect(() => {
    if (logrado && !done) mark();
  }, [logrado, done, mark]);
  const al = new Set(m.al);
  const lo = det.esp.map((e) => e * Math.exp(det.centro - u * det.escala));
  const hi = det.esp.map((e) => e * Math.exp(det.centro + u * det.escala));
  return (
    <Frame
      readout={<Readout label={conoce ? "El modelo conoce los feriados" : "El modelo no sabe de feriados"} value={`${m.tp} de ${ANOM.length} reales`} sub={`${m.fp} falsas alarmas en los seis meses`} />}
      controls={
        step >= 2 ? (
          <>
            <Btn active={!conoce} onClick={() => setConoce(false)}>
              No sabe
            </Btn>
            <Btn active={conoce} onClick={() => setConoce(true)}>
              Conoce los feriados
            </Btn>
            <Range label="umbral" value={u} min={2} max={6} step={0.1} onChange={setU} format={(v) => fmt(v, 1)} />
            <RetoBadge done={done}>6 de 6 sin falsas</RetoBadge>
          </>
        ) : undefined
      }
    >
      <Canvas label="Diez semanas de fin de año con feriados y la banda de alarma">
        {(w, h) => {
          const s = makeScale(w, h, [XF[0], XF[1]], YD_MED, MR);
          const xt = [106, 120, 134, 148, 162];
          return (
            <>
              <Recorte id="fer-clip" s={s} />
              <Axes s={s} xt={xt} yt={YT_MED} xf={(i) => fechaCorta(MED_START, i)} yl={YL_MED} />
              <g clipPath="url(#fer-clip)">
                <path d={banda(s, lo, hi)} fill="rgba(8,145,178,.14)" />
                <path d={linea(s, det.esp)} fill="none" stroke="var(--cyan)" strokeWidth={1.4} />
                <path d={linea(s, MED_Y)} fill="none" stroke="rgba(10,10,15,.25)" strokeWidth={1.1} />
                <Puntos s={s} y={MED_Y} r={3} alarmas={al} anillos={ANOM_SET} desde={XF[0]} hasta={XF[1]} />
                {FER_IDX.filter((i) => i >= XF[0] && i <= XF[1]).map((i) => (
                  <g key={i}>
                    <line x1={s.sx(i)} x2={s.sx(i)} y1={s.sy(MED_Y[i]) + 8} y2={s.sy(MED_Y[i]) + 26} stroke="var(--muted)" strokeWidth={1} />
                    <text x={s.sx(i)} y={s.sy(MED_Y[i]) + 38} textAnchor="middle" fontSize={11} fill="var(--muted)">
                      {fechaCorta(MED_START, i)}
                    </text>
                  </g>
                ))}
                <Layer on={step === 1}>
                  {ECOS.map((i) => (
                    <g key={i}>
                      {[1, 2, 3].map((k) => (
                        <line key={k} x1={s.sx(i)} x2={s.sx(i - 7 * k)} y1={s.sy(MED_Y[i])} y2={s.sy(MED_Y[i - 7 * k])} stroke="var(--coral)" strokeWidth={1.2} strokeDasharray="3 3" />
                      ))}
                    </g>
                  ))}
                </Layer>
              </g>
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}
