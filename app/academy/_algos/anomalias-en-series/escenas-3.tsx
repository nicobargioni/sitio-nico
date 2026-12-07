"use client";

import { useEffect, useMemo, useState } from "react";
import { Axes, Btn, Canvas, Frame, Handle, Layer, MR, Range, Readout, RetoBadge, Scene, Term, clamp, fmt, makeScale, rng, useReto, useStepOverride } from "@/app/academy/_kit";
import { MED_START, NAB_VENTANAS, TAXI, TAXI_START } from "../_series-comun/datos";
import { EjesFecha, Franja, linea, Recorte } from "../_series-comun/graf";
import { diaTxt, Leyenda, Puntos, YD_MED, YT_MED } from "./comun";
import {
  ANOM_SET,
  CAMBIO,
  MC,
  MC_DES,
  MC_DET,
  MC_Z,
  MEJOR_CORTE,
  NAB,
  NAB_35,
  NAB_EVAL,
  N,
  alarmas,
  cusum,
  medirNab,
  nivelAntesDespues,
  pAzar,
  sseCorte,
} from "./math";

/* ═══════════════════════ 8. Desde el martes algo cambió ═══════════════════════ */

const PUNTUAL = alarmas(MC_Z, 3).filter((i) => !ANOM_SET.has(i));
const PUNTUAL_DESPUES = PUNTUAL.filter((i) => i >= CAMBIO && i < CAMBIO + 28);
const Z_DESPUES = MC_Z.slice(CAMBIO, CAMBIO + 14).filter(Number.isFinite);
const Z_MEDIO = Z_DESPUES.reduce((a, b) => a + b, 0) / Z_DESPUES.length;
const H_DEF = 5;
const primeraAlarma = (h: number) => {
  const al = cusum(MC_Z, h).al;
  return { antes: al.filter((i) => i < CAMBIO).length, primera: al.find((i) => i >= CAMBIO) };
};
const CU5 = primeraAlarma(H_DEF);
const [NIV_A, NIV_B] = nivelAntesDespues(MEJOR_CORTE);

export function EscenaCambio() {
  const [done, mark] = useReto("cusum-3-dias");
  return (
    <Scene
      id="cambio"
      eyebrow="Laboratorio"
      title="Desde el martes algo cambió"
      steps={[
        <>
          <p>
            Otra serie del mismo medio. Hasta ahora buscabas días sueltos. Pero a veces lo raro es que la serie se muda de
            nivel y no vuelve: un <Term k="cambio-de-regimen">cambio de régimen</Term>.
          </p>
          <p>
            En SEO el caso típico es un <Term k="core-update">core update</Term> de Google. El de marzo de 2024 empezó el 5
            de marzo y terminó el 19 de abril: un sitio podía perder tráfico de a poco durante semanas. Acá, ilustrativo,
            el sitio pierde visitas desde el martes 28 de octubre (la franja).
          </p>
        </>,
        <>
          <p>
            La regla día por día casi no lo ve. Cada día cae poco: en las dos semanas siguientes el z promedio es{" "}
            {fmt(Z_MEDIO, 1)}, lejos del umbral 3. En las cuatro semanas posteriores sonó {PUNTUAL_DESPUES.length}{" "}
            {PUNTUAL_DESPUES.length === 1 ? "vez" : "veces"}.
          </p>
          <p>
            Y después se calla para siempre: a las tres semanas, los días de referencia ya son del nivel nuevo y lo esperado
            se acostumbró a la caída. Mirá las barras de abajo volver a cero.
          </p>
        </>,
        <>
          <span className="ac-year">1954</span>
          <p>
            E. S. Page publicó en <em>Biometrika</em> «Continuous Inspection Schemes», pensado para controlar la calidad de
            una fábrica. Su <Term k="cusum">CUSUM</Term> suma los desvíos chicos hasta que juntan evidencia:
          </p>
          <div className="ac-eq">S = max(0, S − z − k), alarma si S &gt; h</div>
          <p>
            k = 0,5 descuenta el ruido y z se recorta en ±3 para que un solo día loco no la dispare.{" "}
            <span className="ac-try">Probá: mové h</span> Con h = {H_DEF}, avisa {CU5.primera !== undefined ? CU5.primera - CAMBIO : "—"} días después
            del cambio.
          </p>
        </>,
        <>
          <p>
            Saber que algo cambió es la mitad. La otra es fechar el <Term k="punto-de-cambio">punto de cambio</Term>: el
            corte que mejor separa un antes y un después. Abajo está la serie sin la semana, y dos promedios, uno a cada lado
            del corte.
          </p>
          <p>
            <span className="ac-try">Probá: arrastrá la línea o tocá «Buscar el mejor corte»</span>
            <br />
            El mejor corte deja la menor suma de errores al cuadrado. Cae el {diaTxt(MEJOR_CORTE)}: el nivel bajó un{" "}
            {fmt(100 * (1 - NIV_B / NIV_A), 0)} % en las cuatro semanas siguientes.
          </p>
        </>,
      ]}
      graphic={(step) => <CambioGraphic step={step} done={done} mark={mark} />}
    />
  );
}

function CambioGraphic({ step, done, mark }: { step: number; done: boolean; mark: () => void }) {
  const [h, setH] = useStepOverride(step, H_DEF);
  const [corte, setCorte] = useState(140);
  const cu = useMemo(() => cusum(MC_Z, h), [h]);
  const pa = primeraAlarma(h);
  const logrado = step === 2 && pa.antes === 0 && pa.primera !== undefined && pa.primera - CAMBIO <= 3;
  useEffect(() => {
    if (logrado && !done) mark();
  }, [logrado, done, mark]);
  const [na, nb] = nivelAntesDespues(corte);
  const sse = sseCorte(MC_DES, corte);
  const sseMin = sseCorte(MC_DES, MEJOR_CORTE);
  const al3 = new Set(alarmas(MC_Z, 3));
  const yb: [number, number] = step <= 1 ? [-8, 8] : step === 2 ? [0, 14] : [-0.45, 0.45];
  return (
    <Frame
      readout={
        step <= 1 ? (
          <Readout label="Regla día por día (|z| > 3)" value={`${PUNTUAL_DESPUES.length} ${PUNTUAL_DESPUES.length === 1 ? "alarma" : "alarmas"}`} sub="en las 4 semanas después del cambio" />
        ) : step === 2 ? (
          <Readout
            label={`CUSUM con h = ${fmt(h, 1)}`}
            value={pa.primera !== undefined ? `avisa a los ${pa.primera - CAMBIO} días` : "no avisa"}
            sub={`${pa.antes} falsas alarmas antes del cambio`}
          />
        ) : (
          <Readout label={`Corte: ${diaTxt(corte)}`} value={`${fmt(100 * (nb / na - 1), 0)} % de nivel`} sub={`errores² ${fmt(sse, 2)} · mínimo ${fmt(sseMin, 2)}`} />
        )
      }
      controls={
        step === 2 ? (
          <>
            <Range label="h" value={h} min={2} max={12} step={0.5} onChange={setH} format={(v) => fmt(v, 1)} />
            <RetoBadge done={done}>avisar en ≤ 3 días sin falsas</RetoBadge>
          </>
        ) : step === 3 ? (
          <Btn solid onClick={() => setCorte(MEJOR_CORTE)}>
            Buscar el mejor corte
          </Btn>
        ) : undefined
      }
    >
      <Canvas label="Serie con un cambio de nivel; abajo, el residuo, la suma acumulada o la serie sin la semana">
        {(w, hh) => {
          const split = Math.round(hh * 0.55);
          const s = makeScale(w, hh, [-1, N], YD_MED, { L: 52, R: 14, T: 76, B: hh - split + 6 });
          const b = makeScale(w, hh, [-1, N], yb, { L: 52, R: 14, T: split + 16, B: 30 });
          return (
            <>
              <Recorte id="cam-clip" s={s} />
              <Axes s={s} xt={[]} yt={YT_MED} />
              <EjesFecha
                s={b}
                start={MED_START}
                yt={step <= 1 ? [-3, 0, 3] : step === 2 ? [0, Math.round(h)] : [-0.3, 0, 0.3]}
                yf={(v) => (step === 3 ? `${fmt(100 * v, 0)}%` : fmt(v, 0))}
              />
              <text x={b.L + 4} y={b.T - 4} fontSize={11.5} fill="var(--muted)">
                {step <= 1 ? "puntaje z de cada día" : step === 2 ? "suma acumulada S" : "nivel sin la semana"}
              </text>
              <g clipPath="url(#cam-clip)">
                <Franja s={s} a={CAMBIO - 0.5} b={N} fill="rgba(240,82,31,.06)" rotulo="desde el 28 oct" color="var(--coral)" />
                <path d={linea(s, MC_DET.esp)} fill="none" stroke="var(--cyan)" strokeWidth={1.2} />
                <path d={linea(s, MC.y)} fill="none" stroke="rgba(10,10,15,.22)" strokeWidth={1} />
                <Puntos s={s} y={MC.y} r={2} alarmas={step <= 1 ? al3 : new Set(step === 2 ? cu.al : [])} />
              </g>
              {step <= 1 &&
                MC_Z.map((v, i) =>
                  Number.isFinite(v) ? (
                    <line key={i} x1={b.sx(i)} x2={b.sx(i)} y1={b.sy(0)} y2={b.sy(clamp(v, -8, 8))} stroke={Math.abs(v) > 3 ? "var(--coral)" : i >= CAMBIO ? "rgba(240,82,31,.55)" : "rgba(10,10,15,.4)"} strokeWidth={1.6} />
                  ) : null,
                )}
              {step <= 1 && [-3, 3].map((v) => <line key={v} x1={b.L} x2={w - b.R} y1={b.sy(v)} y2={b.sy(v)} stroke="var(--coral)" strokeDasharray="5 4" />)}
              {step === 2 && (
                <>
                  <path d={linea(b, cu.S.map((v) => Math.min(v, 14)))} fill="none" stroke="var(--cyan)" strokeWidth={2} />
                  <line x1={b.L} x2={w - b.R} y1={b.sy(h)} y2={b.sy(h)} stroke="var(--coral)" strokeWidth={1.6} strokeDasharray="6 4" />
                  {cu.al.map((i) => (
                    <circle key={i} cx={b.sx(i)} cy={b.sy(h)} r={4.5} fill="var(--coral)" stroke="#fff" />
                  ))}
                </>
              )}
              {step === 3 && (
                <>
                  {MC_DES.map((v, i) =>
                    Number.isFinite(v) ? <circle key={i} cx={b.sx(i)} cy={b.sy(clamp(v, -0.45, 0.45))} r={2} fill="rgba(10,10,15,.55)" /> : null,
                  )}
                  <line x1={b.sx(0)} x2={b.sx(corte)} y1={b.sy(Math.log(na))} y2={b.sy(Math.log(na))} stroke="var(--cyan)" strokeWidth={2.6} />
                  <line x1={b.sx(corte)} x2={b.sx(N - 1)} y1={b.sy(Math.log(nb))} y2={b.sy(Math.log(nb))} stroke="var(--coral)" strokeWidth={2.6} />
                  <line x1={b.sx(corte)} x2={b.sx(corte)} y1={s.T} y2={hh - b.B} stroke="#0a0a0a" strokeWidth={1.5} strokeDasharray="4 3" />
                </>
              )}
              <Layer on={step === 3} interactive>
                <Handle
                  cx={b.sx(corte)}
                  cy={b.T + 12}
                  pulse
                  label="Fecha del corte"
                  onDrag={(px) => setCorte(Math.round(clamp(b.ix(px), 14, N - 14)))}
                />
              </Layer>
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}

/* ═══════════════════════ 9. Dónde falla: muchas series, muchas alarmas ═══════════════════════ */

export function EscenaMuchas() {
  return (
    <Scene
      id="muchas"
      eyebrow="Dónde falla"
      title="Quinientas páginas, un susto cada día"
      steps={[
        <>
          <p>
            Tu jefa te pide lo mismo para cada sección y cada nota importante: 500 series. Cada una tiene su detector con
            umbral 3, que en un día normal se equivoca muy poco: {fmt(100 * pAzar(3), 2)} % de las veces.
          </p>
          <p>
            Pero 500 por día es mucho: son las <Term k="comparaciones-multiples">comparaciones múltiples</Term>. Cada
            punto es una página; las coral sonaron por azar hoy.
          </p>
        </>,
        <>
          <p>
            <span className="ac-try">Probá: mové la cantidad de páginas y el umbral</span>
            <br />
            Lo que se espera es páginas × probabilidad. Con 500 páginas y umbral 3, más de una falsa alarma por día;
            con umbral 2, más de veinte. Tocá «Otro día» para ver que caen en páginas distintas.
          </p>
          <p>Eso sale de suponer ruido en forma de campana; con colas más pesadas, son más.</p>
        </>,
        <>
          <p>
            Con tantas falsas alarmas llega la <Term k="fatiga-de-alertas">fatiga de alertas</Term>: el equipo silencia el
            canal y la verdadera pasa de largo. Subí el umbral, agrupá por sección, o mandá un resumen diario en vez de un
            aviso por página.
          </p>
          <p>
            <span className="ac-try">Probá: tocá «Se rompió la medición»</span>
            <br />
            Si se prenden todas juntas, lo más probable es una falla de medición, el sitio
            caído o un robots.txt mal escrito. Mirá eso primero.
          </p>
        </>,
      ]}
      graphic={(step) => <MuchasGraphic step={step} />}
    />
  );
}

function MuchasGraphic({ step }: { step: number }) {
  const [n, setN] = useStepOverride(step, 500);
  const [u, setU] = useStepOverride(step, 3);
  const [dia, setDia] = useState(1);
  const [rota, setRota] = useStepOverride(step, false);
  const p = pAzar(u);
  const prendidas = useMemo(() => {
    const r = rng(1000 + dia);
    return Array.from({ length: 500 }, () => r.next() < p);
  }, [dia, p]);
  const hoy = rota ? n : prendidas.slice(0, n).filter(Boolean).length;
  return (
    <Frame
      readout={<Readout label={`Falsas alarmas esperadas por día (umbral ${fmt(u, 1)})`} value={fmt(n * p, 1)} sub={rota ? `hoy: ${n} de ${n} páginas a la vez` : `hoy sonaron ${hoy} · por mes ≈ ${fmt(30 * n * p, 0)}`} />}
      controls={
        <>
          {step >= 1 && <Range label="páginas" value={n} min={10} max={500} step={10} onChange={setN} format={(v) => fmt(v, 0)} />}
          {step >= 1 && <Range label="umbral" value={u} min={1.5} max={5} step={0.1} onChange={setU} format={(v) => fmt(v, 1)} />}
          <Btn onClick={() => { setDia((d) => d + 1); setRota(false); }}>Otro día</Btn>
          {step >= 2 && (
            <Btn active={rota} onClick={() => setRota(!rota)}>
              Se rompió la medición
            </Btn>
          )}
        </>
      }
    >
      <Canvas label="Una grilla de páginas; las que sonaron por azar están en coral">
        {(w, h) => {
          const top = 80;
          const aw = w - 24;
          const ah = h - top - 12;
          const cols = Math.max(1, Math.ceil(Math.sqrt((n * aw) / ah)));
          const rows = Math.ceil(n / cols);
          const cell = Math.min(aw / cols, ah / rows);
          const r = Math.max(1.8, cell * 0.36);
          const x0 = 12 + (aw - cols * cell) / 2;
          return (
            <g>
              {Array.from({ length: n }, (_, k) => {
                const on = rota || prendidas[k];
                return (
                  <circle
                    key={k}
                    cx={x0 + (k % cols) * cell + cell / 2}
                    cy={top + Math.floor(k / cols) * cell + cell / 2}
                    r={on ? r * 1.15 : r}
                    fill={on ? "var(--coral)" : "rgba(10,10,15,.18)"}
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

/* ═══════════════════════ 10. Caso real: los taxis de Nueva York ═══════════════════════ */

const YD_TAXI: [number, number] = [150, 1080];
const NAB_AL35 = NAB_35.al;
const UMBRAL_LIMPIO = (() => {
  for (let u = 2; u <= 10; u += 0.1) {
    const m = medirNab(u);
    if (m.falsas.length === 0) return { u, m };
  }
  return { u: 10, m: medirNab(10) };
})();
const MARATON = 124;

export function EscenaTaxis() {
  const [done, mark] = useReto("nab-limpio");
  return (
    <Scene
      id="taxis"
      eyebrow="Caso real"
      title="Siete meses de taxis en Nueva York"
      steps={[
        <>
          <p>
            Estos datos son reales. En 2015 la empresa Numenta publicó el <Term k="nab">Numenta Anomaly Benchmark</Term>{" "}
            (NAB): 58 series para comparar detectores, con un artículo de Alexander Lavin y Subutai Ahmad. Una de ellas
            cuenta los pasajeros de taxi en Nueva York cada media hora, del 1 de julio de 2014 al 31 de enero de 2015.
          </p>
          <p>
            Acá están sumados por día. Las franjas son las <Term k="ventana-etiquetada">ventanas etiquetadas</Term> del
            NAB: maratón, Acción de Gracias, Navidad, Año Nuevo y una tormenta de nieve.
          </p>
        </>,
        <>
          <p>
            Le aplicás exactamente el método de esta lección, con cuatro semanas de referencia: logaritmo, mediana del mismo
            día, z con MAD. Las primeras cuatro semanas son el <Term k="arranque-en-frio">arranque en frío</Term>: sin
            historia, no hay esperado. Quedan {NAB_EVAL} días evaluables.
          </p>
          <p>
            Con umbral 3,5 suenan {NAB_AL35.length} alarmas: atrapa {NAB_35.nAtrapadas} de las 5 ventanas y {NAB_35.falsas.length} caen
            afuera.
          </p>
        </>,
        <>
          <p>
            <span className="ac-try">Probá: subí el umbral</span>
            <br />
            Desde {fmt(UMBRAL_LIMPIO.u, 1)} no queda ninguna falsa alarma y siguen atrapadas {UMBRAL_LIMPIO.m.nAtrapadas} de 5 ventanas. Las
            falsas de septiembre son sábados que vuelven fuertes después de agosto, el mes de vacaciones; las de fin de año,
            días pegados a las fiestas que la ventana no cubre.
          </p>
        </>,
        <>
          <p>
            La ventana que nunca se atrapa es la maratón del 2 de noviembre. El z de ese domingo es {fmt(NAB.z[MARATON], 1)}: en el total
            del día casi no se nota. La maratón corta calles a la mañana y llena taxis a la tarde, y la suma diaria lo
            compensa.
          </p>
          <p>
            La lección: elegí la granularidad según el problema que querés ver. Un corte de horas se ve por hora; un
            cambio de nivel, por día o por semana.
          </p>
        </>,
      ]}
      graphic={(step) => <TaxisGraphic step={step} done={done} mark={mark} />}
    />
  );
}

function TaxisGraphic({ step, done, mark }: { step: number; done: boolean; mark: () => void }) {
  const [u, setU] = useStepOverride(step, 3.5);
  const m = medirNab(u);
  const logrado = step >= 2 && m.falsas.length === 0 && m.nAtrapadas >= 4;
  useEffect(() => {
    if (logrado && !done) mark();
  }, [logrado, done, mark]);
  const al = new Set(step >= 1 ? m.al : []);
  return (
    <Frame
      readout={
        step === 0 ? (
          <Readout label="Pasajeros de taxi por día (NAB)" value={`${TAXI.length} días`} sub="1 jul 2014 – 31 ene 2015" />
        ) : step === 3 ? (
          <Readout label="Domingo 2 de noviembre, maratón" value={`z = ${fmt(NAB.z[MARATON], 1)}`} sub="el total del día casi no se mueve" />
        ) : (
          <Readout label={`Umbral |z| > ${fmt(u, 1)}`} value={`${m.nAtrapadas} de 5 ventanas`} sub={`${m.falsas.length} falsas alarmas · ${m.al.length} alarmas en total`} />
        )
      }
      controls={
        step >= 1 ? (
          <>
            <Range label="umbral z" value={u} min={2} max={8} step={0.1} onChange={setU} format={(v) => fmt(v, 1)} />
            {step >= 2 && <RetoBadge done={done}>4 ventanas, 0 falsas</RetoBadge>}
          </>
        ) : undefined
      }
    >
      <Canvas label="Pasajeros de taxi por día en Nueva York, con las ventanas etiquetadas del NAB">
        {(w, h) => {
          const s = makeScale(w, h, [-1, TAXI.length], YD_TAXI, MR);
          return (
            <>
              <Recorte id="taxi-clip" s={s} />
              <EjesFecha s={s} start={TAXI_START} yt={[200, 400, 600, 800, 1000]} yl="Pasajeros por día (miles)" />
              <g clipPath="url(#taxi-clip)">
                {NAB_VENTANAS.map((v, k) => {
                  const atr = m.atrapadas[k];
                  return (
                    <Franja
                      key={v.desde}
                      s={s}
                      a={v.desde - 0.5}
                      b={v.hasta + 0.5}
                      fill={step >= 1 ? (atr ? "rgba(8,145,178,.18)" : "rgba(240,82,31,.12)") : "rgba(8,145,178,.14)"}
                    />
                  );
                })}
                <Layer on={step >= 1}>
                  <path d={linea(s, NAB.esp)} fill="none" stroke="var(--cyan)" strokeWidth={1.3} />
                </Layer>
                <path d={linea(s, TAXI)} fill="none" stroke="rgba(10,10,15,.3)" strokeWidth={1.1} />
                <Puntos s={s} y={TAXI} r={2.2} alarmas={al} />
                <Layer on={step === 3}>
                  <circle cx={s.sx(MARATON)} cy={s.sy(TAXI[MARATON])} r={9} fill="none" stroke="var(--coral)" strokeWidth={2.2} />
                  <text x={s.sx(MARATON)} y={s.sy(TAXI[MARATON]) - 14} textAnchor="middle" fontSize={11.5} fontWeight={600} fill="var(--coral)">
                    maratón
                  </text>
                </Layer>
              </g>
              <Leyenda
                s={s}
                items={
                  step >= 1
                    ? [
                        { color: "var(--coral)", txt: "alarma" },
                        { color: "rgba(8,145,178,.5)", txt: "ventana atrapada" },
                        { color: "rgba(240,82,31,.45)", txt: "ventana perdida" },
                      ]
                    : [{ color: "rgba(8,145,178,.5)", txt: "ventana etiquetada" }]
                }
              />
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}
