"use client";

import { useMemo } from "react";
import { Axes, Btn, Canvas, Frame, Layer, MR, Range, Readout, RetoBadge, Scene, Term, clamp, fmt, makeScale, useReto, useStepOverride } from "@/app/academy/_kit";
import { boost, predBoost, type Boost } from "../_arboles-comun/arbol";
import { Clip, FronteraGrilla, MapaGrilla, Puntos, grilla, linea, pct } from "../_arboles-comun/dibujo";
import { B_CENTRAL, D, DT, D_RAROS, PROMO, PROMO_B, RAROS, accPromo, boostPerdida, boostPromo, curvas, errMSE } from "./math";
import { HT, HX, PuntosHora, curvaHora, hora } from "./escenas-1";

/* ═══════════════════════ 4. Por qué se llama «gradient» ═══════════════════════ */

export function EscenaGradiente() {
  return (
    <Scene
      id="gradiente"
      eyebrow="El nombre"
      title="El residuo es un gradiente disfrazado"
      steps={[
        <>
          <p>
            Con el error al cuadrado, la pérdida de cada hora es L = ½·(y − F)². Si te preguntás hacia dónde mover la
            predicción F para que baje, la respuesta es su <Term k="gradiente">gradiente</Term> cambiado de signo:
          </p>
          <div className="ac-eq">−∂L/∂F = y − F = el residuo</div>
          <p>
            Las flechas muestran eso para cada hora, después de 3 árboles. Cada árbol nuevo aprende las flechas: es un paso de{" "}
            <Term k="descenso-de-gradiente">descenso de gradiente</Term> que mueve la curva entera en lugar de unos pesos.
          </p>
        </>,
        <>
          <p>
            La ventaja: sirve para cualquier error que se pueda derivar. Con el error absoluto, L = |y − F|, el gradiente es
            sólo el signo: +1 o −1. Las flechas pasan a medir todas lo mismo; importa la dirección, no la distancia.
          </p>
          <p>
            <span className="ac-try">Probá: cambiá la pérdida</span>
            <br />
            Esas flechas son los <Term k="pseudo-residuo">pseudo-residuos</Term> que aprende cada árbol.
          </p>
        </>,
        <>
          <p>
            ¿Para qué sirve? Sumé cinco horas raras, <Term k="outlier">valores atípicos</Term>: tres de una promo que se viralizó y una caída de la app (los puntos coral).
          </p>
          <p>
            <span className="ac-try">Probá: cambiá entre las dos pérdidas</span>
            <br />
            Con el cuadrado, el boosting persigue cada punto raro con un pico. Con el absoluto, casi ni los mira. En las horas
            normales de otros días, el error es enorme en el primer caso.
          </p>
        </>,
        <>
          <p>
            Para <Term k="clasificacion">clasificar</Term> se usa la <Term k="perdida-logistica">pérdida logística</Term>: el modelo suma puntajes, una curva en
            S los convierte en probabilidad p, y el pseudo-residuo de cada caso es y − p.
          </p>
          <p>
            Es el mismo algoritmo con otra pérdida. En scikit-learn se elige con <code className="font-mono text-[0.9em]">loss</code>:
            «squared_error», «absolute_error», «huber» o «log_loss».
          </p>
        </>,
      ]}
      graphic={(step) => <GradienteGraphic step={step} />}
    />
  );
}

function GradienteGraphic({ step }: { step: number }) {
  const [abs, setAbs] = useStepOverride(step, step === 1);
  const raros = step === 2;
  const b = raros ? boostPerdida(abs ? "absoluta" : "cuadratica") : B_CENTRAL;
  const F = (x: number) => (raros ? predBoost(b, [x]) : predBoost(B_CENTRAL, [x], 3));
  const ds = raros ? D_RAROS : D;
  const mseTe = raros ? errMSE(DT, F) : 0;
  return (
    <Frame
      readout={
        raros ? (
          <Readout label={`Pérdida ${abs ? "absoluta" : "al cuadrado"} · 150 árboles`} value={`MSE ${fmt(mseTe, 0)}`} sub="en horas normales de otros días" />
        ) : step === 3 ? (
          <Readout label="Pérdida logística" value="pseudo-residuo = y − p" sub="lo vas a ver en el capítulo de la promo" />
        ) : (
          <Readout label={abs ? "Pérdida absoluta: −gradiente = signo" : "Pérdida al cuadrado: −gradiente = residuo"} value={abs ? "flechas de igual largo" : "flechas = residuos"} sub="predicción con 3 árboles" />
        )
      }
      controls={
        step >= 1 && step <= 2 ? (
          <>
            <Btn active={!abs} onClick={() => setAbs(false)}>
              Al cuadrado
            </Btn>
            <Btn active={abs} onClick={() => setAbs(true)}>
              Absoluta
            </Btn>
          </>
        ) : undefined
      }
    >
      <Canvas label="Pedidos por hora con las flechas de gradiente o el ajuste según la pérdida">
        {(w, h) => {
          const s = makeScale(w, h, HX, [0, 220], MR);
          const L = 16;
          return (
            <>
              <Clip id="gb-grad" s={s} />
              <Axes s={s} xt={HT} yt={[0, 50, 100, 150, 200]} xf={hora} xl="Hora del día" yl="Pedidos" />
              <g clipPath="url(#gb-grad)">
                <defs>
                  <marker id="gb-ar-c" viewBox="0 0 8 8" refX="4" refY="4" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
                    <path d="M0,0 L8,4 L0,8z" fill="var(--cyan)" />
                  </marker>
                  <marker id="gb-ar-k" viewBox="0 0 8 8" refX="4" refY="4" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
                    <path d="M0,0 L8,4 L0,8z" fill="var(--coral)" />
                  </marker>
                </defs>
                <Layer on={!raros && step <= 1}>
                  {D.map((d, i) => {
                    const p = F(d.f[0]);
                    const up = d.c >= p;
                    const y0 = s.sy(p);
                    const y1 = abs ? y0 + (up ? -L : L) : s.sy(d.c);
                    if (Math.abs(y1 - y0) < 3) return null;
                    return <line key={i} x1={s.sx(d.f[0])} x2={s.sx(d.f[0])} y1={y0} y2={y1} stroke={up ? "var(--cyan)" : "var(--coral)"} strokeWidth={1.8} markerEnd={`url(#gb-ar-${up ? "c" : "k"})`} />;
                  })}
                </Layer>
                <PuntosHora ds={raros ? D : ds} s={s} r={3.6} />
                {raros &&
                  RAROS.map((d, i) => <circle key={i} cx={s.sx(d.f[0])} cy={s.sy(d.c)} r={6} fill="var(--coral)" stroke="#fff" strokeWidth={1.6} />)}
                <path d={curvaHora(F, s, HX, 500)} fill="none" stroke="#0a0a0a" strokeWidth={2.6} />
              </g>
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}

/* ═══════════════════════ 5. Laboratorio: tasa y cantidad de árboles ═══════════════════════ */

const cacheNu = new Map<number, { b: Boost; tr: number[]; te: number[] }>();
function labNu(nu: number) {
  const k = Math.round(nu * 100);
  let v = cacheNu.get(k);
  if (!v) {
    const b = boost(D, { M: 300, nu: k / 100, maxDepth: 2 });
    v = { b, ...curvas(b) };
    cacheNu.set(k, v);
  }
  return v;
}
const META = 95;

export function EscenaLaboratorio() {
  return (
    <Scene
      id="laboratorio"
      eyebrow="El laboratorio"
      title="Cuántos árboles y qué tan largo cada paso"
      steps={[
        <>
          <p>
            Dos perillas mandan en el boosting: la tasa de aprendizaje ν y la cantidad de árboles. Abajo, el <Term k="mse">MSE</Term> en
            entrenamiento (gris) y en 400 horas de otros días, el <Term k="train-test">test</Term> (cian), según cuántos árboles sumaste.
          </p>
          <p>
            Con ν = 0,3, el error de test toca su mínimo (círculo coral) y después sube: con 300 árboles, la curva de arriba
            persigue el ruido.
          </p>
        </>,
        <>
          <p>
            <span className="ac-try">Probá: bajá ν a 0,05</span>
            <br />
            Hacen falta muchos más árboles para llegar, pero el fondo del valle es más ancho: equivocarte en la cantidad de
            árboles cuesta menos. La regla práctica es una ν chica y muchos árboles, si tenés tiempo de cómputo.
          </p>
        </>,
        <>
          <p>
            ¿Cómo se elige dónde frenar sin mirar el test? Con un conjunto de validación: se sigue sumando árboles mientras el
            error de validación baje, y se frena cuando deja de mejorar. Se llama <Term k="parada-temprana">parada temprana</Term>.
          </p>
          <p>
            <span className="ac-try">Desafío: dejá el error de test por debajo de {META}</span>
            <br />
            Mové las dos perillas.
          </p>
        </>,
        <>
          <p>
            Hay más frenos: árboles poco profundos (de 2 a 8 niveles), entrenar cada árbol con una parte al azar de las filas
            (<code className="font-mono text-[0.9em]">subsample</code>, como en el bosque) y la{" "}
            <Term k="regularizacion">regularización</Term> de las hojas que agregó XGBoost.
          </p>
          <p>Son todos <Term k="hiperparametro">hiperparámetros</Term>. Por eso el boosting rinde mucho pero pide más cuidado que un bosque.</p>
        </>,
      ]}
      graphic={(step) => <LabGraphic step={step} />}
    />
  );
}

function LabGraphic({ step }: { step: number }) {
  const [nu, setNu] = useStepOverride(step, step === 1 ? 0.05 : 0.3);
  const [m, setM] = useStepOverride(step, step === 0 ? 300 : step === 1 ? 300 : 60);
  const lab = useMemo(() => labNu(nu), [nu]);
  const best = lab.te.reduce((bi, v, i) => (v < lab.te[bi] ? i : bi), 1);
  const [done, mark] = useReto("test-95");
  const te = lab.te[m];
  const check = (nn: number, mm: number) => {
    if (labNu(nn).te[mm] < META) mark();
  };
  return (
    <Frame
      readout={<Readout label={`ν = ${fmt(nu, 2)} · ${m} árboles`} value={`test ${fmt(te, 0)}`} sub={`train ${fmt(lab.tr[m], 0)} · mínimo de test ${fmt(lab.te[best], 0)} con ${best} árboles`} />}
      controls={
        <>
          <Range
            label="ν"
            value={nu}
            min={0.05}
            max={1}
            step={0.05}
            onChange={(v) => {
              setNu(v);
              check(v, m);
            }}
            format={(v) => fmt(v, 2)}
          />
          <Range
            label="Árboles"
            value={m}
            min={1}
            max={300}
            step={1}
            onChange={(v) => {
              setM(v);
              check(nu, v);
            }}
            format={(v) => fmt(v, 0)}
          />
          {step === 2 && <RetoBadge done={done || te < META}>test &lt; {META}</RetoBadge>}
        </>
      }
    >
      <Canvas label="Ajuste del boosting y curvas de error en entrenamiento y test según la cantidad de árboles">
        {(w, h) => {
          const s = makeScale(w, h, HX, [0, 130], { ...MR, B: h * 0.44 + 24 });
          const cs = makeScale(w, h, [0, 300], [0, 300], { L: 52, R: 14, T: h * 0.56 + 10, B: 34 });
          const pts = (arr: number[]) => linea(arr.map((v, i) => [i, clamp(v, 0, 300)]), cs);
          return (
            <>
              <Clip id="gb-lab" s={s} />
              <Axes s={s} xt={HT} yt={[0, 40, 80, 120]} xf={hora} yl="Pedidos" />
              <g clipPath="url(#gb-lab)">
                <PuntosHora ds={D} s={s} r={3.2} />
                <path d={curvaHora((x) => predBoost(lab.b, [x], m), s, HX, 500)} fill="none" stroke="#0a0a0a" strokeWidth={2.4} />
              </g>
              <Axes s={cs} xt={[0, 100, 200, 300]} yt={[0, 100, 200, 300]} xl="Árboles" yl="MSE" />
              <line x1={cs.L} x2={w - cs.R} y1={cs.sy(64)} y2={cs.sy(64)} stroke="rgba(10,10,15,.25)" strokeDasharray="3 3" />
              <text x={w - cs.R - 2} y={cs.sy(64) + 13} textAnchor="end" fontSize={11} fill="var(--muted)">
                ruido de los datos
              </text>
              <path d={pts(lab.tr)} fill="none" stroke="#9aa0a8" strokeWidth={2} />
              <path d={pts(lab.te)} fill="none" stroke="var(--cyan)" strokeWidth={2.6} />
              <circle cx={cs.sx(best)} cy={cs.sy(lab.te[best])} r={6} fill="none" stroke="var(--coral)" strokeWidth={2} />
              <line x1={cs.sx(m)} x2={cs.sx(m)} y1={cs.T} y2={h - cs.B} stroke="#0a0a0a" strokeDasharray="4 3" />
              <circle cx={cs.sx(m)} cy={cs.sy(clamp(te, 0, 300))} r={4.5} fill="#0a0a0a" />
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}

/* ═══════════════════════ 6. Profundidad = interacciones ═══════════════════════ */

const NGP = 40;

export function EscenaInteraccion() {
  return (
    <Scene
      id="interaccion"
      eyebrow="Qué tan grande cada árbol"
      title="Una promo que depende de dos cosas a la vez"
      steps={[
        <>
          <p>
            Una app lanzó una promo y quiere saber quién la usa. Cada punto es un cliente según su edad y la hora de la compra
            (datos ilustrativos). <span className="ac-c">Cian</span>: la usó.
          </p>
          <p>
            Los menores de 40 la usan de noche y los mayores, de día. Mirando sólo la edad o sólo la hora no se ve nada: hay
            una <Term k="interaccion">interacción</Term>.
          </p>
        </>,
        <>
          <p>
            Con tocones, cada árbol hace una sola pregunta. Por más que sumes cien, el modelo queda como «un puntaje por edad
            más un puntaje por hora», y eso no puede dibujar un tablero cruzado.
          </p>
          <p>
            <span className="ac-try">Probá: sumá árboles con tocones</span> La <Term k="exactitud">exactitud</Term> no pasa de lo que ves arriba.
          </p>
        </>,
        <>
          <p>
            Con árboles de dos niveles, cada uno puede preguntar la edad y después la hora. Ahora sí aparece el tablero en la <Term k="frontera-de-decision">frontera</Term>.
          </p>
          <p>
            <span className="ac-try">Probá: cambiá la profundidad</span>
            <br />
            La regla: la <Term k="profundidad-maxima">profundidad</Term> de cada árbol es cuántas variables pueden combinarse en una interacción.
          </p>
        </>,
        <>
          <p>
            En datos reales hay interacciones de muchas variables, y por eso los árboles del boosting suelen tener de 3 a 8
            niveles. XGBoost usa 6 por defecto.
          </p>
          <p>
            Fijate en la diferencia con el bosque: allá cada árbol crecía entero y fuerte; acá cada uno es chico y débil, y la
            fuerza sale de la fila.
          </p>
        </>,
      ]}
      graphic={(step) => <InteraccionGraphic step={step} />}
    />
  );
}

function InteraccionGraphic({ step }: { step: number }) {
  const [depth, setDepth] = useStepOverride(step, step >= 2 ? 2 : 1);
  const [m, setM] = useStepOverride(step, step === 0 ? 1 : 100);
  const b = useMemo(() => boostPromo(depth), [depth]);
  const g = useMemo(() => grilla((f) => predBoost(b, f, m), PROMO_B, NGP, NGP), [b, m]);
  const acc = accPromo(b, m);
  return (
    <Frame
      readout={
        step === 0 ? (
          <Readout label="Clientes de la promo" value={`${PROMO.length} compras`} sub="datos ilustrativos" />
        ) : (
          <Readout label={`${m} árbol${m > 1 ? "es" : ""} de ${depth === 1 ? "una pregunta" : `${depth} niveles`}`} value={`${pct(acc)} de aciertos`} sub="en 600 compras nuevas" />
        )
      }
      controls={
        step >= 1 ? (
          <>
            <Range label="Árboles" value={m} min={1} max={100} step={1} onChange={setM} format={(v) => fmt(v, 0)} />
            {step >= 2 && (
              <>
                <Btn active={depth === 1} onClick={() => setDepth(1)}>
                  Tocones
                </Btn>
                <Btn active={depth === 2} onClick={() => setDepth(2)}>
                  2 niveles
                </Btn>
              </>
            )}
          </>
        ) : undefined
      }
    >
      <Canvas label="Clientes según edad y hora de compra, con la zona donde el boosting predice que usan la promo">
        {(w, h) => {
          const s = makeScale(w, h, [PROMO_B[0], PROMO_B[1]], [PROMO_B[2], PROMO_B[3]], MR);
          return (
            <>
              <Clip id="gb-promo" s={s} />
              <Axes s={s} xt={[20, 30, 40, 50, 60, 70]} yt={[8, 12, 16, 20, 24]} yf={hora} xl="Edad" yl="Hora de la compra" />
              <g clipPath="url(#gb-promo)">
                <Layer on={step >= 1}>
                  <MapaGrilla v={g} nx={NGP} ny={NGP} s={s} b={PROMO_B} />
                  <FronteraGrilla v={g} nx={NGP} ny={NGP} s={s} b={PROMO_B} />
                </Layer>
                <Puntos ds={PROMO} s={s} r={3.6} opacidad={0.9} />
              </g>
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}
