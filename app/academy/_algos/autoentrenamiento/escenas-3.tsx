"use client";

import { useMemo, useState } from "react";
import { Btn, Canvas, Frame, Layer, Range, Readout, Scene, Term, useStepOverride, useStepReset } from "@/app/academy/_kit";
import { COLOR, Digito, MS, Mapa, MiniCurva, OK, PuntosSemi, escalaIgual, pct } from "../_semi-comun/dibujo";
import { DIG_X, DIG_Y, SIN, aciertos, autoentrenar, dDigitos, semillasDigitos } from "../_semi-comun/math";
import { BOX, D_PISADAS, LUNAS, PISADAS, SEMILLAS, SEM_PISADAS, mapaDe, rondas } from "./datos";

const XD: [number, number] = [BOX[0], BOX[1]];
const YD: [number, number] = [BOX[2], BOX[3]];

/* ═══════════════════════ 6. Dónde falla ═══════════════════════ */

const R_PIS = rondas(SEM_PISADAS, 0.9, PISADAS, D_PISADAS);
const SET_PIS = new Set(SEM_PISADAS.map((s) => s[0]));
const conFlips = (fl: Set<number>) => SEMILLAS.map(([i, c], k) => [i, fl.has(k) ? 1 - c : c] as [number, number]);
const R_FLIP0 = rondas(conFlips(new Set([0])), 0.9);

export function EscenaFalla() {
  const f0 = R_FLIP0[R_FLIP0.length - 1];
  const pis = R_PIS[R_PIS.length - 1];
  return (
    <Scene
      id="auto-falla"
      eyebrow="Dónde falla"
      title="Un error al principio se vuelve una epidemia"
      graphic={(step) => <FallaGraphic step={step} />}
      steps={[
        <>
          <p>
            Supongamos que la médica se equivocó en una sola placa: la de la punta izquierda quedó marcada como{" "}
            <span className="ac-c">sana</span>. Mismo umbral de 90 %.
          </p>
          <p>
            Las pseudoetiquetas cian arrancan desde ese error y se comen media medialuna coral. Termina en {pct(f0.acc)}, con{" "}
            {f0.malas} pseudoetiquetas equivocadas. Con las 6 placas bien llegaba a 100 %.
          </p>
        </>,
        <>
          <p>
            <span className="ac-try">Probá: tocá una placa con borde negro</span>
            <br />
            Le cambiás la etiqueta y el autoentrenamiento corre de nuevo hasta el final.
          </p>
          <p>
            El método no tiene forma de dudar de las etiquetas que le diste: las usa en cada ronda. Con pocas etiquetas,
            revisarlas dos veces vale más que cualquier ajuste del modelo.
          </p>
        </>,
        <>
          <p>
            Segundo caso: datos sin estructura. Dos nubes que se pisan, sin un hueco entre las clases. Tocá «Antes» y
            «Después».
          </p>
          <p>
            Con las 6 semillas el modelo acertaba {pct(R_PIS[0].acc)}. Después del autoentrenamiento, {pct(pis.acc)}:
            empeoró. Las grises no traen información sobre dónde cortar, sólo repiten los errores del modelo.
          </p>
          <p>
            Todo el semi-supervisado se apoya en el <Term k="supuesto-de-cluster">supuesto de cluster</Term>: los puntos de
            un mismo grupo compacto comparten clase. Si no se cumple, los datos sin etiqueta no ayudan, y pueden empeorar.
          </p>
        </>,
        <>
          <p>Las dudas que seguramente tenés:</p>
          <p>
            <strong>«¿Y si uso un modelo más potente?»</strong> Ayuda si su confianza es honesta. Muchos modelos dan
            probabilidades exageradas lejos de los datos, y ahí el umbral deja pasar errores con 99 % de confianza.
          </p>
          <p>
            <strong>«¿Cómo sé si funcionó, si no tengo etiquetas?»</strong> Guardá un puñado de etiquetas reales que el
            modelo nunca vea y medí ahí, antes y después. Sin eso, no sabés si mejoraste.
          </p>
        </>,
      ]}
    />
  );
}

function FallaGraphic({ step }: { step: number }) {
  const [flips, setFlips] = useState<Set<number>>(new Set([0]));
  const [despues, setDespues] = useState(true);
  useStepReset(step, (s) => {
    if (s === 0) setFlips(new Set([0]));
    if (s >= 2) setDespues(true);
  });
  const pis = step >= 2;
  const sem = useMemo(() => conFlips(flips), [flips]);
  const R = useMemo(() => (pis ? R_PIS : rondas(sem, 0.9)), [pis, sem]);
  const fin = pis && !despues ? R[0] : R[R.length - 1];
  const pts = pis ? PISADAS : LUNAS;
  const mapa = useMemo(() => mapaDe(fin.lab, pts), [fin, pts]);
  const setSem = useMemo(() => (pis ? SET_PIS : new Set(sem.map((q) => q[0]))), [pis, sem]);
  const mal = useMemo(() => {
    const m = new Set<number>();
    fin.lab.forEach((l, i) => {
      if (l !== SIN && l !== pts[i].c) m.add(i);
    });
    return m;
  }, [fin, pts]);
  return (
    <Frame
      readout={
        pis ? (
          <Readout label={despues ? "Después del autoentrenamiento" : "Sólo con las 6 semillas"} value={`acierta ${pct(fin.acc)}`} sub={`antes ${pct(R[0].acc)} · después ${pct(R[R.length - 1].acc)}`} />
        ) : (
          <Readout label={flips.size ? `${flips.size} semilla${flips.size > 1 ? "s" : ""} mal etiquetada${flips.size > 1 ? "s" : ""}` : "Las 6 semillas bien"} value={`acierta ${pct(fin.acc)}`} sub={`${fin.malas} pseudoetiquetas equivocadas · ${R.length - 1} rondas`} />
        )
      }
      controls={
        pis ? (
          <>
            <Btn active={!despues} onClick={() => setDespues(false)}>
              Antes
            </Btn>
            <Btn active={despues} onClick={() => setDespues(true)}>
              Después
            </Btn>
          </>
        ) : step === 1 ? (
          <Btn onClick={() => setFlips(new Set())} disabled={!flips.size}>
            Poner las 6 bien
          </Btn>
        ) : undefined
      }
    >
      <Canvas label={pis ? "Dos nubes de puntos que se pisan, antes y después del autoentrenamiento" : "Medialunas con una semilla mal etiquetada y el resultado del autoentrenamiento"}>
        {(w, h) => {
          const s = escalaIgual(w, h, XD, YD, MS);
          return (
            <>
              <Mapa g={mapa} s={s} />
              <rect x={s.L} y={s.T} width={w - s.L - s.R} height={h - s.T - s.B} fill="none" stroke="rgba(10,10,15,.1)" rx={6} />
              <PuntosSemi pts={pts} s={s} lab={fin.lab} semillas={setSem} mal={mal} />
              <Layer on={step === 1} interactive={step === 1}>
                {SEMILLAS.map(([i], k) => (
                  <circle
                    key={i}
                    cx={s.sx(LUNAS[i].x)}
                    cy={s.sy(LUNAS[i].y)}
                    r={14}
                    fill="transparent"
                    stroke="#0a0a0a"
                    strokeDasharray="3 3"
                    style={{ cursor: "pointer" }}
                    onClick={() =>
                      setFlips((f) => {
                        const n = new Set(f);
                        if (n.has(k)) n.delete(k);
                        else n.add(k);
                        return n;
                      })
                    }
                  >
                    <title>Cambiar la etiqueta de esta placa</title>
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

/* ═══════════════════════ 7. Caso real: dígitos ═══════════════════════ */

const H_DIG = 0.5;
const SEM_DIG = semillasDigitos(3, 3);
const SET_DIG = new Set(SEM_DIG.map((s) => s[0]));
const MUESTRA = DIG_Y.map((_, i) => i).filter((i) => !SET_DIG.has(i)).slice(0, 60);
const rondasDig = (tau: number) => autoentrenar(dDigitos(), DIG_X.length, SEM_DIG, DIG_Y, 10, H_DIG, tau, 30);

/** 1 vecino más cercano usando sólo las 30 etiquetas: la línea de base. */
function unoNN() {
  const D = dDigitos();
  const n = DIG_X.length;
  const pred = DIG_Y.map((_, i) => {
    let b = -1;
    let bd = Infinity;
    for (const [j] of SEM_DIG)
      if (D[i * n + j] < bd) {
        bd = D[i * n + j];
        b = j;
      }
    return DIG_Y[b];
  });
  return aciertos(pred, DIG_Y, SEM_DIG);
}

export function EscenaCaso() {
  const R90 = useMemo(() => rondasDig(0.9), []);
  const R60 = useMemo(() => rondasDig(0.6), []);
  const nn = useMemo(() => unoNN(), []);
  const f90 = R90[R90.length - 1];
  const f60 = R60[R60.length - 1];
  return (
    <Scene
      id="auto-caso"
      eyebrow="Caso real · dígitos de scikit-learn"
      title="600 dígitos escritos a mano y 30 etiquetas"
      graphic={(step) => <CasoGraphic step={step} />}
      steps={[
        <>
          <p>
            Ahora con datos reales. <code>load_digits</code> viene con scikit-learn: 1797 dígitos escritos a mano, cada uno
            una imagen de 8 × 8 grises. Tomamos 600 (60 de cada dígito) y escondemos el 95 % de las etiquetas: quedan 30, tres
            por dígito.
          </p>
          <p>Arriba ves 60 de los 570 sin etiqueta.</p>
        </>,
        <>
          <p>
            El mismo clasificador por cercanía (h = {String(H_DIG).replace(".", ",")}, sin voto de «no sé») entrenado con las
            30 etiquetas acierta {pct(R90[0].acc)} de las 570. El número chico de cada imagen es lo que cree; en{" "}
            <strong style={{ color: OK }}>verde</strong> si acierta y en <span className="ac-k">coral</span> si no. Como
            referencia, copiar la etiqueta del dígito etiquetado más parecido da {pct(nn)}.
          </p>
        </>,
        <>
          <p>
            <span className="ac-try">Probá: tocá «Una ronda» y mové el umbral</span>
            <br />
            El borde grueso marca las imágenes que ya tienen pseudoetiqueta: verde si está bien, coral si está mal.
          </p>
          <p>
            Con umbral de 90 % llega a {pct(f90.acc)} en {R90.length - 1} rondas, con {f90.malas} pseudoetiquetas mal. Con
            60 % se queda en {pct(f60.acc)} y {f60.malas} mal: el sesgo de confirmación, otra vez.
          </p>
        </>,
        <>
          <p>
            La mejora es real pero modesta, y depende de que el umbral vaya con el modelo. Con{" "}
            <code className="break-all">SelfTrainingClassifier(SVC(probability=True))</code> y el umbral por defecto de 0,75, sobre estos 600
            dígitos el acierto casi no se mueve (79,6 % antes y 79,7 % después, promediando 5 sorteos de las etiquetas): esa
            SVM rara vez pasa 0,75 de confianza con tan pocos ejemplos, así que casi nadie entra. En el código del final, con
            umbral 0,5, la misma SVM sí mejora.
          </p>
          <p>
            Con los mismos 30 dígitos etiquetados, la propagación de etiquetas, la próxima lección, pasa el 92 %. Usa la
            forma de los datos de una manera más directa.
          </p>
        </>,
      ]}
    />
  );
}

function CasoGraphic({ step }: { step: number }) {
  const [tau, setTau] = useStepOverride(step, 0.9);
  const R = useMemo(() => rondasDig(tau), [tau]);
  const [r, setR] = useState(0);
  useStepReset(step, (s) => setR(s === 3 ? 99 : 0));
  const ri = Math.min(r, R.length - 1);
  const Rr = R[ri];
  const nPseudo = Array.from(Rr.lab).filter((v) => v !== SIN).length - SEM_DIG.length;
  return (
    <Frame
      readout={
        step === 0 ? (
          <Readout label="Dígitos con etiqueta" value="30 de 600" sub="5 %: tres por dígito" />
        ) : (
          <Readout label={`Ronda ${ri} · umbral ${pct(tau, 0)}`} value={`acierta ${pct(Rr.acc)}`} sub={`${nPseudo} pseudoetiquetas · ${Rr.malas} mal`} />
        )
      }
      controls={
        step >= 2 ? (
          <>
            <Btn solid onClick={() => setR(ri + 1)} disabled={ri >= R.length - 1}>
              Una ronda
            </Btn>
            <Btn onClick={() => setR(0)} disabled={ri === 0}>
              Reiniciar
            </Btn>
            <Range
              label="Umbral"
              value={tau}
              min={0.6}
              max={0.99}
              step={0.01}
              onChange={(v) => {
                setTau(v);
                setR(0);
              }}
              format={(v) => pct(v, 0)}
            />
          </>
        ) : undefined
      }
    >
      <Canvas label="Sesenta dígitos sin etiqueta con lo que predice el modelo y sus pseudoetiquetas">
        {(w, h) => {
          const cols = 10;
          const rows = 6;
          const curvaH = step >= 2 ? 66 : 0;
          const top = MS.T;
          const disp = h - top - 10 - curvaH;
          const gap = 4;
          const lado = Math.max(14, Math.min((w - 20 - gap * (cols - 1)) / cols, (disp - gap * (rows - 1)) / rows));
          const gw = cols * lado + (cols - 1) * gap;
          const x0 = (w - gw) / 2;
          return (
            <>
              {MUESTRA.map((i, k) => {
                const x = x0 + (k % cols) * (lado + gap);
                const y = top + Math.floor(k / cols) * (lado + gap);
                const tiene = Rr.lab[i] !== SIN && step >= 2;
                const bien = Rr.pred[i] === DIG_Y[i];
                const col = bien ? OK : COLOR[0];
                return (
                  <g key={i}>
                    <Digito px={DIG_X[i]} x={x} y={y} lado={lado} borde={tiene ? (Rr.lab[i] === DIG_Y[i] ? OK : COLOR[0]) : undefined} />
                    {step >= 1 && (
                      <text x={x + lado - 2} y={y + lado - 3} textAnchor="end" fontSize={11} fontWeight={700} fill={col} stroke="#fff" strokeWidth={3} paintOrder="stroke">
                        {Rr.pred[i]}
                      </text>
                    )}
                  </g>
                );
              })}
              <Layer on={step >= 2}>
                <MiniCurva ys={R.slice(0, ri + 1).map((q) => q.acc)} x={x0} y={h - curvaH - 4} w={Math.min(gw, 260)} h={curvaH || 60} y0={0.8} y1={0.95} marca={ri} titulo="acierto por ronda (de 80 a 95 %)" />
              </Layer>
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}
