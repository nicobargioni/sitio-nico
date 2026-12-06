"use client";

/** Dónde falla (las unidades mandan, PCA no ve curvas) y el caso real con los dígitos. */

import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import {
  Btn,
  Canvas,
  CORAL,
  CYAN,
  Frame,
  Layer,
  MR,
  Range,
  Readout,
  RetoBadge,
  Scene,
  Term,
  fmt,
  makeScale,
  mix,
  useAnimated,
  useReto,
  useStepOverride,
  useStepReset,
} from "@/app/academy/_kit";
import { ThreeView } from "@/app/academy/_kit/ThreeView";
import { COLORES_DIGITO } from "./dibujo";
import { ALUMNOS } from "./escenas-1";
import { DIG, PCAD } from "./escenas-2";
import { MATERIAS, exactitud1NN, pca, proyectar, rolloSuizo, vecinosConservados } from "./math";

const pct = (v: number) => `${fmt(v * 100, 1)} %`;

/* ═══════════════════════ 7. Dónde falla: las unidades mandan ═══════════════════════ */

function pcaCon(lengua100: boolean, estandarizar: boolean) {
  let X = ALUMNOS.map((a) => [a[0], a[1], lengua100 ? a[2] * 10 : a[2]]);
  if (estandarizar) {
    const n = X.length;
    const m = [0, 1, 2].map((j) => X.reduce((s, r) => s + r[j], 0) / n);
    const sd = [0, 1, 2].map((j) => Math.sqrt(X.reduce((s, r) => s + (r[j] - m[j]) ** 2, 0) / (n - 1)));
    X = X.map((r) => r.map((v, j) => (v - m[j]) / sd[j]));
  }
  const P = pca(X);
  const varCol = [0, 1, 2].map((j) => P.cov[j][j]);
  return { carga: P.vectors[0], expl: P.values[0] / P.total, varCol };
}

export function EscenaUnidades() {
  return (
    <Scene
      id="pca-unidades"
      eyebrow="Dónde falla · 1"
      title="Cambiás la unidad y cambia la respuesta"
      graphic={(step) => <UnidadesGraphic step={step} />}
      steps={[
        <>
          <p>
            Volvé a las tres notas, todas de 0 a 10. Las barras muestran las <Term k="carga">cargas</Term> de la
            primera componente: cuánto pesa cada materia en ese resumen.
          </p>
          <p>Las tres pesan, Matemática y Física un poco más.</p>
        </>,
        <>
          <p>
            Ahora alguien carga Lengua sobre 100 en vez de sobre 10. Los alumnos son los mismos y el orden entre ellos
            no cambió.
          </p>
          <p>
            <span className="ac-try">Probá: tocá «Lengua sobre 100»</span>
            <br />
            La primera componente pasa a ser casi sólo Lengua. Su varianza se multiplicó por 100 y PCA persigue
            varianza, sin saber qué es una unidad.
          </p>
        </>,
        <>
          <p>
            El arreglo es <Term k="estandarizar">estandarizar</Term>: a cada columna le restás su promedio y la dividís
            por su desvío, así todas quedan con varianza 1. Es una forma de <Term k="escalado">escalado</Term>.
          </p>
          <p className="ac-eq">z = (x − promedio) / desvío</p>
          <p>
            <span className="ac-try">Probá: tocá «Estandarizar»</span> con Lengua en cualquier escala: la respuesta ya
            no depende de la unidad.
          </p>
        </>,
        <>
          <p>
            ¿Entonces siempre hay que estandarizar? No. Si todas las columnas están en la misma unidad y su varianza
            importa, como los píxeles de 0 a 16, estandarizar le da el mismo peso a un píxel del borde que casi nunca
            cambia que a uno del centro.
          </p>
          <p>La pregunta que tenés que hacerte es si una diferencia de 1 significa lo mismo en todas las columnas.</p>
        </>,
      ]}
    />
  );
}

function UnidadesGraphic({ step }: { step: number }) {
  const [l100, setL100] = useStepOverride(step, step >= 1 && step <= 2);
  const [est, setEst] = useStepOverride(step, false);
  const r = pcaCon(l100, est);
  const [done, mark] = useReto("unidades");
  useEffect(() => {
    if (step === 2 && l100 && est && !done) mark();
  });

  return (
    <Frame
      readout={
        <Readout
          label="La primera componente explica"
          value={pct(r.expl)}
          sub={`Lengua ${l100 ? "sobre 100" : "sobre 10"}${est ? " · estandarizado" : ""}`}
        />
      }
      controls={
        step >= 1 ? (
          <>
            <Btn onClick={() => setL100(!l100)} active={l100}>
              Lengua sobre 100
            </Btn>
            {step >= 2 && (
              <Btn onClick={() => setEst(!est)} active={est}>
                Estandarizar
              </Btn>
            )}
            {step === 2 && <RetoBadge done={done}>sobre 100 y estandarizado</RetoBadge>}
          </>
        ) : undefined
      }
    >
      <Canvas label="Cargas de la primera componente para cada materia">
        {(w, h) => {
          const L = Math.min(110, w * 0.3);
          const s = makeScale(w, h, [0, 1], [0, 3], { L, R: 70, T: MR.T + 6, B: 50 });
          const bh = Math.min(44, (s.sy(0) - s.sy(1)) * 0.36);
          return (
            <>
              <g className="ac-ax" aria-hidden>
                {[0, 0.25, 0.5, 0.75, 1].map((t) => (
                  <g key={t}>
                    <line x1={s.sx(t)} x2={s.sx(t)} y1={s.T} y2={h - s.B} stroke="rgba(10,10,15,.07)" />
                    <text x={s.sx(t)} y={h - s.B + 17} textAnchor="middle">
                      {fmt(t, 2)}
                    </text>
                  </g>
                ))}
                <text className="ac-axl" x={s.L + (w - s.L - s.R) / 2} y={h - 6} textAnchor="middle">
                  Carga en la primera componente
                </text>
              </g>
              {MATERIAS.map((m, j) => {
                const y = s.sy(2.5 - j);
                const v = Math.abs(r.carga[j]);
                return (
                  <g key={m}>
                    <text x={L - 10} y={y + 4} textAnchor="end" fontSize={13} fontWeight={600} fill="#0a0a0a">
                      {m}
                    </text>
                    <rect x={s.sx(0)} y={y - bh / 2} width={s.sx(v) - s.sx(0)} height={bh} rx={4} fill={j === 2 ? CORAL : CYAN} className="ac-layer" />
                    <text x={s.sx(v) + 6} y={y + 4} fontSize={12.5} fontWeight={700} fill="#0a0a0a">
                      {fmt(v, 2)}
                    </text>
                    <text x={s.sx(0) + 4} y={y + bh / 2 + 15} fontSize={11.5} fill="var(--muted)">
                      varianza de la columna: {fmt(r.varCol[j], r.varCol[j] > 20 ? 0 : 2)}
                    </text>
                  </g>
                );
              })}
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}

/* ═══════════════════════ 8. Dónde falla: PCA no ve curvas ═══════════════════════ */

const ROLLO = rolloSuizo();
const PCA_R = pca(ROLLO.map((r) => r.p));
/** Largo de arco de la espiral r = θ / 3,4 desde el ángulo inicial. */
const arco = (a: number) => (a * Math.sqrt(1 + a * a) + Math.asinh(a)) / 2 / 3.4;
const A0 = arco(1.5 * Math.PI);
const A1 = arco(4.5 * Math.PI);
const DESENROLLADO = ROLLO.map((r) => [arco(1.5 * Math.PI * (1 + 2 * r.t)) - (A0 + A1) / 2, r.p[1]]);
const SOMBRA = ROLLO.map((r) => proyectar(r.p, PCA_R.mean, PCA_R.vectors, 2));
const VEC_PCA = vecinosConservados(DESENROLLADO, SOMBRA);
/** Azimut desde el que se ve de frente el plano de PCA (mirando a lo largo de la tercera componente). */
const AZ_SOMBRA = (((Math.atan2(PCA_R.vectors[2][0], PCA_R.vectors[2][2]) * 180) / Math.PI + 360) % 360) | 0;
const AMARILLO = "#eab308";
const colorRollo = (t: number) => (t < 0.5 ? mix(CYAN, AMARILLO, t * 2) : mix(AMARILLO, CORAL, (t - 0.5) * 2));

export function EscenaRollo() {
  return (
    <Scene
      tall
      id="pca-rollo"
      eyebrow="Dónde falla · 2"
      title="PCA no sabe desenrollar"
      graphic={(step) => <RolloGraphic step={step} />}
      steps={[
        <>
          <p>
            Una hoja de papel enrollada, con 420 puntos. El color marca la posición sobre la hoja: de{" "}
            <span className="ac-c">cian</span> en un extremo, pasando por amarillo, a <span className="ac-k">coral</span> en el otro. Los
            datos tienen tres columnas, pero en el fondo viven en una superficie de dos.
          </p>
          <p>
            Ese tipo de forma se llama <Term k="variedad">variedad</Term>: los datos de verdad suelen vivir en una
            forma curva así, metida en muchas dimensiones.
          </p>
        </>,
        <>
          <p>
            <span className="ac-try">Probá: aplastá con PCA</span>
            <br />
            Cada punto viaja en línea recta hasta el plano de las dos primeras componentes. Mirá cómo puntos cian
            quedan encima de puntos coral.
          </p>
          <p>
            De los 10 vecinos de cada punto sobre la hoja, sólo {pct(VEC_PCA)} siguen siendo vecinos en la sombra.
          </p>
        </>,
        <>
          <p>
            Lo que querrías es esto: <span className="ac-try">tocá «Desenrollar»</span>. La hoja estirada conserva a
            todos los vecinos, y los colores quedan en orden.
          </p>
          <p>
            PCA no puede hacerlo porque sólo gira y corta: es una <Term k="transformacion-lineal">transformación lineal</Term>. Desenrollar exige doblar, y
            eso necesita otra familia de métodos.
          </p>
        </>,
        <>
          <p>
            ¿Entonces PCA no sirve con datos curvos? Sirve para comprimir y quitar ruido antes de otro <Term k="modelo">modelo</Term>, y como
            primer vistazo. Lo que no podés hacer es leer su mapa 2D como si fuera la forma de los datos.
          </p>
          <p>
            Para dibujar respetando quién es vecino de quién existen t-SNE y UMAP, la lección que sigue.
          </p>
        </>,
      ]}
    />
  );
}

function RolloGraphic({ step }: { step: number }) {
  const [az, setAz] = useState(20);
  const [modo, setModo] = useStepOverride<0 | 1 | 2>(step, step === 0 ? 0 : step === 2 ? 2 : step === 3 ? 1 : 0);
  useStepReset(step, (s) => setAz(s === 2 ? 0 : s === 3 ? AZ_SOMBRA : 20));
  const [mv, setM] = useAnimated([0, 0]);
  useEffect(() => setM([modo === 1 ? 1 : 0, modo === 2 ? 1 : 0], 1200), [modo, setM]);
  const mRef = useRef(mv);
  useEffect(() => {
    mRef.current = mv;
  });

  const setup = ({ scene }: { scene: THREE.Scene }) => {
    const geo = new THREE.SphereGeometry(0.09, 10, 10);
    const ctr = PCA_R.mean;
    const v = PCA_R.vectors;
    const balls = ROLLO.map((r) => {
      const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: new THREE.Color(colorRollo(r.t)), emissive: new THREE.Color(colorRollo(r.t)).multiplyScalar(0.45), roughness: 0.6 }));
      scene.add(m);
      return m;
    });
    const sombra3 = ROLLO.map((r) => {
      const c = r.p.map((x, j) => x - ctr[j]);
      const z1 = c.reduce((s, x, j) => s + x * v[0][j], 0);
      const z2 = c.reduce((s, x, j) => s + x * v[1][j], 0);
      return [0, 1, 2].map((j) => ctr[j] + z1 * v[0][j] + z2 * v[1][j]);
    });
    const plano = DESENROLLADO.map(([a, y]) => [a * 0.62, y, 0]);
    return () => {
      const [kp, kd] = mRef.current;
      ROLLO.forEach((r, i) => {
        const b = r.p.map((x, j) => x + (sombra3[i][j] - x) * kp);
        const f = b.map((x, j) => x + (plano[i][j] - x) * kd);
        balls[i].position.set(f[0], f[1], f[2]);
      });
    };
  };

  return (
    <Frame
      readout={
        <Readout
          label="Vecinos que se conservan"
          value={modo === 2 ? "100 %" : modo === 1 ? pct(VEC_PCA) : "—"}
          sub={modo === 2 ? "la hoja desenrollada" : modo === 1 ? "en la sombra de PCA" : "los datos originales"}
        />
      }
      controls={
        <>
          {step >= 1 && (
            <Btn
              onClick={() => {
                if (modo !== 1) setAz(AZ_SOMBRA);
                setModo(modo === 1 ? 0 : 1);
              }}
              active={modo === 1}
            >
              Aplastar con PCA
            </Btn>
          )}
          {step >= 2 && (
            <Btn
              onClick={() => {
                if (modo !== 2) setAz(0);
                setModo(modo === 2 ? 0 : 2);
              }}
              active={modo === 2}
            >
              Desenrollar
            </Btn>
          )}
          <Range label="Girar" value={az} min={0} max={359} step={1} onChange={setAz} format={(v) => `${v}°`} />
        </>
      }
    >
      <ThreeView
        setup={setup}
        label="Rollo suizo de puntos coloreados según su posición sobre la hoja, aplastado por PCA o desenrollado"
        azimuth={az}
        onAzimuth={setAz}
        elevation={30}
        radius={16}
        target={[0, 0, 0]}
      />
    </Frame>
  );
}

/* ═══════════════════════ 9. Caso real: los dígitos en el plano de PCA ═══════════════════════ */

const Z = DIG.X.map((x) => proyectar(x, PCAD.mean, PCAD.vectors, 64));
const KS = [1, 2, 3, 4, 5, 6, 8, 10, 12, 15, 20, 25, 30, 40, 50, 64];

export function EscenaCaso() {
  return (
    <Scene
      id="pca-caso"
      eyebrow="Caso real · digits de scikit-learn"
      title="600 dígitos en un plano"
      graphic={(step) => <CasoGraphic step={step} />}
      steps={[
        <>
          <p>
            Los mismos 600 dígitos, cada uno ubicado por sus dos primeros puntajes y dibujado con su número verdadero.
            PCA no vio las <Term k="etiqueta">etiquetas</Term>: las usamos sólo para pintar. Por eso PCA es un método <Term k="no-supervisado">no supervisado</Term>.
          </p>
          <p>
            Estas dos componentes conservan {pct(PCAD.values[0] / PCAD.total + PCAD.values[1] / PCAD.total)} de la
            varianza.
          </p>
        </>,
        <>
          <p>
            <span className="ac-try">Probá: resaltá un número</span>
            <br />
            Los ceros quedan aparte. Otros, como el 1, el 7 y el 9, se pisan: en dos dimensiones no hay lugar para
            separarlos con una sombra lineal.
          </p>
        </>,
        <>
          <p>
            Donde PCA rinde mucho es antes de un modelo. Este gráfico muestra cuánto acierta un clasificador de 1{" "}
            <Term k="vecino">vecino</Term> más cercano (400 dígitos para entrenar, 200 para probar) usando sólo las
            primeras k componentes.
          </p>
          <p>
            <span className="ac-try">Probá: mové k</span> y compará con las 64 columnas originales.
          </p>
        </>,
        <>
          <p>
            Con 10 componentes acierta casi lo mismo que con 64 y hace un sexto de las cuentas. Eso es lo que más vas a
            usar en la práctica: PCA como paso de limpieza y compresión.
          </p>
          <p>
            Para el mapa, en cambio, te quedaste corto: los grupos se pisan, y un <Term k="clustering">clustering</Term> sobre este plano también los mezclaría. Ese problema es el punto de partida de
            t-SNE y UMAP.
          </p>
        </>,
      ]}
    />
  );
}

function CasoGraphic({ step }: { step: number }) {
  const [res, setRes] = useStepOverride(step, -1);
  const [k, setK] = useStepOverride(step, 10);
  const acc = useMemo(() => (step >= 2 ? KS.map((kk) => exactitud1NN(Z, DIG.y, 400, kk)) : null), [step]);
  const accDe = (kk: number) => {
    if (!acc) return 0;
    const i = KS.indexOf(kk);
    return i >= 0 ? acc[i] : 0;
  };
  const verMapa = step < 2;

  return (
    <Frame
      readout={
        verMapa ? (
          <Readout label="Dígitos en PC1 y PC2" value={res < 0 ? "los 10 números" : `resaltado: ${res}`} sub="el color y el número son la etiqueta real" />
        ) : (
          <Readout label={`Aciertos con ${k} componentes`} value={pct(accDe(k))} sub={`con las 64 columnas: ${pct(accDe(64))}`} />
        )
      }
      controls={
        step === 1 ? (
          <Range label="Resaltar" value={res} min={-1} max={9} step={1} onChange={setRes} format={(v) => (v < 0 ? "todos" : fmt(v, 0))} />
        ) : step >= 2 ? (
          <Range label="k" value={KS.indexOf(k)} min={0} max={KS.length - 1} step={1} onChange={(i) => setK(KS[i])} format={(i) => fmt(KS[i], 0)} />
        ) : undefined
      }
    >
      <Canvas label={verMapa ? "Mapa de los dígitos según sus dos primeras componentes" : "Aciertos del clasificador según la cantidad de componentes"}>
        {(w, h) => {
          if (verMapa) {
            const xs = Z.map((z) => z[0]);
            const ys = Z.map((z) => z[1]);
            const s = makeScale(w, h, [Math.min(...xs) - 2, Math.max(...xs) + 2], [Math.min(...ys) - 2, Math.max(...ys) + 2], { L: 16, R: 16, T: MR.T, B: 16 });
            return (
              <g>
                {Z.map((z, i) => {
                  const d = DIG.y[i];
                  const on = res < 0 || res === d;
                  return (
                    <text
                      key={i}
                      x={s.sx(z[0])}
                      y={s.sy(z[1]) + 4}
                      textAnchor="middle"
                      fontSize={12}
                      fontWeight={700}
                      fill={on ? COLORES_DIGITO[d] : "#d6d9de"}
                      className="ac-layer"
                      style={{ fontFamily: "var(--font-geist-mono), monospace" }}
                    >
                      {d}
                    </text>
                  );
                })}
              </g>
            );
          }
          const s = makeScale(w, h, [0, 64], [0, 1], MR);
          return (
            <>
              <g className="ac-ax" aria-hidden>
                {[0, 0.25, 0.5, 0.75, 1].map((t) => (
                  <g key={t}>
                    <line x1={s.L} x2={w - s.R} y1={s.sy(t)} y2={s.sy(t)} stroke="rgba(10,10,15,.08)" />
                    <text x={s.L - 7} y={s.sy(t) + 4} textAnchor="end">
                      {fmt(t * 100, 0)} %
                    </text>
                  </g>
                ))}
                {[1, 10, 20, 30, 40, 50, 64].map((t) => (
                  <text key={t} x={s.sx(t)} y={h - s.B + 17} textAnchor="middle">
                    {t}
                  </text>
                ))}
                <text className="ac-axl" x={s.L + (w - s.L - s.R) / 2} y={h - 6} textAnchor="middle">
                  Componentes que usa el clasificador
                </text>
              </g>
              <line x1={s.L} x2={w - s.R} y1={s.sy(accDe(64))} y2={s.sy(accDe(64))} stroke={CORAL} strokeDasharray="5 4" />
              <text x={w - s.R - 4} y={s.sy(accDe(64)) + 16} textAnchor="end" fontSize={12} fill={CORAL} fontWeight={600}>
                las 64 columnas
              </text>
              <Layer on={!!acc}>
                <polyline points={KS.map((kk) => `${s.sx(kk)},${s.sy(accDe(kk))}`).join(" ")} fill="none" stroke="#0a0a0a" strokeWidth={2.2} />
                {KS.map((kk) => (
                  <circle key={kk} cx={s.sx(kk)} cy={s.sy(accDe(kk))} r={kk === k ? 7 : 3.5} fill={kk === k ? CYAN : "#0a0a0a"} stroke="#fff" strokeWidth={kk === k ? 2 : 1} />
                ))}
              </Layer>
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}
