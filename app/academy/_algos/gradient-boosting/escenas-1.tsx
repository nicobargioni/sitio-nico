"use client";

import { useMemo, useState } from "react";
import { Axes, Btn, Canvas, Frame, Handle, Layer, MR, Range, Readout, Scene, Term, clamp, fmt, makeScale, useStepOverride, type Sc } from "@/app/academy/_kit";
import { crecer, predBoost, predecir, type Dato } from "../_arboles-comun/arbol";
import { Clip, FronteraGrilla, MapaGrilla, Puntos, grilla, linea, pct } from "../_arboles-comun/dibujo";
import { ADA, B_BUENO, B_CENTRAL, COB, D, DT, PROM, errMSE, predAda, recta } from "./math";

export const HX: [number, number] = [9, 24];
export const HT = [9, 12, 15, 18, 21, 24];
export const hora = (v: number) => `${fmt(v, 0)} h`;
const R = recta(D);
const MSE_RECTA = errMSE(DT, (x) => R.w * x + R.b);
const MSE_BOOST = errMSE(DT, (x) => predBoost(B_BUENO, [x]));
const N_MAYOR = Math.max(COB.filter((d) => d.c).length, COB.filter((d) => !d.c).length);

/** Puntos negros de los pedidos por hora. */
export function PuntosHora({ ds, s, r = 4.2 }: { ds: Dato[]; s: Sc; r?: number }) {
  return (
    <g>
      {ds.map((d, i) => (
        <circle key={i} cx={s.sx(d.f[0])} cy={s.sy(d.c)} r={r} fill="#0a0a0a" stroke="#fff" strokeWidth={1.2} />
      ))}
    </g>
  );
}

/** Curva de una función de la hora en el dominio dado. */
export function curvaHora(f: (x: number) => number, s: Sc, dom: [number, number] = HX, n = 300) {
  const pts: [number, number][] = [];
  for (let k = 0; k <= n; k++) {
    const x = dom[0] + ((dom[1] - dom[0]) * k) / n;
    pts.push([x, f(x)]);
  }
  return linea(pts, s);
}

/** Barras de residuo: cian si el modelo se quedó corto, coral si se pasó. */
export function Residuos({ ds, s, f, ancho = 3 }: { ds: Dato[]; s: Sc; f: (x: number) => number; ancho?: number }) {
  return (
    <g>
      {ds.map((d, i) => {
        const p = f(d.f[0]);
        return <rect key={i} x={s.sx(d.f[0]) - ancho / 2} width={ancho} y={Math.min(s.sy(d.c), s.sy(p))} height={Math.abs(s.sy(d.c) - s.sy(p))} fill={d.c >= p ? "var(--cyan)" : "var(--coral)"} />;
      })}
    </g>
  );
}

/* ═══════════════════════ 1. Corregir el error ═══════════════════════ */

const RES0: Dato[] = D.map((d) => ({ f: d.f, c: d.c - PROM }));
const T1 = crecer(RES0, { maxDepth: 2, criterio: "mse" });

export function EscenaIntro() {
  return (
    <Scene
      id="corregir"
      eyebrow="Empecemos por vos"
      title="Tu primera estimación siempre está mal"
      steps={[
        <>
          <p>
            Manejás la cocina de un local de delivery y tenés que decidir cuántos repartidores llamar para cada hora. Cada
            punto es una hora de un día del mes pasado y cuántos pedidos entraron (datos ilustrativos).
          </p>
          <p>Hay un pico al mediodía y otro, más alto, a la noche. Una recta no sirve para esto.</p>
        </>,
        <>
          <p>Empezá por lo más simple: un mismo número para todas las horas.</p>
          <p>
            <span className="ac-try">Probá: arrastrá la línea</span>
            <br />
            Las barras son tus <Term k="residuo">residuos</Term>: <span className="ac-c">cian</span> donde te quedaste corto,{" "}
            <span className="ac-k">coral</span> donde te pasaste. El mejor número fijo es el promedio.
          </p>
        </>,
        <>
          <p>
            Ahora una idea rara: en lugar de tirar esa estimación y buscar otra mejor, entrenás un segundo modelo para que
            prediga <strong>tus errores</strong>.
          </p>
          <p>
            Abajo están los residuos del promedio y un <Term k="arbol-de-regresion">árbol de regresión</Term> chico que los
            aprendió (coral). Arriba, el promedio más ese árbol: ya ve los dos picos.
          </p>
        </>,
        <>
          <p>
            Repetí la idea 80 veces, cada árbol corrigiendo lo que dejaron mal los anteriores, y te queda la curva negra. Eso
            es <Term k="gradient-boosting">gradient boosting</Term>, un <Term k="ensamble">ensamble</Term> en fila.
          </p>
          <p>
            En las horas de otros días, la recta se equivoca por {fmt(Math.sqrt(MSE_RECTA), 0)} pedidos en promedio (raíz del
            MSE); el boosting, por {fmt(Math.sqrt(MSE_BOOST), 0)}. Esta lección explica cómo, y cuándo conviene no usarlo.
          </p>
        </>,
      ]}
      graphic={(step) => <IntroGraphic step={step} />}
    />
  );
}

function IntroGraphic({ step }: { step: number }) {
  const [g, setG] = useState(110);
  const level = step === 1 ? g : PROM;
  const mse = errMSE(D, () => level);
  const two = step === 2;
  const f1 = (x: number) => PROM + predecir(T1, [x]);
  const readout =
    step === 0 ? (
      <Readout label="Pedidos por hora" value={`${D.length} horas`} sub="de 9 a 24 h · datos ilustrativos" />
    ) : step === 1 ? (
      <Readout label={`Tu número fijo: ${fmt(g, 0)} pedidos`} value={`MSE ${fmt(mse, 0)}`} sub={`con el promedio (${fmt(PROM, 0)}): ${fmt(errMSE(D, () => PROM), 0)}`} />
    ) : two ? (
      <Readout label="Promedio + un árbol" value={`MSE ${fmt(errMSE(D, f1), 0)}`} sub={`sólo el promedio: ${fmt(errMSE(D, () => PROM), 0)}`} />
    ) : (
      <Readout label="Promedio + 80 árboles" value={`se equivoca por ${fmt(Math.sqrt(MSE_BOOST), 0)} pedidos`} sub={`la recta, por ${fmt(Math.sqrt(MSE_RECTA), 0)} · en horas de otros días`} />
    );
  return (
    <Frame readout={readout}>
      <Canvas label="Pedidos de delivery por hora del día, con la estimación del modelo">
        {(w, h) => {
          const s = makeScale(w, h, HX, [0, 130], { ...MR, B: two ? h * 0.38 + 24 : MR.B });
          const rs = makeScale(w, h, HX, [-70, 110], { L: 52, R: 14, T: h * 0.62 + 10, B: 34 });
          return (
            <>
              <Clip id="gb-intro" s={s} />
              <Axes s={s} xt={HT} yt={[0, 40, 80, 120]} xf={hora} xl={two ? undefined : "Hora del día"} yl="Pedidos" />
              <g clipPath="url(#gb-intro)">
                <Layer on={step === 1}>
                  <Residuos ds={D} s={s} f={() => level} />
                </Layer>
                <Layer on={step >= 1 && step <= 2}>
                  <line x1={s.L} x2={w - s.R} y1={s.sy(level)} y2={s.sy(level)} stroke={step === 1 ? "var(--cyan)" : "#9aa0a8"} strokeWidth={2.4} strokeDasharray={step === 2 ? "6 4" : undefined} />
                </Layer>
                <Layer on={two}>
                  <path d={curvaHora(f1, s)} fill="none" stroke="#0a0a0a" strokeWidth={2.6} />
                </Layer>
                <Layer on={step === 3}>
                  <path d={curvaHora((x) => R.w * x + R.b, s)} fill="none" stroke="var(--cyan)" strokeWidth={2} strokeDasharray="6 4" />
                  <path d={curvaHora((x) => predBoost(B_BUENO, [x]), s)} fill="none" stroke="#0a0a0a" strokeWidth={2.6} />
                  <text x={s.sx(9.3)} y={s.sy(R.w * 9.3 + R.b) - 8} fontSize={11.5} fontWeight={600} fill="var(--cyan)">
                    la recta
                  </text>
                </Layer>
                <PuntosHora ds={D} s={s} r={two ? 3.4 : 4.2} />
              </g>
              <Layer on={step === 1} interactive>
                <Handle cx={s.sx(22.6)} cy={s.sy(g)} pulse label={`Número fijo: ${fmt(g, 0)} pedidos`} onDrag={(_, py) => setG(clamp(s.iy(py), 0, 160))} />
              </Layer>
              <Layer on={two}>
                <Axes s={rs} xt={HT} yt={[-50, 0, 50, 100]} xf={hora} xl="Hora del día" yl="Residuo" />
                <line x1={rs.L} x2={w - rs.R} y1={rs.sy(0)} y2={rs.sy(0)} stroke="rgba(10,10,15,.3)" />
                <Residuos ds={D} s={rs} f={() => 0} ancho={2.2} />
                {RES0.map((d, i) => (
                  <circle key={i} cx={rs.sx(d.f[0])} cy={rs.sy(d.c)} r={2.2} fill="#0a0a0a" />
                ))}
                <path d={curvaHora((x) => predecir(T1, [x]), rs)} fill="none" stroke="var(--coral)" strokeWidth={2.6} />
              </Layer>
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}

/* ═══════════════════════ 2. Historia: de una pregunta teórica a Kaggle ═══════════════════════ */

const COB_B: [number, number, number, number] = [-4, 4, -4, 4];
const NGA = 40;

export function EscenaHistoria() {
  return (
    <Scene
      id="historia"
      eyebrow="De dónde sale · 1990–2016"
      title="Muchas reglas flojas hacen una fuerte"
      steps={[
        <>
          <span className="ac-year">Fines de los 80</span>
          <p>
            Michael Kearns y Leslie Valiant plantearon una pregunta teórica: si tenés reglas que aciertan apenas un poco más
            que tirar una moneda, los <Term k="aprendiz-debil">aprendices débiles</Term>, ¿se pueden combinar en una que acierte
            casi siempre?
          </p>
          <p>
            El gráfico muestra una regla débil: un <Term k="tocon">tocón</Term>, una sola pregunta, sobre pedidos alrededor de
            un local (ilustrativos).
          </p>
        </>,
        <>
          <span className="ac-year">1990 · 1995</span>
          <p>
            Robert Schapire demostró en 1990 que sí. Junto con Yoav Freund crearon después AdaBoost: después de cada ronda, los
            casos mal clasificados pesan más, y el tocón siguiente se concentra en ellos.
          </p>
          <p>
            <span className="ac-try">Probá: tocá «Siguiente ronda»</span>
            <br />
            El tamaño de cada punto es su peso.
          </p>
        </>,
        <>
          <p>
            La respuesta final es una votación ponderada de todos los tocones: los que acertaron más pesan más. Con suficientes
            rondas, rectas horizontales y verticales arman una zona casi redonda.
          </p>
          <p>
            <span className="ac-try">Probá: mové las rondas</span>
            <br />
            Freund y Schapire recibieron el Premio Gödel en 2003 por este trabajo.
          </p>
        </>,
        <>
          <span className="ac-year">2001 · 2016</span>
          <p>
            Jerome Friedman, coautor de CART, mostró que el boosting es un descenso de gradiente y lo generalizó a cualquier
            error medible: es el <em>gradient boosting</em>, publicado en 2001.
          </p>
          <p>
            En 2014 Tianqi Chen publicó <Term k="xgboost">XGBoost</Term>, una versión muy rápida. Según su artículo de 2016, de
            las 29 soluciones ganadoras de competencias de Kaggle publicadas en su blog durante 2015, 17 usaban XGBoost.
          </p>
        </>,
      ]}
      graphic={(step) => <HistoriaGraphic step={step} />}
    />
  );
}

function HistoriaGraphic({ step }: { step: number }) {
  const [r, setR] = useStepOverride(step, [1, 1, 40, 60][step] ?? 40);
  const g = useMemo(() => grilla((f) => predAda(f, r), COB_B, NGA, NGA), [r]);
  let ok = 0;
  COB.forEach((d) => {
    if ((predAda(d.f, r) >= 0.5 ? 1 : 0) === d.c) ok++;
  });
  const w = ADA.pesos[r - 1];
  const wmax = Math.max(...w);
  const tam = w.map((x) => 2.2 + 8 * Math.sqrt(x / wmax));
  const last = ADA.tocones[r - 1];
  return (
    <Frame
      readout={<Readout label={`${r} tocón${r > 1 ? "es" : ""} votando`} value={`${pct(ok / COB.length)} de aciertos`} sub={r === 1 ? `decir siempre «tarde» ya acierta ${pct(N_MAYOR / COB.length)}` : `último tocón: pesa ${fmt(last.alpha, 2)}`} />}
      controls={
        step === 1 ? (
          <>
            <Btn solid onClick={() => setR(Math.min(60, r + 1))}>
              Siguiente ronda
            </Btn>
            <Btn onClick={() => setR(1)}>Reiniciar</Btn>
          </>
        ) : step >= 2 ? (
          <Range label="Rondas" value={r} min={1} max={60} step={1} onChange={setR} format={(v) => fmt(v, 0)} />
        ) : undefined
      }
    >
      <Canvas label="AdaBoost con tocones sobre pedidos alrededor de un local">
        {(cw, ch) => {
          const s = makeScale(cw, ch, [-4, 4], [-4, 4], MR);
          return (
            <>
              <Clip id="gb-ada" s={s} />
              <Axes s={s} xt={[-4, -2, 0, 2, 4]} yt={[-4, -2, 0, 2, 4]} xl="km al este" yl="km al norte" />
              <g clipPath="url(#gb-ada)">
                <MapaGrilla v={g} nx={NGA} ny={NGA} s={s} b={COB_B} />
                <FronteraGrilla v={g} nx={NGA} ny={NGA} s={s} b={COB_B} />
                <Layer on={step <= 1}>
                  {last.j === 0 ? (
                    <line x1={s.sx(last.thr)} x2={s.sx(last.thr)} y1={s.T} y2={ch - s.B} stroke="var(--coral)" strokeWidth={3} />
                  ) : (
                    <line x1={s.L} x2={cw - s.R} y1={s.sy(last.thr)} y2={s.sy(last.thr)} stroke="var(--coral)" strokeWidth={3} />
                  )}
                </Layer>
                <Puntos ds={COB} s={s} tam={step >= 1 ? tam : undefined} r={4} opacidad={0.92} />
              </g>
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}

/* ═══════════════════════ 3. Residuo a residuo ═══════════════════════ */

export function EscenaResiduos() {
  return (
    <Scene
      id="residuos"
      eyebrow="La idea"
      title="Cada árbol aprende los errores del anterior"
      steps={[
        <>
          <p>
            Arranca con lo más simple, F₀ = el promedio. Abajo, sus residuos (puntos) y el árbol de profundidad 2 que mejor
            los predice (escalera coral).
          </p>
          <p>
            <span className="ac-try">Probá: tocá «Sumar este árbol»</span>
            <br />
            La curva de arriba se corre hacia donde el árbol dice que te equivocaste.
          </p>
        </>,
        <>
          <p>No se suma el árbol entero: se suma un pedazo, controlado por la <Term k="tasa-de-aprendizaje">tasa de aprendizaje</Term> ν.</p>
          <div className="ac-eq">Fₘ(x) = Fₘ₋₁(x) + ν · hₘ(x)</div>
          <p>
            Acá ν = 0,3. La escalera punteada es ν·h, lo que de verdad se suma. Pasos cortos: cada árbol corrige un poco y
            deja trabajo para los siguientes.
          </p>
        </>,
        <>
          <p>
            <span className="ac-try">Probá: mové la cantidad de árboles</span>
            <br />
            Con cada árbol, los residuos de abajo se achican. Hacia los 30 árboles ya no queda forma: sólo el ruido de cada
            día.
          </p>
          <p>Fijate en qué se parece al descenso de gradiente de la regresión lineal: pasos chicos, siempre hacia donde baja el error.</p>
        </>,
        <>
          <p>
            Si seguís sumando, los árboles empiezan a aprender ese ruido: el error de entrenamiento sigue bajando hacia cero,
            y la curva se vuelve nerviosa.
          </p>
          <p>
            Es <Term k="sobreajuste">sobreajuste</Term> otra vez, y en boosting aparece por sumar árboles de más (en random forest
            no pasaba). Dentro de dos capítulos, el laboratorio.
          </p>
        </>,
      ]}
      graphic={(step) => <ResiduosGraphic step={step} />}
    />
  );
}

function ResiduosGraphic({ step }: { step: number }) {
  const [m, setM] = useStepOverride(step, [0, 1, 10, 100][step] ?? 10);
  const F = (x: number) => predBoost(B_CENTRAL, [x], m);
  const next = B_CENTRAL.arboles[Math.min(m, B_CENTRAL.arboles.length - 1)];
  const res = D.map((d) => ({ f: d.f, c: d.c - F(d.f[0]) }));
  const mseTr = errMSE(D, F);
  return (
    <Frame
      readout={<Readout label={`F con ${m} árbol${m === 1 ? "" : "es"}`} value={`MSE ${fmt(mseTr, 0)}`} sub={`en entrenamiento · el ruido de los datos es ~64`} />}
      controls={
        step <= 1 ? (
          <>
            <Btn solid onClick={() => setM(Math.min(100, m + 1))}>
              Sumar este árbol
            </Btn>
            <Btn onClick={() => setM(step === 0 ? 0 : 1)}>Volver</Btn>
          </>
        ) : (
          <Range label="Árboles" value={m} min={0} max={100} step={1} onChange={setM} format={(v) => fmt(v, 0)} />
        )
      }
    >
      <Canvas label="Predicción del boosting arriba y residuos con el próximo árbol abajo">
        {(w, h) => {
          const s = makeScale(w, h, HX, [0, 130], { ...MR, B: h * 0.42 + 24 });
          const rs = makeScale(w, h, HX, [-70, 110], { L: 52, R: 14, T: h * 0.58 + 10, B: 34 });
          return (
            <>
              <Clip id="gb-res" s={s} />
              <Axes s={s} xt={HT} yt={[0, 40, 80, 120]} xf={hora} yl="Pedidos" />
              <g clipPath="url(#gb-res)">
                <PuntosHora ds={D} s={s} r={3.4} />
                <path d={curvaHora(F, s)} fill="none" stroke="#0a0a0a" strokeWidth={2.6} />
              </g>
              <Axes s={rs} xt={HT} yt={[-50, 0, 50, 100]} xf={hora} xl="Hora del día" yl="Residuo" />
              <line x1={rs.L} x2={w - rs.R} y1={rs.sy(0)} y2={rs.sy(0)} stroke="rgba(10,10,15,.3)" />
              <Residuos ds={res} s={rs} f={() => 0} ancho={2} />
              {res.map((d, i) => (
                <circle key={i} cx={rs.sx(d.f[0])} cy={rs.sy(clamp(d.c, -70, 110))} r={2.2} fill="#0a0a0a" />
              ))}
              {m < 100 && (
                <>
                  <path d={curvaHora((x) => predecir(next, [x]), rs)} fill="none" stroke="var(--coral)" strokeWidth={2.4} />
                  <Layer on={step >= 1}>
                    <path d={curvaHora((x) => B_CENTRAL.nu * predecir(next, [x]), rs)} fill="none" stroke="var(--coral)" strokeWidth={1.8} strokeDasharray="5 4" />
                  </Layer>
                </>
              )}
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}
