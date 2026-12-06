"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import {
  Axes,
  Btn,
  Canvas,
  Frame,
  Handle,
  Layer,
  MR,
  Range,
  Readout,
  RetoBadge,
  Scene,
  Term,
  clamp,
  fmt,
  useReto,
  useStepEffect,
  useStepOverride,
} from "@/app/academy/_kit";
import { ThreeView, type Label3D } from "@/app/academy/_kit/ThreeView";
import { COLORES, Elipse, Etiqueta, Puntos, Spark, escalaIgual, pct, ticksEn } from "./comun";
import {
  ACUERDO_GMM,
  ACUERDO_KM,
  BARRAS,
  BARRAS_GMM,
  BARRAS_KM,
  RUN_BUENO,
  TRES,
  eStep,
  initFromMeans,
  logLik,
  mStep,
  type Mix,
} from "./math";

/* ═══════════════════════ 4. EM paso a paso ═══════════════════════ */

const T_X: [number, number] = [-4.5, 5.5];
const T_Y: [number, number] = [-4, 4];
const LL_MEJOR = RUN_BUENO.ll;
const INI: [number, number][] = [
  [-3.4, -2.8],
  [-2.6, -1.6],
  [3.6, -3],
];

type Run = { mix: Mix; R: number[][] | null; hist: number[]; ms: number; next: "E" | "M"; fin: boolean };
const arranque = (means: [number, number][]): Run => {
  const mix = initFromMeans(means, 1);
  return { mix, R: null, hist: [logLik(mix, TRES)], ms: 0, next: "E", fin: false };
};
function avanzar(r: Run): Run {
  if (r.next === "E") return { ...r, R: eStep(r.mix, TRES), next: "M" };
  const mix = mStep(TRES, r.R as number[][]);
  const ll = logLik(mix, TRES);
  const fin = Math.abs(ll - r.hist[r.hist.length - 1]) < 1e-3;
  return { mix, R: r.R, hist: [...r.hist, ll], ms: r.ms + 1, next: "E", fin };
}

export function EscenaEM() {
  return (
    <Scene
      id="gmm-em"
      eyebrow="El entrenamiento"
      title="Adivinar de quién es cada punto, y corregir"
      graphic={(step) => <EMGraphic step={step} />}
      steps={[
        <>
          <p>
            Para ajustar una mezcla hay un problema del huevo y la gallina. Si supieras de qué grupo es cada punto,
            calcularías cada campana con un promedio. Si supieras las campanas, calcularías de qué grupo es cada punto.
            No sabés ninguna de las dos.
          </p>
          <p>
            <span className="ac-try">Probá: arrastrá los tres centros iniciales</span>
            <br />
            EM arranca de cualquier lado. Esta <Term k="inicializacion">inicialización</Term> la elegís vos (los datos son
            ilustrativos). Ponelos lejos de donde deberían ir.
          </p>
        </>,
        <>
          <h3>Paso E: repartir</h3>
          <p>
            Con las campanas actuales, el <Term k="paso-e">paso E</Term> calcula las{" "}
            <Term k="responsabilidad">responsabilidades</Term> de cada punto: la fórmula de γ que acabás de ver. Cada punto
            toma el color mezclado de las campanas que lo reclaman.
          </p>
          <p>La E es de <em>expectation</em>: lo que esperás saber de cada punto con lo que sabés hoy.</p>
        </>,
        <>
          <h3>Paso M: recalcular</h3>
          <p>
            El <Term k="paso-m">paso M</Term> rehace cada campana con promedios ponderados por esas responsabilidades:
          </p>
          <div className="ac-eq">μₖ = Σᵢ γᵢₖ·xᵢ / Σᵢ γᵢₖ  ·  πₖ = Σᵢ γᵢₖ / n</div>
          <p>
            La covarianza sale igual, ponderando cada punto por su γ. Un punto 70 % cian aporta un 70 % a la campana cian.
            La M es de <em>maximization</em>.
          </p>
        </>,
        <>
          <h3>Repetir hasta que no cambie</h3>
          <p>
            <span className="ac-try">Probá: «Paso E», «Paso M» o «Correr»</span>
            <br />
            El gráfico chico muestra la <Term k="log-verosimilitud">log-verosimilitud</Term>: cuánto explica el modelo los
            datos. EM tiene una garantía: cada vuelta la sube o la deja igual, nunca la baja.
          </p>
          <p>
            Cuando deja de moverse, hay <Term k="convergencia">convergencia</Term>. Desafío: llegá a {fmt(LL_MEJOR, 1)} en 10
            pasos M o menos. Si no llegás, tocá «Reiniciar» y mové los centros iniciales.
          </p>
        </>,
        <>
          <p>
            Esa es la respuesta a «¿cómo sé si está bien?» cuando no hay etiquetas: la{" "}
            <Term k="verosimilitud">verosimilitud</Term> mide qué tan probables son tus datos según el modelo. Entre dos
            ajustes con la misma cantidad de grupos, gana el que la tiene más alta.
          </p>
          <p>
            K-Means es un primo de EM: reparte cada punto entero a un solo grupo (<Term k="asignacion-dura">asignación dura</Term>)
            y supone que todos los grupos son círculos del mismo tamaño.
          </p>
        </>,
      ]}
    />
  );
}

function EMGraphic({ step }: { step: number }) {
  const [means, setMeans] = useState<[number, number][]>(INI);
  const [run, setRun] = useState<Run>(() => arranque(INI));
  const [corriendo, setCorriendo] = useState(false);
  const [done, mark] = useReto("em-diez");
  const ll = run.hist[run.hist.length - 1];

  useStepEffect(step, (s) => {
    if (s === 1 && run.next === "E" && run.ms === 0) setRun(avanzar(run));
    if (s === 2 && run.next === "M" && run.ms === 0) setRun(avanzar(run));
    if (s === 0) {
      setCorriendo(false);
      setRun(arranque(means));
    }
  });

  useEffect(() => {
    if (!corriendo) return;
    if (run.fin) {
      const id = window.setTimeout(() => setCorriendo(false), 0);
      return () => window.clearTimeout(id);
    }
    const id = window.setTimeout(() => setRun((r) => avanzar(r)), 280);
    return () => window.clearTimeout(id);
  }, [corriendo, run]);

  useEffect(() => {
    if (step >= 3 && run.ms <= 10 && ll > LL_MEJOR - 0.5 && !done) mark();
  }, [step, run.ms, ll, done, mark]);

  const reiniciar = () => {
    setCorriendo(false);
    setRun(arranque(means));
  };

  return (
    <Frame
      readout={
        step === 0 ? (
          <Readout label="Centros iniciales" value="arrastralos" sub={`${TRES.length} puntos sin etiqueta`} />
        ) : (
          <Readout
            label={`Pasos M: ${run.ms}${run.fin ? " · convergió" : ""}`}
            value={`log-verosimilitud ${fmt(ll, 1)}`}
            sub={`pesos ${run.mix.w.map((w) => fmt(w, 2)).join(" · ")}`}
          />
        )
      }
      controls={
        step >= 1 ? (
          <>
            <Btn onClick={() => setRun(avanzar(run))} disabled={run.next !== "E" || run.fin || corriendo}>
              Paso E
            </Btn>
            <Btn onClick={() => setRun(avanzar(run))} disabled={run.next !== "M" || corriendo}>
              Paso M
            </Btn>
            <Btn solid onClick={() => setCorriendo((c) => !c)} disabled={run.fin}>
              {corriendo ? "Pausar" : "Correr"}
            </Btn>
            <Btn onClick={reiniciar}>Reiniciar</Btn>
            {step === 3 && <RetoBadge done={done}>{fmt(LL_MEJOR, 1)} en ≤ 10 pasos</RetoBadge>}
          </>
        ) : undefined
      }
    >
      <Canvas label="Puntos de tres grupos con tres campanas que el algoritmo EM va ajustando paso a paso">
        {(w, h) => {
          const s = escalaIgual(w, h, T_X, T_Y, MR);
          const sw = Math.min(170, w * 0.42);
          return (
            <>
              <Axes s={s} xt={ticksEn(-4, 5, s.x0, s.x1, 4)} yt={ticksEn(-4, 4, s.y0, s.y1, 4)} xl="x₁" yl="x₂" />
              {run.mix.g.map((g, k) => (
                <g key={k}>
                  <Elipse g={g} s={s} ns={1} color={COLORES[k]} width={1.4} dash="4 4" />
                  <Elipse g={g} s={s} ns={2} color={COLORES[k]} fill={COLORES[k]} width={2.2} />
                </g>
              ))}
              <Puntos pts={TRES} s={s} R={run.R ?? undefined} r={4.2} />
              {step === 0 || (run.ms === 0 && run.R === null)
                ? means.map((m, k) => (
                    <Handle
                      key={k}
                      cx={s.sx(m[0])}
                      cy={s.sy(m[1])}
                      color={COLORES[k]}
                      pulse
                      label={`Centro inicial ${k + 1}`}
                      onDrag={(px, py) => {
                        const nm = means.map((q, j) => (j === k ? ([clamp(s.ix(px), -4.3, 5.3), clamp(s.iy(py), -3.8, 3.8)] as [number, number]) : q));
                        setMeans(nm);
                        setRun(arranque(nm));
                      }}
                    />
                  ))
                : run.mix.g.map((g, k) => <circle key={k} cx={s.sx(g.mx)} cy={s.sy(g.my)} r={5} fill={COLORES[k]} stroke="#0a0a0a" strokeWidth={1.5} />)}
              <Layer on={step >= 3}>
                <Spark x={w - sw - 10} y={h - s.B - 74} w={sw} h={64} data={run.hist} label="log-verosimilitud" lo={Math.min(-900, ...run.hist)} hi={LL_MEJOR + 10} />
              </Layer>
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}

/* ═══════════════════════ 5. Contra K-Means ═══════════════════════ */

const B_X: [number, number] = [-5.2, 4];
const B_Y: [number, number] = [-3.2, 4];
const B_R = eStep(BARRAS_GMM.mix, BARRAS);
type Vista = "verdad" | "kmeans" | "mezcla";

export function EscenaVsKMeans() {
  return (
    <Scene
      id="gmm-vs-kmeans"
      eyebrow="Comparación"
      title="Cuando los grupos son alargados, los círculos no alcanzan"
      graphic={(step) => <VsGraphic step={step} />}
      steps={[
        <>
          <p>
            Dos grupos largos e inclinados, uno al lado del otro, y un grupito redondo aparte. Los colores son la verdad:
            estos datos los generamos nosotros, así que sabemos de dónde salió cada punto.
          </p>
          <p>En la vida real ese lujo no existe. Lo usamos acá sólo para poder puntuar a los dos algoritmos.</p>
        </>,
        <>
          <p>
            K-Means con k = 3. Cada punto va al <Term k="centroide">centroide</Term> más cercano, y la distancia al centro no
            sabe nada de formas: corta las barras de través.
          </p>
          <p>
            Acierta el {pct(ACUERDO_KM)} de los puntos. K-Means da lo mejor de sí con grupos redondos y de tamaño parecido.
          </p>
        </>,
        <>
          <p>
            La mezcla gaussiana con tres componentes. Cada campana puede estirarse e inclinarse, así que cada una se
            acomoda a lo largo de su barra.
          </p>
          <p>
            Acierta el {pct(ACUERDO_GMM)}. Para encontrar esta solución hizo falta arrancar varias veces desde lugares
            distintos (lo que sklearn llama <Term k="n-init">n_init</Term>): desde el arranque de K-Means, EM se
            quedaba con los cortes de través.
          </p>
        </>,
        <>
          <p>
            <span className="ac-try">Probá: cambiá entre la verdad, K-Means y la mezcla</span>
          </p>
          <p>
            Fijate en los puntos de la punta de cada barra: para K-Means están más cerca del centro del vecino; para la
            mezcla siguen dentro de su elipse. La pregunta que hace cada uno es distinta: «¿qué centro tengo más cerca?»
            contra «¿qué campana me explica mejor?».
          </p>
        </>,
      ]}
    />
  );
}

function VsGraphic({ step }: { step: number }) {
  const porPaso: Vista = step === 0 ? "verdad" : step === 1 ? "kmeans" : "mezcla";
  const [vista, setVista] = useStepOverride<Vista>(step, porPaso);
  const colores =
    vista === "verdad"
      ? BARRAS.map((p) => COLORES[p.c])
      : vista === "kmeans"
        ? BARRAS_KM.labels.map((l) => COLORES[l])
        : undefined;
  const nombre = { verdad: "La verdad (la generamos)", kmeans: "K-Means, k = 3", mezcla: "Mezcla gaussiana, 3 componentes" }[vista];
  return (
    <Frame
      readout={<Readout label={nombre} value={vista === "verdad" ? `${BARRAS.length} puntos` : `${pct(vista === "kmeans" ? ACUERDO_KM : ACUERDO_GMM)} de acuerdo`} sub={vista === "verdad" ? "en la vida real no la tenés" : "con la verdad, mejor emparejamiento de colores"} />}
      controls={
        step >= 3 ? (
          <>
            <Btn active={vista === "verdad"} onClick={() => setVista("verdad")}>
              Verdad
            </Btn>
            <Btn active={vista === "kmeans"} onClick={() => setVista("kmeans")}>
              K-Means
            </Btn>
            <Btn active={vista === "mezcla"} onClick={() => setVista("mezcla")}>
              Mezcla
            </Btn>
          </>
        ) : undefined
      }
    >
      <Canvas label="Dos grupos alargados e inclinados y un grupo chico, agrupados por K-Means y por una mezcla gaussiana">
        {(w, h) => {
          const s = escalaIgual(w, h, B_X, B_Y, MR);
          return (
            <>
              <Axes s={s} xt={ticksEn(-5, 4, s.x0, s.x1, 4)} yt={ticksEn(-3, 4, s.y0, s.y1, 4)} xl="x₁" yl="x₂" />
              <Layer on={vista === "mezcla"}>
                {BARRAS_GMM.mix.g.map((g, k) => (
                  <Elipse key={k} g={g} s={s} ns={2} color={COLORES[k]} fill={COLORES[k]} />
                ))}
              </Layer>
              <Puntos pts={BARRAS} s={s} R={vista === "mezcla" ? B_R : undefined} colores={colores} r={4} />
              <Layer on={vista === "kmeans"}>
                {BARRAS_KM.centers.map((c, k) => (
                  <g key={k}>
                    <circle cx={s.sx(c[0])} cy={s.sy(c[1])} r={8} fill={COLORES[k]} stroke="#0a0a0a" strokeWidth={2} />
                  </g>
                ))}
                <Etiqueta x={s.sx(B_X[0]) + 4} y={s.sy(B_Y[1]) + 20} size={12}>
                  ● centroides
                </Etiqueta>
              </Layer>
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}

/* ═══════════════════════ 6. La densidad como montañas (3D) ═══════════════════════ */

const SEG = 64;
const EXT = 4.6;
const HZ = 30;
const SEP_PASO = [4, 4, 1.6, 4];
/** Densidad de la mezcla de dos campanas redondas de desvío 1, pesos iguales, centros en ±d/2 sobre x. */
const dens = (x: number, z: number, d: number) =>
  (0.5 * (Math.exp(-0.5 * ((x + d / 2) ** 2 + z * z)) + Math.exp(-0.5 * ((x - d / 2) ** 2 + z * z)))) / (2 * Math.PI);
function picos(d: number) {
  let n = 0;
  const f = (x: number) => dens(x, 0, d);
  for (let i = 1; i < 400; i++) {
    const x = -EXT + (2 * EXT * i) / 400;
    const dx = (2 * EXT) / 400;
    if (f(x) > f(x - dx) && f(x) >= f(x + dx)) n++;
  }
  return n;
}
const cima = (d: number) => Math.max(...Array.from({ length: 201 }, (_, i) => dens((i / 200) * 3, 0, d)));
const RARO: [number, number] = [3.2, 3.4];

export function EscenaMontanas() {
  return (
    <Scene
      tall
      id="gmm-montanas"
      eyebrow="En tres dimensiones"
      title="Dos grupos no siempre hacen dos montañas"
      graphic={(step) => <MontanasGraphic step={step} />}
      steps={[
        <>
          <p>
            Si a la mezcla la mirás de costado, aparece la tercera dimensión: la altura es la <Term k="densidad">densidad</Term>,
            cuánto espera el modelo que se amontonen los puntos en cada lugar. Dos campanas separadas son dos montañas.
          </p>
          <p>
            <span className="ac-try">Girá el paisaje con el control de abajo</span>
          </p>
        </>,
        <>
          <p>
            <span className="ac-try">Probá: juntá las campanas con «Separación»</span>
            <br />
            Los anillos del piso marcan dónde está cada una. Mirá cuántos picos tiene el paisaje: arriba lo ves contado.
          </p>
          <p>Con dos campanas del mismo ancho y el mismo peso, los picos se funden en uno cuando los centros quedan a menos de dos desvíos.</p>
        </>,
        <>
          <p>
            Acá hay dos grupos de verdad, a 1,6 desvíos, y una sola montaña. Mirando la forma de los datos nunca los
            contarías: por eso hace falta un criterio para decidir cuántos grupos hay, que es lo que viene.
          </p>
          <p>Y al revés también vale: dos montañas te dicen que probablemente hay dos grupos, pero una sola no te asegura que haya uno.</p>
        </>,
        <>
          <p>
            La densidad sirve para algo más. La esfera coral es un caso nuevo que cae en la llanura, donde la montaña casi no
            tiene altura. Para el modelo es un caso rarísimo, una <Term k="anomalia">anomalía</Term>.
          </p>
          <p>
            En sklearn eso es <code>score_samples</code>: la log-densidad de cada punto. Los que quedan más abajo son los
            primeros que conviene revisar.
          </p>
        </>,
      ]}
    />
  );
}

function MontanasGraphic({ step }: { step: number }) {
  const [az, setAz] = useState(30);
  const [sep, setSep] = useStepOverride(step, SEP_PASO[step] ?? 4);
  const sepRef = useRef(sep);
  const stepRef = useRef(step);
  useEffect(() => {
    sepRef.current = sep;
    stepRef.current = step;
  });
  const np = picos(sep);

  const setup = ({ scene }: { scene: THREE.Scene }) => {
    const geo = new THREE.PlaneGeometry(2 * EXT, 2 * EXT, SEG, SEG);
    geo.rotateX(-Math.PI / 2);
    const colors = new Float32Array((SEG + 1) * (SEG + 1) * 3);
    geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    const mat = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.75, flatShading: false });
    const mesh = new THREE.Mesh(geo, mat);
    scene.add(mesh);
    const wire = new THREE.LineSegments(new THREE.WireframeGeometry(geo), new THREE.LineBasicMaterial({ color: 0x0a0a0a, transparent: true, opacity: 0.07 }));
    scene.add(wire);
    const ring = (color: number) => {
      const pts: THREE.Vector3[] = [];
      for (let i = 0; i <= 64; i++) {
        const t = (i / 64) * Math.PI * 2;
        pts.push(new THREE.Vector3(2 * Math.cos(t), 0.02, 2 * Math.sin(t)));
      }
      const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color }));
      scene.add(l);
      return l;
    };
    const r0 = ring(0x0891b2);
    const r1 = ring(0xf0521f);
    const raro = new THREE.Mesh(new THREE.SphereGeometry(0.18, 16, 16), new THREE.MeshStandardMaterial({ color: 0xf0521f, emissive: 0x6b1d05 }));
    scene.add(raro);
    let last = -1;
    const pos = geo.attributes.position as THREE.BufferAttribute;
    const col = geo.attributes.color as THREE.BufferAttribute;
    const lo = new THREE.Color(0xf4f6f8);
    const hi = new THREE.Color(0x0891b2);
    const c = new THREE.Color();
    return () => {
      const d = sepRef.current;
      r0.position.x = -d / 2;
      r1.position.x = d / 2;
      raro.visible = stepRef.current === 3;
      raro.position.set(RARO[0], HZ * dens(RARO[0], RARO[1], d) + 0.18, RARO[1]);
      if (d === last) return;
      last = d;
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i);
        const z = pos.getZ(i);
        const y = HZ * dens(x, z, d);
        pos.setY(i, y);
        c.copy(lo).lerp(hi, Math.min(1, y / 3.2));
        col.setXYZ(i, c.r, c.g, c.b);
      }
      pos.needsUpdate = true;
      col.needsUpdate = true;
      geo.computeVertexNormals();
      wire.geometry.dispose();
      wire.geometry = new THREE.WireframeGeometry(geo);
    };
  };

  const labels: Label3D[] = [
    { text: "x₁ →", pos: [EXT + 0.6, 0, 0] },
    { text: "x₂ →", pos: [0, 0, -EXT - 0.6] },
  ];
  if (step === 3) labels.push({ text: "caso raro", pos: [RARO[0], 0.9, RARO[1]], strong: true });

  return (
    <Frame
      readout={
        step === 3 ? (
          <Readout label="Densidad del caso raro" value={fmt(dens(RARO[0], RARO[1], sep), 5)} sub={`en la cima: ${fmt(cima(sep), 3)}`} />
        ) : (
          <Readout label={`Dos campanas a ${fmt(sep, 1)} desvíos`} value={`${np} ${np === 1 ? "pico" : "picos"}`} sub="mismo ancho y mismo peso" />
        )
      }
      controls={
        <>
          {step >= 1 && <Range label="Separación" value={sep} min={0} max={5} step={0.1} onChange={setSep} format={(v) => fmt(v, 1)} />}
          <Range label="Girar" value={az} min={0} max={359} step={1} onChange={setAz} format={(v) => `${v}°`} />
        </>
      }
    >
      <ThreeView
        setup={setup}
        label="Superficie 3D de la densidad de una mezcla de dos campanas: dos montañas que se funden en una cuando se acercan"
        labels={labels}
        azimuth={az}
        onAzimuth={setAz}
        radius={13}
        elevation={30}
        target={[0, 0.9, 0]}
      />
    </Frame>
  );
}
