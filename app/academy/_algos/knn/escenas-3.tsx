"use client";

import { useEffect, useMemo, useState } from "react";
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
  makeScale,
  useReto,
  useStepOverride,
} from "@/app/academy/_kit";
import { COLOR, Etiqueta, MapaRects, Puntos, pct } from "./comun";
import { VINOS, VINO_SD, VINO_X, VINO_Y, clasesMapa, looVinos, mapaVecinos, ordenar, votar } from "./math";

/* ═══════════════════════ 7. Caso real: 178 vinos ═══════════════════════ */

const KS_V = Array.from({ length: 16 }, (_, i) => 2 * i + 1);
const LOO = { sin: KS_V.map((k) => looVinos(k, false)), con: KS_V.map((k) => looVinos(k, true)) };
const LOO5 = { sin: LOO.sin[2], con: LOO.con[2] };
const NOMBRES = ["cultivar 1", "cultivar 2", "cultivar 3"];
/** Resultados con las 13 columnas, calculados con sklearn 1.8: KNeighborsClassifier(5), validación cruzada estratificada de 5 particiones (random_state=42). */
const SK13 = { sin: 0.68, con: 0.972 };

export function EscenaVinos() {
  return (
    <Scene
      id="knn-vinos"
      eyebrow="Caso real"
      title="178 vinos y una línea de código"
      graphic={(step) => <VinosGraphic step={step} />}
      steps={[
        <>
          <p>
            El dataset Wine de la UCI, que viene con sklearn: 178 vinos de tres <Term k="cultivar">cultivares</Term> de
            una misma región de Italia, con 13 mediciones químicas cada uno. La pregunta es de qué cultivar es cada vino.
          </p>
          <p>
            Tomamos dos columnas: los flavonoides y la prolina, un aminoácido medido en miligramos por litro. Cada color es
            un cultivar. Estos son los datos reales.
          </p>
        </>,
        <>
          <p>
            La prolina va de 278 a 1680; los flavonoides, de 0,3 a 5,1. Sin escalar, la distancia es casi toda prolina y el
            mapa de KNN queda partido en franjas horizontales: los flavonoides no cuentan.
          </p>
          <p>
            Para medir sin separar un test usamos <Term k="leave-one-out">dejar uno afuera</Term>: cada vino se predice con
            los otros 177. Con k = 5 acierta el {pct(LOO5.sin)}.
          </p>
        </>,
        <>
          <p>
            Estandarizado, el mapa se arma en manchas que siguen a los grupos y el acierto sube a {pct(LOO5.con)}. Mismos
            datos, mismo k.
          </p>
          <p>
            <span className="ac-try">Probá: arrastrá el vino nuevo, alterná y mové k</span>
            <br />
            Desafío: llegá a 90 % o más.
          </p>
        </>,
        <>
          <p>
            Con las 13 columnas la diferencia es más grande. Corriendo sklearn con k = 5 y{" "}
            <Term k="validacion-cruzada">validación cruzada</Term> de 5 particiones, sin escalar acierta el {pct(SK13.sin)};
            con <code>StandardScaler</code> en un Pipeline, el {pct(SK13.con)}.
          </p>
          <p>
            Es el mismo algoritmo con una línea de código de diferencia. Si alguien te dice «probamos KNN y anduvo mal»,
            la primera pregunta es si escaló las columnas.
          </p>
        </>,
      ]}
    />
  );
}

function VinosGraphic({ step }: { step: number }) {
  const [esc, setEsc] = useStepOverride(step, step >= 2);
  const [kIdx, setKIdx] = useState(2);
  const [q, setQ] = useState<[number, number]>([2.2, 900]);
  const [done, mark] = useReto("vino-90");
  const [toco, setToco] = useState(false);
  const k = KS_V[kIdx];
  const acc = (esc ? LOO.con : LOO.sin)[kIdx];
  useEffect(() => {
    if (toco && acc >= 0.9 && !done) mark();
  }, [toco, acc, done, mark]);

  const mapas = useMemo(
    () => ({
      sin: mapaVecinos(VINOS, VINO_X, VINO_Y, 56, 44),
      con: mapaVecinos(VINOS, VINO_X, VINO_Y, 56, 44, VINO_SD.x, VINO_SD.y),
    }),
    [],
  );
  const m = esc ? mapas.con : mapas.sin;
  const clases = useMemo(() => clasesMapa(VINOS, m, k, 3), [m, k]);
  const sx = esc ? VINO_SD.x : 1;
  const sy = esc ? VINO_SD.y : 1;
  const orden = ordenar(VINOS, q[0], q[1], "euclidea", sx, sy);
  const { clase } = votar(VINOS, orden, k, 3);
  const vec = new Set(orden.slice(0, k).map((d) => d[1]));
  const mapaOn = step >= 1;

  return (
    <Frame
      readout={
        step === 0 ? (
          <Readout label="Dataset Wine (UCI)" value="178 vinos" sub="59 · 71 · 48 por cultivar" />
        ) : step >= 3 ? (
          <Readout label="Con las 13 columnas (sklearn, k = 5)" value={`${pct(SK13.sin)} → ${pct(SK13.con)}`} sub="sin escalar → estandarizado" />
        ) : (
          <Readout label={`${esc ? "Estandarizado" : "Sin escalar"} · k = ${k}`} value={`acierta ${pct(acc)}`} sub={`vino nuevo → ${NOMBRES[clase]}`} />
        )
      }
      controls={
        step >= 1 ? (
          <>
            <Btn
              active={!esc}
              onClick={() => {
                setEsc(false);
                setToco(true);
              }}
            >
              Sin escalar
            </Btn>
            <Btn
              active={esc}
              onClick={() => {
                setEsc(true);
                setToco(true);
              }}
            >
              Estandarizado
            </Btn>
            <Range
              label="k"
              value={kIdx}
              min={0}
              max={KS_V.length - 1}
              step={1}
              onChange={(v) => {
                setKIdx(v);
                setToco(true);
              }}
              format={(v) => `${KS_V[v]}`}
            />
            {step === 2 && <RetoBadge done={done}>90 % o más</RetoBadge>}
          </>
        ) : undefined
      }
    >
      <Canvas label="Vinos del dataset Wine según flavonoides y prolina, coloreados por cultivar, con el mapa de decisión de KNN">
        {(w, h) => {
          const s = makeScale(w, h, VINO_X, VINO_Y, MR);
          const r = orden[k - 1][0];
          return (
            <>
              <defs>
                <clipPath id="knn-vino-clip">
                  <rect x={s.L} y={s.T} width={w - s.L - s.R} height={h - s.T - s.B} />
                </clipPath>
              </defs>
              <Layer on={mapaOn}>
                <MapaRects m={m} clases={clases} s={s} opacidad={0.22} />
              </Layer>
              <Axes s={s} xt={[0, 1, 2, 3, 4, 5]} yt={[400, 800, 1200, 1600]} xl="Flavonoides" yl="Prolina (mg/L)" />
              <Layer on={mapaOn}>
                <g clipPath="url(#knn-vino-clip)">
                  <ellipse
                    cx={s.sx(q[0])}
                    cy={s.sy(q[1])}
                    rx={Math.abs(s.sx(q[0] + r * sx) - s.sx(q[0]))}
                    ry={Math.abs(s.sy(q[1] + r * sy) - s.sy(q[1]))}
                    fill="rgba(10,10,15,.06)"
                    stroke="#6b7280"
                    strokeDasharray="4 4"
                  />
                </g>
              </Layer>
              <Puntos pts={VINOS} s={s} r={4} resalta={mapaOn ? vec : undefined} />
              <Layer on={step === 0}>
                {[0, 1, 2].map((c) => (
                  <Etiqueta key={c} x={s.L + 10} y={s.T + 16 + c * 18} color={COLOR[c]}>
                    {`● ${NOMBRES[c]}`}
                  </Etiqueta>
                ))}
              </Layer>
              <Layer on={mapaOn} interactive={mapaOn}>
                <Handle
                  cx={s.sx(q[0])}
                  cy={s.sy(q[1])}
                  color={COLOR[clase]}
                  pulse={step === 2}
                  label="Vino nuevo"
                  onDrag={(x, y) => {
                    setToco(true);
                    setQ([clamp(s.ix(x), VINO_X[0], VINO_X[1]), clamp(s.iy(y), VINO_Y[0], VINO_Y[1])]);
                  }}
                />
              </Layer>
              <text x={w - s.R - 4} y={h - s.B - 6} textAnchor="end" fontSize={11} fill="var(--muted)">
                {`fuente: UCI Wine · ${fmt(VINOS.length, 0)} filas`}
              </text>
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}
