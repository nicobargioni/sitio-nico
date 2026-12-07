"use client";

import { useMemo, useState } from "react";
import { Btn, Canvas, Frame, Range, Readout, Scene, Term, fmt, useStepOverride, useStepReset } from "@/app/academy/_kit";
import { COLOR, Digito, Etiqueta, MS, OK, escalaIgual, pca2, pct } from "../_semi-comun/dibujo";
import { DIG_X, DIG_Y, aV, aciertos, dDigitos, grafoKnn, leerF, matrizD2, propagar, semillasDigitos, type Pt } from "../_semi-comun/math";
import { PuntosTinta } from "./dibujo";
import { ANILLOS, BOX, CON_PUENTE, DOS, D_PIS, D_PUENTE, N, PISADAS, SEM_PIS } from "./datos";

const XD: [number, number] = [BOX[0], BOX[1]];
const YD: [number, number] = [BOX[2], BOX[3]];
const SET_DOS = new Set(DOS.map((s) => s[0]));

function propagado(pts: Pt[], D: Float64Array, sem: [number, number][], k = 6) {
  const g = grafoKnn(D, pts.length, k);
  const H = propagar(g, sem, 2, "fija", 0, 300);
  return H[H.length - 1];
}
/** Copiar la etiqueta conocida más cercana (1 vecino), como tabla F de 0 y 1. */
function unoNN(pts: Pt[], D: Float64Array, sem: [number, number][]) {
  const n = pts.length;
  const F = new Float64Array(2 * n);
  for (let i = 0; i < n; i++) {
    let b = -1;
    let bd = Infinity;
    for (const [j] of sem)
      if (D[i * n + j] < bd) {
        bd = D[i * n + j];
        b = j;
      }
    F[2 * i + sem.find((q) => q[0] === b)![1]] = 1;
  }
  return F;
}
const accF = (F: Float64Array, pts: Pt[], sem: [number, number][], hasta = pts.length) => {
  const c = leerF(F, pts.length, 2).clase;
  const s = new Set(sem.map((q) => q[0]));
  let ok = 0;
  let t = 0;
  for (let i = 0; i < hasta; i++) {
    if (s.has(i)) continue;
    t++;
    if (c[i] === pts[i].c) ok++;
  }
  return ok / t;
};

const F_SIN_PUENTE = propagado(ANILLOS, matrizD2(aV(ANILLOS)), DOS);
const F_PUENTE = propagado(CON_PUENTE, D_PUENTE, DOS);
const ACC_SIN = accF(F_SIN_PUENTE, ANILLOS, DOS);
const ACC_CON = accF(F_PUENTE, CON_PUENTE, DOS, N);
const F_PIS_PROP = propagado(PISADAS, D_PIS, SEM_PIS);
const F_PIS_NN = unoNN(PISADAS, D_PIS, SEM_PIS);
const ACC_PIS_PROP = accF(F_PIS_PROP, PISADAS, SEM_PIS);
const ACC_PIS_NN = accF(F_PIS_NN, PISADAS, SEM_PIS);
const SET_PIS = new Set(SEM_PIS.map((s) => s[0]));
const PUENTE_IDX = new Set(Array.from({ length: CON_PUENTE.length - N }, (_, k) => N + k));

/* ═══════════════════════ 7. Dónde falla ═══════════════════════ */

export function EscenaFalla() {
  return (
    <Scene
      id="prop-falla"
      eyebrow="Dónde falla"
      title="Ocho puntos de ruido alcanzan para mezclar todo"
      graphic={(step) => <FallaGraphic step={step} />}
      steps={[
        <>
          <p>
            Agregamos 8 reseñas raras que quedan justo entre los dos anillos, con borde negro grueso. Forman un puente. El
            grafo de 6 vecinos ahora conecta los dos anillos por ahí, y la tinta cian se escapa hacia afuera.
          </p>
          <p>
            Sin puente acertaba {pct(ACC_SIN)}; con puente, {pct(ACC_CON)} de las mismas 178 reseñas. Tocá los botones para
            comparar.
          </p>
          <p>
            Es la debilidad de fondo: el método confía en que los caminos cortos del grafo unen puntos de la misma clase. Un
            poco de ruido en el lugar justo rompe esa confianza.
          </p>
        </>,
        <>
          <p>
            Y si los datos no tienen estructura, no hay caminos que seguir. Dos nubes que se pisan, 6 etiquetas: copiar la
            etiqueta más cercana acierta {pct(ACC_PIS_NN)}, y propagar, {pct(ACC_PIS_PROP)}. Peor.
          </p>
          <p>
            Acá falla el <Term k="supuesto-de-suavidad">supuesto de suavidad</Term>: que dos puntos cercanos en una zona con
            muchos datos tengan la misma etiqueta. Si las clases se mezclan en la misma zona, el grafo contagia ruido.
          </p>
        </>,
        <>
          <p>Las dudas que seguramente tenés:</p>
          <p>
            <strong>«¿Y una reseña nueva, que llega mañana?»</strong> La propagación etiqueta los puntos que estaban en el
            grafo: es <Term k="transduccion">transductiva</Term>. Para uno nuevo, scikit-learn hace un promedio de las
            etiquetas de los puntos cercanos; si llegan muchos nuevos, conviene volver a correrla.
          </p>
          <p>
            <strong>«¿Escala a un millón de puntos?»</strong> El grafo completo, no: guarda un peso por cada par. Con el grafo
            de k vecinos la tabla es chica, y el costo pasa a ser encontrar esos vecinos.
          </p>
        </>,
      ]}
    />
  );
}

function FallaGraphic({ step }: { step: number }) {
  const [puente, setPuente] = useState(true);
  const [prop, setProp] = useState(true);
  useStepReset(step, (s) => {
    if (s === 0) setPuente(true);
    if (s >= 1) setProp(true);
  });
  const pis = step >= 1;
  const pts = pis ? PISADAS : puente ? CON_PUENTE : ANILLOS;
  const F = pis ? (prop ? F_PIS_PROP : F_PIS_NN) : puente ? F_PUENTE : F_SIN_PUENTE;
  const sem = pis ? SET_PIS : SET_DOS;
  const mal = useMemo(() => {
    const c = leerF(F, pts.length, 2).clase;
    const m = new Set<number>();
    pts.forEach((p, i) => {
      if (!PUENTE_IDX.has(i) || pis) if (c[i] >= 0 && c[i] !== p.c) m.add(i);
    });
    return m;
  }, [F, pts, pis]);
  return (
    <Frame
      readout={
        pis ? (
          <Readout label={prop ? "Propagación" : "Copiar la etiqueta más cercana"} value={`acierta ${pct(prop ? ACC_PIS_PROP : ACC_PIS_NN)}`} sub={`1 vecino ${pct(ACC_PIS_NN)} · propagación ${pct(ACC_PIS_PROP)}`} />
        ) : (
          <Readout label={puente ? "Con un puente de 8 puntos" : "Sin puente"} value={`acierta ${pct(puente ? ACC_CON : ACC_SIN)}`} sub={`${mal.size} reseñas del color equivocado`} />
        )
      }
      controls={
        pis ? (
          <>
            <Btn active={!prop} onClick={() => setProp(false)}>
              1 vecino
            </Btn>
            <Btn active={prop} onClick={() => setProp(true)}>
              Propagación
            </Btn>
          </>
        ) : (
          <>
            <Btn active={!puente} onClick={() => setPuente(false)}>
              Sin puente
            </Btn>
            <Btn active={puente} onClick={() => setPuente(true)}>
              Con puente
            </Btn>
          </>
        )
      }
    >
      <Canvas label={pis ? "Dos nubes que se pisan: copiar la etiqueta más cercana contra propagar" : "Dos anillos unidos por un puente de puntos de ruido"}>
        {(w, h) => {
          const s = escalaIgual(w, h, XD, YD, MS);
          return (
            <>
              <PuntosTinta pts={pts} s={s} F={F} semillas={sem} mal={mal} />
              {!pis && puente && [...PUENTE_IDX].map((i) => <circle key={i} cx={s.sx(CON_PUENTE[i].x)} cy={s.sy(CON_PUENTE[i].y)} r={7.5} fill="none" stroke="#0a0a0a" strokeWidth={2.2} />)}
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}

/* ═══════════════════════ 8. Caso real: dígitos ═══════════════════════ */

let _pca: [number, number][] | null = null;
const PCA = () => (_pca ??= pca2(DIG_X));
let _g7: ReturnType<typeof grafoKnn> | null = null;
const G7 = () => (_g7 ??= grafoKnn(dDigitos(), DIG_X.length, 7));

type ResDig = { pred: number[]; seg: number[]; acc: number; sem: [number, number][] };
const cache = new Map<string, ResDig>();
function resultado(porClase: number, metodo: "nn" | "prop"): ResDig {
  const key = `${porClase}-${metodo}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const sem = semillasDigitos(porClase, 3);
  const n = DIG_X.length;
  let pred: number[];
  let seg: number[];
  if (metodo === "nn") {
    const D = dDigitos();
    pred = DIG_Y.map((_, i) => {
      let b = -1;
      let bd = Infinity;
      for (const [j] of sem)
        if (D[i * n + j] < bd) {
          bd = D[i * n + j];
          b = j;
        }
      return DIG_Y[b];
    });
    seg = pred.map(() => 1);
  } else {
    const H = propagar(G7(), sem, 10, "fija", 0, 200);
    const r = leerF(H[H.length - 1], n, 10);
    pred = Array.from(r.clase);
    seg = Array.from(r.seg);
  }
  const out = { pred, seg, acc: aciertos(pred, DIG_Y, sem), sem };
  cache.set(key, out);
  return out;
}

export function EscenaCaso() {
  const nn3 = resultado(3, "nn").acc;
  const pr3 = resultado(3, "prop").acc;
  const nn1 = resultado(1, "nn").acc;
  const pr1 = resultado(1, "prop").acc;
  return (
    <Scene
      id="prop-caso"
      eyebrow="Caso real · dígitos de scikit-learn"
      title="30 dígitos etiquetados, 570 por contagio"
      graphic={(step) => <CasoGraphic step={step} />}
      steps={[
        <>
          <p>
            Los mismos 600 dígitos de <Term k="load-digits">load_digits</Term> de la lección anterior, con 3 etiquetas por
            dígito. Cada imagen tiene 64 grises, así que no se puede dibujar tal cual: el gráfico la aplasta a 2 números con{" "}
            <Term k="pca">PCA</Term>, sólo para mirar. El grafo de 7 vecinos se arma con los 64 grises.
          </p>
          <p>
            Los puntos negros grandes son las 30 etiquetas. Los números grises marcan dónde cae, en promedio, cada dígito.
          </p>
        </>,
        <>
          <p>
            <span className="ac-try">Probá: compará «1 vecino» y «Propagación»</span>
            <br />
            En <strong style={{ color: OK }}>verde</strong> los aciertos y en <span className="ac-k">coral</span> los errores.
            Copiar el dígito etiquetado más parecido acierta {pct(nn3)}; propagar por el grafo, {pct(pr3)}.
          </p>
        </>,
        <>
          <p>
            <span className="ac-try">Probá: mové las etiquetas por dígito</span>
            <br />
            Con una sola etiqueta por dígito (10 en total) la diferencia es más grande: {pct(nn1)} contra {pct(pr1)}. El
            semi-supervisado rinde más cuando las etiquetas escasean.
          </p>
        </>,
        <>
          <p>
            Abajo, los dígitos donde la tinta quedó más repartida entre dos clases. Son los que le conviene revisar a una
            persona primero: con eso se arma un ciclo de etiquetado mucho más barato que mirar todo.
          </p>
          <p>
            scikit-learn tiene un ejemplo oficial con estos datos: con <code>LabelSpreading</code>, 340 dígitos y 40
            etiquetas, acierta 90 % de los 300 restantes, y su confusión más común es tomar un 8 por un 1.
          </p>
        </>,
      ]}
    />
  );
}

function CasoGraphic({ step }: { step: number }) {
  const [metodo, setMetodo] = useState<"nn" | "prop">("prop");
  const [pc, setPc] = useStepOverride(step, 3);
  useStepReset(step, (s) => setMetodo(s === 1 ? "nn" : "prop"));
  const res = resultado(pc, metodo);
  const P = PCA();
  const semSet = useMemo(() => new Set(res.sem.map((q) => q[0])), [res]);
  const centros = useMemo(() => {
    const c = Array.from({ length: 10 }, () => [0, 0, 0]);
    P.forEach(([x, y], i) => {
      c[DIG_Y[i]][0] += x;
      c[DIG_Y[i]][1] += y;
      c[DIG_Y[i]][2]++;
    });
    return c.map(([x, y, n]) => [x / n, y / n]);
  }, [P]);
  const dudosos = useMemo(
    () =>
      DIG_Y.map((_, i) => i)
        .filter((i) => !semSet.has(i))
        .sort((a, b) => res.seg[a] - res.seg[b])
        .slice(0, 6),
    [res, semSet],
  );
  const xs = P.map((p) => p[0]);
  const ys = P.map((p) => p[1]);
  const xd: [number, number] = [Math.min(...xs) - 0.2, Math.max(...xs) + 0.2];
  const yd: [number, number] = [Math.min(...ys) - 0.2, Math.max(...ys) + 0.2];
  return (
    <Frame
      readout={
        step === 0 ? (
          <Readout label="Dígitos con etiqueta" value={`${res.sem.length} de 600`} sub="vistos desde arriba con PCA" />
        ) : (
          <Readout label={`${metodo === "nn" ? "1 vecino" : "Propagación (7 vecinos)"} · ${pc} por dígito`} value={`acierta ${pct(res.acc)}`} sub={`1 vecino ${pct(resultado(pc, "nn").acc)} · propagación ${pct(resultado(pc, "prop").acc)}`} />
        )
      }
      controls={
        step >= 1 ? (
          <>
            <Btn active={metodo === "nn"} onClick={() => setMetodo("nn")}>
              1 vecino
            </Btn>
            <Btn active={metodo === "prop"} onClick={() => setMetodo("prop")}>
              Propagación
            </Btn>
            {step >= 2 && <Range label="Etiquetas por dígito" value={pc} min={1} max={6} step={1} onChange={setPc} format={(v) => fmt(v, 0)} />}
          </>
        ) : undefined
      }
    >
      <Canvas label="Seiscientos dígitos proyectados en dos dimensiones, coloreados por acierto o error">
        {(w, h) => {
          const tira = step >= 3 ? Math.min(54, (w - 40) / 6 - 8) + 22 : 0;
          const s = escalaIgual(w, h, xd, yd, { ...MS, B: 14 + tira });
          return (
            <>
              {P.map(([x, y], i) => {
                const sem = semSet.has(i);
                if (sem) return null;
                const ok = res.pred[i] === DIG_Y[i];
                return <circle key={i} cx={s.sx(x)} cy={s.sy(y)} r={3.4} fill={step === 0 ? "#b9bec6" : ok ? OK : COLOR[0]} fillOpacity={step === 0 ? 0.8 : ok ? 0.55 : 0.95} />;
              })}
              {centros.map(([x, y], d) => (
                <Etiqueta key={d} x={s.sx(x)} y={s.sy(y) + 6} anchor="middle" color="#6b7079" size={17}>
                  {d}
                </Etiqueta>
              ))}
              {res.sem.map(([i]) => (
                <circle key={`s${i}`} cx={s.sx(P[i][0])} cy={s.sy(P[i][1])} r={5.5} fill="#0a0a0a" stroke="#fff" strokeWidth={1.5} />
              ))}
              {step >= 3 &&
                (() => {
                  const lado = tira - 22;
                  const gw = 6 * lado + 5 * 10;
                  const x0 = (w - gw) / 2;
                  const y0 = h - tira + 4;
                  return (
                    <g>
                      {dudosos.map((i, k) => (
                        <g key={i}>
                          <Digito px={DIG_X[i]} x={x0 + k * (lado + 10)} y={y0} lado={lado} borde={res.pred[i] === DIG_Y[i] ? OK : COLOR[0]} />
                          <text x={x0 + k * (lado + 10) + lado / 2} y={y0 + lado + 14} textAnchor="middle" fontSize={11.5} fontWeight={600} fill="#555">
                            cree {res.pred[i]}
                          </text>
                        </g>
                      ))}
                    </g>
                  );
                })()}
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}

