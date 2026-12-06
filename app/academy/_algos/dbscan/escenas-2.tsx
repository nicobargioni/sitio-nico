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
  type Sc,
} from "@/app/academy/_kit";
import { Etiqueta, PALETA, Puntos, RUIDO, colorGrupo, escalaIgual, pct, ticksEn } from "./comun";
import { LUNAS, LUNAS_KM, LUNAS_X, LUNAS_Y, dbscan, kDistancias } from "./math";

const N_LUNA = 110;
/** Proporción de puntos de las lunas (sin los sueltos) que K-Means pone con su propia luna. */
const KM_ACIERTO = (() => {
  let a = 0;
  for (let i = 0; i < 2 * N_LUNA; i++) a += LUNAS_KM.labels[i] === (i < N_LUNA ? 0 : 1) ? 1 : 0;
  return Math.max(a, 2 * N_LUNA - a) / (2 * N_LUNA);
})();

function EjesLunas({ s }: { s: Sc }) {
  return <Axes s={s} xt={ticksEn(-1, 2, s.x0, s.x1, 3)} yt={ticksEn(-1, 1, s.y0, s.y1, 2)} />;
}

/* ═══════════════════════ 5. Laboratorio: dos lunas ═══════════════════════ */

export function EscenaLab() {
  return (
    <Scene
      id="dbscan-lab"
      eyebrow="Laboratorio"
      title="Dos medialunas que K-Means no puede separar"
      graphic={(step) => <LabGraphic step={step} />}
      steps={[
        <>
          <p>
            Un clásico para poner a prueba algoritmos de agrupamiento: dos <Term k="media-luna">medialunas</Term> encastradas,
            de {N_LUNA} puntos cada una, más {LUNAS.length - 2 * N_LUNA} puntos sueltos alrededor. (Son datos generados, como los
            de <code>make_moons</code> de sklearn.)
          </p>
          <p>A simple vista son dos grupos. La pregunta es si el algoritmo los ve.</p>
        </>,
        <>
          <p>
            K-Means con k = 2 traza, sin decirlo, una recta entre sus dos centros: cada punto va al centro más cercano. Pone
            con su propia luna al {pct(KM_ACIERTO)} de los puntos y corta las puntas de cada una.
          </p>
          <p>
            Probar otra semilla no lo arregla: K-Means sólo sabe armar grupos de <Term k="forma-convexa">forma convexa</Term>, como manchas
            redondeadas, y una medialuna no lo es.
          </p>
        </>,
        <>
          <p>
            DBSCAN con ε = 0,2 y minPts = 5 sigue cada curva de punta a punta: dos grupos, uno por luna, y los puntos sueltos
            en gris.
          </p>
          <p>
            <span className="ac-try">Probá: alterná K-Means y DBSCAN, y mové ε y minPts</span>
          </p>
        </>,
        <>
          <p>
            Desafío: dejá las dos lunas separadas, cada una en su grupo, con menos de 5 % de los puntos como ruido.
          </p>
          <p>
            Con ε chico, cada luna se rompe en pedacitos y crece el ruido. Con ε grande, el puente entre las dos puntas se
            vuelve denso y las lunas se funden en un solo grupo. Subir minPts tiene el efecto contrario a subir ε.
          </p>
        </>,
      ]}
    />
  );
}

function LabGraphic({ step }: { step: number }) {
  const [modo, setModo] = useStepOverride<"km" | "db">(step, step >= 2 ? "db" : "km");
  const [eps, setEps] = useState(0.2);
  const [minPts, setMinPts] = useState(5);
  const [toco, setToco] = useState(false);
  const [done, mark] = useReto("lunas-limpias");
  const res = useMemo(() => dbscan(LUNAS, eps, minPts), [eps, minPts]);
  const fr = res.ruido / LUNAS.length;
  const ok = res.grupos === 2 && fr < 0.05;
  useEffect(() => {
    if (toco && ok && !done) mark();
  }, [toco, ok, done, mark]);
  const ver = step >= 1;
  const labels = !ver ? undefined : modo === "km" ? LUNAS_KM.labels : res.labels;
  const cambiar = (f: () => void) => {
    f();
    setToco(true);
  };

  return (
    <Frame
      readout={
        !ver ? (
          <Readout label="Dos lunas y puntos sueltos" value={`${LUNAS.length} puntos`} sub={`${N_LUNA} + ${N_LUNA} + ${LUNAS.length - 2 * N_LUNA}`} />
        ) : modo === "km" ? (
          <Readout label="K-Means con k = 2" value={`${pct(KM_ACIERTO)} bien`} sub="puntos de cada luna con su propia luna" />
        ) : (
          <Readout
            label={`DBSCAN · ε = ${fmt(eps, 2)}, minPts = ${minPts}`}
            value={`${res.grupos} ${res.grupos === 1 ? "grupo" : "grupos"}`}
            sub={`ruido: ${res.ruido} puntos (${pct(fr)})`}
          />
        )
      }
      controls={
        ver ? (
          <>
            <Btn active={modo === "km"} onClick={() => setModo("km")}>
              K-Means
            </Btn>
            <Btn active={modo === "db"} onClick={() => setModo("db")}>
              DBSCAN
            </Btn>
            {step >= 2 && modo === "db" && (
              <>
                <Range label="ε" value={eps} min={0.05} max={0.5} step={0.01} onChange={(v) => cambiar(() => setEps(v))} format={(v) => fmt(v, 2)} />
                <Range label="minPts" value={minPts} min={2} max={15} step={1} onChange={(v) => cambiar(() => setMinPts(v))} format={(v) => fmt(v, 0)} />
              </>
            )}
            {step === 3 && <RetoBadge done={done}>2 grupos, menos de 5 % de ruido</RetoBadge>}
          </>
        ) : undefined
      }
    >
      <Canvas label="Dos medialunas agrupadas por K-Means o por DBSCAN">
        {(w, h) => {
          const s = escalaIgual(w, h, LUNAS_X, LUNAS_Y, MR);
          const ppu = s.sx(1) - s.sx(0);
          return (
            <>
              <EjesLunas s={s} />
              <Puntos pts={LUNAS} s={s} labels={labels} />
              <Layer on={ver && modo === "km"}>
                {LUNAS_KM.centros.map((c, i) => (
                  <g key={i} transform={`translate(${s.sx(c.x)} ${s.sy(c.y)})`}>
                    <path d="M-8 -8 L8 8 M-8 8 L8 -8" stroke="#fff" strokeWidth={6} strokeLinecap="round" />
                    <path d="M-8 -8 L8 8 M-8 8 L8 -8" stroke={colorGrupo(i)} strokeWidth={3} strokeLinecap="round" />
                  </g>
                ))}
              </Layer>
              <Layer on={ver && modo === "db"}>
                <circle cx={s.L + 18 + eps * ppu} cy={s.h - s.B - 14 - eps * ppu} r={eps * ppu} fill="none" stroke="#6b7280" strokeDasharray="4 3" />
                <Etiqueta x={s.L + 24 + 2 * eps * ppu} y={s.h - s.B - 10} size={11.5} color="#6b7280">
                  {`tamaño de ε`}
                </Etiqueta>
              </Layer>
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}

/* ═══════════════════════ 6. Cómo elegir ε ═══════════════════════ */

const K_VEC = 4;
const KD = kDistancias(LUNAS, K_VEC);
const KD_MAX = 0.6;

export function EscenaEps() {
  return (
    <Scene
      id="dbscan-eps"
      tall
      eyebrow="Elegir ε"
      title="El codo de las k-distancias"
      graphic={(step) => <EpsGraphic step={step} />}
      steps={[
        <>
          <p>
            Mover ε a ciegas no escala a datos que no podés dibujar. El paper de 1996 propone una herramienta: para cada punto,
            medí la distancia a su cuarto vecino más cercano. Es su <Term k="k-distancia">4-distancia</Term>.
          </p>
          <p>
            Un punto metido en una luna tiene a sus 4 vecinos pegados: 4-distancia chica. Un punto suelto tiene que ir lejos a
            buscarlos: 4-distancia grande.
          </p>
        </>,
        <>
          <p>
            Ahora ordená las 4-distancias de todos los puntos, de mayor a menor. Ese es el{" "}
            <Term k="grafico-k-distancias">gráfico de k-distancias</Term>, a la izquierda (o arriba).
          </p>
          <p>
            A la izquierda de la curva están los sueltos, con distancias altas. Después la curva cae y se aplana: ahí empiezan
            los puntos de las lunas. El quiebre entre las dos partes es el <Term k="codo">codo</Term>.
          </p>
        </>,
        <>
          <p>
            <span className="ac-try">Probá: arrastrá la línea horizontal</span>
            <br />
            La altura de la línea es ε. Con minPts = 5 (el punto más sus 4 vecinos), todo punto cuya 4-distancia queda por
            debajo de la línea es núcleo. Los que quedan por encima pueden terminar como ruido.
          </p>
          <p>Desafío: ubicala en el codo, de modo que salgan exactamente dos grupos.</p>
        </>,
        <>
          <p>
            Ester y sus colegas notaron que, en datos de dos columnas, los gráficos con k mayor que 4 casi no cambian. Por eso
            fijaron minPts = 4 en 2D y dejaron que la persona mire el codo para elegir ε. El default de sklearn,{" "}
            <code>min_samples=5</code>, cuenta al propio punto: es la misma idea.
          </p>
          <p>
            La regla falla cuando no hay un codo claro, y eso pasa justamente cuando los grupos tienen densidades muy
            distintas. Es el próximo capítulo.
          </p>
        </>,
      ]}
    />
  );
}

function EpsGraphic({ step }: { step: number }) {
  const [eps, setEps] = useState(0.4);
  const [toco, setToco] = useState(false);
  const [done, mark] = useReto("eps-codo");
  const res = useMemo(() => dbscan(LUNAS, eps, K_VEC + 1), [eps]);
  useEffect(() => {
    if (toco && res.grupos === 2 && !done) mark();
  }, [toco, res.grupos, done, mark]);
  const curva = step >= 1;
  const linea = step >= 2;
  // Puntos de ejemplo del paso 1: uno dentro de una luna y uno suelto.
  const ejemplos = useMemo(() => {
    const kd = LUNAS.map((p, i) => {
      const ds = LUNAS.map((q, j) => (j === i ? Infinity : Math.hypot(p.x - q.x, p.y - q.y))).sort((a, b) => a - b);
      return ds[K_VEC - 1];
    });
    let suelto = 2 * N_LUNA;
    for (let i = 2 * N_LUNA; i < LUNAS.length; i++) if (kd[i] > kd[suelto]) suelto = i;
    return [
      { i: 40, r: kd[40] },
      { i: suelto, r: kd[suelto] },
    ];
  }, []);

  return (
    <Frame
      readout={
        !linea ? (
          <Readout label={curva ? "4-distancias ordenadas" : "4-distancia de cada ejemplo"} value={curva ? `${LUNAS.length} puntos` : `${fmt(ejemplos[0].r, 2)} vs ${fmt(ejemplos[1].r, 2)}`} sub={curva ? "de mayor a menor" : "en la luna · suelto"} />
        ) : (
          <Readout label={`ε = ${fmt(eps, 2)} · minPts = ${K_VEC + 1}`} value={`${res.grupos} ${res.grupos === 1 ? "grupo" : "grupos"}`} sub={`ruido: ${res.ruido} puntos`} />
        )
      }
      controls={linea ? <RetoBadge done={done}>exactamente 2 grupos</RetoBadge> : undefined}
    >
      <Canvas label="Gráfico de las 4-distancias ordenadas con una línea arrastrable que fija épsilon, junto a las lunas agrupadas con ese épsilon">
        {(w, h) => {
          const lado = w >= h * 1.05;
          const gap = 10;
          const aW = lado ? (w - gap) * 0.5 : w;
          const aH = lado ? h : (h - gap) * 0.46;
          const bX = lado ? aW + gap : 0;
          const bY = lado ? 0 : aH + gap;
          const bW = lado ? w - bX : w;
          const bH = lado ? h : h - bY;
          const sc = makeScale(aW, aH, [0, LUNAS.length], [0, KD_MAX], { L: 46, R: 10, T: lado ? 80 : 86, B: 34 });
          const sl = escalaIgual(bW, bH, LUNAS_X, LUNAS_Y, { L: 12, R: 10, T: 12, B: 12 });
          const ppu = sl.sx(1) - sl.sx(0);
          const pathD = KD.map((d, i) => `${i ? "L" : "M"}${sc.sx(i + 0.5)} ${sc.sy(Math.min(d, KD_MAX))}`).join(" ");
          const yl = sc.sy(eps);
          return (
            <>
              <Layer on={curva}>
                <Axes s={sc} xt={[0, 100, 200]} yt={[0, 0.2, 0.4, 0.6]} yf={(v) => fmt(v, 1)} xl="puntos, ordenados" />
                <text x={sc.L + 4} y={sc.T - 8} fontSize={11.5} fill="#6b7280">
                  4-distancia
                </text>
                <path d={pathD} fill="none" stroke="#374151" strokeWidth={2} />
                {linea &&
                  KD.map((d, i) => (d > eps ? <circle key={i} cx={sc.sx(i + 0.5)} cy={sc.sy(Math.min(d, KD_MAX))} r={2.6} fill={RUIDO} /> : null))}
              </Layer>
              <Layer on={linea} interactive={linea}>
                <line x1={sc.L} x2={aW - sc.R} y1={yl} y2={yl} stroke={PALETA[1]} strokeWidth={2} strokeDasharray="6 4" />
                <Etiqueta x={aW - sc.R - 4} y={yl - 8} anchor="end" color={PALETA[1]}>
                  {`ε = ${fmt(eps, 2)}`}
                </Etiqueta>
                <Handle
                  cx={sc.L + (aW - sc.L - sc.R) * 0.55}
                  cy={yl}
                  color={PALETA[1]}
                  pulse={step === 2}
                  label="Altura de épsilon"
                  onDrag={(_, y) => {
                    setToco(true);
                    setEps(clamp(Math.round(sc.iy(y) * 100) / 100, 0.05, KD_MAX));
                  }}
                />
              </Layer>
              <g transform={`translate(${bX} ${bY})`}>
                <rect x={0} y={0} width={bW} height={bH} fill="none" />
                <Puntos pts={LUNAS} s={sl} r={3.6} labels={linea ? res.labels : undefined} />
                <Layer on={!curva}>
                  {ejemplos.map((e, k) => (
                    <g key={e.i}>
                      <circle cx={sl.sx(LUNAS[e.i].x)} cy={sl.sy(LUNAS[e.i].y)} r={e.r * ppu} fill="none" stroke={k ? PALETA[1] : PALETA[0]} strokeWidth={2} />
                      <circle cx={sl.sx(LUNAS[e.i].x)} cy={sl.sy(LUNAS[e.i].y)} r={5} fill={k ? PALETA[1] : PALETA[0]} stroke="#fff" />
                    </g>
                  ))}
                </Layer>
              </g>
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}
