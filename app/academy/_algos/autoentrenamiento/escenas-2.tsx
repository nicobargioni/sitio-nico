"use client";

import { useEffect, useMemo, useState } from "react";
import { Canvas, Frame, Handle, Layer, Range, Readout, RetoBadge, Scene, Term, clamp, fmt, useReto, useStepOverride } from "@/app/academy/_kit";
import { COLOR, Etiqueta, MS, Mapa, MiniCurva, PuntosSemi, escalaIgual, pct } from "../_semi-comun/dibujo";
import { SIN } from "../_semi-comun/math";
import { BOX, H, KAPPA, LUNAS, SEMILLAS, SET_SEMILLAS, confEn, labDe, mapaDe, rondas } from "./datos";

const XD: [number, number] = [BOX[0], BOX[1]];
const YD: [number, number] = [BOX[2], BOX[3]];
const LAB0 = labDe(SEMILLAS);
const MAPA0 = mapaDe(LAB0);

/* ═══════════════════════ 4. Qué es estar seguro ═══════════════════════ */

export function EscenaConfianza() {
  return (
    <Scene
      id="auto-confianza"
      eyebrow="La teoría"
      title="¿Qué quiere decir que el modelo esté seguro?"
      graphic={(step) => <ConfianzaGraphic step={step} />}
      steps={[
        <>
          <p>
            Hace falta un modelo que, además de responder, diga cuánto confía. Acá usamos uno de los más simples: cada placa
            revisada vota por su clase, y su voto pesa más cuanto más cerca está.
          </p>
          <p className="ac-eq">voto = exp(−distancia² / 2h²)</p>
          <p>
            Es una campana: vale 1 encima de la placa y se apaga a una distancia de unas pocas h (acá h = {fmt(H, 1)}). Se
            llama clasificador de <Term k="ventana-de-parzen">ventanas de Parzen</Term>.
          </p>
          <p>
            <span className="ac-try">Probá: arrastrá el círculo blanco</span>
            <br />
            Las líneas van a las 6 placas revisadas; más gruesas, más pesa su voto.
          </p>
        </>,
        <>
          <p>La confianza en una clase es su parte de los votos, con un detalle:</p>
          <p className="ac-eq">confianza(cian) = votos cian / (κ + votos de todos)</p>
          <p>
            κ = {fmt(KAPPA, 2)} es un voto fijo de «no sé». Cerca de las placas revisadas los votos lo tapan; lejos de todo,
            los votos son casi cero y la confianza se cae. Por eso el mapa se pone blanco en los bordes.
          </p>
          <p>Llevá el círculo a una esquina vacía y mirá cómo baja la confianza.</p>
        </>,
        <>
          <p>
            El umbral es la confianza mínima para aceptar una pseudoetiqueta. Las placas con anillo negro pasan el umbral
            que elijas.
          </p>
          <p>
            <span className="ac-try">Probá: mové el umbral</span>
            <br />
            Más alto, menos placas por ronda pero más seguras. Más bajo, entran muchas de golpe, incluidas las dudosas.
          </p>
          <p>
            En scikit-learn es el parámetro <code>threshold</code> de <code>SelfTrainingClassifier</code>, y por defecto vale
            0,75.
          </p>
        </>,
      ]}
    />
  );
}

function ConfianzaGraphic({ step }: { step: number }) {
  const [p, setP] = useState<[number, number]>([-0.2, 0.2]);
  const [tau, setTau] = useStepOverride(step, 0.9);
  const conf = confEn(p[0], p[1], LAB0);
  const c = conf[1] > conf[0] ? 1 : 0;
  const votos = SEMILLAS.map(([i]) => Math.exp(-((LUNAS[i].x - p[0]) ** 2 + (LUNAS[i].y - p[1]) ** 2) / (2 * H * H)));
  const total = votos.reduce((a, b) => a + b, 0);
  const pasan = useMemo(() => {
    const out = new Set<number>();
    LUNAS.forEach((q, i) => {
      if (LAB0[i] !== SIN) return;
      const cf = confEn(q.x, q.y, LAB0);
      if (Math.max(cf[0], cf[1]) >= tau) out.add(i);
    });
    return out;
  }, [tau]);
  return (
    <Frame
      readout={
        step < 2 ? (
          <Readout
            label={`Confianza en ${c === 1 ? "cian (sana)" : "coral (para mirar)"}`}
            value={pct(conf[c])}
            sub={`votos: ${fmt(total, 2)} · «no sé»: ${fmt(KAPPA, 2)}`}
          />
        ) : (
          <Readout label={`Umbral ${pct(tau, 0)}`} value={`${pasan.size} placas pasan`} sub="son las que entrarían en la primera ronda" />
        )
      }
      controls={step >= 2 ? <Range label="Umbral" value={tau} min={0.5} max={0.99} step={0.01} onChange={setTau} format={(v) => pct(v, 0)} /> : undefined}
    >
      <Canvas label="Mapa de confianza del modelo entrenado con seis placas y un punto de prueba arrastrable">
        {(w, h) => {
          const s = escalaIgual(w, h, XD, YD, MS);
          return (
            <>
              <Mapa g={MAPA0} s={s} fuerza={0.42} />
              <rect x={s.L} y={s.T} width={w - s.L - s.R} height={h - s.T - s.B} fill="none" stroke="rgba(10,10,15,.1)" rx={6} />
              <Layer on={step < 2}>
                {SEMILLAS.map(([i], k) => (
                  <line key={i} x1={s.sx(p[0])} y1={s.sy(p[1])} x2={s.sx(LUNAS[i].x)} y2={s.sy(LUNAS[i].y)} stroke={COLOR[LUNAS[i].c]} strokeWidth={0.6 + 5 * votos[k]} opacity={0.3 + 0.7 * Math.min(1, votos[k] * 3)} />
                ))}
              </Layer>
              <PuntosSemi pts={LUNAS} s={s} lab={LAB0} semillas={SET_SEMILLAS} anillo={step >= 2 ? pasan : undefined} apagar />
              <Layer on={step < 2} interactive={step < 2}>
                <Handle cx={s.sx(p[0])} cy={s.sy(p[1])} pulse color={COLOR[c]} label="Punto de prueba" onDrag={(x, y) => setP([clamp(s.ix(x), XD[0], XD[1]), clamp(s.iy(y), YD[0], YD[1])])} />
                <Etiqueta x={s.sx(p[0]) + 13} y={s.sy(p[1]) - 12} color={COLOR[c]}>
                  {pct(conf[c], 0)}
                </Etiqueta>
              </Layer>
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}

/* ═══════════════════════ 5. El umbral ═══════════════════════ */

export function EscenaUmbral() {
  const r60 = rondas(SEMILLAS, 0.6);
  const r97 = rondas(SEMILLAS, 0.97);
  const r90 = rondas(SEMILLAS, 0.9);
  const f60 = r60[r60.length - 1];
  return (
    <Scene
      id="auto-umbral"
      eyebrow="Laboratorio"
      title="El umbral decide qué tan rápido te equivocás"
      graphic={(step) => <UmbralGraphic step={step} />}
      steps={[
        <>
          <p>
            Acá corrés el autoentrenamiento completo, hasta que no entra nadie más. El mapa es el modelo final y las cruces
            marcan pseudoetiquetas equivocadas.
          </p>
          <p>
            Con umbral de 90 %, en {r90.length - 1} rondas llega a {pct(r90[r90.length - 1].acc)} sin una sola
            pseudoetiqueta mal.
          </p>
        </>,
        <>
          <p>
            Bajá el umbral a 60 %. En la primera ronda entra casi todo, incluidas las placas de las puntas que el modelo
            todavía corta mal. Termina en {pct(f60.acc)} con {f60.malas} pseudoetiquetas equivocadas.
          </p>
          <p>
            Esa es la trampa del método. Una pseudoetiqueta mal entra al entrenamiento como si fuera verdad, el modelo se
            vuelve más seguro de su error y lo contagia a las vecinas. Se llama{" "}
            <Term k="sesgo-de-confirmacion">sesgo de confirmación</Term>.
          </p>
          <p>
            <span className="ac-try">Probá: mové el umbral</span>
          </p>
        </>,
        <>
          <p>
            Ahora el otro extremo: 97 %. Con 6 placas, ninguna gris llega a esa confianza, porque el voto de «no sé» no lo
            permite. El modelo queda como estaba, en {pct(r97[r97.length - 1].acc)}. Demasiado exigente y no aprende nada.
          </p>
          <p>
            Hay una alternativa al umbral: sumar por ronda las k placas más seguras, sin importar su confianza. En
            scikit-learn es <code>criterion=&quot;k_best&quot;</code>.
          </p>
        </>,
      ]}
    />
  );
}

function UmbralGraphic({ step }: { step: number }) {
  const [tau, setTau] = useStepOverride(step, step === 1 ? 0.6 : step === 2 ? 0.97 : 0.9);
  const R = useMemo(() => rondas(SEMILLAS, tau), [tau]);
  const fin = R[R.length - 1];
  const mapa = useMemo(() => mapaDe(fin.lab), [fin]);
  const mal = useMemo(() => {
    const m = new Set<number>();
    fin.lab.forEach((l, i) => {
      if (l !== SIN && l !== LUNAS[i].c) m.add(i);
    });
    return m;
  }, [fin]);
  const primeroAl100 = R.findIndex((q) => q.acc >= 0.9999);
  const [done, mark] = useReto("cien-en-3");
  useEffect(() => {
    if (!done && primeroAl100 >= 0 && primeroAl100 <= 3) mark();
  }, [done, mark, primeroAl100]);
  return (
    <Frame
      readout={<Readout label={`Umbral ${pct(tau, 0)} · ${R.length - 1} rondas`} value={`acierta ${pct(fin.acc)}`} sub={`${fin.malas} pseudoetiquetas equivocadas`} />}
      controls={
        <>
          <Range label="Umbral" value={tau} min={0.5} max={0.99} step={0.01} onChange={setTau} format={(v) => pct(v, 0)} />
          <RetoBadge done={done}>100 % en 3 rondas</RetoBadge>
        </>
      }
    >
      <Canvas label="Resultado final del autoentrenamiento según el umbral, con las pseudoetiquetas equivocadas marcadas con una cruz">
        {(w, h) => {
          const s = escalaIgual(w, h, XD, YD, MS);
          const cw = Math.min(170, w * 0.42);
          return (
            <>
              <Mapa g={mapa} s={s} />
              <rect x={s.L} y={s.T} width={w - s.L - s.R} height={h - s.T - s.B} fill="none" stroke="rgba(10,10,15,.1)" rx={6} />
              <PuntosSemi pts={LUNAS} s={s} lab={fin.lab} semillas={SET_SEMILLAS} mal={mal} />
              <MiniCurva ys={R.map((q) => q.acc)} x={w - s.R - cw - 4} y={h - s.B - 74} w={cw} h={70} y0={0.8} y1={1} marca={R.length - 1} titulo="acierto por ronda" />
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}
