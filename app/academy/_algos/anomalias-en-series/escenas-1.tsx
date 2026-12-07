"use client";

import { useState } from "react";
import { Axes, Btn, Canvas, Frame, Handle, Layer, MR, Range, Readout, Scene, Term, clamp, fmt, makeScale, useStepOverride } from "@/app/academy/_kit";
import { MED_START } from "../_series-comun/datos";
import { banda, EjesFecha, linea, Recorte } from "../_series-comun/graf";
import { fechaCorta } from "../_series-comun/math";
import { diaTxt, Leyenda, milesTxt, pctTxt, Puntos, YD_MED, YL_MED, YT_MED } from "./comun";
import { ANOM, ANOM_SET, DET, ING_M, ING_SD, MED_Y, N, VENT, VENT_ANOM, VENT_Y, alarmas, esFeriado, esFinde, medir, FERIADOS } from "./math";

const ANILLOS = ANOM_SET;
const DROP = MED_Y[125] / MED_Y[123] - 1;
const XT_VENT = [70, 84, 98, 112];

/* ═══════════════════════ 1. ¿Esta caída es normal? ═══════════════════════ */

export function EscenaIntro() {
  return (
    <Scene
      id="caida"
      eyebrow="Empecemos por vos"
      title="¿Esta caída es normal?"
      steps={[
        <>
          <p>
            Es lunes a la mañana. Abrís <Term k="search-console">Search Console</Term> del medio donde trabajás y ves
            que el domingo entraron {milesTxt(MED_Y[125])} visitas desde Google, un {fmt(Math.abs(100 * DROP), 0)} % menos que el
            viernes.
          </p>
          <p>
            ¿Escribís al equipo para avisar que algo se rompió, o seguís con tu café? Cada punto del gráfico es un día de
            las últimas ocho semanas. Los datos son ilustrativos.
          </p>
        </>,
        <>
          <p>
            La primera idea de casi todos es una alarma fija: «avisame si las visitas bajan de tanto o suben de tanto».
          </p>
          <p>
            <span className="ac-try">Probá: arrastrá las dos líneas coral</span>
            <br />
            Los días que quedan afuera se pintan de coral: son los que dispararían tu alarma. Arriba ves cuántos son.
          </p>
        </>,
        <>
          <p>
            Ahora te muestro lo que no sabías: en estas ocho semanas pasaron {VENT_ANOM.length} cosas raras de verdad, con anillo{" "}
            <span className="ac-c">cian</span>. Un pico por las elecciones, el sitio caído tres horas un domingo y un video
            viral otro domingo.
          </p>
          <p>
            Fijate el del domingo 30 de noviembre: con el pico, quedó a la altura de un martes cualquiera. Ninguna línea
            fija lo puede atrapar sin sonar todos los fines de semana.
          </p>
        </>,
        <>
          <p>
            El problema es la pregunta. «¿Es mucho o poco?» no tiene respuesta. «¿Es mucho o poco <strong>para un
            domingo</strong>?» sí la tiene.
          </p>
          <p>
            La línea punteada es lo que cabía esperar para cada día, mirando el mismo día de las semanas anteriores. Esta
            lección se trata de medir la distancia a esa línea y decidir cuándo preocuparse.
          </p>
        </>,
      ]}
      graphic={(step) => <IntroGraphic step={step} />}
    />
  );
}

function IntroGraphic({ step }: { step: number }) {
  const [lim, setLim] = useState<[number, number]>([84, 172]);
  const fuera = new Set<number>();
  VENT_Y.forEach((v, k) => {
    if (v < lim[0] || v > lim[1]) fuera.add(VENT[0] + k);
  });
  const finde = [...fuera].filter((i) => esFinde(i) || esFeriado(i)).length;
  const reales = [...fuera].filter((i) => ANOM_SET.has(i)).length;
  const showLim = step >= 1 && step <= 2;
  return (
    <Frame
      readout={
        step === 0 ? (
          <Readout label="Domingo 7 de diciembre" value={milesTxt(MED_Y[125])} sub={`${pctTxt(DROP)} contra el viernes`} />
        ) : step <= 2 ? (
          <Readout
            label="Tu alarma sonaría"
            value={`${fuera.size} días de ${VENT_Y.length}`}
            sub={step === 2 ? `atrapó ${reales} de ${VENT_ANOM.length} reales · ${fuera.size - reales} de más` : `${finde} son fines de semana o feriado`}
          />
        ) : (
          <Readout label="Lo esperable para cada día" value="línea punteada" sub="mediana del mismo día, 3 semanas atrás" />
        )
      }
    >
      <Canvas label="Visitas diarias desde Google durante ocho semanas, con dos líneas de alarma">
        {(w, h) => {
          const s = makeScale(w, h, [VENT[0] - 0.8, VENT[1] + 0.8], YD_MED, MR);
          return (
            <>
              <Axes s={s} xt={XT_VENT} yt={YT_MED} xf={(i) => fechaCorta(MED_START, i)} yl={YL_MED} />
              <path d={linea(s, VENT_Y, VENT[0])} fill="none" stroke="rgba(10,10,15,.28)" strokeWidth={1.4} />
              <Layer on={step >= 3}>
                <path d={linea(s, DET.esp.slice(VENT[0], VENT[1] + 1), VENT[0])} fill="none" stroke="var(--cyan)" strokeWidth={2} strokeDasharray="5 4" />
              </Layer>
              <Layer on={step >= 2}>
                {Object.keys(FERIADOS)
                  .map(Number)
                  .filter((i) => i >= VENT[0] && i <= VENT[1])
                  .map((i) => (
                    <text key={i} x={s.sx(i)} y={s.sy(MED_Y[i]) + 20} textAnchor="middle" fontSize={11} fill="var(--muted)">
                      feriado
                    </text>
                  ))}
              </Layer>
              <Puntos s={s} y={VENT_Y} x0={VENT[0]} r={3.2} alarmas={showLim ? fuera : undefined} anillos={step >= 2 ? ANILLOS : undefined} />
              <Layer on={showLim} interactive={step === 1}>
                {[0, 1].map((k) => (
                  <g key={k}>
                    <line x1={s.L} x2={w - s.R} y1={s.sy(lim[k])} y2={s.sy(lim[k])} stroke="var(--coral)" strokeWidth={2} strokeDasharray="6 4" />
                    {step === 1 && (
                      <Handle
                        cx={s.L + (w - s.L - s.R) * (k ? 0.18 : 0.82)}
                        cy={s.sy(lim[k])}
                        color="var(--coral)"
                        pulse
                        label={k ? "Límite superior de la alarma" : "Límite inferior de la alarma"}
                        onDrag={(_, py) => {
                          const v = clamp(s.iy(py), YD_MED[0] + 2, YD_MED[1] - 2);
                          setLim((o) => (k ? [o[0], Math.max(v, o[0] + 5)] : [Math.min(v, o[1] - 5), o[1]]));
                        }}
                      />
                    )}
                  </g>
                ))}
              </Layer>
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}

/* ═══════════════════════ 3. Un domingo bajo no es una anomalía ═══════════════════════ */

const ESP3 = medir(DET.z, 3);
const ESP_LO = DET.esp.map((e) => e * Math.exp(DET.centro - 3 * DET.escala));
const ESP_HI = DET.esp.map((e) => e * Math.exp(DET.centro + 3 * DET.escala));

function contarIngenua(k: number) {
  const al = MED_Y.map((v, i) => (Math.abs(v - ING_M) > k * ING_SD ? i : -1)).filter((i) => i >= 0);
  const reales = al.filter((i) => ANOM_SET.has(i)).length;
  return { al, reales, falsas: al.length - reales, finde: al.filter((i) => !ANOM_SET.has(i) && (esFinde(i) || esFeriado(i))).length };
}
const ING2 = contarIngenua(2);
const ING1 = contarIngenua(1.2);

export function EscenaDomingo() {
  return (
    <Scene
      id="domingo"
      eyebrow="El primer error"
      title="Un domingo bajo no es una anomalía"
      steps={[
        <>
          <p>
            Ahora mirás los seis meses completos. Una <Term k="anomalia">anomalía</Term> es un valor que se aleja de lo
            que esperabas para ese momento más de lo que explica el ruido de todos los días.
          </p>
          <p>
            La receta de manual dice: calculá el promedio de toda la <Term k="serie-temporal">serie</Term> y avisá lo que
            se aleje más de 2 <Term k="desvio-estandar">desvíos estándar</Term>. Es la banda gris. Atrapa {ING2.reales} de las {ANOM.length}{" "}
            anomalías reales (anillos cian), entre ellas una nota que explotó en <Term k="discover">Discover</Term> el 27 de
            agosto.
          </p>
        </>,
        <>
          <p>
            La banda es ancha porque adentro conviven los martes altos y los domingos bajos. Para atrapar las que se le
            escapan, la tentación es angostarla.
          </p>
          <p>
            <span className="ac-try">Probá: bajá k hasta 1,2</span>
            <br />
            Suenan {ING1.al.length} alarmas, {ING1.finde} de ellas fines de semana o feriados sin nada raro, y seguís atrapando{" "}
            {ING1.reales}. Las que faltan quedaron cerca del promedio: un miércoles hundido y un domingo inflado parecen días
            comunes.
          </p>
        </>,
        <>
          <p>
            La serie tiene <Term k="estacionalidad">estacionalidad</Term> semanal: los fines de semana se leen menos
            noticias, todas las semanas. Ese es el ritmo del sitio y no hay nada que avisar.
          </p>
          <p>
            <span className="ac-try">Probá: tocá «Contra lo esperado»</span>
            <br />
            La banda pasa a seguir el zigzag de la semana. Atrapa las {ESP3.tp} reales con {ESP3.fp} falsas alarmas, casi
            todas feriados. Ya vamos a llegar a ellos.
          </p>
        </>,
      ]}
      graphic={(step) => <DomingoGraphic step={step} />}
    />
  );
}

function DomingoGraphic({ step }: { step: number }) {
  const [k, setK] = useStepOverride(step, step === 1 ? 1.2 : 2);
  const [modo, setModo] = useStepOverride<"prom" | "esp">(step, step === 2 ? "esp" : "prom");
  const ing = contarIngenua(k);
  const esp = modo === "esp";
  const al = new Set(esp ? ESP3.al : ing.al);
  const reales = esp ? ESP3.tp : ing.reales;
  const falsas = esp ? ESP3.fp : ing.falsas;
  return (
    <Frame
      readout={<Readout label={esp ? "Contra lo esperado para ese día" : `Contra el promedio ± ${fmt(k, 1)} desvíos`} value={`${reales} de ${ANOM.length} reales`} sub={`${falsas} falsas alarmas`} />}
      controls={
        step <= 1 ? (
          <Range label="k (desvíos)" value={k} min={0.8} max={3} step={0.1} onChange={setK} format={(v) => fmt(v, 1)} />
        ) : (
          <>
            <Btn active={!esp} onClick={() => setModo("prom")}>
              Contra el promedio
            </Btn>
            <Btn active={esp} onClick={() => setModo("esp")}>
              Contra lo esperado
            </Btn>
          </>
        )
      }
    >
      <Canvas label="Seis meses de visitas diarias con la banda de alarma">
        {(w, h) => {
          const s = makeScale(w, h, [-1, N], YD_MED, MR);
          return (
            <>
              <Recorte id="dom-clip" s={s} />
              <EjesFecha s={s} start={MED_START} yt={YT_MED} yl={YL_MED} />
              <g clipPath="url(#dom-clip)">
                {esp ? (
                  <>
                    <path d={banda(s, ESP_LO, ESP_HI)} fill="rgba(8,145,178,.14)" />
                    <path d={linea(s, DET.esp)} fill="none" stroke="var(--cyan)" strokeWidth={1.3} />
                  </>
                ) : (
                  <rect x={s.L} width={w - s.L - s.R} y={s.sy(ING_M + k * ING_SD)} height={Math.max(0, s.sy(ING_M - k * ING_SD) - s.sy(ING_M + k * ING_SD))} fill="rgba(10,10,15,.07)" />
                )}
                <path d={linea(s, MED_Y)} fill="none" stroke="rgba(10,10,15,.25)" strokeWidth={1} />
                <Puntos s={s} y={MED_Y} alarmas={al} anillos={ANILLOS} r={2} />
              </g>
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

/* ═══════════════════════ 4. La banda de lo esperable ═══════════════════════ */

const DIA = 51;
const REFS = [DIA - 7, DIA - 14, DIA - 21];
const RES_DIA = DET.res[DIA];
const Z_DIA = DET.z[DIA];

export function EscenaBanda() {
  return (
    <Scene
      id="banda"
      eyebrow="La idea"
      title="Cuánto se alejó del día que esperabas"
      steps={[
        <>
          <p>
            Tomá un día: el {diaTxt(DIA)}. Para saber qué cabía esperar, mirás los tres miércoles anteriores (los puntos{" "}
            <span className="ac-c">cian</span>) y te quedás con la <Term k="mediana">mediana</Term>: el del medio.
          </p>
          <p>
            Ese es el <Term k="valor-esperado">valor esperado</Term>: {milesTxt(DET.esp[DIA])}. Ese día entraron {milesTxt(MED_Y[DIA])}.
          </p>
        </>,
        <>
          <p>
            La diferencia es el <Term k="residuo">residuo</Term>. Conviene medirla como proporción, porque 10 mil visitas
            menos es poco un martes y mucho un domingo. Para eso se usa el <Term k="escala-logaritmica">logaritmo</Term>:
          </p>
          <div className="ac-eq">r = log(real) − log(esperado)</div>
          <p>
            Para residuos chicos, r es casi el cambio porcentual. Las barras de abajo muestran r de cada día, en %. El del{" "}
            {diaTxt(DIA)} es {pctTxt(Math.expm1(RES_DIA))}.
          </p>
        </>,
        <>
          <p>
            ¿Un −10 % es mucho? Depende de cuánto se mueve la serie en un día normal. Ese ruido típico lo medís con la{" "}
            <Term k="mad">MAD</Term>, que ignora los días disparatados: acá da {fmt(100 * DET.escala, 1)} %.
          </p>
          <div className="ac-eq">z = (r − mediana(r)) / (1,4826 · MAD)</div>
          <p>
            Dividir por el ruido da el <Term k="puntaje-z">puntaje z</Term>: el {diaTxt(DIA)} quedó en z = {fmt(Z_DIA, 1)}, más de
            cuatro ruidos típicos por debajo.
          </p>
        </>,
        <>
          <p>
            Falta decidir desde qué z avisás. Ese corte es el <Term k="umbral">umbral</Term>, y arriba dibuja la{" "}
            <Term k="banda">banda de lo esperable</Term>: lo que sale, suena.
          </p>
          <p>
            <span className="ac-try">Probá: mové el umbral</span>
            <br />
            La banda cian se angosta o se ensancha y las barras que cruzan la línea se pintan de coral.
          </p>
        </>,
      ]}
      graphic={(step) => <BandaGraphic step={step} />}
    />
  );
}

function BandaGraphic({ step }: { step: number }) {
  const [u, setU] = useStepOverride(step, 3);
  const al = new Set(alarmas(DET.z, u));
  const lo = DET.esp.map((e) => e * Math.exp(DET.centro - u * DET.escala));
  const hi = DET.esp.map((e) => e * Math.exp(DET.centro + u * DET.escala));
  const enZ = step >= 2;
  const barras = enZ ? DET.z : DET.res.map((r) => 100 * Math.expm1(r));
  const yb: [number, number] = enZ ? [-8, 8] : [-45, 45];
  return (
    <Frame
      readout={
        step === 0 ? (
          <Readout label={`${diaTxt(DIA)}: real y esperado`} value={`${milesTxt(MED_Y[DIA])} / ${milesTxt(DET.esp[DIA])}`} />
        ) : step === 1 ? (
          <Readout label={`Residuo del ${diaTxt(DIA)}`} value={pctTxt(Math.expm1(RES_DIA))} />
        ) : step === 2 ? (
          <Readout label={`Puntaje z del ${diaTxt(DIA)}`} value={fmt(Z_DIA, 1)} sub={`ruido típico ${fmt(100 * DET.escala, 1)} %`} />
        ) : (
          <Readout label={`Umbral |z| > ${fmt(u, 1)}`} value={`${al.size} alarmas`} sub={`en ${DET.z.filter(Number.isFinite).length} días con historia`} />
        )
      }
      controls={step >= 3 ? <Range label="umbral z" value={u} min={1.5} max={7} step={0.1} onChange={setU} format={(v) => fmt(v, 1)} /> : undefined}
    >
      <Canvas label="Arriba la serie con lo esperado; abajo el residuo de cada día">
        {(w, h) => {
          const split = Math.round(h * 0.6);
          const s = makeScale(w, h, [-1, N], YD_MED, { L: 52, R: 14, T: 76, B: h - split + 6 });
          const b = makeScale(w, h, [-1, N], yb, { L: 52, R: 14, T: split + 14, B: 30 });
          const z0 = b.sy(0);
          return (
            <>
              <Recorte id="banda-clip" s={s} />
              <Axes s={s} xt={[]} yt={YT_MED} />
              <EjesFecha s={b} start={MED_START} yt={enZ ? [-u, 0, u].map((v) => +v.toFixed(1)) : [-30, 0, 30]} yf={(v) => (enZ ? fmt(v, 1) : `${fmt(v, 0)}%`)} />
              <text x={s.L + 4} y={s.T - 8} fontSize={11.5} fill="var(--muted)">
                visitas (miles)
              </text>
              <text x={b.L + 4} y={b.T - 4} fontSize={11.5} fill="var(--muted)">
                {step === 0 ? "" : enZ ? "puntaje z" : "residuo (%)"}
              </text>
              <g clipPath="url(#banda-clip)">
                <Layer on={step >= 3}>
                  <path d={banda(s, lo, hi)} fill="rgba(8,145,178,.15)" />
                </Layer>
                <path d={linea(s, DET.esp)} fill="none" stroke="var(--cyan)" strokeWidth={1.3} strokeDasharray={step >= 3 ? undefined : "4 3"} />
                <path d={linea(s, MED_Y)} fill="none" stroke="rgba(10,10,15,.22)" strokeWidth={1} />
                <Puntos s={s} y={MED_Y} r={2} alarmas={step >= 3 ? al : undefined} />
                {REFS.map((i) => (
                  <circle key={i} cx={s.sx(i)} cy={s.sy(MED_Y[i])} r={5} fill="var(--cyan)" stroke="#fff" strokeWidth={1.5} />
                ))}
                <circle cx={s.sx(DIA)} cy={s.sy(MED_Y[DIA])} r={6} fill="var(--coral)" stroke="#fff" strokeWidth={1.5} />
                <line x1={s.sx(DIA)} x2={s.sx(DIA)} y1={s.sy(DET.esp[DIA])} y2={s.sy(MED_Y[DIA])} stroke="var(--coral)" strokeWidth={2} />
                <circle cx={s.sx(DIA)} cy={s.sy(DET.esp[DIA])} r={4} fill="#fff" stroke="var(--cyan)" strokeWidth={2} />
              </g>
              <Layer on={step >= 1}>
                {barras.map((v, i) => {
                  if (!Number.isFinite(v)) return null;
                  const vv = clamp(v, yb[0], yb[1]);
                  const sale = enZ && Math.abs(v) > u;
                  return (
                    <line
                      key={i}
                      x1={b.sx(i)}
                      x2={b.sx(i)}
                      y1={z0}
                      y2={b.sy(vv)}
                      stroke={i === DIA ? "var(--coral)" : sale && step >= 3 ? "var(--coral)" : "rgba(10,10,15,.45)"}
                      strokeWidth={i === DIA ? 3 : 1.6}
                    />
                  );
                })}
                <Layer on={enZ}>
                  {[-u, u].map((v) => (
                    <line key={v} x1={b.L} x2={w - b.R} y1={b.sy(v)} y2={b.sy(v)} stroke="var(--coral)" strokeDasharray="5 4" strokeWidth={1.4} />
                  ))}
                </Layer>
              </Layer>
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}
