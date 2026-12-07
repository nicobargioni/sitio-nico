"use client";

import { useEffect, useMemo, useState } from "react";
import { useReproducir } from "./escenas-1";
import { Btn, Canvas, Frame, Layer, Range, Readout, RetoBadge, Scene, Term, fmt, useReducedMotion, useReto, useStepOverride, useStepReset } from "@/app/academy/_kit";
import { MS, MiniCurva, escalaIgual, pct } from "../_semi-comun/dibujo";
import { SIN, aciertos, grafoKnn, grafoRbf, leerF, propagar } from "../_semi-comun/math";
import { Aristas, PuntosTinta } from "./dibujo";
import { ANILLOS, BOX, DOS, D_AN, N, VEINTE } from "./datos";

const XD: [number, number] = [BOX[0], BOX[1]];
const YD: [number, number] = [BOX[2], BOX[3]];
const VERDAD = ANILLOS.map((p) => p.c);
const SET_DOS = new Set(DOS.map((s) => s[0]));
const G6 = grafoKnn(D_AN, N, 6);
const H6 = propagar(G6, DOS, 2, "fija", 0, 60);
const accDe = (F: Float64Array, sem: [number, number][] = DOS) => aciertos(leerF(F, N, 2).clase, VERDAD, sem);
const conTinta = (F: Float64Array) => Array.from(leerF(F, N, 2).clase).filter((c) => c >= 0).length;
const CURVA = H6.map((F) => conTinta(F) / N);
const TOPE = 30;

/* ═══════════════════════ 4. La tinta ═══════════════════════ */

export function EscenaTinta() {
  return (
    <Scene
      id="prop-tinta"
      eyebrow="La teoría · paso 2"
      title="La tinta se reparte entre vecinos"
      graphic={(step) => <TintaGraphic step={step} />}
      steps={[
        <>
          <p>
            Cada reseña guarda dos números: cuánta tinta coral y cuánta cian tiene. Juntos forman una tabla que se llama F,
            con una fila por reseña. Al principio sólo las dos leídas tienen tinta.
          </p>
        </>,
        <>
          <p>Un paso del contagio, para cada reseña sin etiqueta:</p>
          <p className="ac-eq">F(i) ← promedio de F(j) para los vecinos j de i</p>
          <p>
            y después a las leídas se les vuelve a poner su etiqueta original, para que nunca la pierdan. Con pesos en las
            aristas, el promedio es ponderado: en notación de matrices, F ← D⁻¹ W F, donde W tiene los pesos y D la suma de
            pesos de cada fila.
          </p>
          <p>
            <span className="ac-try">Probá: tocá «Un paso» o «Reproducir»</span>
          </p>
        </>,
        <>
          <p>
            Después de unos cuantos pasos F deja de cambiar. Ese punto fijo tiene nombre: cada reseña queda con el promedio
            exacto de sus vecinos, como la temperatura de una chapa cuando se estabiliza entre una punta caliente y una fría.
          </p>
          <p>
            Se puede calcular de una vez, sin pasos, resolviendo un sistema de ecuaciones. Los pasos sirven para ver cómo
            avanza la tinta y para cuando los datos son tantos que el sistema no entra en memoria.
          </p>
        </>,
      ]}
    />
  );
}

function TintaGraphic({ step }: { step: number }) {
  const [t, setT] = useState(0);
  const [on, setOn] = useState(false);
  const reduce = useReducedMotion();
  useStepReset(step, (s) => {
    setOn(false);
    setT(s === 2 ? TOPE : 0);
  });
  useReproducir(on, t, TOPE, 160, setT);
  const corriendo = on && t < TOPE;
  const F = H6[t];
  return (
    <Frame
      readout={<Readout label={`Paso ${t}`} value={`${conTinta(F)} de ${N} con tinta`} sub={`acierta ${pct(accDe(F))} de las que tienen color`} />}
      controls={
        step >= 1 ? (
          <>
            <Btn solid onClick={() => setT((v) => Math.min(TOPE, v + 1))} disabled={t >= TOPE}>
              Un paso
            </Btn>
            <Btn
              onClick={() => {
                if (reduce) return setT(TOPE);
                if (t >= TOPE) setT(0);
                setOn(true);
              }}
              disabled={corriendo}
            >
              Reproducir
            </Btn>
            <Btn onClick={() => (setOn(false), setT(0))} disabled={t === 0}>
              Reiniciar
            </Btn>
          </>
        ) : undefined
      }
    >
      <Canvas label="La tinta avanza por el grafo de vecinos paso a paso">
        {(w, h) => {
          const s = escalaIgual(w, h, XD, YD, MS);
          const cw = Math.min(160, w * 0.38);
          return (
            <>
              <Aristas pts={ANILLOS} g={G6} s={s} F={F} opacidad={0.5} />
              <PuntosTinta pts={ANILLOS} s={s} F={F} semillas={SET_DOS} />
              <MiniCurva ys={CURVA.slice(0, t + 1)} x={w - s.R - cw} y={h - s.B - 70} w={cw} h={66} y0={0} y1={1} marca={t} titulo="% con tinta por paso" />
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}

/* ═══════════════════════ 5. Pesos con campana ═══════════════════════ */

export function EscenaSigma() {
  return (
    <Scene
      id="prop-sigma"
      eyebrow="Laboratorio"
      title="¿Hasta dónde llega un contagio?"
      graphic={(step) => <SigmaGraphic step={step} />}
      steps={[
        <>
          <p>
            La otra forma de armar el grafo: unir a todos con todos, pero con un peso que cae con la distancia, la misma
            campana del autoentrenamiento.
          </p>
          <p className="ac-eq">w(i, j) = exp(−distancia² / 2σ²)</p>
          <p>
            σ (sigma) dice hasta dónde llega la influencia de cada punto. El círculo punteado alrededor de cada reseña leída
            tiene radio 2σ. Con σ = 0,25 acierta todo.
          </p>
        </>,
        <>
          <p>
            <span className="ac-try">Probá: mové σ</span>
            <br />
            Con σ grande, cada reseña escucha a medio mundo: los dos anillos se mezclan y la frontera vuelve a ser casi una
            recta. Con σ muy chico, los pesos se apagan antes de llegar al vecino y quedan reseñas sin tinta.
          </p>
        </>,
        <>
          <p>
            En scikit-learn es <code>kernel=&quot;rbf&quot;</code> con <code>gamma</code>, que es 1 / 2σ². El valor por
            defecto, <code>gamma=20</code>, equivale a σ ≈ 0,16, y sólo sirve si tus columnas están en una escala parecida a
            esa. Por eso conviene <Term k="escalado">escalar</Term> los datos antes, y probar también el grafo de k vecinos,
            que no depende de la escala.
          </p>
        </>,
      ]}
    />
  );
}

function SigmaGraphic({ step }: { step: number }) {
  const [sg, setSg] = useStepOverride(step, step === 1 ? 0.9 : 0.25);
  const info = useMemo(() => {
    const g = grafoRbf(D_AN, N, sg);
    const H = propagar(g, DOS, 2, "fija", 0, 300);
    const F = H[H.length - 1];
    return { F, acc: accDe(F), gris: N - conTinta(F) };
  }, [sg]);
  return (
    <Frame
      readout={<Readout label={`σ = ${fmt(sg, 2)}`} value={`acierta ${pct(info.acc)}`} sub={`${info.gris} reseñas sin tinta`} />}
      controls={step >= 1 ? <Range label="σ" value={sg} min={0.08} max={1.2} step={0.01} onChange={setSg} format={(v) => fmt(v, 2)} /> : undefined}
    >
      <Canvas label="Propagación con pesos de campana según el ancho sigma">
        {(w, h) => {
          const s = escalaIgual(w, h, XD, YD, MS);
          const rpx = 2 * sg * (s.sx(1) - s.sx(0));
          return (
            <>
              {DOS.map(([i]) => (
                <circle key={i} cx={s.sx(ANILLOS[i].x)} cy={s.sy(ANILLOS[i].y)} r={rpx} fill="rgba(10,10,15,.03)" stroke="#555" strokeDasharray="5 4" />
              ))}
              <PuntosTinta pts={ANILLOS} s={s} F={info.F} semillas={SET_DOS} />
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}

/* ═══════════════════════ 6. Pintá vos ═══════════════════════ */

const MAL_VEINTE = new Set(VEINTE.filter(([i, c]) => c !== ANILLOS[i].c).map(([i]) => i));

export function EscenaPintar() {
  return (
    <Scene
      id="prop-pintar"
      eyebrow="Laboratorio"
      title="Pintá vos, y equivocate a propósito"
      graphic={(step) => <PintarGraphic step={step} />}
      steps={[
        <>
          <p>
            Ahora leíste 20 reseñas, pero en 3 te equivocaste al anotar: son las que tienen cruz. Con las etiquetas fijas,
            como en <code>LabelPropagation</code>, esas 3 nunca cambian y tiñen su zona del color equivocado.
          </p>
        </>,
        <>
          <p>
            <span className="ac-try">Probá: tocá reseñas para pintarlas</span>
            <br />
            Cada toque cambia la etiqueta: sin etiqueta → coral → cian → sin etiqueta. La propagación corre otra vez al
            instante.
          </p>
          <p>Probá pintar de cian una reseña del anillo de afuera y mirá cuánto se contagia.</p>
        </>,
        <>
          <p>
            <code>LabelSpreading</code>, la variante de Zhou, no clava las etiquetas. En cada paso mezcla lo que dicen los
            vecinos con la etiqueta original:
          </p>
          <p className="ac-eq">F ← α · (lo que dicen los vecinos) + (1 − α) · Y</p>
          <p>
            Y es la tabla de etiquetas que diste. Con α cerca de 1 confía mucho en los vecinos, y una etiqueta rodeada de
            vecinos que opinan otra cosa termina dada vuelta.
          </p>
          <p>
            <span className="ac-try">Probá: subí α hasta corregir las 3</span>
          </p>
        </>,
      ]}
    />
  );
}

function PintarGraphic({ step }: { step: number }) {
  const [lab, setLab] = useState<Int8Array>(() => {
    const l = new Int8Array(N).fill(SIN);
    for (const [i, c] of VEINTE) l[i] = c;
    return l;
  });
  const [alpha, setAlpha] = useStepOverride(step, 0.8);
  const suave = step >= 2;
  useStepReset(step, (s) => {
    if (s === 0) {
      const l = new Int8Array(N).fill(SIN);
      for (const [i, c] of VEINTE) l[i] = c;
      setLab(l);
    }
  });
  const sem = useMemo(() => {
    const o: [number, number][] = [];
    lab.forEach((c, i) => {
      if (c !== SIN) o.push([i, c]);
    });
    return o;
  }, [lab]);
  const setSem = useMemo(() => new Set(sem.map((q) => q[0])), [sem]);
  const info = useMemo(() => {
    const H = propagar(G6, sem, 2, suave ? "suave" : "fija", alpha, 300);
    const F = H[H.length - 1];
    const r = leerF(F, N, 2);
    const malas = sem.filter(([i, c]) => c !== VERDAD[i]);
    const corregidas = malas.filter(([i]) => r.clase[i] === VERDAD[i]).length;
    let ok = 0;
    for (let i = 0; i < N; i++) if (r.clase[i] === VERDAD[i]) ok++;
    return { F, acc: ok / N, malas: malas.length, corregidas };
  }, [sem, suave, alpha]);
  const mal = useMemo(() => new Set(sem.filter(([i, c]) => c !== VERDAD[i]).map(([i]) => i)), [sem]);
  const [done, mark] = useReto("tres-mal");
  const siguenMal = [...MAL_VEINTE].every((i) => lab[i] !== SIN && lab[i] !== VERDAD[i]);
  useEffect(() => {
    if (suave && siguenMal && info.acc >= 0.9999 && !done) mark();
  }, [suave, siguenMal, info.acc, done, mark]);
  return (
    <Frame
      readout={
        <Readout
          label={suave ? `Etiquetas suaves (LabelSpreading), α = ${fmt(alpha, 2)}` : "Etiquetas fijas (LabelPropagation)"}
          value={`acierta ${pct(info.acc)}`}
          sub={`${sem.length} leídas · ${info.malas} mal anotadas · ${info.corregidas} corregidas`}
        />
      }
      controls={
        step >= 1 ? (
          <>
            {suave && <Range label="α" value={alpha} min={0.5} max={0.99} step={0.01} onChange={setAlpha} format={(v) => fmt(v, 2)} />}
            {suave && <RetoBadge done={done}>100 % con las 3 cruces puestas</RetoBadge>}
            {!suave && (
              <Btn
                onClick={() => {
                  const l = new Int8Array(N).fill(SIN);
                  for (const [i, c] of VEINTE) l[i] = c;
                  setLab(l);
                }}
              >
                Volver a las 20
              </Btn>
            )}
          </>
        ) : undefined
      }
    >
      <Canvas label="Reseñas con veinte etiquetas, tres equivocadas; tocá un punto para cambiar su etiqueta">
        {(w, h) => {
          const s = escalaIgual(w, h, XD, YD, MS);
          return (
            <>
              <Aristas pts={ANILLOS} g={G6} s={s} F={info.F} opacidad={0.4} />
              <PuntosTinta pts={ANILLOS} s={s} F={info.F} semillas={setSem} mal={mal} />
              <Layer on={step >= 1} interactive={step >= 1}>
                {ANILLOS.map((p, i) => (
                  <circle
                    key={i}
                    cx={s.sx(p.x)}
                    cy={s.sy(p.y)}
                    r={8}
                    fill="transparent"
                    style={{ cursor: "pointer" }}
                    onClick={() =>
                      setLab((l) => {
                        const n = l.slice();
                        n[i] = n[i] === SIN ? 0 : n[i] === 0 ? 1 : SIN;
                        return n;
                      })
                    }
                  >
                    <title>Cambiar la etiqueta de esta reseña</title>
                  </circle>
                ))}
              </Layer>
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}
