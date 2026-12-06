"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import {
  Axes,
  Btn,
  Canvas,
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
  useStepEffect,
  useStepOverride,
} from "@/app/academy/_kit";
import { ThreeView, type Label3D } from "@/app/academy/_kit/ThreeView";
import { Calle, Clip, Mapa, Puntos, colorDe, svSet } from "./dibujo";
import { accuracy, ancho, circulos, dentroCalle, lunas, solapados, svm, svmLineal, type Fit } from "./math";

const pct = (v: number) => `${fmt(v * 100, 1)} %`;

/* ═══════════════════════ 4. Margen blando y C ═══════════════════════ */

const S = solapados();
/** Exponentes de C: de 10⁻² a 10² en cuartos. */
const CEXP = Array.from({ length: 17 }, (_, i) => -2 + i * 0.25);
const cDe = (e: number) => Math.pow(10, e);
const cFmt = (e: number) => {
  const c = cDe(e);
  return c < 0.1 ? fmt(c, 3) : c < 1 ? fmt(c, 2) : c < 10 ? fmt(c, 1) : fmt(c, 0);
};
const FITS_C = new Map<number, Fit>();
const fitC = (e: number) => {
  let f = FITS_C.get(e);
  if (!f) {
    f = svm(S.train, cDe(e));
    FITS_C.set(e, f);
  }
  return f;
};

export function EscenaC() {
  return (
    <Scene
      id="svm-c"
      eyebrow="Cuando los grupos se pisan"
      title="Comprar una calle más ancha con algunos errores"
      graphic={(st) => <CGraphic step={st} />}
      steps={[
        <>
          <p>
            Con datos reales los grupos casi nunca quedan limpios: acá hay puntos cian del lado coral y al revés. Ya no
            existe una recta sin errores, así que la regla de la calle vacía no tiene solución.
          </p>
          <p>
            El <Term k="margen-blando">margen blando</Term> deja que algunos puntos se metan. Cada uno paga una{" "}
            <Term k="holgura">holgura</Term> ξ (xi): la rayita punteada que lo une con su borde de la calle.
          </p>
        </>,
        <>
          <p>El problema ahora suma las multas, multiplicadas por un número C:</p>
          <div className="ac-eq">minimizar ½‖w‖² + C · Σ ξᵢ</div>
          <p>
            El <Term k="parametro-c">parámetro C</Term> decide cuánto pesan los errores frente al ancho.
          </p>
          <p>
            <span className="ac-try">Probá: mové C</span>
            <br />
            Mirá cómo cambian el ancho de la calle, los puntos que quedan adentro y los vectores de soporte (con anillo).
          </p>
        </>,
        <>
          <p>
            Con C chico las multas son baratas: la calle se ensancha y casi todos los puntos pasan a ser soporte. Con C
            grande, la SVM achica la calle para no dejar a nadie adentro.
          </p>
          <p>
            ¿Qué conviene? Para saberlo, la exactitud de arriba está medida sobre 400 puntos nuevos que la SVM no vio. Desafío:
            conseguí 94,5 % de aciertos en esos puntos con una calle de más de 3 de ancho.
          </p>
        </>,
        <>
          <p>
            La curva de abajo a la derecha muestra los aciertos con datos nuevos para cada C. Acá gana una calle ancha:
            perseguir cada punto de entrenamiento no ayuda a predecir los que vienen.
          </p>
          <p>
            C es un <Term k="hiperparametro">hiperparámetro</Term>: no sale del entrenamiento. Lo elegís probando varios
            valores con <Term k="validacion-cruzada">validación cruzada</Term>, nunca mirando el test.
          </p>
        </>,
      ]}
    />
  );
}

function CGraphic({ step }: { step: number }) {
  const [e, setE] = useStepOverride(step, step === 2 ? 2 : 0);
  const [done, mark] = useReto("c-ancho");
  const fit = fitC(e);
  const an = ancho(fit.w);
  const te = accuracy(fit.f, S.test);
  const adentro = dentroCalle(fit);
  useEffect(() => {
    if (step === 2 && an > 3 && te >= 0.945 - 1e-9 && !done) mark();
  }, [step, an, te, done, mark]);
  const curva = useMemo(() => CEXP.map((x) => ({ e: x, te: accuracy(fitC(x).f, S.test) })), []);
  const nw2 = fit.w[0] ** 2 + fit.w[1] ** 2;

  return (
    <Frame
      readout={
        step === 0 ? (
          <Readout label="SVM con margen blando (C = 1)" value={`${adentro} puntos con multa`} sub={`ancho de la calle ${fmt(an, 2)}`} />
        ) : (
          <Readout label={`C = ${cFmt(e)}`} value={`ancho ${fmt(an, 2)}`} sub={`${adentro} dentro de la calle · ${fit.sv.length} soportes · ${pct(te)} en test`} />
        )
      }
      controls={
        step >= 1 ? (
          <>
            <Range label="C" value={e} min={-2} max={2} step={0.25} onChange={setE} format={cFmt} />
            {step === 2 && <RetoBadge done={done}>94,5 % con ancho &gt; 3</RetoBadge>}
          </>
        ) : undefined
      }
    >
      <Canvas label="Dos grupos que se pisan y la calle de una SVM con margen blando">
        {(w, h) => {
          const s = makeScale(w, h, [0, 10], [0, 10], MR);
          // Mini gráfico de aciertos en test según C, abajo a la derecha.
          const bw = Math.min(170, w * 0.42);
          const bh = 74;
          const bx = w - s.R - bw - 6;
          const by = h - s.B - bh - 6;
          const px = (x: number) => bx + 10 + ((x + 2) / 4) * (bw - 20);
          const py = (v: number) => by + bh - 18 - ((v - 0.92) / 0.03) * (bh - 32);
          return (
            <>
              <Clip id="svm-c-clip" s={s} />
              <Axes s={s} xt={[0, 2, 4, 6, 8, 10]} yt={[0, 2, 4, 6, 8, 10]} xl="Variable 1" yl="Variable 2" />
              <Calle w={fit.w} b={fit.b} s={s} clip="svm-c-clip" />
              <g clipPath="url(#svm-c-clip)">
                {fit.pts.map((p, i) => {
                  const v = p.c * fit.f(p.x, p.y);
                  if (v >= 1 - 1e-6) return null;
                  const k = (p.c - fit.f(p.x, p.y)) / nw2;
                  return <line key={i} x1={s.sx(p.x)} y1={s.sy(p.y)} x2={s.sx(p.x + k * fit.w[0])} y2={s.sy(p.y + k * fit.w[1])} stroke={colorDe(p.c)} strokeWidth={1.6} strokeDasharray="3 3" />;
                })}
              </g>
              <Puntos pts={fit.pts} s={s} sv={svSet(fit)} />
              <Layer on={step === 3}>
                <rect x={bx} y={by} width={bw} height={bh} rx={8} fill="rgba(255,255,255,.95)" stroke="var(--border)" />
                <text x={bx + 8} y={by + 15} fontSize={11.5} fill="var(--muted)">
                  aciertos en test según C
                </text>
                <polyline points={curva.map((c) => `${px(c.e).toFixed(1)},${py(c.te).toFixed(1)}`).join(" ")} fill="none" stroke="#0a0a0a" strokeWidth={1.8} />
                <circle cx={px(e)} cy={py(te)} r={4.5} fill="var(--coral)" />
                <text x={bx + 8} y={by + bh - 5} fontSize={11} fill="var(--muted)">
                  0,01
                </text>
                <text x={bx + bw - 8} y={by + bh - 5} fontSize={11} fill="var(--muted)" textAnchor="end">
                  100
                </text>
              </Layer>
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}

/* ═══════════════════════ 5. El truco del kernel (3D) ═══════════════════════ */

const CI = circulos();
const LIN = svm(CI, 1);
const LIN_ACC = accuracy(LIN.f, CI);
const ALTO = CI.map((p) => [p.x, p.y, p.x * p.x + p.y * p.y]);
const PLANO = svmLineal(ALTO, CI.map((p) => p.c), 1e4);
const PLANO_ACC = CI.filter((p, i) => (PLANO.w.reduce((s, v, k) => s + v * ALTO[i][k], PLANO.b) >= 0 ? 1 : -1) === p.c).length / CI.length;
/** Altura del plano sobre (x, y), en unidades de x² + y². */
const zPlano = (x: number, y: number) => -(PLANO.w[0] * x + PLANO.w[1] * y + PLANO.b) / PLANO.w[2];
const Z_MEDIO = zPlano(0, 0);
/** El plano visto desde el piso: w₁x + w₂y + w₃(x² + y²) + b = 0 es un círculo. */
const CIRC_C = [-PLANO.w[0] / (2 * PLANO.w[2]), -PLANO.w[1] / (2 * PLANO.w[2])];
const CIRC_R = Math.sqrt(CIRC_C[0] ** 2 + CIRC_C[1] ** 2 - PLANO.b / PLANO.w[2]);
const XY = 1.5;
const ZH = 0.75;
const LIFT_STEP = [0, 0, 1, 0, 1];

/** Recorta la recta w·x + b = 0 al cuadrado [−m, m]². */
function rectaEnCuadrado(w: [number, number], b: number, m: number): [number, number, number, number] | null {
  const pts: [number, number][] = [];
  if (Math.abs(w[1]) > 1e-9)
    for (const x of [-m, m]) {
      const y = -(w[0] * x + b) / w[1];
      if (Math.abs(y) <= m) pts.push([x, y]);
    }
  if (Math.abs(w[0]) > 1e-9)
    for (const y of [-m, m]) {
      const x = -(w[1] * y + b) / w[0];
      if (Math.abs(x) <= m) pts.push([x, y]);
    }
  return pts.length >= 2 ? [pts[0][0], pts[0][1], pts[1][0], pts[1][1]] : null;
}

export function EscenaKernel() {
  return (
    <Scene
      tall
      id="svm-kernel"
      eyebrow="El truco del kernel"
      title="Levantar los puntos para cortarlos con un plano"
      graphic={(st) => <KernelGraphic step={st} />}
      steps={[
        <>
          <h3>Un grupo adentro del otro</h3>
          <p>
            Los puntos <span className="ac-c">cian</span> están en el centro y los <span className="ac-k">coral</span>{" "}
            forman un anillo alrededor. No son <Term k="linealmente-separable">linealmente separables</Term>: la mejor
            recta, la línea negra del piso, acierta apenas {pct(LIN_ACC)}.
          </p>
          <span className="ac-try">Probá: girá la escena con «Girar»</span>
        </>,
        <>
          <h3>Una columna nueva</h3>
          <p>
            Agregale a cada punto una tercera <Term k="dimension">dimensión</Term>: su distancia al centro, al cuadrado.
          </p>
          <div className="ac-eq">z = x₁² + x₂²</div>
          <p>
            <span className="ac-try">Probá: subí «Levantar»</span>
            <br />
            Los del centro casi no suben; los del anillo suben mucho.
          </p>
        </>,
        <>
          <h3>Arriba, un plano alcanza</h3>
          <p>
            Con las tres columnas, una SVM lineal encuentra el plano gris, a una altura cercana a z = {fmt(Z_MEDIO, 2)}. Deja
            a los cian abajo y a los coral arriba: {pct(PLANO_ACC)} de aciertos.
          </p>
          <p>Es la misma calle de margen máximo de antes, con una dimensión más.</p>
        </>,
        <>
          <h3>Abajo, el plano es un círculo</h3>
          <p>
            Bajá los puntos al piso otra vez. La línea negra marca dónde el plano corta los puntos: un círculo de radio{" "}
            {fmt(CIRC_R, 2)} alrededor del grupo cian.
          </p>
          <p>Una recta en el espacio de arriba se ve curva en el de abajo. Ese es el truco entero.</p>
          <span className="ac-try">Probá: subí y bajá «Levantar» mirando el círculo</span>
        </>,
        <>
          <h3>Sin construir la columna</h3>
          <p>
            La SVM nunca necesita las coordenadas de arriba: en su forma dual sólo usa productos escalares entre pares de
            puntos. Alcanza con una fórmula que los calcule directo, un <Term k="kernel">kernel</Term>. Para esta columna
            extra:
          </p>
          <div className="ac-eq">K(a, b) = a · b + ‖a‖² ‖b‖²</div>
          <p>
            El más usado es el <Term k="rbf">kernel RBF</Term>, que equivale a infinitas columnas nuevas y lo calculás en una
            línea:
          </p>
          <div className="ac-eq">K(a, b) = exp(−γ ‖a − b‖²)</div>
        </>,
      ]}
    />
  );
}

function KernelGraphic({ step }: { step: number }) {
  const [az, setAz] = useState(30);
  const [lift, setLift, jumpLift] = useAnimated([LIFT_STEP[0]]);
  useStepEffect(step, (s) => setLift([LIFT_STEP[s] ?? 1], 1100));
  const liftRef = useRef(lift[0]);
  const stepRef = useRef(step);
  useEffect(() => {
    liftRef.current = lift[0];
    stepRef.current = step;
  });

  const setup = ({ scene }: { scene: THREE.Scene }) => {
    const grid = new THREE.GridHelper(8, 8, 0xc4c9cf, 0xe1e4e8);
    scene.add(grid);
    const geo = new THREE.SphereGeometry(0.11, 14, 14);
    const matC = new THREE.MeshStandardMaterial({ color: 0x0891b2, emissive: 0x03343f, roughness: 0.45 });
    const matK = new THREE.MeshStandardMaterial({ color: 0xf0521f, emissive: 0x6b1d05, roughness: 0.45 });
    const balls = CI.map((p) => {
      const m = new THREE.Mesh(geo, p.c === 1 ? matC : matK);
      scene.add(m);
      return m;
    });
    // Recta del piso (mejor separación lineal en 2D).
    const r = rectaEnCuadrado(LIN.w, LIN.b, 2.65);
    const recta = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(r ? [new THREE.Vector3(r[0] * XY, 0.02, -r[1] * XY), new THREE.Vector3(r[2] * XY, 0.02, -r[3] * XY)] : []),
      new THREE.LineBasicMaterial({ color: 0x0a0a0a }),
    );
    scene.add(recta);
    // Círculo del piso: donde el plano corta.
    const cp: THREE.Vector3[] = [];
    for (let i = 0; i <= 96; i++) {
      const t = (i / 96) * Math.PI * 2;
      cp.push(new THREE.Vector3((CIRC_C[0] + CIRC_R * Math.cos(t)) * XY, 0.02, -(CIRC_C[1] + CIRC_R * Math.sin(t)) * XY));
    }
    const circ = new THREE.Line(new THREE.BufferGeometry().setFromPoints(cp), new THREE.LineBasicMaterial({ color: 0x0a0a0a }));
    scene.add(circ);
    // Plano separador (se recalcula con la altura).
    const pgeo = new THREE.BufferGeometry();
    const corners = [
      [-2.7, -2.7],
      [2.7, -2.7],
      [2.7, 2.7],
      [-2.7, 2.7],
    ];
    pgeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(12), 3));
    pgeo.setIndex([0, 1, 2, 0, 2, 3]);
    const pmat = new THREE.MeshBasicMaterial({ color: 0x6b7280, transparent: true, opacity: 0.3, side: THREE.DoubleSide, depthWrite: false });
    const plano = new THREE.Mesh(pgeo, pmat);
    scene.add(plano);
    // Eje vertical.
    scene.add(
      new THREE.Line(
        new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-4, 0, -4), new THREE.Vector3(-4, 4.4, -4)]),
        new THREE.LineBasicMaterial({ color: 0x565f6b }),
      ),
    );
    return () => {
      const L = liftRef.current;
      const st = stepRef.current;
      CI.forEach((p, i) => balls[i].position.set(p.x * XY, 0.11 + L * ZH * (p.x * p.x + p.y * p.y), -p.y * XY));
      recta.visible = st === 0;
      circ.visible = st >= 3;
      const attr = pgeo.attributes.position as THREE.BufferAttribute;
      corners.forEach(([x, y], k) => attr.setXYZ(k, x * XY, 0.11 + L * ZH * zPlano(x, y), -y * XY));
      attr.needsUpdate = true;
      plano.visible = st >= 2 && L > 0.05;
      pmat.opacity = 0.3 * Math.min(1, L * 1.5);
    };
  };

  const L = lift[0];
  const labels: Label3D[] = [
    { text: "x₁ →", pos: [4.5, 0, 0] },
    { text: "x₂ →", pos: [0, 0, -4.5] },
    { text: "z ↑", pos: [-4, 4.75, -4], strong: true },
  ];
  if (step >= 2 && L > 0.6) labels.push({ text: "plano separador", pos: [2.7 * XY, 0.11 + L * ZH * zPlano(2.7, -2.7) + 0.3, 2.7 * XY], strong: true });

  return (
    <Frame
      readout={
        step === 0 ? (
          <Readout label="La mejor recta en el piso" value={`${pct(LIN_ACC)} de aciertos`} sub={`${CI.length} puntos`} />
        ) : step === 1 ? (
          <Readout label="Altura de cada punto" value={`${fmt(L * 100, 0)} %`} sub="z = x₁² + x₂²" />
        ) : step === 2 ? (
          <Readout label="Plano en tres columnas" value={`${pct(PLANO_ACC)} de aciertos`} sub={`altura en el centro z = ${fmt(Z_MEDIO, 2)}`} />
        ) : step === 3 ? (
          <Readout label="El plano, visto desde el piso" value={`círculo de radio ${fmt(CIRC_R, 2)}`} sub="la línea negra del piso" />
        ) : (
          <Readout label="Lo que calcula la SVM" value="K(a, b)" sub="un número por cada par de puntos" />
        )
      }
      controls={
        <>
          {step >= 1 && <Range label="Levantar" value={Math.round(L * 100)} min={0} max={100} step={1} onChange={(v) => jumpLift([v / 100])} format={(v) => `${v} %`} />}
          <Range label="Girar" value={az} min={0} max={359} step={1} onChange={setAz} format={(v) => `${v}°`} />
        </>
      }
    >
      <ThreeView
        setup={setup}
        label="Puntos en círculo levantados a una tercera dimensión z = x₁² + x₂², donde un plano los separa."
        labels={labels}
        azimuth={az}
        onAzimuth={setAz}
        radius={13}
        elevation={26}
        target={[0, 1.3, 0]}
      />
    </Frame>
  );
}

/* ═══════════════════════ 6. Laboratorio RBF: γ y C ═══════════════════════ */

const LU = lunas();
const GAMMAS = [0.05, 0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 50];
const CS = [0.1, 1, 100];
const GSTEP = [4, 0, 9, 4];

export function EscenaRBF() {
  return (
    <Scene
      id="svm-rbf"
      eyebrow="Laboratorio"
      title="Cuánto alcanza cada punto"
      graphic={(st) => <RBFGraphic step={st} />}
      steps={[
        <>
          <h3>Una colina por soporte</h3>
          <p>Con el kernel RBF, la función de la SVM es una suma de campanas, una por cada vector de soporte:</p>
          <div className="ac-eq">f(x) = Σ αᵢ yᵢ exp(−γ ‖xᵢ − x‖²) + b</div>
          <p>
            <Term k="gamma">Gamma</Term> (γ) decide el ancho de cada campana. Los datos son dos medialunas entrelazadas,
            ilustrativas; el color de fondo es el lado que predice la SVM.
          </p>
          <span className="ac-try">Probá: mové γ</span>
        </>,
        <>
          <h3>γ chico: casi una recta</h3>
          <p>
            Con γ = 0,05 cada campana es enorme y todas se mezclan: la frontera sale casi recta y no sigue la forma de las
            lunas. Es un caso de <Term k="subajuste">subajuste</Term>: le erra tanto a los datos de entrenamiento como a
            los nuevos.
          </p>
        </>,
        <>
          <h3>γ grande: islas</h3>
          <p>
            Con γ = 50 cada punto influye sólo a su alrededor. La SVM dibuja una isla para cada punto raro y acierta el
            100 % del entrenamiento. Con datos nuevos baja: eso es <Term k="sobreajuste">sobreajuste</Term>.
          </p>
          <p>Fijate también cuántos puntos pasaron a ser soporte: casi todos.</p>
        </>,
        <>
          <h3>γ y C juntos</h3>
          <p>
            C sigue funcionando igual que en la recta: cuánto cuesta cada punto mal ubicado. En la práctica vas a buscar los
            dos a la vez, probando una grilla de combinaciones con validación cruzada.
          </p>
          <p>
            <span className="ac-try">Probá: combiná γ con los botones de C</span>
            <br />
            Desafío: 95 % o más en test con 10 vectores de soporte o menos.
          </p>
        </>,
      ]}
    />
  );
}

function RBFGraphic({ step }: { step: number }) {
  const [gi, setGi] = useStepOverride(step, GSTEP[step] ?? 4);
  const [ci, setCi] = useStepOverride(step, 1);
  const [done, mark] = useReto("rbf-pocos");
  const fit = useMemo(() => svm(LU.train, CS[ci], "rbf", GAMMAS[gi]), [gi, ci]);
  const tr = accuracy(fit.f, LU.train);
  const te = accuracy(fit.f, LU.test);
  useEffect(() => {
    if (step === 3 && te >= 0.95 && fit.sv.length <= 10 && !done) mark();
  }, [step, te, fit, done, mark]);
  return (
    <Frame
      readout={<Readout label={`γ = ${fmt(GAMMAS[gi], GAMMAS[gi] < 0.1 ? 2 : GAMMAS[gi] < 1 ? 1 : 0)} · C = ${fmt(CS[ci], ci === 0 ? 1 : 0)}`} value={`${pct(te)} en test`} sub={`${pct(tr)} en entrenamiento · ${fit.sv.length} soportes`} />}
      controls={
        <>
          <Range label="γ" value={gi} min={0} max={GAMMAS.length - 1} step={1} onChange={setGi} format={(v) => fmt(GAMMAS[v], GAMMAS[v] < 0.1 ? 2 : GAMMAS[v] < 1 ? 1 : 0)} />
          {step === 3 && (
            <>
              {CS.map((c, k) => (
                <Btn key={c} active={ci === k} onClick={() => setCi(k)}>
                  C = {fmt(c, k === 0 ? 1 : 0)}
                </Btn>
              ))}
              <RetoBadge done={done}>95 % con ≤ 10 soportes</RetoBadge>
            </>
          )}
        </>
      }
    >
      <Canvas label="Mapa de decisión de una SVM con kernel RBF sobre dos medialunas">
        {(w, h) => {
          const s = makeScale(w, h, [-1.6, 2.6], [-1.2, 1.8], MR);
          return (
            <>
              <Clip id="svm-rbf-clip" s={s} />
              <Mapa f={fit.f} s={s} clip="svm-rbf-clip" />
              <Axes s={s} xt={[-1, 0, 1, 2]} yt={[-1, 0, 1]} xl="Variable 1" yl="Variable 2" />
              <Puntos pts={LU.train} s={s} sv={svSet(fit)} r={4.5} />
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}
