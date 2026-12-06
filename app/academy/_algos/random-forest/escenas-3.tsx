"use client";

import { useMemo } from "react";
import { Axes, Btn, Canvas, Frame, Layer, MR, Range, Readout, Scene, Term, fmt, makeScale, useStepOverride } from "@/app/academy/_kit";
import { bosque, crecer, exactitud, predBosque, predecir } from "../_arboles-comun/arbol";
import { Clip, MapaGrilla, MapaRegiones, Puntos, FronteraGrilla, grilla, linea, pct } from "../_arboles-comun/dibujo";
import { CANCER_B, CANCER_TEST, CANCER_TRAIN } from "../_arboles-comun/cancer";
import { H_ARBOL, H_BOSQUE, HELADO } from "./math";

/* ═══════════════════════ 7. Dónde falla ═══════════════════════ */

export function EscenaLimites() {
  return (
    <Scene
      id="limites"
      eyebrow="Las letras chicas"
      title="Lo que el bosque no arregla"
      steps={[
        <>
          <p>
            Los sábados de helado otra vez. La línea gris punteada es un árbol solo, sin{" "}
            <Term k="profundidad-maxima">límite de profundidad</Term>: una escalera
            que persigue cada punto. La negra es el promedio de un bosque de{" "}
            <Term k="arbol-de-regresion">árboles de regresión</Term>.
          </p>
          <p>
            <span className="ac-try">Probá: sumá árboles</span>
            <br />
            La escalera se suaviza: muchos escalones chiquitos promediados parecen una curva.
          </p>
        </>,
        <>
          <p>
            Pero cada árbol sigue sin poder <Term k="extrapolar">extrapolar</Term>, y un promedio de respuestas planas también
            es plano. A 44 grados, el bosque responde lo mismo que a 36.
          </p>
          <p>
            Si tus datos de mañana pueden salir del rango de los de hoy (precios con inflación, una ola de calor récord), el
            bosque te va a contestar con el pasado.
          </p>
        </>,
        <>
          <p>
            <strong>«¿Se puede leer?»</strong> No como un árbol. Tenés importancias y herramientas para explicar predicciones
            sueltas, pero ya no hay una regla para decir en voz alta.
          </p>
          <p>
            <strong>«¿Es lento?»</strong> Entrenar se paraleliza fácil: cada árbol es independiente (en scikit-learn,{" "}
            <code className="font-mono text-[0.9em]">n_jobs=-1</code>). Predecir con miles de árboles profundos puede pesar en
            un servicio que responde en milisegundos.
          </p>
          <p>
            <strong>«¿Siempre le gana a un árbol?»</strong> Casi siempre. Pero, como vas a ver ahora, no siempre le gana a un
            modelo más simple, sobre todo con <Term k="datos-tabulares">datos tabulares</Term> chicos.
          </p>
        </>,
      ]}
      graphic={(step) => <LimitesGraphic step={step} />}
    />
  );
}

function LimitesGraphic({ step }: { step: number }) {
  const [k, setK] = useStepOverride(step, step === 0 ? 3 : 100);
  const dom: [number, number] = step >= 1 ? [14, 46] : [14, 36];
  const pred = (x: number) => predBosque(H_BOSQUE.arboles, [x], k);
  return (
    <Frame
      readout={
        step === 1 ? (
          <Readout label="Predicción del bosque para 44 °C" value={`${fmt(pred(44), 0)} kg`} sub={`para 36 °C: ${fmt(pred(36), 0)} kg`} />
        ) : (
          <Readout label={`Bosque de ${k} árbol${k > 1 ? "es" : ""}`} value="promedio de escaleras" sub="gris punteada: un árbol solo" />
        )
      }
      controls={<Range label="Árboles" value={k} min={1} max={100} step={1} onChange={setK} format={(v) => fmt(v, 0)} />}
    >
      <Canvas label="Kilos de helado según la temperatura, con un árbol y con un bosque de regresión">
        {(w, h) => {
          const s = makeScale(w, h, dom, [0, 110], MR);
          const xs: number[] = [];
          for (let x = dom[0]; x <= dom[1] + 1e-9; x += (dom[1] - dom[0]) / 360) xs.push(x);
          return (
            <>
              <Clip id="rf-lim" s={s} />
              <Axes s={s} xt={step >= 1 ? [15, 20, 25, 30, 35, 40, 45] : [15, 20, 25, 30, 35]} yt={[0, 25, 50, 75, 100]} xf={(v) => `${fmt(v, 0)}°`} xl="Temperatura (°C)" yl="Kilos de helado" />
              <g clipPath="url(#rf-lim)">
                <Layer on={step >= 1}>
                  <rect x={s.sx(36)} y={s.T} width={Math.max(0, s.sx(dom[1]) - s.sx(36))} height={h - s.T - s.B} fill="rgba(240,82,31,.07)" />
                  <text x={(s.sx(36) + s.sx(dom[1])) / 2} y={s.T + 16} textAnchor="middle" fontSize={11.5} fontWeight={600} fill="var(--coral)">
                    sin datos
                  </text>
                  <circle cx={s.sx(44)} cy={s.sy(pred(44))} r={6} fill="var(--coral)" stroke="#fff" strokeWidth={2} />
                </Layer>
                <path d={linea(xs.map((x) => [x, predecir(H_ARBOL, [x])]), s)} fill="none" stroke="#9aa0a8" strokeWidth={1.8} strokeDasharray="5 4" />
                <path d={linea(xs.map((x) => [x, pred(x)]), s)} fill="none" stroke="#0a0a0a" strokeWidth={2.8} />
                {HELADO.map((d, i) => (
                  <circle key={i} cx={s.sx(d.f[0])} cy={s.sy(d.c)} r={4.3} fill="var(--cyan)" stroke="#fff" strokeWidth={1.3} />
                ))}
              </g>
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}

/* ═══════════════════════ 8. Caso real: cáncer de mama ═══════════════════════ */

const C_ARBOL = crecer(CANCER_TRAIN, {});
const C_BOSQUE = bosque(CANCER_TRAIN, { B: 100, mtry: 1, seed: 3 });
const ACC_T = exactitud(CANCER_TEST, (f) => predecir(C_ARBOL, f));
const ACC_B = exactitud(CANCER_TEST, (f) => predBosque(C_BOSQUE.arboles, f));
const NGC = 48;

/** Resultados con las 30 columnas, calculados con scikit-learn 1.8 (mismo reparto train/test, 300 árboles). */
const RES30 = [
  { t: "Un árbol sin límite", v: 0.937 },
  { t: "Random forest", v: 0.958 },
  { t: "Regresión logística", v: 0.986 },
];
const IMP30 = [
  { t: "puntos cóncavos (peor)", v: 0.134 },
  { t: "perímetro (peor)", v: 0.118 },
  { t: "radio (peor)", v: 0.117 },
  { t: "puntos cóncavos (media)", v: 0.11 },
  { t: "área (peor)", v: 0.108 },
];

export function EscenaCasoReal() {
  return (
    <Scene
      id="caso-real"
      eyebrow="Un caso real"
      title="Las biopsias de Wisconsin, ahora con un bosque"
      steps={[
        <>
          <p>
            El mismo dataset público de la lección anterior: <em>Breast Cancer Wisconsin</em>, 569 tumores, con las dos columnas
            de antes (radio y puntos cóncavos, versión «peor») y el mismo reparto entre entrenamiento y test.
          </p>
          <p>
            <span className="ac-try">Probá: cambiá entre un árbol y el bosque</span>
            <br />
            El árbol sin límite arma islas para casos sueltos; el bosque de 100 árboles dibuja una frontera más pareja.
          </p>
        </>,
        <>
          <p>
            En los 143 tumores de test, el árbol sin límite acierta {pct(ACC_T, 1)} y el bosque {pct(ACC_B, 1)}. El bosque se
            dejó crecer sin freno, igual que el árbol: promediar le sacó el sobreajuste que un árbol solo no puede sacarse.
          </p>
        </>,
        <>
          <p>
            Con las 30 columnas (calculado con scikit-learn, 300 árboles), el bosque llega a 95,8 % en test y su estimación
            fuera de la bolsa da lo mismo, 95,8 %, sin tocar el test.
          </p>
          <p>
            La regresión logística sigue arriba, con 98,6 %. En este dataset la frontera entre benignos y malignos es casi una
            recta en muchas dimensiones, justo lo que un modelo lineal hace bien. Probá siempre un modelo simple antes.
          </p>
        </>,
        <>
          <p>
            Las columnas que más usó el bosque son todas medidas del tamaño y la forma irregular de los núcleos. Fijate que
            radio, perímetro y área miden casi lo mismo y se reparten la importancia, como viste antes.
          </p>
          <p>
            Fuera de los hospitales, uno de los usos más conocidos fue el Kinect de Xbox: en 2011, un equipo de Microsoft
            Research publicó cómo un bosque de árboles clasificaba cada píxel de la cámara de profundidad en una parte del
            cuerpo, en tiempo real.
          </p>
        </>,
      ]}
      graphic={(step) => <CasoGraphic step={step} />}
    />
  );
}

function Barras({ items, w, h, max, color, fmtV }: { items: { t: string; v: number }[]; w: number; h: number; max: [number, number]; color: (i: number) => string; fmtV: (v: number) => string }) {
  const s = makeScale(w, h, max, [0, items.length], { L: 16, R: 60, T: 96, B: 34 });
  const bh = Math.min(34, ((h - 130) / items.length) * 0.5);
  return (
    <>
      {items.map((r, i) => {
        const y = s.T + ((i + 0.5) * (h - s.T - s.B)) / items.length;
        return (
          <g key={r.t}>
            <text x={s.L} y={y - bh / 2 - 6} fontSize={12} fill="var(--fg)">
              {r.t}
            </text>
            <rect x={s.L} y={y - bh / 2} width={Math.max(2, s.sx(r.v) - s.L)} height={bh} rx={4} fill={color(i)} />
            <text x={s.sx(r.v) + 6} y={y + 4} fontSize={12} fontWeight={600} fill="var(--fg)">
              {fmtV(r.v)}
            </text>
          </g>
        );
      })}
    </>
  );
}

function CasoGraphic({ step }: { step: number }) {
  const [forest, setForest] = useStepOverride(step, step >= 1);
  const g = useMemo(() => grilla((f) => predBosque(C_BOSQUE.arboles, f), CANCER_B, NGC, NGC), []);
  if (step >= 2) {
    const imp = step === 3;
    return (
      <Frame
        readout={
          imp ? (
            <Readout label="Importancia (MDI) con las 30 columnas" value="las 5 primeras" sub="calculado con scikit-learn" />
          ) : (
            <Readout label="Exactitud en test, 30 columnas" value="95,8 % el bosque" sub="fuera de la bolsa: 95,8 % · calculado con scikit-learn" />
          )
        }
      >
        <Canvas label={imp ? "Columnas más importantes para el bosque" : "Exactitud en test de un árbol, un bosque y una regresión logística"}>
          {(w, h) =>
            imp ? (
              <Barras items={IMP30} w={w} h={h} max={[0, 0.15]} color={() => "var(--cyan)"} fmtV={(v) => pct(v, 1)} />
            ) : (
              <>
                <Barras items={RES30} w={w} h={h} max={[0.85, 1]} color={(i) => (i === 2 ? "#0a0a0a" : "var(--cyan)")} fmtV={(v) => pct(v, 1)} />
                <text x={16} y={h - 10} fontSize={11} fill="var(--muted)">
                  El eje arranca en 85 %
                </text>
              </>
            )
          }
        </Canvas>
      </Frame>
    );
  }
  return (
    <Frame
      readout={<Readout label={forest ? "Bosque de 100 árboles · 2 columnas" : "Un árbol sin límite · 2 columnas"} value={`${pct(forest ? ACC_B : ACC_T, 1)} en test`} sub="143 tumores que no vio" />}
      controls={
        <>
          <Btn active={!forest} onClick={() => setForest(false)}>
            Un árbol
          </Btn>
          <Btn active={forest} onClick={() => setForest(true)}>
            El bosque
          </Btn>
        </>
      }
    >
      <Canvas label="Tumores según radio y puntos cóncavos, con la frontera de un árbol o de un bosque">
        {(w, h) => {
          const s = makeScale(w, h, [CANCER_B[0], CANCER_B[1]], [CANCER_B[2], CANCER_B[3]], MR);
          return (
            <>
              <Clip id="rf-caso" s={s} />
              <Axes s={s} xt={[10, 15, 20, 25, 30, 35]} yt={[0, 0.1, 0.2, 0.3]} yf={(v) => fmt(v, 1)} xl="Radio (peor)" yl="Puntos cóncavos (peor)" />
              <g clipPath="url(#rf-caso)">
                {forest ? (
                  <>
                    <MapaGrilla v={g} nx={NGC} ny={NGC} s={s} b={CANCER_B} />
                    <FronteraGrilla v={g} nx={NGC} ny={NGC} s={s} b={CANCER_B} />
                  </>
                ) : (
                  <MapaRegiones t={C_ARBOL} s={s} b={CANCER_B} alfa={0.26} />
                )}
                <Puntos ds={CANCER_TRAIN} s={s} r={3} opacidad={0.7} />
                <Puntos ds={CANCER_TEST} s={s} r={3.3} hueco />
              </g>
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}
