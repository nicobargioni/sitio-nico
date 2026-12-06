"use client";

import { useMemo, useState } from "react";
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
  useReto,
  useStepOverride,
} from "@/app/academy/_kit";
import { camino, crecer, exactitud, hojas, mse, podar, predecir, regiones, type Nodo } from "../_arboles-comun/arbol";
import { ArbolSVG, Clip, MapaRegiones, Puntos, linea, pct } from "../_arboles-comun/dibujo";
import { GIM_B, GIM_NOMBRES } from "../_arboles-comun/datos";
import { GIM, GIM_FULL, GIM_TEST, HELADO, MEJOR_PROF } from "./math";
import { XL, XT, YL, YT, gimScale, preguntaGim } from "./escenas-1";

/** Regla en palabras del camino hasta una hoja. */
function reglaTxt(t: Nodo, leafId: number) {
  const conds: string[] = [];
  const walk = (n: Nodo): boolean => {
    if (n.id === leafId) return true;
    if (!n.left || !n.right) return false;
    const name = GIM_NOMBRES[n.feat ?? 0];
    const thr = fmt(n.thr ?? 0, 1);
    conds.push(`${name} ≤ ${thr}`);
    if (walk(n.left)) return true;
    conds.pop();
    conds.push(`${name} > ${thr}`);
    if (walk(n.right)) return true;
    conds.pop();
    return false;
  };
  walk(t);
  return conds.join(" y ") || "todos";
}

/* ═══════════════════════ 4. El árbol crece ═══════════════════════ */

export function EscenaCrecer() {
  return (
    <Scene
      id="crecer"
      eyebrow="Pregunta tras pregunta"
      title="El árbol crece hacia abajo"
      steps={[
        <>
          <p>
            El primer corte es el mejor que encontraste antes: visitas ≤ 5,5. Cada lado es ahora un{" "}
            <Term k="nodo">nodo</Term> con sus propios socios.
          </p>
          <p>A la izquierda ves el plano partido en dos; a la derecha, el árbol con una sola pregunta.</p>
        </>,
        <>
          <p>
            Adentro de cada lado, el algoritmo repite exactamente lo mismo: busca el corte que más baja la impureza de ese
            grupo. Se llama <Term k="particion-recursiva">partición recursiva</Term>.
          </p>
          <p>
            Por eso el plano queda hecho de rectángulos: cada pregunta compara una sola variable con un{" "}
            <Term k="umbral">umbral</Term>, así que cada corte es una recta vertical u horizontal.
          </p>
        </>,
        <>
          <p>
            Cada rectángulo es una hoja. Su respuesta es la <Term k="clase-mayoritaria">clase mayoritaria</Term> de los socios
            que cayeron ahí, y su proporción sirve como probabilidad.
          </p>
          <p>
            <span className="ac-try">Probá: tocá un rectángulo</span>
            <br />
            Arriba aparece la regla completa en palabras y en el árbol se marca su camino.
          </p>
        </>,
        <>
          <p>
            ¿Hasta dónde lo dejo crecer? Cada nivel más es una pregunta más en cada camino. La{" "}
            <Term k="profundidad-maxima">profundidad máxima</Term> es esa cantidad de preguntas.
          </p>
          <p>
            <span className="ac-try">Probá: subí la profundidad</span>
            <br />
            Mirá los aciertos: siempre suben. Eso, como vas a ver, es una mala noticia.
          </p>
        </>,
      ]}
      graphic={(step) => <CrecerGraphic step={step} />}
    />
  );
}

function CrecerGraphic({ step }: { step: number }) {
  const [depth, setDepth] = useStepOverride(step, [1, 2, 2, 3][step] ?? 3);
  const [pick, setPick] = useState<number | null>(null);
  const t = useMemo(() => podar(GIM_FULL, depth), [depth]);
  const rgs = useMemo(() => regiones(t, GIM_B), [t]);
  const picked = step === 2 && pick !== null ? rgs.find((r) => r.id === pick) : undefined;
  const path = picked ? camino(t, [(picked.x0 + picked.x1) / 2, (picked.y0 + picked.y1) / 2]) : [];
  const acc = exactitud(GIM, (f) => predecir(t, f));
  const nh = hojas(t).length;

  const readout = picked ? (
    <Readout label={reglaTxt(t, picked.id)} value={`${pct(path.at(-1)!.value)} renueva`} sub={`${path.at(-1)!.n} socios en esta hoja`} />
  ) : (
    <Readout label={`Profundidad ${depth}`} value={`${nh} hoja${nh > 1 ? "s" : ""}`} sub={`acierta ${pct(acc)} de los 70 socios`} />
  );

  return (
    <Frame
      readout={readout}
      controls={
        step === 3 ? (
          <Range label="Profundidad" value={depth} min={1} max={8} step={1} onChange={setDepth} format={(v) => fmt(v, 0)} />
        ) : step === 2 ? (
          <span className="ac-note">Tocá un rectángulo del plano o una hoja del árbol</span>
        ) : undefined
      }
    >
      <Canvas label="Plano de socios partido en rectángulos y el árbol que lo genera">
        {(w, h) => {
          const wide = w >= 560;
          const s = wide ? gimScale(w, h, { ...MR, R: w * 0.45 + 8 }) : gimScale(w, h, { ...MR, B: h * 0.42 + 26 });
          const box = wide ? { x: w * 0.57, y: 92, w: w * 0.41, h: Math.min(h - 120, 340) } : { x: 14, y: h * 0.6 + 4, w: w - 28, h: h * 0.4 - 10 };
          const onPick = step === 2 ? (id: number) => setPick(id) : undefined;
          return (
            <>
              <Clip id="crecer-clip" s={s} />
              <Axes s={s} xt={XT} yt={YT} xl={wide ? XL : undefined} yl={wide ? YL : undefined} />
              <g clipPath="url(#crecer-clip)">
                <MapaRegiones t={t} s={s} b={GIM_B} alfa={0.24} marcada={picked?.id} onPick={onPick} />
              </g>
              <g style={{ pointerEvents: "none" }}>
                <Puntos ds={GIM} s={s} r={wide ? 4.5 : 3.6} />
              </g>
              <ArbolSVG
                t={t}
                {...box}
                pregunta={preguntaGim}
                hojaTxt={(n) => pct(n.value)}
                marcados={picked ? new Set(path.map((n) => n.id)) : undefined}
                onPick={onPick ? (n) => setPick(n.id) : undefined}
              />
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}

/* ═══════════════════════ 5. Profundidad y sobreajuste ═══════════════════════ */

const curvaPara = (minLeaf: number) => {
  const full = minLeaf === 1 ? GIM_FULL : crecer(GIM, { minLeaf });
  return Array.from({ length: 10 }, (_, k) => {
    const t = podar(full, k + 1);
    return { d: k + 1, tr: exactitud(GIM, (f) => predecir(t, f)), te: exactitud(GIM_TEST, (f) => predecir(t, f)), t };
  });
};

export function EscenaProfundidad() {
  return (
    <Scene
      id="profundidad"
      eyebrow="El laboratorio"
      title="Un árbol que se aprende a los socios de memoria"
      steps={[
        <>
          <p>
            Con profundidad 8 el árbol acierta casi todo: arma un rectángulo chiquito alrededor de cada socio raro hasta
            dejarlo solo.
          </p>
          <p>
            <span className="ac-try">Probá: mové la profundidad</span>
            <br />
            Mirá cómo aparecen cajitas para un único punto.
          </p>
        </>,
        <>
          <p>
            Ahora llegan 500 socios nuevos que el árbol nunca vio, los círculos huecos. Con ellos se mide de verdad: es el{" "}
            <Term k="train-test">conjunto de test</Term>.
          </p>
          <p>
            Las cajitas que armó para los casos raros ahora clasifican mal a todos los vecinos. Eso es{" "}
            <Term k="sobreajuste">sobreajuste</Term>: memorizó el ruido del año pasado.
          </p>
        </>,
        <>
          <p>
            Abajo, los aciertos según la profundidad. La curva gris (los 70 de entrenamiento) sube siempre. La cian (los 500
            nuevos) sube, toca un techo y baja.
          </p>
          <p>
            <span className="ac-try">Desafío: dejá el árbol en la profundidad con más aciertos en los nuevos</span>
          </p>
        </>,
        <>
          <p>
            Otra forma de frenarlo es exigir un mínimo de socios por hoja (<code className="font-mono text-[0.9em]">min_samples_leaf</code>):
            el árbol no puede armar cajitas para un solo caso.
          </p>
          <p>
            <span className="ac-try">Probá: subí el mínimo por hoja</span>
            <br />
            En un proyecto real, la profundidad y el mínimo se eligen con{" "}
            <Term k="validacion-cruzada">validación cruzada</Term>, nunca mirando el test. También existe la{" "}
            <Term k="poda">poda</Term>: crecerlo entero y después cortar las ramas que no rinden.
          </p>
        </>,
      ]}
      graphic={(step) => <ProfGraphic step={step} />}
    />
  );
}

function ProfGraphic({ step }: { step: number }) {
  const [depth, setDepth] = useStepOverride(step, step === 3 ? 8 : 8);
  const [minLeaf, setMinLeaf] = useStepOverride(step, step === 3 ? 5 : 1);
  const [test, setTest] = useStepOverride(step, step >= 1);
  const curva = useMemo(() => curvaPara(minLeaf), [minLeaf]);
  const row = curva[depth - 1];
  const bestTe = Math.max(...curva.map((c) => c.te));
  const [done, mark] = useReto("prof-justa");
  const setD = (d: number) => {
    setDepth(d);
    if (minLeaf === 1 && d === MEJOR_PROF) mark();
  };
  const curveOn = step >= 2;
  return (
    <Frame
      readout={
        <Readout
          label={`Profundidad ${depth}${minLeaf > 1 ? ` · mínimo ${minLeaf} por hoja` : ""} · ${hojas(row.t).length} hojas`}
          value={test ? `${pct(row.tr)} → ${pct(row.te)}` : pct(row.tr)}
          sub={test ? "aciertos en los 70 viejos → en los 500 nuevos" : "aciertos en los 70 socios de entrenamiento"}
        />
      }
      controls={
        <>
          <Range label="Profundidad" value={depth} min={1} max={10} step={1} onChange={setD} format={(v) => fmt(v, 0)} />
          {step === 3 && <Range label="Mín. por hoja" value={minLeaf} min={1} max={15} step={1} onChange={setMinLeaf} format={(v) => fmt(v, 0)} />}
          {step <= 1 && (
            <Btn active={test} onClick={() => setTest(!test)}>
              Socios nuevos
            </Btn>
          )}
          {step === 2 && <RetoBadge done={done || (minLeaf === 1 && depth === MEJOR_PROF)}>la mejor profundidad</RetoBadge>}
        </>
      }
    >
      <Canvas label="Árbol del gimnasio según la profundidad, con aciertos en socios viejos y nuevos">
        {(w, h) => {
          const s = gimScale(w, h, { ...MR, B: curveOn ? h * 0.4 + 26 : MR.B });
          const cs = makeScale(w, h, [0.5, 10.5], [0.6, 1], { L: 52, R: 14, T: h * 0.6 + 10, B: 34 });
          return (
            <>
              <Clip id="prof-clip" s={s} />
              <Axes s={s} xt={XT} yt={YT} xl={curveOn ? undefined : XL} yl={curveOn ? undefined : YL} />
              <g clipPath="url(#prof-clip)">
                <MapaRegiones t={row.t} s={s} b={GIM_B} alfa={0.26} />
                <Layer on={test}>
                  <Puntos ds={GIM_TEST} s={s} r={2.3} hueco opacidad={0.8} />
                </Layer>
                <Puntos ds={GIM} s={s} r={4.2} opacidad={test ? 0.55 : 1} />
              </g>
              <Layer on={curveOn}>
                <Axes s={cs} xt={[1, 2, 4, 6, 8, 10]} yt={[0.6, 0.8, 1]} yf={(v) => pct(v)} xl="Profundidad" yl="Aciertos" />
                <path d={linea(curva.map((c) => [c.d, c.tr]), cs)} fill="none" stroke="#9aa0a8" strokeWidth={2.4} />
                <path d={linea(curva.map((c) => [c.d, c.te]), cs)} fill="none" stroke="var(--cyan)" strokeWidth={2.6} />
                {curva.map((c) =>
                  c.te === bestTe ? <circle key={c.d} cx={cs.sx(c.d)} cy={cs.sy(c.te)} r={6} fill="none" stroke="var(--coral)" strokeWidth={2} /> : null,
                )}
                <line x1={cs.sx(depth)} x2={cs.sx(depth)} y1={cs.T} y2={h - cs.B} stroke="#0a0a0a" strokeDasharray="4 3" />
                <text x={cs.sx(10)} y={cs.sy(row.tr > 0.97 ? 0.94 : 1) + 2} textAnchor="end" fontSize={11} fill="#7a8088">
                  viejos
                </text>
                <text x={cs.sx(10)} y={cs.sy(curva[9].te) + 15} textAnchor="end" fontSize={11} fontWeight={600} fill="var(--cyan)">
                  nuevos
                </text>
              </Layer>
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}

/* ═══════════════════════ 6. Árboles que predicen números ═══════════════════════ */

const H_FULL = crecer(HELADO, { criterio: "mse" });
const HX: [number, number] = [14, 36];
const HXE: [number, number] = [14, 46];

export function EscenaRegresion() {
  return (
    <Scene
      id="regresion"
      eyebrow="Si la respuesta es un número"
      title="Un árbol que predice kilos de helado"
      steps={[
        <>
          <p>
            Los árboles también predicen números. Volvé a los sábados de verano de la regresión lineal: temperatura y kilos
            de helado vendidos (datos ilustrativos).
          </p>
          <p>
            Un <Term k="arbol-de-regresion">árbol de regresión</Term> pregunta «¿hace más de tantos grados?» y cada hoja
            responde el promedio de sus sábados. Para elegir el corte usa el <Term k="mse">MSE</Term> en lugar de Gini: el
            mismo error al cuadrado que minimiza la recta.
          </p>
        </>,
        <>
          <p>
            Con más niveles, la respuesta se vuelve una escalera. Las barras son los <Term k="residuo">residuos</Term>:{" "}
            <span className="ac-c">cian</span> donde el árbol se quedó corto, <span className="ac-k">coral</span> donde se
            pasó.
          </p>
          <p>Guardá esta imagen. En gradient boosting, cada árbol nuevo aprende justamente estas barras.</p>
        </>,
        <>
          <p>
            <span className="ac-try">Probá: subí la profundidad</span>
            <br />
            Con 6 niveles, la escalera persigue cada sábado y los residuos casi desaparecen. Ya sabés qué significa: con los
            sábados del año que viene, le va a ir peor.
          </p>
        </>,
        <>
          <p>
            Ahora pedile una predicción para 44 grados, más calor que cualquier sábado de los datos. La escalera se queda
            plana: el árbol responde lo mismo que para 36.
          </p>
          <p>
            Un árbol no puede <Term k="extrapolar">extrapolar</Term>: sólo devuelve promedios de casos que vio. Si el futuro
            sale del rango de tus datos, te va a responder con el pasado.
          </p>
        </>,
      ]}
      graphic={(step) => <RegresionGraphic step={step} />}
    />
  );
}

function RegresionGraphic({ step }: { step: number }) {
  const [depth, setDepth] = useStepOverride(step, [1, 3, 6, 3][step] ?? 3);
  const t = useMemo(() => podar(H_FULL, depth), [depth]);
  const err = mse(HELADO, (f) => predecir(t, f));
  const dom = step === 3 ? HXE : HX;
  return (
    <Frame
      readout={
        step === 3 ? (
          <Readout label="Predicción para 44 °C" value={`${fmt(predecir(t, [44]), 0)} kg`} sub={`igual que para 36 °C: ${fmt(predecir(t, [36]), 0)} kg`} />
        ) : (
          <Readout label={`Profundidad ${depth} · ${hojas(t).length} escalones`} value={`MSE ${fmt(err, 0)} kg²`} sub={`error típico ${fmt(Math.sqrt(err), 1)} kg`} />
        )
      }
      controls={step >= 1 ? <Range label="Profundidad" value={depth} min={1} max={6} step={1} onChange={setDepth} format={(v) => fmt(v, 0)} /> : undefined}
    >
      <Canvas label="Kilos de helado según la temperatura, con la escalera del árbol de regresión">
        {(w, h) => {
          const s = makeScale(w, h, dom, [0, 110], MR);
          const xs: [number, number][] = [];
          for (let x = dom[0]; x <= dom[1] + 1e-9; x += (dom[1] - dom[0]) / 400) xs.push([x, predecir(t, [x])]);
          return (
            <>
              <Clip id="reg-clip" s={s} />
              <Axes s={s} xt={step === 3 ? [15, 20, 25, 30, 35, 40, 45] : [15, 20, 25, 30, 35]} yt={[0, 25, 50, 75, 100]} xf={(v) => `${fmt(v, 0)}°`} xl="Temperatura (°C)" yl="Kilos de helado" />
              <g clipPath="url(#reg-clip)">
                <Layer on={step === 3}>
                  <rect x={s.sx(36)} y={s.T} width={Math.max(0, s.sx(dom[1]) - s.sx(36))} height={s.h - s.T - s.B} fill="rgba(240,82,31,.07)" />
                  <text x={(s.sx(36) + s.sx(dom[1])) / 2} y={s.T + 16} textAnchor="middle" fontSize={11.5} fill="var(--coral)" fontWeight={600}>
                    sin datos
                  </text>
                  <line x1={s.sx(44)} x2={s.sx(44)} y1={s.T + 24} y2={s.h - s.B} stroke="var(--coral)" strokeDasharray="5 4" strokeWidth={1.6} />
                  <circle cx={s.sx(44)} cy={s.sy(predecir(t, [44]))} r={6} fill="var(--coral)" stroke="#fff" strokeWidth={2} />
                </Layer>
                <Layer on={step >= 1 && step <= 2}>
                  {HELADO.map((d, i) => {
                    const p = predecir(t, d.f);
                    return <rect key={i} x={s.sx(d.f[0]) - 1.6} width={3.2} y={Math.min(s.sy(d.c), s.sy(p))} height={Math.abs(s.sy(d.c) - s.sy(p))} fill={d.c >= p ? "var(--cyan)" : "var(--coral)"} />;
                  })}
                </Layer>
                <path d={linea(xs, s)} fill="none" stroke="#0a0a0a" strokeWidth={2.6} />
                {HELADO.map((d, i) => (
                  <circle key={i} cx={s.sx(d.f[0])} cy={s.sy(d.c)} r={4.5} fill="#0a0a0a" stroke="#fff" strokeWidth={1.3} />
                ))}
              </g>
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}
