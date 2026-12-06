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
  useReto,
  useStepOverride,
} from "@/app/academy/_kit";
import { COLOR, Etiqueta, MapaRects, Puntos, escalaIgual, pct, ticksEn } from "./comun";
import {
  BAYES,
  BAYES_MU,
  BAYES_TRAIN,
  COVER_HART,
  GYM,
  GYM_X,
  GYM_Y,
  NS_BAYES,
  clasesMapa,
  dist,
  error1NN,
  mapaVecinos,
  ordenar,
  votar,
  type Metrica,
} from "./math";

const XL = "Visitas en el último mes";
const YL = "Meses como socio";
const K_VOS = 5;
const MAPA_GYM = mapaVecinos(GYM, GYM_X, GYM_Y, 48, 48);

/* ═══════════════════════ 1. ¿Va a renovar? ═══════════════════════ */

export function EscenaVos() {
  return (
    <Scene
      id="knn-vos"
      eyebrow="Empecemos por vos"
      title="¿A quién se parece el socio nuevo?"
      graphic={(step) => <VosGraphic step={step} />}
      steps={[
        <>
          <p>
            Tenés un gimnasio y a fin de mes cada socio decide si renueva la cuota. Antes de que decida, te gustaría saber
            quién se va, para llamarlo a tiempo.
          </p>
          <p>
            Cada punto es un socio del año pasado. Más a la derecha, más visitas en su último mes; más arriba, más meses
            como socio. Los <span className="ac-c">cian</span> renovaron y los <span className="ac-k">coral</span> se
            fueron. (Son datos ilustrativos.)
          </p>
        </>,
        <>
          <p>
            Ahora llega un socio nuevo: el círculo blanco. No sabés qué va a hacer, pero sí sabés a quiénes se parece.
          </p>
          <p>
            <span className="ac-try">Probá: arrastrá el socio nuevo</span>
            <br />
            Las líneas lo unen con los 5 socios más parecidos, sus <Term k="vecino">vecinos</Term> más cercanos. Arriba ves
            cómo votan.
          </p>
        </>,
        <>
          <p>
            Ese es el algoritmo entero. Se llama <strong><Term k="knn">k vecinos más cercanos</Term></strong> (KNN, por{" "}
            <em>k-nearest neighbors</em>): buscás los k casos más parecidos y gana la clase que más se repite entre ellos,
            un <Term k="voto-mayoritario">voto por mayoría</Term>.
          </p>
          <p>
            No hay fórmula que aprender. El <Term k="modelo">modelo</Term> es la tabla misma, guardada entera, y todo el
            trabajo pasa al momento de preguntar. Por eso le dicen <Term k="aprendizaje-perezoso">aprendizaje perezoso</Term>.
          </p>
        </>,
        <>
          <p>
            Si le hacés la misma pregunta a cada rincón del gráfico, el plano entero queda pintado. El borde entre los dos
            colores es la <Term k="frontera-de-decision">frontera de decisión</Term>.
          </p>
          <p>
            Todo lo que sigue sale de tres decisiones que parecen detalles: qué quiere decir «parecido», cuántos vecinos
            escuchar y en qué unidades medís. Elegirlas mal es la forma más común de que KNN te mienta.
          </p>
        </>,
      ]}
    />
  );
}

function VosGraphic({ step }: { step: number }) {
  const [p, setP] = useState<[number, number]>([5.2, 5.6]);
  const orden = ordenar(GYM, p[0], p[1]);
  const { clase, votos } = votar(GYM, orden, K_VOS);
  const vecinos = new Set(orden.slice(0, K_VOS).map((d) => d[1]));
  const radio = orden[K_VOS - 1][0];
  const mapa = useMemo(() => clasesMapa(GYM, MAPA_GYM, K_VOS), []);
  const n1 = GYM.filter((q) => q.c === 1).length;

  return (
    <Frame
      readout={
        step === 0 ? (
          <Readout label="Socios del año pasado" value={`${GYM.length}`} sub={`${n1} renovaron · ${GYM.length - n1} se fueron`} />
        ) : (
          <Readout
            label={`Sus ${K_VOS} vecinos votan`}
            value={`${votos[1]} renueva · ${votos[0]} se va`}
            sub={`predicción: ${clase === 1 ? "renueva" : "se va"}`}
          />
        )
      }
    >
      <Canvas label="Socios del gimnasio según visitas y antigüedad, con un socio nuevo y sus cinco vecinos más cercanos">
        {(w, h) => {
          const s = escalaIgual(w, h, GYM_X, GYM_Y, MR);
          const ppu = s.sx(1) - s.sx(0);
          return (
            <>
              <Layer on={step >= 3}>
                <MapaRects m={MAPA_GYM} clases={mapa} s={s} opacidad={0.22} />
              </Layer>
              <rect x={s.sx(0)} y={s.sy(12)} width={s.sx(12) - s.sx(0)} height={s.sy(0) - s.sy(12)} fill="none" stroke="rgba(10,10,15,.12)" />
              <Axes s={s} xt={ticksEn(0, 12, s.x0, s.x1, 4)} yt={ticksEn(0, 12, s.y0, s.y1, 4)} xl={XL} yl={YL} />
              <Layer on={step >= 1}>
                <circle cx={s.sx(p[0])} cy={s.sy(p[1])} r={radio * ppu} fill="rgba(10,10,15,.04)" stroke="#9aa0a8" strokeDasharray="4 4" />
                {orden.slice(0, K_VOS).map(([, i]) => (
                  <line key={i} x1={s.sx(p[0])} y1={s.sy(p[1])} x2={s.sx(GYM[i].x)} y2={s.sy(GYM[i].y)} stroke={COLOR[GYM[i].c]} strokeWidth={2} />
                ))}
              </Layer>
              <Puntos pts={GYM} s={s} resalta={step >= 1 ? vecinos : undefined} />
              <Layer on={step >= 1} interactive={step >= 1}>
                <Handle
                  cx={s.sx(p[0])}
                  cy={s.sy(p[1])}
                  pulse={step === 1}
                  color={step >= 2 ? COLOR[clase] : "#0a0a0a"}
                  label="Socio nuevo"
                  onDrag={(x, y) => setP([clamp(s.ix(x), 0, 12), clamp(s.iy(y), 0, 12)])}
                />
                <Etiqueta x={s.sx(p[0]) + 13} y={s.sy(p[1]) - 12}>
                  ?
                </Etiqueta>
              </Layer>
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}

/* ═══════════════════════ 2. 1951 y 1967 ═══════════════════════ */

const BX: [number, number] = [-3.4, 3.4];
const BY: [number, number] = [-2.6, 2.6];

export function EscenaHistoria() {
  return (
    <Scene
      id="knn-historia"
      eyebrow="De dónde sale · 1951"
      title="Clasificar sin suponer la forma de los datos"
      graphic={(step) => <HistoriaGraphic step={step} />}
      steps={[
        <>
          <span className="ac-year">1951</span>
          <p>
            Evelyn Fix y Joseph Hodges, dos estadísticos de Berkeley, escribieron un informe técnico para la Escuela de
            Medicina Aeronáutica de la Fuerza Aérea de los Estados Unidos.
          </p>
          <p>
            La pregunta: ¿cómo clasificar un caso nuevo sin suponer que los datos tienen forma de campana ni de nada? Su
            respuesta fue mirar los casos conocidos más cercanos. Hoy a eso le decimos un método{" "}
            <Term k="no-parametrico">no paramétrico</Term>.
          </p>
          <p>Acá ves 10 ejemplos de dos grupos que se pisan bastante.</p>
        </>,
        <>
          <p>
            Con un solo vecino, cada ejemplo se adueña del pedazo del plano que tiene más cerca. Esos parches son las
            celdas de un <Term k="diagrama-voronoi">diagrama de Voronoi</Term>, y la frontera es el borde entre parches de
            distinto color.
          </p>
          <p>La línea negra punteada es la mejor regla posible para estos dos grupos: cortar justo en el medio.</p>
        </>,
        <>
          <span className="ac-year">1967</span>
          <p>
            Thomas Cover y Peter Hart probaron algo sorprendente: con infinitos ejemplos, el error de mirar un solo vecino
            nunca llega al doble del mínimo posible, el <Term k="error-de-bayes">error de Bayes</Term>.
          </p>
          <p>
            <span className="ac-try">Probá: mové el deslizador de ejemplos</span>
            <br />
            Arriba ves el error de 1 vecino medido con 3000 casos nuevos, el piso ({pct(BAYES)}) y el techo de Cover y
            Hart para dos clases ({pct(COVER_HART)}).
          </p>
        </>,
        <>
          <p>
            Con 400 ejemplos el error queda entre el piso y el techo. Una regla que no aprende ningún parámetro, sólo
            recuerda, queda a pocos puntos de la mejor regla posible.
          </p>
          <p>
            ¿Por qué no toca el piso? Porque un solo vecino copia también el ruido: el parche coral perdido del lado cian.
            Escuchar a más vecinos lo arregla, y eso es lo que vas a mover en el laboratorio.
          </p>
        </>,
      ]}
    />
  );
}

function HistoriaGraphic({ step }: { step: number }) {
  const [idx, setIdx] = useStepOverride(step, step <= 1 ? 0 : step === 2 ? 2 : NS_BAYES.length - 1);
  const n = NS_BAYES[idx];
  const tr = BAYES_TRAIN.slice(0, n);
  const mapa = useMemo(() => {
    const m = mapaVecinos(tr, BX, BY, 60, 46);
    return { m, c: clasesMapa(tr, m, 1) };
    // tr depende sólo de n
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [n]);
  const errores = useMemo(() => NS_BAYES.map(error1NN), []);
  const err = errores[idx];

  return (
    <Frame
      readout={
        step >= 2 ? (
          <Readout label={`Error de 1 vecino con ${n} ejemplos`} value={pct(err)} sub={`piso (Bayes) ${pct(BAYES)} · techo ${pct(COVER_HART)}`} />
        ) : (
          <Readout label="Ejemplos conocidos" value={`${n}`} sub="dos grupos que se pisan" />
        )
      }
      controls={
        step >= 2 ? (
          <Range label="Ejemplos" value={idx} min={0} max={NS_BAYES.length - 1} step={1} onChange={setIdx} format={(v) => `${NS_BAYES[v]}`} />
        ) : undefined
      }
    >
      <Canvas label="Dos grupos de puntos y las zonas que reclama cada ejemplo con un solo vecino">
        {(w, h) => {
          const s = escalaIgual(w, h, BX, BY, MR);
          return (
            <>
              <defs>
                <clipPath id="knn-hist-clip">
                  <rect x={s.L} y={s.T} width={w - s.L - s.R} height={h - s.T - s.B} />
                </clipPath>
              </defs>
              <g clipPath="url(#knn-hist-clip)">
                <Layer on={step >= 1}>
                  <MapaRects m={mapa.m} clases={mapa.c} s={s} opacidad={0.24} />
                </Layer>
              </g>
              <Axes s={s} xt={ticksEn(-3, 3, s.x0, s.x1, 6)} yt={ticksEn(-2, 2, s.y0, s.y1, 4)} xl="Medición 1" yl="Medición 2" />
              <Layer on={step >= 1}>
                <line x1={s.sx(0)} x2={s.sx(0)} y1={s.T} y2={h - s.B} stroke="#0a0a0a" strokeWidth={2} strokeDasharray="6 5" />
                <Etiqueta x={s.sx(0) + 6} y={s.T + 16}>
                  mejor regla posible
                </Etiqueta>
              </Layer>
              <Layer on={step <= 1}>
                <Etiqueta x={s.sx(-BAYES_MU)} y={s.sy(-2.2)} anchor="middle" color={COLOR[0]}>
                  grupo A
                </Etiqueta>
                <Etiqueta x={s.sx(BAYES_MU)} y={s.sy(-2.2)} anchor="middle" color={COLOR[1]}>
                  grupo B
                </Etiqueta>
              </Layer>
              <Puntos pts={tr} s={s} r={n > 100 ? 3 : 5} />
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}

/* ═══════════════════════ 3. Qué quiere decir «cerca» ═══════════════════════ */

export function EscenaDistancia() {
  return (
    <Scene
      id="knn-distancia"
      eyebrow="La teoría"
      title="Qué quiere decir «cerca»"
      graphic={(step) => <DistanciaGraphic step={step} />}
      steps={[
        <>
          <p>
            Para elegir vecinos hace falta medir qué tan lejos está un socio de otro. Esa medida es la{" "}
            <Term k="distancia">distancia</Term>, y hay más de una.
          </p>
          <p>
            La recta <span className="ac-c">cian</span> es la <Term k="distancia-euclidea">distancia euclídea</Term>, la de
            la regla. Sale de Pitágoras:
          </p>
          <div className="ac-eq">d(A, B) = √((x₁ − x₂)² + (y₁ − y₂)²)</div>
          <span className="ac-try">Probá: arrastrá A y B</span>
        </>,
        <>
          <p>
            La escalera <span className="ac-k">coral</span> es la <Term k="distancia-manhattan">distancia Manhattan</Term>:
            como un taxi en una ciudad de cuadras, sumás lo que avanzás en cada dirección.
          </p>
          <div className="ac-eq">d(A, B) = |x₁ − x₂| + |y₁ − y₂|</div>
          <p>
            Con muchas columnas es la misma cuenta, repetida en cada una: d = √Σ(aᵢ − bᵢ)² o d = Σ|aᵢ − bᵢ|.
          </p>
        </>,
        <>
          <p>
            Para ver la diferencia, juntá todos los puntos que están a la misma distancia de A que B. Con la euclídea forman
            un círculo. Con Manhattan, un rombo.
          </p>
          <p>
            «Los k más cercanos» son los que entran primero cuando esa figura crece desde A. Si cambia la figura, puede
            cambiar quién entra.
          </p>
        </>,
        <>
          <p>
            Volvamos a los socios. El círculo blanco es otra vez el socio nuevo, con sus 5 vecinos según la{" "}
            <Term k="metrica">métrica</Term> que elijas.
          </p>
          <p>
            <span className="ac-try">Probá: cambiá de métrica y arrastrá el socio</span>
            <br />
            Los vecinos con borde grueso son los que cambian. En sklearn se elige con <code>p=2</code> (euclídea, la que
            viene por defecto) o <code>p=1</code> (Manhattan).
          </p>
        </>,
      ]}
    />
  );
}

function DistanciaGraphic({ step }: { step: number }) {
  const [a, setA] = useState<[number, number]>([3, 3]);
  const [b, setB] = useState<[number, number]>([8.5, 7.5]);
  const [q, setQ] = useState<[number, number]>([6.1, 4.4]);
  const [met, setMet] = useState<Metrica>("euclidea");
  const [done, mark] = useReto("metrica-cambia");
  const de = dist(a[0], a[1], b[0], b[1]);
  const dm = dist(a[0], a[1], b[0], b[1], "manhattan");

  const datos = step >= 3;
  const oe = ordenar(GYM, q[0], q[1], "euclidea").slice(0, 5);
  const om = ordenar(GYM, q[0], q[1], "manhattan").slice(0, 5);
  const se = new Set(oe.map((d) => d[1]));
  const sm = new Set(om.map((d) => d[1]));
  const cambian = [...se].filter((i) => !sm.has(i)).length;
  const actual = met === "euclidea" ? oe : om;
  const otro = met === "euclidea" ? sm : se;
  const resalta = new Set(actual.map((d) => d[1]).filter((i) => !otro.has(i)));
  const radio = actual[4][0];
  const [toco, setToco] = useState(false);
  useEffect(() => {
    if (datos && toco && cambian >= 2 && !done) mark();
  }, [datos, toco, cambian, done, mark]);

  return (
    <Frame
      readout={
        datos ? (
          <Readout label={`5 vecinos con distancia ${met === "euclidea" ? "euclídea" : "Manhattan"}`} value={`${cambian} cambian`} sub="al pasar a la otra métrica" />
        ) : (
          <Readout
            label="Distancia de A a B"
            value={step === 0 ? `euclídea ${fmt(de, 2)}` : `Manhattan ${fmt(dm, 2)}`}
            sub={step === 0 ? `Manhattan: ${fmt(dm, 2)}` : `euclídea: ${fmt(de, 2)}`}
          />
        )
      }
      controls={
        datos ? (
          <>
            <Btn active={met === "euclidea"} onClick={() => { setMet("euclidea"); setToco(true); }}>
              Euclídea
            </Btn>
            <Btn active={met === "manhattan"} onClick={() => { setMet("manhattan"); setToco(true); }}>
              Manhattan
            </Btn>
            <RetoBadge done={done}>que cambien 2 vecinos</RetoBadge>
          </>
        ) : undefined
      }
    >
      <Canvas label="Dos formas de medir la distancia entre dos puntos: en línea recta y por cuadras">
        {(w, h) => {
          const s = escalaIgual(w, h, GYM_X, GYM_Y, MR);
          const ppu = s.sx(1) - s.sx(0);
          const drag = (set: (v: [number, number]) => void) => (x: number, y: number) => set([clamp(s.ix(x), 0, 12), clamp(s.iy(y), 0, 12)]);
          const rombo = (cx: number, cy: number, r: number) =>
            `M${s.sx(cx + r)},${s.sy(cy)} L${s.sx(cx)},${s.sy(cy + r)} L${s.sx(cx - r)},${s.sy(cy)} L${s.sx(cx)},${s.sy(cy - r)}Z`;
          return (
            <>
              <defs>
                <clipPath id="knn-dist-clip">
                  <rect x={s.L} y={s.T} width={w - s.L - s.R} height={h - s.T - s.B} />
                </clipPath>
              </defs>
              <Axes s={s} xt={ticksEn(0, 12, s.x0, s.x1, 6)} yt={ticksEn(0, 12, s.y0, s.y1, 6)} xl={datos ? XL : "x"} yl={datos ? YL : "y"} />
              <g clipPath="url(#knn-dist-clip)">
                <Layer on={!datos}>
                  <Layer on={step === 2}>
                    <circle cx={s.sx(a[0])} cy={s.sy(a[1])} r={de * ppu} fill="rgba(8,145,178,.08)" stroke="var(--cyan)" strokeWidth={1.6} />
                    <path d={rombo(a[0], a[1], dm)} fill="rgba(240,82,31,.06)" stroke="var(--coral)" strokeWidth={1.6} />
                  </Layer>
                  <Layer on={step >= 1}>
                    <path
                      d={`M${s.sx(a[0])},${s.sy(a[1])} L${s.sx(b[0])},${s.sy(a[1])} L${s.sx(b[0])},${s.sy(b[1])}`}
                      fill="none"
                      stroke="var(--coral)"
                      strokeWidth={3}
                    />
                    <Etiqueta x={(s.sx(a[0]) + s.sx(b[0])) / 2} y={s.sy(a[1]) + 18} anchor="middle" color="var(--coral)">
                      {`|Δx| = ${fmt(Math.abs(b[0] - a[0]), 1)}`}
                    </Etiqueta>
                    <Etiqueta x={s.sx(b[0]) + 8} y={(s.sy(a[1]) + s.sy(b[1])) / 2} color="var(--coral)">
                      {`|Δy| = ${fmt(Math.abs(b[1] - a[1]), 1)}`}
                    </Etiqueta>
                  </Layer>
                  <line x1={s.sx(a[0])} y1={s.sy(a[1])} x2={s.sx(b[0])} y2={s.sy(b[1])} stroke="var(--cyan)" strokeWidth={3} />
                </Layer>
                <Layer on={datos}>
                  {met === "euclidea" ? (
                    <circle cx={s.sx(q[0])} cy={s.sy(q[1])} r={radio * ppu} fill="rgba(8,145,178,.07)" stroke="var(--cyan)" strokeDasharray="4 4" />
                  ) : (
                    <path d={rombo(q[0], q[1], radio)} fill="rgba(240,82,31,.06)" stroke="var(--coral)" strokeDasharray="4 4" />
                  )}
                  {actual.map(([, i]) => (
                    <line key={i} x1={s.sx(q[0])} y1={s.sy(q[1])} x2={s.sx(GYM[i].x)} y2={s.sy(GYM[i].y)} stroke={COLOR[GYM[i].c]} strokeWidth={2} />
                  ))}
                </Layer>
              </g>
              <Layer on={datos}>
                <Puntos pts={GYM} s={s} resalta={resalta} fuertes={new Set(actual.map((d) => d[1]))} apaga />
              </Layer>
              {!datos ? (
                <>
                  <Handle cx={s.sx(a[0])} cy={s.sy(a[1])} label="Punto A" pulse={step === 0} onDrag={drag(setA)} />
                  <Handle cx={s.sx(b[0])} cy={s.sy(b[1])} label="Punto B" pulse={step === 0} onDrag={drag(setB)} />
                  <Etiqueta x={s.sx(a[0]) - 12} y={s.sy(a[1]) + 22} anchor="end">
                    A
                  </Etiqueta>
                  <Etiqueta x={s.sx(b[0]) + 12} y={s.sy(b[1]) - 12}>
                    B
                  </Etiqueta>
                </>
              ) : (
                <Handle cx={s.sx(q[0])} cy={s.sy(q[1])} label="Socio nuevo" color="#0a0a0a" pulse onDrag={(x, y) => { setToco(true); drag(setQ)(x, y); }} />
              )}
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}
