"use client";

/** Aplastar en 3D (reconstrucción), cuántas componentes guardar y reconstruir un dígito. */

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import {
  Btn,
  Canvas,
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
  useAnimated,
  useReto,
  useStepOverride,
  useStepReset,
} from "@/app/academy/_kit";
import { ThreeView, type Label3D } from "@/app/academy/_kit/ThreeView";
import { Digito } from "./dibujo";
import { ALUMNOS, EJE_PC, PCA3, aMundo, flechaMundo } from "./escenas-1";
import { digitos, dot, pca, reconstruir, type V3 } from "./math";

const pct = (v: number) => `${fmt(v * 100, 1)} %`;

/* ═══════════════════════ 4. Aplastar y volver: reconstrucción en 3D ═══════════════════════ */

const MUNDO = ALUMNOS.map(aMundo);
const LAM = PCA3.values;
const errorDe = (k: number) => LAM.slice(k).reduce((s, v) => s + v, 0) / PCA3.total;
const carga = (v: number[]) => `${fmt(v[0], 2)}·Mat ${v[1] < 0 ? "−" : "+"} ${fmt(Math.abs(v[1]), 2)}·Fís ${v[2] < 0 ? "−" : "+"} ${fmt(Math.abs(v[2]), 2)}·Len`;

export function EscenaAplastar() {
  return (
    <Scene
      tall
      id="pca-aplastar"
      eyebrow="Laboratorio"
      title="Aplastar la nube y ver qué se pierde"
      graphic={(step) => <AplastarGraphic step={step} />}
      steps={[
        <>
          <p>
            Volvé a los 200 alumnos. Con las tres componentes cambiaste de ejes y nada más: cada alumno sigue
            exactamente donde estaba, descrito con tres números nuevos.
          </p>
          <p>
            Esos números nuevos se llaman <Term k="puntaje">puntajes</Term> o coordenadas en las componentes.
          </p>
        </>,
        <>
          <p>
            <span className="ac-try">Probá: bajá a 2 componentes</span>
            <br />
            Cada alumno cae en línea recta sobre el plano cian. El palito coral es lo que se pierde de él.
          </p>
          <p>
            Los palitos son cortitos: la tercera componente era casi ruido. Perdés {pct(errorDe(2))} de la varianza.
          </p>
        </>,
        <>
          <p>
            Con 1 componente, todos quedan sobre una recta y perdés {pct(errorDe(1))}. Ese único número por alumno es
            una mezcla de las tres notas:
          </p>
          <p className="ac-eq">PC1 = {carga(PCA3.vectors[0])}</p>
          <p>
            Las tres van con signo positivo: es algo parecido a un rendimiento general. La segunda componente opone
            Lengua a las otras dos: números contra letras. Ponerles nombre es interpretación tuya; PCA sólo da los
            pesos, que se llaman <Term k="carga">cargas</Term>.
          </p>
        </>,
        <>
          <p>
            Volver desde los puntajes es la <Term k="reconstruccion">reconstrucción</Term>: el promedio más cada
            puntaje por su dirección.
          </p>
          <p className="ac-eq">x̂ = promedio + z₁·v₁ + … + z_k·v_k</p>
          <p>
            Y el error medio que te queda es la suma de los autovalores que tiraste. Por eso PCA ordena las
            componentes de mayor a menor: cortar la cola es lo que menos duele.
          </p>
        </>,
      ]}
    />
  );
}

function AplastarGraphic({ step }: { step: number }) {
  const [az, setAz] = useState(150);
  const [k, setK] = useStepOverride(step, step === 0 ? 3 : step === 2 ? 1 : 2);
  const [wv, setW] = useAnimated([1, 1, 1]);
  useEffect(() => setW([1, k >= 2 ? 1 : 0, k >= 3 ? 1 : 0], 900), [k, setW]);
  const wRef = useRef(wv);
  const kRef = useRef(k);
  useEffect(() => {
    wRef.current = wv;
    kRef.current = k;
  });

  const setup = ({ scene }: { scene: THREE.Scene }) => {
    const geo = new THREE.SphereGeometry(0.075, 12, 12);
    const mat = new THREE.MeshStandardMaterial({ color: 0x0a0a0a, roughness: 0.5 });
    const balls = MUNDO.map((p) => {
      const m = new THREE.Mesh(geo, mat);
      m.position.set(...p);
      scene.add(m);
      return m;
    });
    const segGeo = new THREE.BufferGeometry();
    segGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(MUNDO.length * 6), 3));
    scene.add(new THREE.LineSegments(segGeo, new THREE.LineBasicMaterial({ color: 0xf0521f })));
    // Plano de las dos primeras componentes y recta de la primera.
    const [e1, e2] = EJE_PC.map((v) => new THREE.Vector3(...v));
    const A = 2.3 * Math.sqrt(LAM[0]);
    const B = 2.3 * Math.sqrt(LAM[1]);
    const corners = [
      [-A, -B],
      [A, -B],
      [A, B],
      [-A, B],
    ].map(([a, b]) => e1.clone().multiplyScalar(a).add(e2.clone().multiplyScalar(b)));
    const pg = new THREE.BufferGeometry().setFromPoints([corners[0], corners[1], corners[2], corners[0], corners[2], corners[3]]);
    const pmat = new THREE.MeshBasicMaterial({ color: 0x0891b2, transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false });
    const plano = new THREE.Mesh(pg, pmat);
    scene.add(plano);
    const recta = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints([e1.clone().multiplyScalar(-A * 1.1), e1.clone().multiplyScalar(A * 1.1)]),
      new THREE.LineBasicMaterial({ color: 0x0891b2 }),
    );
    scene.add(recta);
    scene.add(flechaMundo(EJE_PC[0], 2.2 * Math.sqrt(LAM[0]), 0x0891b2, 0.05));
    scene.add(flechaMundo(EJE_PC[1], 2.2 * Math.sqrt(LAM[1]), 0xf0521f, 0.05));
    return () => {
      const w = wRef.current;
      const attr = segGeo.attributes.position as THREE.BufferAttribute;
      MUNDO.forEach((p, i) => {
        const q = [0, 0, 0];
        EJE_PC.forEach((e, c) => {
          const z = dot(p, e) * w[c];
          q[0] += z * e[0];
          q[1] += z * e[1];
          q[2] += z * e[2];
        });
        balls[i].position.set(q[0], q[1], q[2]);
        attr.setXYZ(2 * i, p[0], p[1], p[2]);
        attr.setXYZ(2 * i + 1, q[0], q[1], q[2]);
      });
      attr.needsUpdate = true;
      plano.visible = kRef.current <= 2;
      recta.visible = kRef.current === 1;
    };
  };

  const labels: Label3D[] = [
    { text: "PC1", pos: EJE_PC[0].map((v) => v * (2.2 * Math.sqrt(LAM[0]) + 0.45)) as V3, strong: true },
    { text: "PC2", pos: EJE_PC[1].map((v) => v * (2.2 * Math.sqrt(LAM[1]) + 0.45)) as V3, strong: true },
  ];

  return (
    <Frame
      readout={
        step === 2 ? (
          <Readout label={`Con ${k} componente${k > 1 ? "s" : ""} perdés`} value={pct(errorDe(k))} sub={k === 1 ? "PC1: rendimiento general" : `PC2 = ${carga(PCA3.vectors[1])}`} />
        ) : (
          <Readout label={`Con ${k} componente${k > 1 ? "s" : ""} perdés`} value={pct(errorDe(k))} sub={`de la varianza · ${k} número${k > 1 ? "s" : ""} por alumno`} />
        )
      }
      controls={
        <>
          {step >= 1 &&
            [3, 2, 1].map((c) => (
              <Btn key={c} onClick={() => setK(c)} active={k === c}>
                {c} comp.
              </Btn>
            ))}
          <Range label="Girar" value={az} min={0} max={359} step={1} onChange={setAz} format={(v) => `${v}°`} />
        </>
      }
    >
      <ThreeView
        setup={setup}
        label="Los alumnos proyectados sobre las primeras componentes, con palitos que muestran lo que se pierde"
        labels={labels}
        azimuth={az}
        onAzimuth={setAz}
        elevation={22}
        radius={12}
        target={[0, 0, 0]}
      />
    </Frame>
  );
}

/* ═══════════════════════ 5. Cuántas componentes guardar (dígitos) ═══════════════════════ */

export const DIG = digitos();
export const PCAD = pca(DIG.X);
export const CUM = (() => {
  let c = 0;
  return PCAD.values.map((v) => (c += v) / PCAD.total);
})();
export const K90 = CUM.findIndex((v) => v >= 0.9) + 1;

export function EscenaVarianza() {
  return (
    <Scene
      id="pca-varianza"
      eyebrow="Laboratorio · datos reales"
      title="Cuántas componentes alcanzan"
      graphic={(step) => <VarianzaGraphic step={step} />}
      steps={[
        <>
          <p>
            Ahora un caso con muchas columnas. Son dígitos escritos a mano del conjunto <em>digits</em> de
            scikit-learn: imágenes de 8 × 8 píxeles con valores de 0 a 16. Usamos 600 de los 1797, 60 de cada
            número.
          </p>
          <p>Cada imagen es una fila de la planilla con 64 columnas, una por píxel.</p>
        </>,
        <>
          <p>
            PCA sobre los 64 píxeles da 64 componentes. Las barras muestran cuánta varianza explica cada una; la línea
            cian, cuánta acumulás.
          </p>
          <p>
            <span className="ac-try">Probá: mové k</span>
            <br />
            Buscá el k más chico que conserve el 90 %. Un gráfico así se llama <Term k="grafico-de-codo">gráfico de codo</Term>.
          </p>
        </>,
        <>
          <p>
            ¿Qué es una componente acá? Una dirección en el espacio de 64 píxeles, así que también se puede dibujar
            como imagen. <span className="ac-c">Cian</span> suma tinta y <span className="ac-k">coral</span> la saca.
          </p>
          <p>
            <span className="ac-try">Probá: elegí una componente</span>
            <br />
            Las primeras son trazos grandes que distinguen familias de números; las últimas son puntitos sueltos, casi
            ruido.
          </p>
        </>,
      ]}
    />
  );
}

function VarianzaGraphic({ step }: { step: number }) {
  const [k, setK] = useStepOverride(step, 5);
  const [comp, setComp] = useStepOverride(step, 0);
  const [done, mark] = useReto("k90");
  useEffect(() => {
    if (step === 1 && k === K90 && !done) mark();
  });

  return (
    <Frame
      readout={
        step === 0 ? (
          <Readout label="600 dígitos" value="64 columnas" sub="un número de 0 a 16 por píxel" />
        ) : step === 1 ? (
          <Readout label={`Con ${k} componentes conservás`} value={pct(CUM[k - 1])} sub={`de la varianza de los 64 píxeles`} />
        ) : (
          <Readout label={`Componente ${comp + 1}`} value={pct(PCAD.values[comp] / PCAD.total)} sub="de la varianza" />
        )
      }
      controls={
        step === 1 ? (
          <>
            <Range label="k" value={k} min={1} max={64} step={1} onChange={setK} format={(v) => fmt(v, 0)} />
            <RetoBadge done={done}>el k mínimo para 90 %</RetoBadge>
          </>
        ) : step === 2 ? (
          <Range label="Componente" value={comp + 1} min={1} max={64} step={1} onChange={(v) => setComp(v - 1)} format={(v) => fmt(v, 0)} />
        ) : undefined
      }
    >
      <Canvas label="Dígitos escritos a mano y la varianza explicada por cada componente">
        {(w, h) => {
          if (step === 0) {
            const cols = w > h ? 8 : 6;
            const rows = 5;
            const top = MR.T;
            const cell = Math.min((w - 24) / cols, (h - top - 12) / rows);
            const x0 = (w - cell * cols) / 2;
            return (
              <g>
                {Array.from({ length: cols * rows }, (_, i) => (
                  <Digito key={i} vals={DIG.X[i]} x={x0 + (i % cols) * cell + 4} y={top + Math.floor(i / cols) * cell + 4} size={cell - 8} />
                ))}
              </g>
            );
          }
          if (step === 1) {
            const s = makeScale(w, h, [0.5, 64.5], [0, 1], MR);
            const bw = (s.sx(2) - s.sx(1)) * 0.8;
            const top = PCAD.values[0] / PCAD.total;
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
                  {[1, 16, 32, 48, 64].map((t) => (
                    <text key={t} x={s.sx(t)} y={h - s.B + 17} textAnchor="middle">
                      {t}
                    </text>
                  ))}
                  <text className="ac-axl" x={s.L + (w - s.L - s.R) / 2} y={h - 6} textAnchor="middle">
                    Componente
                  </text>
                </g>
                {PCAD.values.map((v, i) => {
                  const f = v / PCAD.total / top;
                  return <rect key={i} x={s.sx(i + 1) - bw / 2} y={s.sy(f * 0.5)} width={bw} height={s.sy(0) - s.sy(f * 0.5)} fill={i < k ? "#0a0a0a" : "#cfd3d9"} />;
                })}
                <polyline points={CUM.map((c, i) => `${s.sx(i + 1)},${s.sy(c)}`).join(" ")} fill="none" stroke={CYAN} strokeWidth={2.4} />
                <line x1={s.L} x2={w - s.R} y1={s.sy(0.9)} y2={s.sy(0.9)} stroke={CYAN} strokeDasharray="4 4" opacity={0.6} />
                <circle cx={s.sx(k)} cy={s.sy(CUM[k - 1])} r={6} fill={CYAN} stroke="#fff" strokeWidth={2} />
                <text x={w - s.R - 4} y={s.sy(0.1)} textAnchor="end" fontSize={12} fill="var(--muted)">
                  barras: varianza de cada una (escala propia)
                </text>
              </>
            );
          }
          // step 2: componentes como imágenes
          const cols = w > h ? 6 : 4;
          const rows = 2;
          const bigSize = Math.min(h * 0.42, w * 0.42);
          const top = MR.T;
          const max = Math.max(...PCAD.vectors[comp].map(Math.abs));
          const cell = Math.min((w - 24) / cols, (h - top - bigSize - 40) / rows);
          const x0 = (w - cell * cols) / 2;
          return (
            <g>
              <Digito vals={PCAD.vectors[comp]} x={(w - bigSize) / 2} y={top} size={bigSize} signo max={max} />
              {Array.from({ length: cols * rows }, (_, i) => {
                const v = PCAD.vectors[i];
                const m = Math.max(...v.map(Math.abs));
                const x = x0 + (i % cols) * cell + 6;
                const y = top + bigSize + 22 + Math.floor(i / cols) * cell;
                return (
                  <g key={i} opacity={i === comp ? 1 : 0.85}>
                    <Digito vals={v} x={x} y={y} size={cell - 22} signo max={m} />
                    <text x={x + (cell - 22) / 2} y={y + cell - 9} textAnchor="middle" fontSize={11.5} fill={i === comp ? "#0a0a0a" : "var(--muted)"} fontWeight={i === comp ? 700 : 500}>
                      {i + 1}: {fmt((PCAD.values[i] / PCAD.total) * 100, 0)} %
                    </text>
                  </g>
                );
              })}
            </g>
          );
        }}
      </Canvas>
    </Frame>
  );
}

/* ═══════════════════════ 6. Reconstruir un dígito ═══════════════════════ */

/** Algunos dígitos para mostrar, uno de cada número. */
const MUESTRA = Array.from({ length: 10 }, (_, d) => DIG.y.indexOf((d + 3) % 10));
const errorDigito = (x: number[], k: number) => {
  const r = reconstruir(x, PCAD.mean, PCAD.vectors, k);
  const num = x.reduce((s, v, j) => s + (v - r[j]) ** 2, 0);
  const den = x.reduce((s, v, j) => s + (v - PCAD.mean[j]) ** 2, 0);
  return den ? num / den : 0;
};

export function EscenaReconstruir() {
  return (
    <Scene
      id="pca-reconstruir"
      eyebrow="Laboratorio · datos reales"
      title="Un dígito armado con pocas piezas"
      graphic={(step) => <ReconstruirGraphic step={step} />}
      steps={[
        <>
          <p>
            Con cero componentes, todo dígito se reconstruye igual: como el <strong>dígito promedio</strong> de los
            600, la mancha borrosa de la derecha.
          </p>
          <p>A la izquierda está el original. Cada componente que sumás agrega un trazo de los que viste antes.</p>
        </>,
        <>
          <p>
            <span className="ac-try">Probá: subí k de a uno</span>
            <br />
            Con 5 componentes ya se adivina el número. Con {K90}, que conservan el 90 % de la varianza, cuesta
            distinguirlo del original.
          </p>
          <p>Abajo ves el mismo dígito con 1, 2, 5, 10, 20 y 64 componentes.</p>
        </>,
        <>
          <p>
            <span className="ac-try">Probá: tocá «Otro dígito»</span>
            <br />
            Algunos números se arman más rápido que otros. El error de arriba mide qué parte de la diferencia con el
            promedio todavía falta.
          </p>
        </>,
        <>
          <p>
            Esto también es compresión. Guardar {K90} puntajes por imagen en lugar de 64 píxeles, más las {K90}{" "}
            componentes una sola vez, ocupa poco más de un tercio y conserva casi todo. Es una forma de <Term k="compresion">compresión</Term> con pérdida.
          </p>
          <p>
            Ojo con la palabra «casi»: PCA tira lo que menos varía, y a veces el detalle que te importa (un trazo raro,
            una falla en una pieza) es justamente lo que menos varía.
          </p>
        </>,
      ]}
    />
  );
}

function ReconstruirGraphic({ step }: { step: number }) {
  const [k, setK] = useStepOverride(step, step === 0 ? 0 : step === 3 ? K90 : 5);
  const [cual, setCual] = useState(0);
  useStepReset(step, (s) => {
    if (s < 2) setCual(0);
  });
  const x = DIG.X[MUESTRA[cual]];
  const r = reconstruir(x, PCAD.mean, PCAD.vectors, k);
  const err = errorDigito(x, k);

  return (
    <Frame
      readout={<Readout label={`Con ${k} componente${k === 1 ? "" : "s"}`} value={`falta ${pct(err)}`} sub={`un ${DIG.y[MUESTRA[cual]]} · ${k} números en lugar de 64`} />}
      controls={
        <>
          <Range label="k" value={k} min={0} max={64} step={1} onChange={setK} format={(v) => fmt(v, 0)} />
          {step >= 2 && <Btn onClick={() => setCual((c) => (c + 1) % MUESTRA.length)}>Otro dígito</Btn>}
        </>
      }
    >
      <Canvas label="Un dígito original y su reconstrucción con k componentes">
        {(w, h) => {
          const top = MR.T + 22;
          const big = Math.max(40, Math.min((w - 60) / 2, (h - top - 40) * 0.62));
          const gx = (w - 2 * big - 24) / 2;
          const small = Math.max(24, Math.min(h - top - big - 62, (w - 24) / 6 - 12, 96));
          const ks = [1, 2, 5, 10, 20, 64];
          const sx0 = (w - ks.length * (small + 12)) / 2;
          return (
            <g>
              <Digito vals={x} x={gx} y={top} size={big} />
              <Digito vals={r.map((v) => Math.max(0, v))} x={gx + big + 24} y={top} size={big} />
              <text x={gx + big / 2} y={top + big + 18} textAnchor="middle" fontSize={12.5} fill="var(--muted)">
                original
              </text>
              <text x={gx + big * 1.5 + 24} y={top + big + 18} textAnchor="middle" fontSize={12.5} fontWeight={700} fill="#0a0a0a">
                {k === 0 ? "el promedio" : `con ${k}`}
              </text>
              <Layer on={step >= 1}>
                {ks.map((kk, i) => (
                  <g key={kk}>
                    <Digito vals={reconstruir(x, PCAD.mean, PCAD.vectors, kk).map((v) => Math.max(0, v))} x={sx0 + i * (small + 12) + 6} y={top + big + 30} size={small} />
                    <text x={sx0 + i * (small + 12) + 6 + small / 2} y={top + big + 30 + small + 14} textAnchor="middle" fontSize={11.5} fill="var(--muted)">
                      {kk}
                    </text>
                  </g>
                ))}
              </Layer>
            </g>
          );
        }}
      </Canvas>
    </Frame>
  );
}
