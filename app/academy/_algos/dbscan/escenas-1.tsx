"use client";

import { useMemo, useState } from "react";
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
  Term,
  clamp,
  fmt,
  useStepOverride,
  useStepReset,
} from "@/app/academy/_kit";
import { Etiqueta, LeyendaTipos, PALETA, Puntos, RUIDO, colorGrupo, escalaIgual, ticksEn } from "./comun";
import { CHICO, CHICO_X, CHICO_Y, EPS_CHICO, EPS_MAPA, MAPA_X, MAPA_Y, MIN_CHICO, MIN_MAPA, PEDIDOS, dbscan, kmeans, oleadas, vecindario } from "./math";

const XL = "Kilómetros de oeste a este";
const YL = "Kilómetros de sur a norte";
const DB_MAPA = dbscan(PEDIDOS, EPS_MAPA, MIN_MAPA);
const KM_MAPA = kmeans(PEDIDOS, 3, 3);
const metros = (km: number) => `${fmt(km * 1000, 0)} m`;

/** Ejes y marco del mapa de pedidos. */
function EjesMapa({ s }: { s: ReturnType<typeof escalaIgual> }) {
  return (
    <>
      <rect x={s.sx(0)} y={s.sy(8)} width={s.sx(12) - s.sx(0)} height={s.sy(0) - s.sy(8)} fill="#fff" stroke="rgba(10,10,15,.12)" />
      <Axes s={s} xt={ticksEn(0, 12, s.x0, s.x1, 4)} yt={ticksEn(0, 8, s.y0, s.y1, 4)} xl={XL} yl={YL} />
    </>
  );
}

/* ═══════════════════════ 1. ¿Dónde se amontonan? ═══════════════════════ */

export function EscenaVos() {
  return (
    <Scene
      id="dbscan-vos"
      eyebrow="Empecemos por vos"
      title="¿Dónde se amontonan los pedidos?"
      graphic={(step) => <VosGraphic step={step} />}
      steps={[
        <>
          <p>
            Manejás la logística de una app de delivery y querés decidir dónde poner tus próximas cocinas. Cada punto es un
            pedido del viernes a la noche en una ciudad de 12 por 8 kilómetros. (Son datos ilustrativos.)
          </p>
          <p>
            Mirando, ves zonas con muchos pedidos: una franja curva, una mancha arriba a la derecha y otra chiquita abajo.
            También ves pedidos sueltos por todos lados. Nadie te dijo cuántas zonas hay ni qué forma tienen.
          </p>
        </>,
        <>
          <p>
            Para que una computadora vea lo mismo que vos, le damos una regla de barrio: un círculo de{" "}
            {metros(EPS_MAPA)} alrededor de un punto.
          </p>
          <p>
            <span className="ac-try">Probá: arrastrá el círculo por el mapa</span>
            <br />
            Arriba ves cuántos pedidos caen adentro. En la franja curva hay muchos; en el medio de la ciudad, casi ninguno.
          </p>
        </>,
        <>
          <p>
            Ahora una segunda regla: si dentro del círculo hay {MIN_MAPA} pedidos o más, esa zona es{" "}
            <Term k="densidad">densa</Term>. El círculo se pinta de cian cuando lo es.
          </p>
          <p>Con dos números, el tamaño del círculo y el mínimo de pedidos, ya podés decir dónde se amontona la gente.</p>
        </>,
        <>
          <p>
            Si unís las zonas densas que se tocan, aparecen los grupos. Eso hace <strong><Term k="dbscan">DBSCAN</Term></strong>{" "}
            (por <em>density-based spatial clustering of applications with noise</em>, «agrupamiento espacial por densidad
            con ruido»).
          </p>
          <p>
            Encontró {DB_MAPA.grupos} zonas: la costanera de {DB_MAPA.tamanos[0]} pedidos, el barrio de {DB_MAPA.tamanos[1]} y
            la galería de {DB_MAPA.tamanos[2]}. Los {DB_MAPA.ruido} pedidos sueltos quedan en gris, como{" "}
            <Term k="ruido">ruido</Term>: no los obliga a entrar en ningún grupo.
          </p>
        </>,
      ]}
    />
  );
}

function VosGraphic({ step }: { step: number }) {
  const [p, setP] = useState<[number, number]>([3.2, 3.4]);
  const dentro = vecindario(PEDIDOS, { x: p[0], y: p[1] }, EPS_MAPA);
  const set = new Set(dentro);
  const densa = dentro.length >= MIN_MAPA;
  const colorCirc = step >= 2 && densa ? PALETA[0] : "#6b7280";

  return (
    <Frame
      readout={
        step === 0 ? (
          <Readout label="Pedidos del viernes" value={`${PEDIDOS.length}`} sub="cada punto, una entrega" />
        ) : step === 3 ? (
          <Readout label="DBSCAN encontró" value={`${DB_MAPA.grupos} zonas`} sub={`${DB_MAPA.ruido} pedidos sueltos (ruido)`} />
        ) : (
          <Readout
            label={`Pedidos a ${metros(EPS_MAPA)} o menos`}
            value={`${dentro.length}`}
            sub={step >= 2 ? (densa ? `zona densa (${MIN_MAPA} o más)` : `zona rala (menos de ${MIN_MAPA})`) : "contando los del borde"}
          />
        )
      }
    >
      <Canvas label="Mapa de pedidos de una app de delivery con un círculo arrastrable que cuenta los pedidos cercanos">
        {(w, h) => {
          const s = escalaIgual(w, h, MAPA_X, MAPA_Y, MR);
          const ppu = s.sx(1) - s.sx(0);
          return (
            <>
              <EjesMapa s={s} />
              <Puntos pts={PEDIDOS} s={s} labels={step === 3 ? DB_MAPA.labels : undefined} resalta={step >= 1 && step < 3 ? set : undefined} />
              <Layer on={step === 3}>
                <Etiqueta x={s.sx(1.4)} y={s.sy(7.6)} color={colorGrupo(0)}>
                  costanera
                </Etiqueta>
                <Etiqueta x={s.sx(9.7)} y={s.sy(7.1)} color={colorGrupo(1)} anchor="middle">
                  barrio
                </Etiqueta>
                <Etiqueta x={s.sx(10.7)} y={s.sy(0.55)} color={colorGrupo(2)} anchor="middle">
                  galería
                </Etiqueta>
              </Layer>
              <Layer on={step >= 1} interactive={step >= 1}>
                <circle cx={s.sx(p[0])} cy={s.sy(p[1])} r={EPS_MAPA * ppu} fill={colorCirc} fillOpacity={0.1} stroke={colorCirc} strokeWidth={2} strokeDasharray="5 4" />
                <Handle
                  cx={s.sx(p[0])}
                  cy={s.sy(p[1])}
                  r={6}
                  pulse={step === 1}
                  color={colorCirc}
                  label="Centro del círculo"
                  onDrag={(x, y) => setP([clamp(s.ix(x), 0, 12), clamp(s.iy(y), 0, 8)])}
                />
              </Layer>
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}

/* ═══════════════════════ 2. 1996 ═══════════════════════ */

export function EscenaHistoria() {
  return (
    <Scene
      id="dbscan-historia"
      eyebrow="De dónde sale · 1996"
      title="Grupos de cualquier forma, y permiso para dejar puntos afuera"
      graphic={(step) => <HistoriaGraphic step={step} />}
      steps={[
        <>
          <span className="ac-year">1996</span>
          <p>
            Martin Ester, Hans-Peter Kriegel, Jörg Sander y Xiaowei Xu, del Instituto de Informática de la Universidad de
            Múnich, presentan DBSCAN en KDD-96, la segunda conferencia internacional de descubrimiento de conocimiento y
            minería de datos.
          </p>
          <p>
            El título resume la propuesta: un algoritmo por densidad para descubrir grupos en grandes bases de datos espaciales{" "}
            <em>con ruido</em>.
          </p>
        </>,
        <>
          <p>
            Los métodos de la época necesitaban que les dijeras cuántos grupos buscar y suponían grupos redondeados. Así
            trabaja <Term k="k-means">K-Means</Term>, el de la lección de K-Means: pone k centros y cada punto va al más
            cercano.
          </p>
          <p>
            <span className="ac-try">Probá: alterná entre K-Means y DBSCAN</span>
            <br />
            Con k = 3, K-Means corta la costanera en dos pedazos y mete cada pedido suelto en algún grupo. Las cruces son sus{" "}
            <Term k="centroide">centroides</Term>.
          </p>
        </>,
        <>
          <p>
            Ester y sus colegas pidieron tres cosas: pocos parámetros que dependan del tema, grupos de{" "}
            <em>forma arbitraria</em> y que funcione rápido en bases grandes.
          </p>
          <p>
            Con DBSCAN la costanera queda entera, porque el grupo crece siguiendo los pedidos, sin importar la curva. Lo
            probaron con datos sintéticos y con datos reales del benchmark SEQUOIA 2000, una colección de datos geográficos.
          </p>
        </>,
        <>
          <p>
            Dieciocho años después, en 2014, el paper recibió el premio <em>Test of Time</em> de SIGKDD, que distingue
            trabajos de más de una década con impacto duradero en la minería de datos.
          </p>
          <p>Hoy viene en sklearn, en R y en casi cualquier herramienta de análisis espacial.</p>
        </>,
      ]}
    />
  );
}

function HistoriaGraphic({ step }: { step: number }) {
  const [modo, setModo] = useStepOverride<"km" | "db">(step, step >= 2 ? "db" : "km");
  const ver = step >= 1;
  const labels = !ver ? undefined : modo === "km" ? KM_MAPA.labels : DB_MAPA.labels;
  return (
    <Frame
      readout={
        !ver ? (
          <Readout label="Los mismos pedidos" value={`${PEDIDOS.length}`} sub="¿cuántos grupos hay?" />
        ) : modo === "km" ? (
          <Readout label="K-Means con k = 3" value="3 grupos" sub="ningún pedido queda afuera" />
        ) : (
          <Readout label={`DBSCAN · ε = ${metros(EPS_MAPA)}, minPts = ${MIN_MAPA}`} value={`${DB_MAPA.grupos} grupos`} sub={`${DB_MAPA.ruido} pedidos quedan como ruido`} />
        )
      }
      controls={
        ver ? (
          <>
            <Btn active={modo === "km"} onClick={() => setModo("km")}>
              K-Means (k = 3)
            </Btn>
            <Btn active={modo === "db"} onClick={() => setModo("db")}>
              DBSCAN
            </Btn>
          </>
        ) : undefined
      }
    >
      <Canvas label="Los pedidos agrupados por K-Means o por DBSCAN">
        {(w, h) => {
          const s = escalaIgual(w, h, MAPA_X, MAPA_Y, MR);
          return (
            <>
              <EjesMapa s={s} />
              <Puntos pts={PEDIDOS} s={s} labels={labels} />
              <Layer on={ver && modo === "km"}>
                {KM_MAPA.centros.map((c, i) => (
                  <g key={i} transform={`translate(${s.sx(c.x)} ${s.sy(c.y)})`}>
                    <path d="M-8 -8 L8 8 M-8 8 L8 -8" stroke="#fff" strokeWidth={6} strokeLinecap="round" />
                    <path d="M-8 -8 L8 8 M-8 8 L8 -8" stroke={colorGrupo(i)} strokeWidth={3} strokeLinecap="round" />
                  </g>
                ))}
              </Layer>
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}

/* ═══════════════════════ 3. Núcleo, borde o ruido ═══════════════════════ */

const DB_CHICO = dbscan(CHICO, EPS_CHICO, MIN_CHICO);

export function EscenaNucleo() {
  return (
    <Scene
      id="dbscan-nucleo"
      eyebrow="La idea"
      title="Cada punto es núcleo, borde o ruido"
      graphic={(step) => <NucleoGraphic step={step} />}
      steps={[
        <>
          <p>
            Bajemos a pocos puntos para ver la regla de cerca. El círculo de radio <Term k="epsilon">ε</Term> (épsilon)
            alrededor de un punto p junta a sus vecinos. Ese conjunto es su <Term k="vecindario">vecindario</Term>:
          </p>
          <div className="ac-eq">N_ε(p) = {"{"} q : distancia(p, q) ≤ ε {"}"}</div>
          <p>
            <span className="ac-try">Probá: arrastrá el punto p</span>
            <br />
            Arriba ves cuántos puntos tiene su vecindario, contándose a sí mismo.
          </p>
        </>,
        <>
          <p>
            La segunda perilla es <Term k="minpts">minPts</Term>, el mínimo de puntos para llamar densa a una zona. Acá vale{" "}
            {MIN_CHICO}. Con eso, cada punto cae en una de tres categorías:
          </p>
          <div className="ac-eq">p es núcleo ⇔ |N_ε(p)| ≥ minPts</div>
          <p>
            Un <Term k="punto-nucleo">núcleo</Term> tiene suficientes vecinos. Un <Term k="punto-borde">punto de borde</Term>{" "}
            tiene pocos, pero cae dentro del círculo de algún núcleo. Lo que no es ninguna de las dos cosas es ruido.
          </p>
        </>,
        <>
          <p>
            Así queda cada punto. Los <span className="ac-c">llenos</span> son núcleos, los más chicos y claros son borde y los
            huecos grises son ruido.
          </p>
          <p>
            Fijate en la cadena que sale hacia la derecha: tiene puntos con apenas un par de vecinos, y aun así forma su
            propio grupo, en <span className="ac-k">coral</span>, porque sus núcleos se tocan entre sí.
          </p>
        </>,
        <>
          <p>
            <span className="ac-try">Probá: mové minPts</span>
            <br />
            Con minPts = 2 casi todo es núcleo, pero los cuatro solitarios siguen siendo ruido: no tienen a nadie a menos de
            ε. Con minPts = 5 o más, la cadena entera pasa a ser ruido y sólo sobrevive la mancha.
          </p>
          <p>
            minPts es la vara de qué tan apretado tiene que estar algo para ser un grupo. ε es el tamaño de la vara.
          </p>
        </>,
      ]}
    />
  );
}

function NucleoGraphic({ step }: { step: number }) {
  const [p, setP] = useState<[number, number]>([5.4, 4.3]);
  const [minPts, setMinPts] = useState(MIN_CHICO);
  useStepReset(step, (s) => {
    if (s < 3) setMinPts(MIN_CHICO);
  });
  const res = useMemo(() => (step >= 3 ? dbscan(CHICO, EPS_CHICO, minPts) : DB_CHICO), [step, minPts]);
  const dentro = vecindario(CHICO, { x: p[0], y: p[1] }, EPS_CHICO);
  const n = dentro.length + 1;
  const esNucleo = n >= minPts;
  const esBorde = !esNucleo && dentro.some((i) => res.tipos[i] === 0);
  const cat = esNucleo ? "núcleo" : esBorde ? "borde" : "ruido";
  const colP = step >= 1 ? (esNucleo ? PALETA[0] : esBorde ? "#67c3d6" : RUIDO) : "#0a0a0a";
  const set = new Set(dentro);

  return (
    <Frame
      readout={
        step >= 2 ? (
          <Readout
            label={`ε = ${fmt(EPS_CHICO, 1)} · minPts = ${minPts}`}
            value={`${res.grupos} ${res.grupos === 1 ? "grupo" : "grupos"} · ${res.ruido} ruido`}
            sub={`${res.tipos.filter((t) => t === 0).length} núcleos, ${res.tipos.filter((t) => t === 1).length} de borde · p sería ${cat}`}
          />
        ) : (
          <Readout label="|N_ε(p)|, contando a p" value={`${n}`} sub={step >= 1 ? `p es ${cat} (minPts = ${minPts})` : `${dentro.length} vecinos + p`} />
        )
      }
      controls={step >= 3 ? <Range label="minPts" value={minPts} min={2} max={8} step={1} onChange={setMinPts} format={(v) => fmt(v, 0)} /> : undefined}
    >
      <Canvas label="Puntos clasificados como núcleo, borde o ruido, con un punto de prueba arrastrable y su círculo de radio épsilon">
        {(w, h) => {
          const s = escalaIgual(w, h, CHICO_X, CHICO_Y, MR);
          const ppu = s.sx(1) - s.sx(0);
          return (
            <>
              <Axes s={s} xt={ticksEn(0, 10, s.x0, s.x1, 5)} yt={ticksEn(0, 7, s.y0, s.y1, 4)} />
              <Layer on={step >= 2}>
                {CHICO.map((q, i) =>
                  res.tipos[i] === 0 ? <circle key={i} cx={s.sx(q.x)} cy={s.sy(q.y)} r={EPS_CHICO * ppu} fill={colorGrupo(res.labels[i])} fillOpacity={0.035} stroke="none" /> : null,
                )}
              </Layer>
              <circle cx={s.sx(p[0])} cy={s.sy(p[1])} r={EPS_CHICO * ppu} fill={colP} fillOpacity={0.08} stroke={colP} strokeWidth={2} strokeDasharray="5 4" />
              {dentro.map((i) => (
                <line key={i} x1={s.sx(p[0])} y1={s.sy(p[1])} x2={s.sx(CHICO[i].x)} y2={s.sy(CHICO[i].y)} stroke={colP} strokeOpacity={0.5} strokeWidth={1.5} />
              ))}
              <Puntos pts={CHICO} s={s} r={6} labels={step >= 2 ? res.labels : undefined} tipos={step >= 2 ? res.tipos : undefined} resalta={step < 2 ? set : undefined} />
              <Layer on={step >= 2}>
                <LeyendaTipos s={s} />
              </Layer>
              <Handle cx={s.sx(p[0])} cy={s.sy(p[1])} r={7} pulse={step === 0} color={colP} label="Punto de prueba p" onDrag={(x, y) => setP([clamp(s.ix(x), 0, 10), clamp(s.iy(y), 0, 7)])} />
              <Etiqueta x={s.sx(p[0]) + 11} y={s.sy(p[1]) - 10}>
                p
              </Etiqueta>
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}

/* ═══════════════════════ 4. Cómo crece un grupo ═══════════════════════ */

const SEMILLA = DB_MAPA.tipos.indexOf(0);
const OLAS = oleadas(PEDIDOS, EPS_MAPA, MIN_MAPA, SEMILLA);
const T_MAX = OLAS.olas.length - 1;

export function EscenaCrece() {
  return (
    <Scene
      id="dbscan-crece"
      eyebrow="El algoritmo"
      title="Un grupo crece de núcleo en núcleo"
      graphic={(step) => <CreceGraphic step={step} />}
      steps={[
        <>
          <p>
            Volvamos al mapa de pedidos con ε = {metros(EPS_MAPA)} y minPts = {MIN_MAPA}. DBSCAN recorre los puntos en orden
            y se detiene en el primer núcleo que no tiene grupo: el punto marcado en la costanera. Ahí nace el grupo 1.
          </p>
        </>,
        <>
          <p>
            <span className="ac-try">Probá: tocá «Siguiente paso» varias veces</span>
            <br />
            Todo lo que está dentro del círculo de un núcleo del grupo se suma al grupo. Los recién llegados son el frente, y
            sus círculos son los que miramos en el paso siguiente.
          </p>
          <p>
            Es una <Term k="busqueda-en-anchura">búsqueda en anchura</Term>: el grupo se expande por capas, como una mancha de
            tinta que sigue a los pedidos.
          </p>
        </>,
        <>
          <p>
            La regla clave: sólo los núcleos contagian. Un punto de borde entra al grupo, pero su círculo no se usa para seguir
            creciendo. Así un grupo no se derrama sobre el vecino a través de un pedido suelto.
          </p>
          <p>
            Dos puntos del mismo grupo están <Term k="conectado-por-densidad">conectados por densidad</Term>: se llega de uno
            al otro saltando de núcleo en núcleo, cada salto de largo ε o menos. Por eso decimos que son{" "}
            <Term k="alcanzable-por-densidad">alcanzables por densidad</Term>.
          </p>
        </>,
        <>
          <p>
            Después de {T_MAX} pasos el frente se vacía y la costanera queda completa, con la curva incluida. DBSCAN sigue
            recorriendo: el próximo núcleo sin grupo arranca el grupo 2 (el barrio) y después el 3 (la galería).
          </p>
          <p>
            Lo que nadie alcanzó queda como ruido. El resultado depende sólo de ε y minPts: nunca le dijiste cuántos grupos
            buscar.
          </p>
        </>,
      ]}
    />
  );
}

function CreceGraphic({ step }: { step: number }) {
  const [t, setT] = useState(0);
  useStepReset(step, (s) => setT(s === 3 ? T_MAX : s === 2 ? Math.min(T_MAX, 6) : 0));
  const enGrupo = useMemo(() => new Set(OLAS.olas.slice(0, t + 1).flat()), [t]);
  const frente = OLAS.olas[t] ?? [];
  const final = step === 3 && t === T_MAX;
  const labels = PEDIDOS.map((_, i) => (final ? DB_MAPA.labels[i] : enGrupo.has(i) ? 0 : -2));
  const nucleosFrente = frente.filter((i) => OLAS.nucleo[i]);

  return (
    <Frame
      readout={
        final ? (
          <Readout label="Recorrido completo" value={`${DB_MAPA.grupos} grupos`} sub={`${DB_MAPA.ruido} pedidos sin grupo (ruido)`} />
        ) : (
          <Readout label={`Paso ${t} de ${T_MAX}`} value={`${enGrupo.size} en el grupo 1`} sub={`${nucleosFrente.length} núcleos en el frente, ${frente.length - nucleosFrente.length} de borde`} />
        )
      }
      controls={
        step >= 1 ? (
          <>
            <Btn solid onClick={() => setT(Math.min(T_MAX, t + 1))} disabled={t >= T_MAX}>
              Siguiente paso
            </Btn>
            <Btn onClick={() => setT(T_MAX)} disabled={t >= T_MAX}>
              Completar
            </Btn>
            <Btn onClick={() => setT(0)} disabled={t === 0}>
              Reiniciar
            </Btn>
          </>
        ) : undefined
      }
    >
      <Canvas label="El grupo de la costanera creciendo paso a paso desde un punto núcleo">
        {(w, h) => {
          const s = escalaIgual(w, h, MAPA_X, MAPA_Y, MR);
          const ppu = s.sx(1) - s.sx(0);
          return (
            <>
              <EjesMapa s={s} />
              {!final &&
                nucleosFrente.map((i) => (
                  <circle key={i} cx={s.sx(PEDIDOS[i].x)} cy={s.sy(PEDIDOS[i].y)} r={EPS_MAPA * ppu} fill={PALETA[0]} fillOpacity={0.07} stroke={PALETA[0]} strokeWidth={1.2} strokeDasharray="4 3" />
                ))}
              <g>
                {PEDIDOS.map((q, i) => {
                  const l = labels[i];
                  if (l === -2) return <circle key={i} cx={s.sx(q.x)} cy={s.sy(q.y)} r={3.5} fill="#cbd5e1" />;
                  return null;
                })}
              </g>
              <Puntos
                pts={PEDIDOS.filter((_, i) => labels[i] !== -2)}
                s={s}
                labels={labels.filter((l) => l !== -2)}
                tipos={DB_MAPA.tipos.filter((_, i) => labels[i] !== -2)}
              />
              {!final &&
                frente.map((i) => <circle key={`f${i}`} cx={s.sx(PEDIDOS[i].x)} cy={s.sy(PEDIDOS[i].y)} r={7} fill="none" stroke="#0a0a0a" strokeWidth={1.5} />)}
              <Layer on={t === 0}>
                <Etiqueta x={s.sx(PEDIDOS[SEMILLA].x) + 12} y={s.sy(PEDIDOS[SEMILLA].y) - 10}>
                  primer núcleo
                </Etiqueta>
              </Layer>
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}
