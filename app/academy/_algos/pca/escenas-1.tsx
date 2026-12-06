"use client";

/** Apertura (la sombra en 3D), la historia de Pearson y Hotelling, y la teoría: covarianza y autovectores. */

import { useEffect, useRef } from "react";
import * as THREE from "three";
import {
  Btn,
  Canvas,
  CORAL,
  CYAN,
  Frame,
  Handle,
  Layer,
  MR,
  Range,
  Readout,
  RetoBadge,
  Scene,
  Term,
  fmt,
  useAnimated,
  useReto,
  useStepEffect,
  useStepOverride,
} from "@/app/academy/_kit";
import { ThreeView, type Label3D } from "@/app/academy/_kit/ThreeView";
import { Flecha, escalaIgual } from "./dibujo";
import { MATERIAS, alumnos, cov, dot, eigSym, mean, pca, type V3 } from "./math";

const pct = (v: number) => `${fmt(v * 100, 1)} %`;

/* ═══════════════════════ Datos compartidos: 200 alumnos, tres notas ═══════════════════════ */

export const ALUMNOS = alumnos();
export const PCA3 = pca(ALUMNOS);

/** Elevación fija de la cámara y azimut de la mejor vista. */
export const ELEV = 22;
export const AZ_MEJOR = 135;
const rad = (d: number) => (d * Math.PI) / 180;
/** Dirección desde el centro hacia la cámara para un azimut dado (misma convención que ThreeView). */
export const dirCam = (az: number, el = ELEV): V3 => [Math.cos(rad(el)) * Math.sin(rad(az)), Math.sin(rad(el)), Math.cos(rad(el)) * Math.cos(rad(az))];
const norm = (v: number[]) => {
  const l = Math.hypot(...v);
  return v.map((x) => x / l) as V3;
};
const cross = (a: number[], b: number[]): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

/**
 * Rotación que ubica la nube en el mundo 3D: la tercera componente (la más flaca) queda apuntando a la cámara
 * cuando el azimut es AZ_MEJOR, y la primera, casi hacia la cámara 90° antes. Así girar con un solo deslizador
 * recorre desde una vista mala hasta la mejor.
 */
function rotacion() {
  const v = PCA3.vectors.map((x) => x.slice());
  if (dot(cross(v[0], v[1]), v[2]) < 0) v[1] = v[1].map((x) => -x);
  const t3 = dirCam(AZ_MEJOR);
  const d1 = dirCam(AZ_MEJOR - 90);
  const t1 = norm(d1.map((x, i) => x - dot(d1, t3) * t3[i]));
  const t2 = cross(t3, t1);
  const T = [t1, t2, t3];
  // R = Σ t_k v_kᵀ
  return [0, 1, 2].map((i) => [0, 1, 2].map((j) => T.reduce((s, t, k) => s + t[i] * v[k][j], 0)));
}
export const ROT = rotacion();
export const aMundo = (x: number[]): V3 => {
  const c = x.map((v, j) => v - PCA3.mean[j]);
  return [0, 1, 2].map((i) => dot(ROT[i], c)) as V3;
};
/** Covarianza en coordenadas del mundo: R Σ Rᵀ. */
const COV_MUNDO = [0, 1, 2].map((i) => [0, 1, 2].map((j) => ROT[i].reduce((s, r, a) => s + r * PCA3.cov[a].reduce((t, c, b) => t + c * ROT[j][b], 0), 0)));
/** Fracción de la varianza total que conserva la sombra vista desde ese azimut. */
export function conserva(az: number) {
  const d = dirCam(az);
  const perdida = d.reduce((s, di, i) => s + di * d.reduce((t, dj, j) => t + COV_MUNDO[i][j] * dj, 0), 0);
  return 1 - perdida / PCA3.total;
}
const PEOR = Math.min(...Array.from({ length: 360 }, (_, a) => conserva(a)));
const MEJOR = conserva(AZ_MEJOR);

/** Ejes de las materias y de las componentes, en el mundo. */
export const EJE_MATERIA = [0, 1, 2].map((j) => [0, 1, 2].map((i) => ROT[i][j]) as V3);
export const EJE_PC = PCA3.vectors.map((v) => [0, 1, 2].map((i) => dot(ROT[i], v)) as V3);

export function flechaMundo(dir: V3, largo: number, color: number, grosor = 0.05) {
  const g = new THREE.Group();
  const d = new THREE.Vector3(...dir).normalize();
  const cyl = new THREE.Mesh(new THREE.CylinderGeometry(grosor, grosor, largo, 10), new THREE.MeshBasicMaterial({ color }));
  cyl.position.copy(d.clone().multiplyScalar(largo / 2));
  cyl.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d);
  const cone = new THREE.Mesh(new THREE.ConeGeometry(grosor * 3, grosor * 7, 14), new THREE.MeshBasicMaterial({ color }));
  cone.position.copy(d.clone().multiplyScalar(largo));
  cone.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d);
  g.add(cyl, cone);
  return g;
}

/** Diferencia angular más corta para animar el giro. */
const hacia = (desde: number, a: number) => desde + ((((a - desde) % 360) + 540) % 360) - 180;

/* ═══════════════════════ 1. Apertura: la sombra ═══════════════════════ */

export function EscenaApertura() {
  return (
    <Scene
      tall
      id="pca-sombra"
      eyebrow="Empecemos por vos"
      title="Tenés más columnas que ojos"
      graphic={(step) => <SombraGraphic step={step} />}
      steps={[
        <>
          <p>
            Tenés una planilla con las notas de 200 alumnos en tres exámenes: Matemática, Física y Lengua. Querés un
            dibujo que muestre cómo se reparten, y una hoja tiene dos <Term k="dimension">dimensiones</Term>.
          </p>
          <p>
            Cada esfera es un alumno, ubicado según sus tres notas (las flechas grises son los tres ejes). Lo que ves
            en la pantalla ya es una <strong>sombra</strong>, una <Term k="proyeccion">proyección</Term>: la nube 3D aplastada contra un plano.
          </p>
        </>,
        <>
          <p>
            Algunas sombras muestran mucho y otras casi nada. Si mirás la nube de punta, se amontona y perdés la
            diferencia entre alumnos.
          </p>
          <p>
            <span className="ac-try">Probá: girá la nube con el deslizador</span>
            <br />
            Arriba a la izquierda ves cuánto de la <Term k="varianza">varianza</Term> de las tres notas conserva esa
            vista. Buscá la sombra que más conserva.
          </p>
        </>,
        <>
          <p>
            La mejor vista conserva {pct(MEJOR)}. La peor que alcanza este deslizador, {pct(PEOR)}. Las tres flechas
            de colores marcan por qué: la <span className="ac-c">cian</span> es la dirección donde los alumnos más se
            diferencian, la <span className="ac-k">coral</span> es la segunda y la gris es casi <Term k="ruido">ruido</Term>.
          </p>
          <p>
            La mejor sombra es la que mira justo a lo largo de la flecha gris: descarta lo que menos varía.
          </p>
        </>,
        <>
          <p>
            Con tres columnas podés girar a mano. Con 64, como los píxeles de una imagen chiquita, o con 500, como una
            encuesta, ya no.
          </p>
          <p>
            El <strong>análisis de componentes principales</strong> (PCA, por <em>principal component analysis</em>)
            encuentra esa mejor vista con una cuenta, para cualquier cantidad de columnas. Esta lección te muestra
            cómo, cuánto perdés y cuándo te engaña.
          </p>
        </>,
      ]}
    />
  );
}

function SombraGraphic({ step }: { step: number }) {
  const [azv, setAz, jumpAz] = useAnimated([60]);
  const az = ((Math.round(azv[0]) % 360) + 360) % 360;
  const kept = conserva(az);
  const [done, mark] = useReto("sombra-95");
  const stepRef = useRef(step);
  useEffect(() => {
    stepRef.current = step;
    if (step >= 1 && kept >= 0.95 && !done) mark();
  });
  useStepEffect(step, (s) => {
    if (s === 2) setAz([hacia(azv[0], AZ_MEJOR)], 1200);
  });

  const setup = ({ scene }: { scene: THREE.Scene }) => {
    const geo = new THREE.SphereGeometry(0.075, 12, 12);
    const mat = new THREE.MeshStandardMaterial({ color: 0x0a0a0a, roughness: 0.5 });
    ALUMNOS.forEach((a) => {
      const m = new THREE.Mesh(geo, mat);
      m.position.set(...aMundo(a));
      scene.add(m);
    });
    EJE_MATERIA.forEach((d) => scene.add(flechaMundo(d, 3.6, 0x9aa3af, 0.025)));
    const pcs = new THREE.Group();
    const lam = PCA3.values;
    pcs.add(flechaMundo(EJE_PC[0], 2.2 * Math.sqrt(lam[0]), 0x0891b2, 0.06));
    pcs.add(flechaMundo(EJE_PC[1], 2.2 * Math.sqrt(lam[1]), 0xf0521f, 0.06));
    pcs.add(flechaMundo(EJE_PC[2], 1.6, 0x6b7280, 0.05));
    scene.add(pcs);
    return () => {
      pcs.visible = stepRef.current >= 2;
    };
  };

  const labels: Label3D[] = MATERIAS.map((m, j) => ({ text: m, pos: EJE_MATERIA[j].map((v) => v * 4.1) as V3 }));
  if (step >= 2) {
    labels.push({ text: "1.ª componente", pos: EJE_PC[0].map((v) => v * (2.2 * Math.sqrt(PCA3.values[0]) + 0.5)) as V3, strong: true });
    labels.push({ text: "2.ª", pos: EJE_PC[1].map((v) => v * (2.2 * Math.sqrt(PCA3.values[1]) + 0.4)) as V3, strong: true });
  }

  return (
    <Frame
      readout={<Readout label="Esta vista conserva" value={pct(kept)} sub="de la varianza de las tres notas" />}
      controls={
        <>
          <Range label="Girar" value={az} min={0} max={359} step={1} onChange={(v) => jumpAz([v])} format={(v) => `${v}°`} />
          {step >= 1 && (
            <Btn onClick={() => setAz([hacia(azv[0], AZ_MEJOR)], 1100)} active={Math.abs(az - AZ_MEJOR) < 2}>
              Mejor vista
            </Btn>
          )}
          {step === 1 && <RetoBadge done={done}>más de 95 % girando</RetoBadge>}
        </>
      }
    >
      <ThreeView
        setup={setup}
        label="Nube 3D de 200 alumnos según sus notas de Matemática, Física y Lengua"
        labels={labels}
        azimuth={az}
        onAzimuth={(v) => jumpAz([v])}
        elevation={ELEV}
        radius={12}
        target={[0, 0, 0]}
      />
    </Frame>
  );
}

/* ═══════════════════════ 2. Pearson (1901) y Hotelling (1933) ═══════════════════════ */

/** Matemática (columna 0) y Lengua (columna 2). */
export const ML = ALUMNOS.map((a) => [a[0], a[2]]);
export const ML_MEDIA = mean(ML);
export const ML_COV = cov(ML);
export const ML_EIG = eigSym(ML_COV);
const ANG_MEJOR = Math.atan2(ML_EIG.vectors[0][1], ML_EIG.vectors[0][0]);

function medidas(th: number) {
  const u = [Math.cos(th), Math.sin(th)];
  let perp = 0;
  let along = 0;
  ML.forEach((p) => {
    const e = [p[0] - ML_MEDIA[0], p[1] - ML_MEDIA[1]];
    const a = e[0] * u[0] + e[1] * u[1];
    along += a * a;
    perp += e[0] * e[0] + e[1] * e[1] - a * a;
  });
  return { perp, along, total: perp + along };
}
const MED_MEJOR = medidas(ANG_MEJOR);
/** Rectas de regresión: Lengua según Matemática (errores verticales) y Matemática según Lengua (horizontales). */
const B_YX = ML_COV[0][1] / ML_COV[0][0];
const B_XY = ML_COV[0][1] / ML_COV[1][1];

export function EscenaHistoria() {
  return (
    <Scene
      id="pca-historia"
      eyebrow="De dónde sale · 1901 y 1933"
      title="La recta que pasa más cerca de todos"
      graphic={(step) => <PearsonGraphic step={step} />}
      steps={[
        <>
          <span className="ac-year">Noviembre de 1901</span>
          <p>
            Karl Pearson publicó en el <em>Philosophical Magazine</em>{" "}un artículo con un título que ya es la idea:
            &ldquo;Sobre rectas y planos que mejor ajustan a sistemas de puntos en el espacio&rdquo;.
          </p>
          <p>
            Acá ves sólo dos de las notas: Matemática y Lengua. La recta negra es la de Pearson. Los palitos{" "}
            <span className="ac-k">coral</span> miden la distancia de cada alumno a la recta, en ángulo recto.
          </p>
        </>,
        <>
          <p>
            Pearson buscó la recta que hace más chica la suma de esas distancias al cuadrado.
          </p>
          <p>
            <span className="ac-try">Probá: arrastrá el círculo cian para girar la recta</span>
            <br />
            Mirá los dos números de arriba. Cuando uno baja, el otro sube, y la suma no cambia nunca.
          </p>
        </>,
        <>
          <p>
            ¿No es lo mismo que una <Term k="regresion">regresión</Term>? No. La regresión mide el error en vertical,
            porque quiere predecir Lengua a partir de Matemática: es la recta gris punteada. Si das vuelta la
            pregunta, sale otra recta, la gris clara.
          </p>
          <p>
            Pearson lo señaló en el mismo artículo: su recta no elige qué columna es la causa. Trata a las dos por
            igual y por eso queda entre las dos regresiones.
          </p>
        </>,
        <>
          <span className="ac-year">1933</span>
          <p>
            Harold Hotelling retomó el problema para resumir tests escolares: cuatro pruebas de lectura y aritmética
            tomadas a 140 chicos de séptimo grado. Les puso el nombre que quedó, <strong><Term k="componente-principal">componentes principales</Term></strong>.
          </p>
          <p>
            La recta de Pearson es la <span className="ac-c">primera componente</span>. La{" "}
            <span className="ac-k">segunda</span> es perpendicular y recoge lo que sobra. Con más columnas, sigue
            habiendo una por columna, cada una perpendicular a las anteriores.
          </p>
        </>,
      ]}
    />
  );
}

function PearsonGraphic({ step }: { step: number }) {
  const [th, setTh] = useStepOverride(step, step === 1 ? 0.05 : ANG_MEJOR);
  const [done, mark] = useReto("pearson");
  const m = medidas(th);
  const near = Math.abs(m.perp - MED_MEJOR.perp) / MED_MEJOR.perp < 0.01;
  useEffect(() => {
    if (step === 1 && near && !done) mark();
  });
  const n1 = ML.length - 1;

  return (
    <Frame
      readout={
        step === 3 ? (
          <Readout
            label="Varianza de cada componente"
            value={`${fmt(ML_EIG.values[0], 2)} y ${fmt(ML_EIG.values[1], 2)}`}
            sub={`la primera explica ${pct(ML_EIG.values[0] / (ML_EIG.values[0] + ML_EIG.values[1]))}`}
          />
        ) : (
          <Readout
            label="Distancias² a la recta (coral)"
            value={fmt(m.perp, 0)}
            sub={`a lo largo de la recta: ${fmt(m.along, 0)} · suma: ${fmt(m.total, 0)}`}
          />
        )
      }
      controls={
        step === 1 ? (
          <>
            <span className="ac-note">Varianza sobre la recta: {fmt(m.along / n1, 2)}</span>
            <RetoBadge done={done}>dejá la suma coral a menos de 1 % del mínimo</RetoBadge>
          </>
        ) : undefined
      }
    >
      <Canvas label="Notas de Matemática y Lengua con la recta de Pearson y las distancias perpendiculares">
        {(w, h) => {
          const s = escalaIgual(w, h, ML_MEDIA[0], ML_MEDIA[1], 9.6, MR);
          const u = [Math.cos(th), Math.sin(th)];
          const c = ML_MEDIA;
          const far = 20;
          const R = 3.4;
          const linea = (ang: number) => [c[0] - far * Math.cos(ang), c[1] - far * Math.sin(ang), c[0] + far * Math.cos(ang), c[1] + far * Math.sin(ang)];
          const L1 = linea(th);
          const reg = (b: number, swap: boolean) =>
            swap ? [c[0] + b * -far, c[1] - far, c[0] + b * far, c[1] + far] : [c[0] - far, c[1] - b * far, c[0] + far, c[1] + b * far];
          const tks = [0, 2, 4, 6, 8, 10];
          return (
            <>
              <g className="ac-ax" aria-hidden>
                {tks.map((t) => (
                  <g key={t}>
                    <line x1={s.sx(t)} x2={s.sx(t)} y1={s.T} y2={h - s.B} stroke="rgba(10,10,15,.05)" />
                    <line x1={s.L} x2={w - s.R} y1={s.sy(t)} y2={s.sy(t)} stroke="rgba(10,10,15,.06)" />
                    {s.sx(t) > s.L && s.sx(t) < w - s.R && (
                      <text x={s.sx(t)} y={h - s.B + 17} textAnchor="middle">
                        {t}
                      </text>
                    )}
                    {s.sy(t) > s.T && s.sy(t) < h - s.B && (
                      <text x={s.L - 7} y={s.sy(t) + 4} textAnchor="end">
                        {t}
                      </text>
                    )}
                  </g>
                ))}
                <text className="ac-axl" x={s.L + (w - s.L - s.R) / 2} y={h - 6} textAnchor="middle">
                  Nota de Matemática
                </text>
                <text className="ac-axl" x={13} y={(s.T + h - s.B) / 2} textAnchor="middle" transform={`rotate(-90 13 ${(s.T + h - s.B) / 2})`}>
                  Nota de Lengua
                </text>
              </g>
              <defs>
                <clipPath id="pca-pearson-clip">
                  <rect x={s.L} y={s.T} width={w - s.L - s.R} height={h - s.T - s.B} />
                </clipPath>
              </defs>
              <g clipPath="url(#pca-pearson-clip)">
                <Layer on={step < 3}>
                  {ML.map((p, i) => {
                    const e = [p[0] - c[0], p[1] - c[1]];
                    const a = e[0] * u[0] + e[1] * u[1];
                    return <line key={i} x1={s.sx(p[0])} y1={s.sy(p[1])} x2={s.sx(c[0] + a * u[0])} y2={s.sy(c[1] + a * u[1])} stroke={CORAL} strokeWidth={1.1} opacity={0.7} />;
                  })}
                </Layer>
                <Layer on={step === 2}>
                  {(() => {
                    const a = reg(B_YX, false);
                    const b = reg(B_XY, true);
                    return (
                      <>
                        <line x1={s.sx(a[0])} y1={s.sy(a[1])} x2={s.sx(a[2])} y2={s.sy(a[3])} stroke="#6b7280" strokeWidth={2} strokeDasharray="7 5" />
                        <line x1={s.sx(b[0])} y1={s.sy(b[1])} x2={s.sx(b[2])} y2={s.sy(b[3])} stroke="#b6bcc5" strokeWidth={2} strokeDasharray="7 5" />
                      </>
                    );
                  })()}
                </Layer>
                {ML.map((p, i) => (
                  <circle key={i} cx={s.sx(p[0])} cy={s.sy(p[1])} r={3.4} fill="#0a0a0a" />
                ))}
                <line x1={s.sx(L1[0])} y1={s.sy(L1[1])} x2={s.sx(L1[2])} y2={s.sy(L1[3])} stroke={step === 3 ? CYAN : "#0a0a0a"} strokeWidth={2.6} />
                <Layer on={step === 3}>
                  {(() => {
                    const ang = ANG_MEJOR + Math.PI / 2;
                    const L2 = linea(ang);
                    return <line x1={s.sx(L2[0])} y1={s.sy(L2[1])} x2={s.sx(L2[2])} y2={s.sy(L2[3])} stroke={CORAL} strokeWidth={2.4} />;
                  })()}
                </Layer>
              </g>
              <Layer on={step === 1} interactive>
                <circle cx={s.sx(c[0])} cy={s.sy(c[1])} r={s.sx(c[0] + R) - s.sx(c[0])} fill="none" stroke={CYAN} strokeDasharray="3 5" opacity={0.6} />
                {step === 1 && (
                  <Handle
                    cx={s.sx(c[0] + R * u[0])}
                    cy={s.sy(c[1] + R * u[1])}
                    pulse={!done}
                    label="Girar la recta"
                    onDrag={(px, py) => {
                      const a = Math.atan2(s.iy(py) - c[1], s.ix(px) - c[0]);
                      setTh(a);
                    }}
                  />
                )}
              </Layer>
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}

/* ═══════════════════════ 3. Teoría: la dirección de mayor varianza ═══════════════════════ */

export function EscenaTeoria() {
  return (
    <Scene
      id="pca-teoria"
      eyebrow="La cuenta"
      title="Buscar la sombra más larga"
      graphic={(step) => <TeoriaGraphic step={step} />}
      steps={[
        <>
          <p>
            Primer paso de PCA: <strong>centrar</strong>. A cada nota le restás el promedio de su columna, así la nube
            queda alrededor del cero.
          </p>
          <p className="ac-eq">x̃ = x − promedio</p>
          <p>
            <span className="ac-try">Probá: tocá «Centrar»</span> y mirá cómo la nube se corre al origen sin
            cambiar de forma.
          </p>
        </>,
        <>
          <p>
            Segundo: la <Term k="matriz-de-covarianza">matriz de covarianza</Term>. En la diagonal está la varianza de
            cada nota; afuera, cuánto se mueven juntas (su <Term k="correlacion">correlación</Term>, sin normalizar). Con n alumnos y la tabla centrada X̃:
          </p>
          <p className="ac-eq">Σ = X̃ᵀ X̃ / (n − 1)</p>
          <p>La elipse cian resume esa matriz: está estirada porque Matemática y Lengua van algo juntas.</p>
        </>,
        <>
          <p>
            Elegí una dirección, la flecha <span className="ac-c">w</span> de largo 1. La sombra de cada alumno sobre
            ella es un número, y la varianza de esas sombras sale directo de Σ:
          </p>
          <p className="ac-eq">varianza de la sombra = wᵀ Σ w</p>
          <p>
            <span className="ac-try">Probá: girá la flecha cian</span>
            <br />
            Las marcas sobre la recta son las sombras. Buscá la dirección donde más se desparraman.
          </p>
        </>,
        <>
          <p>
            La flecha <span className="ac-k">coral</span> es Σw: lo que la matriz le hace a tu dirección. En general
            apunta para otro lado. En la dirección ganadora las dos quedan alineadas:
          </p>
          <p className="ac-eq">Σ w = λ w</p>
          <p>
            Esa w es un <Term k="autovector">autovector</Term> de Σ y λ, su <Term k="autovalor">autovalor</Term>, es
            justo la varianza de la sombra. <span className="ac-try">Probá: alineá las dos flechas</span>
          </p>
        </>,
        <>
          <p>
            Una matriz de covarianza de d columnas tiene d autovectores, todos perpendiculares entre sí. Ordenados por
            autovalor, son las componentes principales.
          </p>
          <p>
            El autovalor dividido por la suma de todos es la <Term k="varianza-explicada">varianza explicada</Term> de
            cada componente. Acá, la primera se lleva {pct(ML_EIG.values[0] / (ML_EIG.values[0] + ML_EIG.values[1]))}.
            Eso es PCA entero: centrar, covarianza, autovectores.
          </p>
        </>,
      ]}
    />
  );
}

function TeoriaGraphic({ step }: { step: number }) {
  const [centrado, setCentrado] = useStepOverride(step, step >= 1);
  const [kv, setK] = useAnimated([step >= 1 ? 1 : 0]);
  useEffect(() => setK([centrado ? 1 : 0], 900), [centrado, setK]);
  const [th, setTh] = useStepOverride(step, step >= 4 ? ANG_MEJOR : 0.35 + Math.PI);
  const [done, mark] = useReto("autovector");
  const k = kv[0];
  const u = [Math.cos(th), Math.sin(th)];
  const S = ML_COV;
  const Su = [S[0][0] * u[0] + S[0][1] * u[1], S[1][0] * u[0] + S[1][1] * u[1]];
  const varW = u[0] * Su[0] + u[1] * Su[1];
  const angSu = Math.atan2(Su[1], Su[0]);
  let dAng = Math.abs(((angSu - th + 3 * Math.PI) % (2 * Math.PI)) - Math.PI);
  dAng = Math.min(dAng, Math.PI - dAng);
  const alineado = (dAng * 180) / Math.PI < 1.5;
  useEffect(() => {
    if (step === 3 && alineado && !done) mark();
  });
  const lam = ML_EIG.values;

  const readout =
    step === 0 ? (
      <Readout label="Promedios" value={`${fmt(ML_MEDIA[0], 1)} y ${fmt(ML_MEDIA[1], 1)}`} sub="Matemática y Lengua" />
    ) : step === 1 ? (
      <Readout
        label="Matriz de covarianza Σ"
        value={
          <span style={{ fontSize: 15 }}>
            [{fmt(S[0][0], 2)} {fmt(S[0][1], 2)}] · [{fmt(S[1][0], 2)} {fmt(S[1][1], 2)}]
          </span>
        }
        sub="fila de Matemática · fila de Lengua"
      />
    ) : step === 2 ? (
      <Readout label="Varianza de la sombra wᵀΣw" value={fmt(varW, 2)} sub={`la máxima posible es ${fmt(lam[0], 2)}`} />
    ) : step === 3 ? (
      <Readout label="Ángulo entre w y Σw" value={`${fmt((dAng * 180) / Math.PI, 1)}°`} sub={alineado ? `alineadas: λ = ${fmt(varW, 2)}` : "alineálas"} />
    ) : (
      <Readout label="Varianza explicada" value={`${pct(lam[0] / (lam[0] + lam[1]))} · ${pct(lam[1] / (lam[0] + lam[1]))}`} sub={`λ₁ = ${fmt(lam[0], 2)} · λ₂ = ${fmt(lam[1], 2)}`} />
    );

  return (
    <Frame
      readout={readout}
      controls={
        step === 0 ? (
          <Btn onClick={() => setCentrado(!centrado)} active={centrado}>
            Centrar
          </Btn>
        ) : step === 3 ? (
          <RetoBadge done={done}>Σw y w alineadas a menos de 1,5°</RetoBadge>
        ) : step === 2 ? (
          <span className="ac-note">Arrastrá la punta de la flecha cian.</span>
        ) : undefined
      }
    >
      <Canvas label="Nube de notas centrada con una dirección w, las sombras sobre ella y la flecha Σw">
        {(w, h) => {
          const cx = (1 - k) * ML_MEDIA[0];
          const cy = (1 - k) * ML_MEDIA[1];
          const s = escalaIgual(w, h, 0.5 * ML_MEDIA[0] * (1 - k), 0.5 * ML_MEDIA[1] * (1 - k), step === 0 ? 14 : 10, MR);
          const L = 3.1;
          const far = 20;
          const pts = ML.map((p) => [p[0] - k * ML_MEDIA[0], p[1] - k * ML_MEDIA[1]]);
          // elipse de 2 desvíos
          const e1 = ML_EIG.vectors[0];
          const ang = (-Math.atan2(e1[1], e1[0]) * 180) / Math.PI;
          const px = s.sx(1) - s.sx(0);
          const tks = step === 0 ? [-4, 0, 4, 8] : [-4, -2, 0, 2, 4];
          return (
            <>
              <g className="ac-ax" aria-hidden>
                {tks.map((t) => (
                  <g key={t}>
                    {s.sx(t) > s.L && s.sx(t) < w - s.R && (
                      <>
                        <line x1={s.sx(t)} x2={s.sx(t)} y1={s.T} y2={h - s.B} stroke="rgba(10,10,15,.05)" />
                        <text x={s.sx(t)} y={h - s.B + 17} textAnchor="middle">
                          {t}
                        </text>
                      </>
                    )}
                    {s.sy(t) > s.T && s.sy(t) < h - s.B && (
                      <>
                        <line x1={s.L} x2={w - s.R} y1={s.sy(t)} y2={s.sy(t)} stroke="rgba(10,10,15,.06)" />
                        <text x={s.L - 7} y={s.sy(t) + 4} textAnchor="end">
                          {t}
                        </text>
                      </>
                    )}
                  </g>
                ))}
                <line x1={s.sx(0)} x2={s.sx(0)} y1={s.T} y2={h - s.B} stroke="rgba(10,10,15,.3)" />
                <line x1={s.L} x2={w - s.R} y1={s.sy(0)} y2={s.sy(0)} stroke="rgba(10,10,15,.3)" />
                <text className="ac-axl" x={s.L + (w - s.L - s.R) / 2} y={h - 6} textAnchor="middle">
                  {k > 0.5 ? "Matemática − promedio" : "Nota de Matemática"}
                </text>
                <text className="ac-axl" x={13} y={(s.T + h - s.B) / 2} textAnchor="middle" transform={`rotate(-90 13 ${(s.T + h - s.B) / 2})`}>
                  {k > 0.5 ? "Lengua − promedio" : "Nota de Lengua"}
                </text>
              </g>
              <defs>
                <clipPath id="pca-teo-clip">
                  <rect x={s.L} y={s.T} width={w - s.L - s.R} height={h - s.T - s.B} />
                </clipPath>
              </defs>
              <g clipPath="url(#pca-teo-clip)">
                <Layer on={step >= 1}>
                  <ellipse
                    cx={s.sx(0)}
                    cy={s.sy(0)}
                    rx={2 * Math.sqrt(lam[0]) * px}
                    ry={2 * Math.sqrt(lam[1]) * px}
                    transform={`rotate(${ang} ${s.sx(0)} ${s.sy(0)})`}
                    fill="rgba(8,145,178,.07)"
                    stroke={CYAN}
                    strokeWidth={1.5}
                  />
                </Layer>
                <Layer on={step === 2 || step === 3}>
                  <line x1={s.sx(-far * u[0])} y1={s.sy(-far * u[1])} x2={s.sx(far * u[0])} y2={s.sy(far * u[1])} stroke={CYAN} strokeWidth={1.2} opacity={0.5} />
                  {pts.map((p, i) => {
                    const a = p[0] * u[0] + p[1] * u[1];
                    const qx = s.sx(a * u[0]);
                    const qy = s.sy(a * u[1]);
                    const nx = -u[1] * 5;
                    const ny = -u[0] * 5;
                    return <line key={i} x1={qx - nx} y1={qy - ny} x2={qx + nx} y2={qy + ny} stroke={CYAN} strokeWidth={1.4} opacity={0.75} />;
                  })}
                </Layer>
                {pts.map((p, i) => (
                  <circle key={i} cx={s.sx(p[0])} cy={s.sy(p[1])} r={3.2} fill="#0a0a0a" opacity={step === 2 || step === 3 ? 0.45 : 0.9} />
                ))}
                <Layer on={step === 0}>
                  <circle cx={s.sx(cx)} cy={s.sy(cy)} r={6} fill={CORAL} stroke="#fff" strokeWidth={2} />
                </Layer>
                <Layer on={step === 3}>
                  <Flecha x1={s.sx(0)} y1={s.sy(0)} x2={s.sx(Su[0] * 1.15)} y2={s.sy(Su[1] * 1.15)} color={CORAL} label="Σw" />
                </Layer>
                <Layer on={step >= 4}>
                  <Flecha x1={s.sx(0)} y1={s.sy(0)} x2={s.sx(2 * Math.sqrt(lam[0]) * e1[0])} y2={s.sy(2 * Math.sqrt(lam[0]) * e1[1])} color={CYAN} w={3} label="PC1" />
                  <Flecha
                    x1={s.sx(0)}
                    y1={s.sy(0)}
                    x2={s.sx(2 * Math.sqrt(lam[1]) * ML_EIG.vectors[1][0])}
                    y2={s.sy(2 * Math.sqrt(lam[1]) * ML_EIG.vectors[1][1])}
                    color={CORAL}
                    w={3}
                    label="PC2"
                  />
                </Layer>
              </g>
              <Layer on={step === 2 || step === 3} interactive>
                <Flecha x1={s.sx(0)} y1={s.sy(0)} x2={s.sx(L * u[0])} y2={s.sy(L * u[1])} color={CYAN} w={3} label="w" dx={-20} dy={-8} />
                {(step === 2 || step === 3) && (
                  <Handle
                    cx={s.sx(L * u[0])}
                    cy={s.sy(L * u[1])}
                    label="Girar la dirección w"
                    pulse={step === 2}
                    onDrag={(px2, py2) => setTh(Math.atan2(s.iy(py2), s.ix(px2)))}
                  />
                )}
              </Layer>
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}
