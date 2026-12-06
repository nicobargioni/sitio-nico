"use client";

/**
 * Escenas del tramo final: varias variables (plano 3D), asociación vs causa,
 * Ridge y Lasso, el caso real de Air Quality y Galton.
 */

import { useEffect, useMemo, useRef, useState } from "react";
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
  Scene,
  clamp,
  CORAL,
  CYAN,
  lerp,
  mix,
  fmt,
  makeScale,
  ticks,
  useAnimated,
  useReducedMotion,
  useStepOverride,
  Term,
} from "@/app/academy/_kit";
import { ThreeView, type Label3D } from "@/app/academy/_kit/ThreeView";
import { COEF_NAMES, TRUE_W, aireIlustrativo, deptos, galton, lasso, ols, regData, ridge, veranos } from "./math";


/* ═════════════════════ Varias variables: el plano en 3D ═════════════════════ */

const D = deptos();
const PMIN = 40;
const PMAX = 300;
const toX = (m2: number) => ((m2 - 90) / 60) * 4;
const toZ = (ant: number) => ((ant - 25) / 25) * 4;
const toY = (p: number) => ((p - PMIN) / (PMAX - PMIN)) * 3.6;
const planeAt = (m2: number, ant: number) => D.b + D.w1 * m2 + D.w2 * ant;

const LABELS_PLANO: Label3D[] = [
  { text: "m² →", pos: [0, -0.15, 4.9], strong: true },
  { text: "30", pos: [-4, -0.15, 4.6] },
  { text: "150", pos: [4, -0.15, 4.6] },
  { text: "antigüedad (años) →", pos: [4.9, -0.15, 0], strong: true },
  { text: "0", pos: [4.6, -0.15, -4] },
  { text: "50", pos: [4.6, -0.15, 4] },
  { text: "precio (miles USD)", pos: [-4.2, 4.05, -4.2], strong: true },
];

function PlanoGraphic({ step }: { step: number }) {
  const [az, setAz] = useState(35);
  const [age, setAge] = useState(10);
  const reduce = useReducedMotion();
  const stepRef = useRef(step);
  const ageRef = useRef(age);
  const reduceRef = useRef(reduce);
  useEffect(() => {
    stepRef.current = step;
    ageRef.current = age;
    reduceRef.current = reduce;
  });

  const setup = ({ scene }: { scene: THREE.Scene }) => {
    const grid = new THREE.GridHelper(8, 8, 0xc9ccd2, 0xe3e4e8);
    scene.add(grid);
    // Eje vertical
    const axGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-4, 0, -4), new THREE.Vector3(-4, 3.8, -4)]);
    scene.add(new THREE.Line(axGeo, new THREE.LineBasicMaterial({ color: 0x9aa3af })));

    const matPt = new THREE.MeshStandardMaterial({ color: 0x0a0a0a, roughness: 0.4 });
    const matHi = new THREE.MeshStandardMaterial({ color: 0xf0521f, roughness: 0.4 });
    const sphere = new THREE.SphereGeometry(0.11, 16, 16);
    const pts = D.rows.map((r) => {
      const m = new THREE.Mesh(sphere, matPt);
      m.position.set(toX(r.m2), toY(r.precio), toZ(r.ant));
      scene.add(m);
      return m;
    });

    // Plano de regresión
    const corners = [
      [30, 0],
      [150, 0],
      [30, 50],
      [150, 50],
    ].map(([m2, a]) => new THREE.Vector3(toX(m2), toY(planeAt(m2, a)), toZ(a)));
    const pg = new THREE.BufferGeometry().setFromPoints([corners[0], corners[1], corners[2], corners[1], corners[3], corners[2]]);
    pg.computeVertexNormals();
    const planeMat = new THREE.MeshStandardMaterial({ color: 0x0891b2, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false });
    scene.add(new THREE.Mesh(pg, planeMat));
    const edgeMat = new THREE.LineBasicMaterial({ color: 0x0891b2, transparent: true, opacity: 0 });
    scene.add(new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints([corners[0], corners[1], corners[3], corners[2]]), edgeMat));

    // Residuos: palitos del punto al plano
    const seg: THREE.Vector3[] = [];
    D.rows.forEach((r) => {
      seg.push(new THREE.Vector3(toX(r.m2), toY(r.precio), toZ(r.ant)));
      seg.push(new THREE.Vector3(toX(r.m2), toY(planeAt(r.m2, r.ant)), toZ(r.ant)));
    });
    const stickMat = new THREE.LineBasicMaterial({ color: 0xf0521f, transparent: true, opacity: 0 });
    scene.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(seg), stickMat));

    // Franja: misma antigüedad
    const stripGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]);
    const stripMat = new THREE.LineBasicMaterial({ color: 0xf0521f, transparent: true, opacity: 0 });
    const strip = new THREE.Line(stripGeo, stripMat);
    scene.add(strip);
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1, 10), new THREE.MeshBasicMaterial({ color: 0xf0521f, transparent: true, opacity: 0 }));
    scene.add(tube);

    const approach = (cur: number, to: number) => (reduceRef.current ? to : cur + (to - cur) * 0.08);
    return () => {
      const s = stepRef.current;
      planeMat.opacity = approach(planeMat.opacity, s >= 1 ? 0.28 : 0);
      edgeMat.opacity = approach(edgeMat.opacity, s >= 1 ? 0.9 : 0);
      stickMat.opacity = approach(stickMat.opacity, s === 1 ? 0.8 : s >= 1 ? 0.25 : 0);
      const sOn = s >= 2 ? 1 : 0;
      stripMat.opacity = approach(stripMat.opacity, sOn);
      (tube.material as THREE.MeshBasicMaterial).opacity = approach((tube.material as THREE.MeshBasicMaterial).opacity, sOn);
      const a = ageRef.current;
      const p0 = new THREE.Vector3(toX(30), toY(planeAt(30, a)), toZ(a));
      const p1 = new THREE.Vector3(toX(150), toY(planeAt(150, a)), toZ(a));
      const attr = stripGeo.attributes.position as THREE.BufferAttribute;
      attr.setXYZ(0, p0.x, p0.y, p0.z);
      attr.setXYZ(1, p1.x, p1.y, p1.z);
      attr.needsUpdate = true;
      const mid = p0.clone().add(p1).multiplyScalar(0.5);
      const dirv = p1.clone().sub(p0);
      tube.position.copy(mid);
      tube.scale.set(1, dirv.length(), 1);
      tube.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dirv.normalize());
      pts.forEach((m, i) => {
        m.material = s >= 2 && Math.abs(D.rows[i].ant - a) <= 4 ? matHi : matPt;
      });
    };
  };

  const eq = (
    <span style={{ fontSize: 15 }}>
      ŷ = {fmt(D.w1, 2)}·m² − {fmt(-D.w2, 2)}·años + {fmt(D.b, 0)}
    </span>
  );
  const readouts = [
    <Readout key="0" label="60 departamentos" value="m², años y precio" sub="piso: m² y antigüedad · altura: precio" />,
    <Readout key="1" label="Plano de regresión (miles de USD)" value={eq} sub="los palitos coral son los residuos" />,
    <Readout key="2" label={`A ${fmt(age, 0)} años de antigüedad`} value={`+${fmt(D.w1, 2)} mil USD por m²`} sub="la línea coral: departamentos de la misma edad" />,
    <Readout
      key="3"
      label="Efecto de un desvío estándar"
      value={<span style={{ fontSize: 16 }}>m²: +{fmt(D.w1 * D.sd1, 0)} · años: −{fmt(-D.w2 * D.sd2, 0)}</span>}
      sub={`crudos: ${fmt(D.w1, 2)} por m² y ${fmt(D.w2, 2)} por año`}
    />,
  ];

  return (
    <Frame
      readout={readouts[step]}
      controls={
        <>
          <Range label="Girar" value={az} min={0} max={359} step={1} onChange={setAz} format={(v) => `${v}°`} />
          {step >= 2 && <Range label="Antigüedad" value={age} min={0} max={50} step={1} onChange={setAge} format={(v) => `${v} años`} />}
        </>
      }
    >
      <ThreeView
        setup={setup}
        label="Departamentos en 3D: metros cuadrados y antigüedad en el piso, precio en la altura, con el plano de regresión"
        labels={LABELS_PLANO}
        azimuth={az}
        onAzimuth={setAz}
        elevation={26}
        radius={19}
        target={[0, 1.4, 0]}
      />
    </Frame>
  );
}

export function EscenaVariasVariables() {
  return (
    <Scene
      tall
      id="varias-variables"
      eyebrow="El mundo real"
      title="Casi nunca alcanza con una variable"
      steps={[
        <>
          <p>
            El precio de un departamento no depende sólo de los metros. Cada esfera es un departamento: en el piso, sus{" "}
            <strong>metros cuadrados</strong> y su <strong>antigüedad</strong>; en la altura, el precio en miles de dólares.
          </p>
          <p>
            <span className="ac-try">Girá la escena con el control de abajo</span>
          </p>
        </>,
        <>
          <p>Con dos variables, la recta pasa a ser un plano. La idea y el entrenamiento son los mismos:</p>
          <div className="ac-eq">ŷ = w₁·x₁ + w₂·x₂ + b</div>
          <p>
            El plano <span className="ac-c">cian</span> es el que deja más chica la suma de residuos al cuadrado. Los palitos{" "}
            <span className="ac-k">coral</span> son esos residuos.
          </p>
        </>,
        <>
          <p>
            Cada <Term k="coeficiente">coeficiente</Term> se lee con un agregado clave: <strong><Term k="todo-lo-demas-constante">manteniendo todo lo demás constante</Term></strong>.
          </p>
          <p>
            La línea <span className="ac-k">coral</span> recorre departamentos de la misma antigüedad. Sobre ella, cada m² suma{" "}
            {fmt(D.w1, 2)} mil dólares. <span className="ac-try">Mové «Antigüedad»</span> y fijate que la pendiente no cambia.
          </p>
        </>,
        <>
          <p>
            Para comparar coeficientes entre sí, las variables tienen que estar en la misma escala. Los metros van de 30 a 150 y
            los años de 0 a 50, así que {fmt(D.w1, 2)} y {fmt(D.w2, 2)} no se comparan directo.
          </p>
          <p>
            Por eso se <Term k="escalado">estandarizan</Term> (media 0, desvío 1) con <code>StandardScaler</code>, ajustado sólo con los datos de
            entrenamiento. Arriba ves cuánto mueve el precio un desvío de cada variable.
          </p>
        </>,
      ]}
      graphic={(step) => <PlanoGraphic step={step} />}
    />
  );
}

/* ═════════════════════ Asociación no es causa ═════════════════════ */

const V = veranos();
const VH = ols(V.rows.map((d) => ({ x: d.temp, y: d.helado })));
const VA = ols(V.rows.map((d) => ({ x: d.temp, y: d.ahog })));
const VPTS = V.rows.map((d) => ({
  hx: d.helado,
  hy: d.ahog,
  rx: d.helado - (VH.w * d.temp + VH.b),
  ry: d.ahog - (VA.w * d.temp + VA.b),
  t: (d.temp - 10) / 28,
}));
const RAW_DOM = { x: [25, 140] as [number, number], y: [-0.5, 11] as [number, number] };
const RES_DOM = {
  x: [Math.min(...VPTS.map((p) => p.rx)) - 4, Math.max(...VPTS.map((p) => p.rx)) + 4] as [number, number],
  y: [Math.min(...VPTS.map((p) => p.ry)) - 0.5, Math.max(...VPTS.map((p) => p.ry)) + 0.5] as [number, number],
};

function CausaGraphic({ step }: { step: number }) {
  const [colorOn, setColorOn] = useStepOverride(step, step >= 1 && step <= 2);
  const [descontar, setDescontar] = useStepOverride(step, step === 2);
  const [[k], setK] = useAnimated([0]);
  useEffect(() => {
    setK([descontar ? 1 : 0], 1100);
  }, [descontar, setK]);
  const diagram = step === 3;

  const r = lerp(V.r, V.rPartial, k);
  return (
    <Frame
      readout={
        <Readout
          label="Correlación helado ↔ ahogamientos"
          value={`r = ${fmt(r, 2)}`}
          sub={k > 0.5 ? "descontando la temperatura" : "datos crudos (simulados)"}
        />
      }
      controls={
        <>
          <Btn active={colorOn} onClick={() => setColorOn(!colorOn)}>
            Pintar por temperatura
          </Btn>
          <Btn active={descontar} onClick={() => setDescontar(!descontar)}>
            Descontar la temperatura
          </Btn>
          {colorOn && (
            <span className="ac-note">
              <span style={{ color: CYAN, fontWeight: 600 }}>frío</span> → <span style={{ color: CORAL, fontWeight: 600 }}>calor</span>
            </span>
          )}
        </>
      }
    >
      <Canvas label="Helado vendido contra ahogamientos, una semana por punto">
        {(w, h) => {
          const s = makeScale(
            w,
            h,
            [lerp(RAW_DOM.x[0], RES_DOM.x[0], k), lerp(RAW_DOM.x[1], RES_DOM.x[1], k)],
            [lerp(RAW_DOM.y[0], RES_DOM.y[0], k), lerp(RAW_DOM.y[1], RES_DOM.y[1], k)],
            MR,
          );
          const cur = VPTS.map((p) => ({ x: lerp(p.hx, p.rx, k), y: lerp(p.hy, p.ry, k) }));
          const fit = ols(cur);
          const xa = s.x0;
          const xb = s.x1;
          return (
            <>
              <Axes
                s={s}
                xt={ticks(s.x0, s.x1, w < 500 ? 4 : 6)}
                yt={ticks(s.y0, s.y1, 5)}
                xl={k > 0.5 ? "Helado, descontada la temperatura" : "Helado vendido por semana (kg)"}
                yl={k > 0.5 ? "Ahogamientos, descontada" : "Ahogamientos por semana"}
              />
              <g style={{ opacity: diagram ? 0.15 : 1, transition: "opacity .5s" }}>
                <line x1={s.sx(xa)} y1={s.sy(fit.w * xa + fit.b)} x2={s.sx(xb)} y2={s.sy(fit.w * xb + fit.b)} stroke="var(--fg)" strokeWidth={2.2} />
                {cur.map((p, i) => (
                  <circle
                    key={i}
                    cx={s.sx(p.x)}
                    cy={s.sy(p.y)}
                    r={4.5}
                    fill={colorOn ? mix(CYAN, CORAL, VPTS[i].t) : "#0a0a0a"}
                    stroke="#fff"
                    strokeWidth={1}
                    style={{ transition: "fill .5s" }}
                  />
                ))}
              </g>
              <Layer on={diagram}>
                <CausalDiagram w={w} h={h} />
              </Layer>
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}

function CausalDiagram({ w, h }: { w: number; h: number }) {
  const cx = w / 2;
  const top = Math.max(110, h * 0.32);
  const bot = Math.min(h - 70, top + Math.max(110, h * 0.32));
  const dx = Math.min(w * 0.3, 170);
  const box = (x: number, y: number, t: string, c: string) => (
    <g>
      <rect x={x - 62} y={y - 20} width={124} height={40} rx={10} fill="#fff" stroke={c} strokeWidth={2} />
      <text x={x} y={y + 5} textAnchor="middle" style={{ font: "600 14px var(--font-geist-sans),sans-serif", fill: "var(--fg)" }}>
        {t}
      </text>
    </g>
  );
  const arrow = (x1: number, y1: number, x2: number, y2: number) => {
    const a = Math.atan2(y2 - y1, x2 - x1);
    const ex = x2 - Math.cos(a) * 26;
    const ey = y2 - Math.sin(a) * 26;
    const sx = x1 + Math.cos(a) * 26;
    const sy = y1 + Math.sin(a) * 26;
    return (
      <g>
        <line x1={sx} y1={sy} x2={ex} y2={ey} stroke={CORAL} strokeWidth={2.5} />
        <path d={`M${ex},${ey} l${-10 * Math.cos(a - 0.4)},${-10 * Math.sin(a - 0.4)} M${ex},${ey} l${-10 * Math.cos(a + 0.4)},${-10 * Math.sin(a + 0.4)}`} stroke={CORAL} strokeWidth={2.5} fill="none" />
      </g>
    );
  };
  return (
    <g>
      {arrow(cx, top, cx - dx, bot)}
      {arrow(cx, top, cx + dx, bot)}
      <line x1={cx - dx + 64} y1={bot} x2={cx + dx - 64} y2={bot} stroke="var(--muted)" strokeWidth={2} strokeDasharray="5 5" />
      <text x={cx} y={bot - 10} textAnchor="middle" style={{ font: "500 12.5px var(--font-geist-sans),sans-serif", fill: "var(--muted)" }}>
        asociación
      </text>
      {box(cx, top, "Calor", CORAL)}
      {box(cx - dx, bot, "Helado", "var(--fg)")}
      {box(cx + dx, bot, "Ahogamientos", "var(--fg)")}
    </g>
  );
}

export function EscenaCausalidad() {
  return (
    <Scene
      id="causalidad"
      eyebrow="Una trampa clásica"
      title="Asociación no es causa"
      steps={[
        <>
          <p>
            En verano sube la venta de helado y también los ahogamientos en piletas. Cada punto es una semana: a la derecha más
            helado, arriba más ahogamientos.
          </p>
          <p>
            La <Term k="correlacion">correlación</Term> <strong>r</strong> va de −1 a 1 y mide qué tan alineados están los puntos. Acá da {fmt(V.r, 2)}: la
            recta sube fuerte.
          </p>
        </>,
        <>
          <p>
            Pintemos cada semana según la temperatura. Las frías (<span className="ac-c">cian</span>) quedan abajo a la
            izquierda y las calurosas (<span className="ac-k">coral</span>) arriba a la derecha.
          </p>
          <p>Las dos variables suben juntas porque a las dos las empuja el calor.</p>
        </>,
        <>
          <p>
            Ahora le descontamos a cada variable lo que explica la temperatura y graficamos lo que sobra. La nube se desarma y r
            cae a {fmt(V.rPartial, 2)}.
          </p>
          <p>
            Prohibir el helado no salva a nadie. El calor era una <Term k="variable-de-confusion">tercera variable</Term> que no estaba en el modelo.{" "}
            <span className="ac-try">Prendé y apagá «Descontar la temperatura»</span>
          </p>
        </>,
        <>
          <p>
            Un coeficiente grande dice que dos variables se mueven juntas. <Term k="causalidad">Cuál empuja a cuál</Term> queda abierto: la regresión mide{" "}
            <strong>asociación</strong>.
          </p>
          <p>Para hablar de causa hace falta un experimento o un diseño pensado para eso.</p>
        </>,
      ]}
      graphic={(step) => <CausaGraphic step={step} />}
    />
  );
}

/* ═════════════════════ Ridge y Lasso ═════════════════════ */

const RD = regData();
const W_OLS = ridge(RD, 0);
const W_MAX = Math.max(...W_OLS.map(Math.abs), ...TRUE_W.map(Math.abs)) * 1.12;
const LAM_MAX = { ridge: 5, lasso: 1.5 };
const LAM_STEP = [
  { mode: "ridge", lam: 0 },
  { mode: "ridge", lam: 1.5 },
  { mode: "lasso", lam: 0.5 },
  { mode: "lasso", lam: 0.25 },
] as const;

function trainMse(wv: number[]) {
  return RD.X.reduce((s, row, i) => s + (RD.y[i] - row.reduce((a, v, j) => a + v * wv[j], 0)) ** 2, 0) / RD.n;
}

function RegGraphic({ step }: { step: number }) {
  const [mode, setMode] = useStepOverride<"ridge" | "lasso">(step, LAM_STEP[step].mode);
  const [[lam], setLam, jumpLam] = useAnimated([0]);
  useEffect(() => {
    setLam([LAM_STEP[step].lam], 1400);
  }, [step, setLam]);

  const wv = useMemo(() => (mode === "ridge" ? ridge(RD, lam) : lasso(RD, lam)), [mode, lam]);
  const used = wv.filter((v) => Math.abs(v) > 1e-9).length;
  const pick = (m: "ridge" | "lasso") => {
    setMode(m);
    setLam([m === "ridge" ? 1.5 : 0.5], 900);
  };

  return (
    <Frame
      readout={
        <Readout
          label={`${mode === "ridge" ? "Ridge" : "Lasso"} · λ = ${fmt(lam, 2)}`}
          value={`${used} de 6 variables en uso`}
          sub={`MSE en entrenamiento: ${fmt(trainMse(wv), 2)}`}
        />
      }
      controls={
        <>
          <Btn active={mode === "ridge"} onClick={() => pick("ridge")}>
            Ridge
          </Btn>
          <Btn active={mode === "lasso"} onClick={() => pick("lasso")}>
            Lasso
          </Btn>
          <Range
            label="λ"
            value={Math.min(lam, LAM_MAX[mode])}
            min={0}
            max={LAM_MAX[mode]}
            step={0.01}
            onChange={(v) => jumpLam([v])}
            format={(v) => fmt(v, 2)}
          />
        </>
      }
    >
      <Canvas label="Coeficientes de seis variables según la regularización">
        {(w, h) => {
          const narrow = w < 480;
          const s = makeScale(w, h, [-W_MAX, W_MAX], [0, 6], { L: narrow ? 128 : 150, R: 16, T: MR.T, B: 42 });
          const rowH = (s.sy(0) - s.sy(1)) * 1;
          const bh = Math.min(26, rowH * 0.5);
          return (
            <>
              <Axes s={s} xt={ticks(-W_MAX, W_MAX, narrow ? 4 : 6)} yt={[]} xf={(v) => fmt(v, 0)} xl={narrow ? "Coeficiente (estandarizado)" : "Coeficiente (variables estandarizadas)"} />
              <line x1={s.sx(0)} x2={s.sx(0)} y1={s.T} y2={s.h - s.B} stroke="var(--fg)" strokeWidth={1.2} />
              {COEF_NAMES.map((name, j) => {
                const yc = s.sy(6 - j - 0.5);
                const v = wv[j];
                const zero = Math.abs(v) < 1e-9;
                const x0 = s.sx(0);
                const x1 = s.sx(clamp(v, -W_MAX, W_MAX));
                return (
                  <g key={name}>
                    <text x={s.L - 10} y={yc + 4} textAnchor="end" style={{ font: `500 ${narrow ? 12 : 13}px var(--font-geist-sans),sans-serif`, fill: zero ? "var(--muted-2)" : "var(--fg)" }}>
                      {name}
                    </text>
                    <rect x={Math.min(x0, x1)} y={yc - bh / 2} width={Math.abs(x1 - x0)} height={bh} rx={3} fill={v >= 0 ? CYAN : CORAL} opacity={0.9} />
                    <line x1={s.sx(TRUE_W[j])} x2={s.sx(TRUE_W[j])} y1={yc - bh / 2 - 5} y2={yc + bh / 2 + 5} stroke="#5b5f66" strokeWidth={3} strokeLinecap="round" opacity={0.55} />
                    {zero && (
                      <g>
                        <circle cx={x0} cy={yc} r={6} fill="#fff" stroke={CORAL} strokeWidth={2} />
                        <text x={x0 + 10} y={yc + 4} style={{ font: "600 12px var(--font-geist-mono),monospace", fill: CORAL }}>
                          0 exacto
                        </text>
                      </g>
                    )}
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

export function EscenaRegularizacion() {
  return (
    <Scene
      id="ridge-lasso"
      eyebrow="Cuando hay demasiadas variables"
      title="Domar los coeficientes: Ridge y Lasso"
      steps={[
        <>
          <p>
            Seis variables y 30 departamentos. «m² cubiertos» y «m² totales» dicen casi lo mismo, y la regresión común reparte
            el efecto entre las dos. La rayita gris marca el valor real con que armamos los datos.
          </p>
          <p>
            El color de la puerta no influye en nada y aun así recibe un coeficiente. Eso es <strong><Term k="sobreajuste">sobreajuste</Term></strong>:
            memorizar ruido en lugar de aprender el patrón.
          </p>
        </>,
        <>
          <p>
            La <strong><Term k="regularizacion">regularización</Term></strong> le suma al error un costo por tener coeficientes grandes. λ (lambda) es un <Term k="hiperparametro">hiperparámetro</Term>: regula
            cuánto pesa ese costo. <Term k="ridge">Ridge</Term> (Hoerl y Kennard, 1970) cobra el cuadrado de cada uno:
          </p>
          <div className="ac-eq">MSE + λ · Σ wⱼ²</div>
          <p>Mirá cómo sube λ: todas las barras se achican juntas y ninguna llega a cero.</p>
        </>,
        <>
          <p><Term k="lasso">Lasso</Term> (Tibshirani, 1996) cobra el valor absoluto:</p>
          <div className="ac-eq">MSE + λ · Σ |wⱼ|</div>
          <p>
            Es la misma punta en el cero que tiene |e|, y por eso empuja coeficientes a <strong>cero exacto</strong>. El color
            de la puerta desaparece primero.
          </p>
        </>,
        <>
          <p>
            ¿Cuánto vale λ? Se elige con <strong><Term k="validacion-cruzada">validación cruzada</Term></strong>: probás varios valores, medís cada uno con datos
            que el modelo no vio y te quedás con el que mejor predice.
          </p>
          <p>
            <span className="ac-try">Mové λ y alterná entre Ridge y Lasso</span>
          </p>
        </>,
      ]}
      graphic={(step) => <RegGraphic step={step} />}
    />
  );
}

/* ═════════════════════ Caso real: Air Quality ═════════════════════ */

const AIRE = aireIlustrativo();
const AIRE_OK = AIRE.filter((p) => p.y > -200);
const FIT_SUCIO = ols(AIRE);
const FIT_LIMPIO = ols(AIRE_OK);
const N_FALTA = AIRE.length - AIRE_OK.length;
const BARRAS = [
  { k: "train", sub: "recta", v: 0.673, c: CYAN },
  { k: "test", sub: "recta", v: 0.679, c: CYAN },
  { k: "test", sub: "red neuronal", v: 0.731, c: CORAL },
];

function AireGraphic({ step }: { step: number }) {
  const bars = step >= 2;
  const [limpio, setLimpio] = useStepOverride(step, false);
  const [mlp, setMlp] = useStepOverride(step, step === 3);
  const [[k], setK] = useAnimated([0]);
  const [[grow], setGrow] = useAnimated([0]);
  const [[m], setM] = useAnimated([0]);
  useEffect(() => {
    setK([limpio ? 1 : 0], 1200);
  }, [limpio, setK]);
  useEffect(() => {
    setGrow([bars ? 1 : 0], 900);
  }, [bars, setGrow]);
  useEffect(() => {
    setM([mlp ? 1 : 0], 800);
  }, [mlp, setM]);

  const fw = lerp(FIT_SUCIO.w, FIT_LIMPIO.w, k);
  const fb = lerp(FIT_SUCIO.b, FIT_LIMPIO.b, k);

  const readout = bars ? (
    <Readout label="MAE en test (resultado real del TP)" value="0,49 mg/m³" sub="error promedio por hora" />
  ) : step === 1 ? (
    <Readout
      label="Faltantes marcados con −200"
      value={`${N_FALTA} de ${AIRE.length} horas`}
      sub={limpio ? "limpios: la recta sigue a los datos" : "la recta intenta explicar valores imposibles"}
    />
  ) : (
    <Readout label="Datos ilustrativos con la forma del dataset" value={`${AIRE.length} horas`} sub="cada punto: una hora de la estación" />
  );

  return (
    <Frame
      readout={readout}
      controls={
        bars ? (
          <>
            <Btn active={mlp} onClick={() => setMlp(!mlp)}>
              Sumar la red neuronal
            </Btn>
            <span className="ac-note">Resultados reales del TP</span>
          </>
        ) : (
          <>
            <Btn active={limpio} onClick={() => setLimpio(!limpio)}>
              Limpiar los −200
            </Btn>
            <span className="ac-note">Datos ilustrativos</span>
          </>
        )
      }
    >
      <Canvas label={bars ? "R² de la regresión y de la red neuronal en el caso Air Quality" : "Lectura de un sensor contra monóxido de carbono"}>
        {(w, h) => {
          const s = makeScale(w, h, [650, 1850], [lerp(-215, 0, k), lerp(12, 7.5, k)], { ...MR, L: 66 });
          const b = makeScale(w, h, [0, 3], [0, 1], { ...MR, L: 62 });
          const yt = k < 0.5 ? [-200, -150, -100, -50, 0] : ticks(s.y0, s.y1, 5);
          return (
            <>
              <Layer on={!bars}>
                <defs>
                  <clipPath id="ac-clip-aire">
                    <rect x={s.L} y={s.T - 6} width={w - s.L - s.R} height={h - s.T - s.B + 12} />
                  </clipPath>
                </defs>
                <Axes s={s} xt={ticks(700, 1800, w < 500 ? 3 : 5)} yt={yt} yf={(v) => fmt(v, 0)} xl="Lectura de otro sensor (ilustrativa)" yl="CO (mg/m³)" />
                <g clipPath="url(#ac-clip-aire)">
                  <line x1={s.sx(650)} y1={s.sy(fw * 650 + fb)} x2={s.sx(1850)} y2={s.sy(fw * 1850 + fb)} stroke={limpio ? CYAN : CORAL} strokeWidth={2.8} style={{ transition: "stroke .5s" }} />
                  {AIRE.map((p, i) => {
                    const falta = p.y <= -200;
                    return (
                      <g key={i} style={{ opacity: falta ? 1 - k : 1 }}>
                        {falta && step === 1 && !limpio && <circle cx={s.sx(p.x)} cy={s.sy(p.y)} r={7} fill="none" stroke={CORAL} strokeWidth={2} className="ac-pulse" />}
                        <circle cx={s.sx(p.x)} cy={s.sy(p.y)} r={4} fill={falta ? CORAL : "#0a0a0a"} stroke="#fff" strokeWidth={1} />
                      </g>
                    );
                  })}
                </g>
              </Layer>
              <Layer on={bars}>
                <Axes s={b} xt={[]} yt={[0, 0.25, 0.5, 0.75, 1]} yf={(v) => fmt(v, 2)} yl="R² (más alto, mejor)" />
                {BARRAS.map((d, i) => {
                  const slot = (w - b.L - b.R) / 3;
                  const bw = Math.min(70, slot * 0.55);
                  const cx = b.L + slot * (i + 0.5);
                  const hv = d.v * grow * (i === 2 ? m : 1);
                  const top = b.sy(hv);
                  return (
                    <g key={i} style={{ opacity: i === 2 ? m : 1 }}>
                      <rect x={cx - bw / 2} y={top} width={bw} height={b.sy(0) - top} rx={4} fill={d.c} opacity={0.9} />
                      <text x={cx} y={top - 7} textAnchor="middle" style={{ font: "600 14px var(--font-geist-mono),monospace", fill: "var(--fg)" }}>
                        {fmt(d.v, 3)}
                      </text>
                      <text x={cx} y={b.h - b.B + 17} textAnchor="middle" style={{ font: "600 12.5px var(--font-geist-sans),sans-serif", fill: "var(--fg)" }}>
                        {d.k}
                      </text>
                      <text x={cx} y={b.h - b.B + 32} textAnchor="middle" style={{ font: "500 12px var(--font-geist-sans),sans-serif", fill: d.c }}>
                        {d.sub}
                      </text>
                    </g>
                  );
                })}
              </Layer>
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}

export function EscenaAire() {
  return (
    <Scene
      id="caso-real"
      eyebrow="Un caso real"
      title="El aire de una ciudad italiana"
      steps={[
        <>
          <p>
            El dataset <em>Air Quality</em>, del repositorio de la Universidad de California en Irvine (UCI), tiene 9.358
            mediciones horarias de una estación con sensores químicos en una ciudad de Italia, entre marzo de 2004 y febrero de
            2005.
          </p>
          <p>
            En mi primer trabajo práctico de Aprendizaje Automático en la carrera lo usé para predecir el monóxido de carbono (CO)
            con las lecturas de los otros sensores. Los puntos del gráfico son ilustrativos: tienen la forma del dataset.
          </p>
        </>,
        <>
          <p>
            La primera trampa aparece antes de entrenar: los <Term k="valores-faltantes">valores faltantes</Term> vienen marcados con <strong>−200</strong>. Son la
            fila de puntos <span className="ac-k">coral</span> pegada al piso.
          </p>
          <p>
            Si no los limpiás, la recta intenta explicar concentraciones negativas imposibles y el resultado no vale nada.{" "}
            <span className="ac-try">Tocá «Limpiar los −200»</span>
          </p>
        </>,
        <>
          <p>
            Con los datos limpios, la regresión explicó alrededor de dos tercios de la variación del CO: R² de 0,673 en
            entrenamiento y 0,679 en test. En promedio se equivoca por medio miligramo por metro cúbico.
          </p>
          <p>Que train y test den casi igual es la mejor noticia del gráfico: el modelo no memorizó.</p>
        </>,
        <>
          <p>
            Después probé una <Term k="red-neuronal">red neuronal</Term> (un perceptrón multicapa) sobre los mismos datos. Llegó a un R² de 0,731: cinco puntos
            más, a cambio de un modelo que ya no se lee coeficiente por coeficiente.
          </p>
          <p>Si esa mejora vale la pena depende de para qué se use la predicción. Es una decisión de negocio antes que técnica.</p>
        </>,
      ]}
      graphic={(step) => <AireGraphic step={step} />}
    />
  );
}

/* ═════════════════════ Galton y la regresión a la media ═════════════════════ */

const G = galton();
const GDOM: [number, number] = [150, 192];
const gfit = (x: number) => G.fit.w * x + G.fit.b;

function GaltonGraphic({ step }: { step: number }) {
  const [c, setC] = useState(185);
  const band = G.rows.filter((p) => Math.abs(p.x - c) <= 2);
  const bandMean = band.length ? band.reduce((s, p) => s + p.y, 0) / band.length : NaN;

  const readouts = [
    <Readout key="0" label="Familias (datos simulados con la forma de los de Galton)" value={`${G.rows.length} puntos`} sub="altura del padre y del hijo, en cm" />,
    <Readout key="1" label="Diagonal: hijo = padre" value="pendiente 1" sub="lo que pasaría sin regresión a la media" />,
    <Readout key="2" label="Recta de regresión" value={`pendiente ${fmt(G.fit.w, 2)}`} sub="menor que 1: vuelve hacia el promedio" />,
    <Readout
      key="3"
      label={`Padres de ${fmt(c, 0)} cm`}
      value={`hijos ≈ ${fmt(gfit(c), 0)} cm`}
      sub={band.length ? `${band.length} familias en la franja, promedio ${fmt(bandMean, 0)} cm` : "ninguna familia en la franja"}
    />,
  ];

  return (
    <Frame readout={readouts[step]} controls={step === 3 ? <span className="ac-note">Arrastrá el círculo sobre la recta para mover la franja</span> : undefined}>
      <Canvas label="Altura de los padres contra altura de los hijos">
        {(w, h) => {
          const s = makeScale(w, h, GDOM, GDOM, MR);
          const tk = ticks(GDOM[0], GDOM[1], w < 500 ? 4 : 6);
          const arrows = [160, 186];
          return (
            <>
              <defs>
                <marker id="ac-galton-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                  <path d="M0,0 L10,5 L0,10 z" fill={CORAL} />
                </marker>
              </defs>
              <Axes s={s} xt={tk} yt={tk} xl="Altura de los padres (cm)" yl="Altura del hijo (cm)" />
              <Layer on={step === 3}>
                <rect x={s.sx(c - 2)} y={s.T} width={s.sx(c + 2) - s.sx(c - 2)} height={s.h - s.T - s.B} fill="rgba(8,145,178,.12)" />
              </Layer>
              {G.rows.map((p, i) => {
                const inBand = step === 3 && Math.abs(p.x - c) <= 2;
                return <circle key={i} cx={s.sx(p.x)} cy={s.sy(p.y)} r={inBand ? 5 : 3.8} fill={inBand ? CYAN : "#0a0a0a"} opacity={step === 3 && !inBand ? 0.35 : 0.8} />;
              })}
              <Layer on={step >= 1}>
                <line x1={s.sx(GDOM[0])} y1={s.sy(GDOM[0])} x2={s.sx(GDOM[1])} y2={s.sy(GDOM[1])} stroke="var(--muted)" strokeWidth={2} strokeDasharray="6 5" />
              </Layer>
              <Layer on={step >= 2}>
                <line x1={s.sx(GDOM[0])} y1={s.sy(gfit(GDOM[0]))} x2={s.sx(GDOM[1])} y2={s.sy(gfit(GDOM[1]))} stroke="var(--fg)" strokeWidth={2.8} />
              </Layer>
              <Layer on={step === 2}>
                {arrows.map((x) => (
                  <line key={x} x1={s.sx(x)} y1={s.sy(x)} x2={s.sx(x)} y2={s.sy(gfit(x))} stroke={CORAL} strokeWidth={2.8} markerEnd="url(#ac-galton-arrow)" />
                ))}
              </Layer>
              <Layer on={step === 3} interactive>
                <Handle
                  cx={s.sx(c)}
                  cy={s.sy(gfit(c))}
                  label={`Altura de los padres: ${fmt(c, 0)} cm`}
                  pulse
                  onDrag={(px) => setC(clamp(s.ix(px), 157, 189))}
                />
              </Layer>
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}

export function EscenaGalton() {
  return (
    <Scene
      id="galton"
      eyebrow="El final de la historia"
      title="Por qué se llama «regresión»"
      steps={[
        <>
          <span className="ac-year">1886</span>
          <p>
            Francis Galton, medio primo de Darwin, reunió la altura de 928 hijos adultos y la de sus padres (205 parejas). Cada punto
            es un hijo frente al promedio de sus padres: a la derecha padres más altos, arriba hijos más altos.
          </p>
          <p>Los puntos son datos simulados con la forma de los suyos.</p>
        </>,
        <>
          <p>
            Si los hijos midieran lo mismo que sus padres, los puntos seguirían la <strong>diagonal punteada</strong>.
          </p>
          <p>No la siguen: a la derecha quedan por debajo y a la izquierda, por encima.</p>
        </>,
        <>
          <p>
            La recta de regresión es más plana. Padres de 186 cm tienen hijos de unos {fmt(gfit(186), 0)} cm en promedio. Las
            flechas <span className="ac-k">coral</span> muestran cómo las alturas extremas vuelven hacia el promedio.
          </p>
          <p>
            Galton lo llamó <em>regresión hacia la mediocridad</em>. Hoy se dice <Term k="regresion-a-la-media">regresión a la media</Term>, y el nombre se le pegó a
            la recta: por eso un método para predecir números se llama regresión.
          </p>
        </>,
        <>
          <p>
            <span className="ac-try">Arrastrá el círculo y elegí una altura de padres</span> Arriba ves el promedio de sus
            hijos, siempre más cerca de 173 cm.
          </p>
          <p>
            El efecto engaña todos los días. El jugador que hizo la mejor temporada de su vida suele rendir menos al año siguiente:
            parte de esa temporada fue suerte, y la suerte no se repite.
          </p>
        </>,
      ]}
      graphic={(step) => <GaltonGraphic step={step} />}
    />
  );
}
