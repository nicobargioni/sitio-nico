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
import { Etiqueta, Puntos, RUIDO, escalaIgual, ticksEn } from "./comun";
import { DENSIDADES, DENS_REAL, DENS_X, DENS_Y, GEISER, GEISER_SD, GEISER_X, GEISER_Y, dbscan, type Resultado } from "./math";

/* ═══════════════════════ 7. Dónde falla ═══════════════════════ */

const MIN_DENS = 5;

/** Cuántos de los 3 grupos reales quedan bien armados: un grupo encontrado con ≥ 70 % de sus puntos y ≥ 70 % de pureza. */
function bienArmados(r: Resultado) {
  let ok = 0;
  for (let g = 0; g < 3; g++) {
    const cnt = new Map<number, number>();
    let n = 0;
    DENS_REAL.forEach((v, i) => {
      if (v !== g) return;
      n++;
      const l = r.labels[i];
      if (l >= 0) cnt.set(l, (cnt.get(l) ?? 0) + 1);
    });
    let best = -1;
    let bc = 0;
    cnt.forEach((c, l) => {
      if (c > bc) {
        bc = c;
        best = l;
      }
    });
    if (best >= 0 && bc >= 0.7 * n && bc >= 0.7 * r.tamanos[best]) ok++;
  }
  return ok;
}

export function EscenaFalla() {
  return (
    <Scene
      id="dbscan-falla"
      eyebrow="Dónde falla"
      title="Un solo ε para densidades distintas"
      graphic={(step) => <FallaGraphic step={step} />}
      steps={[
        <>
          <p>
            Tres grupos, a simple vista: dos manchas apretadas y pegadas a la izquierda, y una nube grande y rala a la derecha.
            (Datos ilustrativos, 80 + 80 + 60 puntos.)
          </p>
          <p>DBSCAN usa el mismo ε y el mismo minPts para todo el plano. Veamos qué pasa.</p>
        </>,
        <>
          <p>
            Con ε = 0,3, las dos manchas quedan separadas, pero la nube rala se deshace: la mayoría de sus puntos no junta 5
            vecinos en un círculo tan chico y termina como ruido.
          </p>
          <p>
            <span className="ac-try">Probá: mové ε</span>
            <br />
            Arriba ves cuántos de los tres grupos quedan bien armados.
          </p>
        </>,
        <>
          <p>
            Con ε = 0,5, la nube rala se arma, pero el círculo ya alcanza para cruzar el hueco entre las dos manchas densas y
            se funden en un solo grupo.
          </p>
          <p>Buscá un ε que salve a los tres. No existe: el que sirve para lo ralo es demasiado grande para lo denso.</p>
        </>,
        <>
          <p>
            Las dudas que seguro tenés, y lo que pasa con cada una:
          </p>
          <p>
            <strong>¿Las unidades importan?</strong> Mucho. ε es un círculo, y si una columna está en pesos y otra en años, el
            círculo es enorme en una dirección y diminuto en la otra. Antes de DBSCAN, <Term k="estandarizar">estandarizá</Term>.
          </p>
          <p>
            <strong>¿Y con 50 columnas?</strong> Con muchas dimensiones todas las distancias se parecen (la{" "}
            <Term k="maldicion-dimension">maldición de la dimensión</Term>) y el círculo deja de distinguir zonas densas de
            vacías.
          </p>
        </>,
        <>
          <p>
            <strong>¿Hay algo para las densidades distintas?</strong> Sí. <Term k="optics">OPTICS</Term> ordena los puntos para
            que veas qué grupos aparecen con cada ε, y <Term k="hdbscan">HDBSCAN</Term> prueba todos los ε a la vez y se queda
            con los grupos que más duran. Los dos están en sklearn.
          </p>
          <p>
            <strong>¿Siempre da lo mismo?</strong> Casi: los núcleos y el ruido no dependen del orden, pero un punto de borde
            que toca dos grupos queda en el primero que lo alcanza.
          </p>
        </>,
      ]}
    />
  );
}

function FallaGraphic({ step }: { step: number }) {
  const [eps, setEps] = useStepOverride(step, step === 2 ? 0.5 : 0.3);
  const res = useMemo(() => dbscan(DENSIDADES, eps, MIN_DENS), [eps]);
  const ok = bienArmados(res);
  const ver = step >= 1;
  return (
    <Frame
      readout={
        !ver ? (
          <Readout label="Tres grupos a ojo" value={`${DENSIDADES.length} puntos`} sub="dos densos, uno ralo" />
        ) : (
          <Readout label={`ε = ${fmt(eps, 2)} · minPts = ${MIN_DENS}`} value={`${ok} de 3 bien armados`} sub={`${res.grupos} ${res.grupos === 1 ? "grupo" : "grupos"} · ruido: ${res.ruido}`} />
        )
      }
      controls={ver ? <Range label="ε" value={eps} min={0.15} max={0.9} step={0.05} onChange={setEps} format={(v) => fmt(v, 2)} /> : undefined}
    >
      <Canvas label="Dos grupos densos y uno ralo agrupados por DBSCAN con un épsilon ajustable">
        {(w, h) => {
          const s = escalaIgual(w, h, DENS_X, DENS_Y, MR);
          const ppu = s.sx(1) - s.sx(0);
          return (
            <>
              <Axes s={s} xt={ticksEn(0, 10, s.x0, s.x1, 5)} yt={ticksEn(0, 6, s.y0, s.y1, 3)} />
              <Puntos pts={DENSIDADES} s={s} r={4} labels={ver ? res.labels : undefined} />
              <Layer on={ver}>
                <circle cx={s.sx(2.7)} cy={s.sy(4.6)} r={eps * ppu} fill="none" stroke="#6b7280" strokeDasharray="4 3" />
                <Etiqueta x={s.sx(2.7)} y={s.sy(4.6) - eps * ppu - 6} anchor="middle" size={11.5} color="#6b7280">
                  ε
                </Etiqueta>
              </Layer>
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}

/* ═══════════════════════ 8. Caso real: el géiser ═══════════════════════ */

const MIN_G = 4;
const RES_03 = dbscan(GEISER, 0.3, MIN_G, GEISER_SD.x, GEISER_SD.y);
const RES_CRUDO = dbscan(GEISER, 2, MIN_G);

export function EscenaGeiser() {
  return (
    <Scene
      id="dbscan-geiser"
      eyebrow="Caso real"
      title="272 erupciones del Old Faithful"
      graphic={(step) => <GeiserGraphic step={step} />}
      steps={[
        <>
          <p>
            El <Term k="geiser">Old Faithful</Term>, en el parque Yellowstone, es un géiser famoso por lo regular. El{" "}
            <Term k="dataset-faithful">dataset faithful</Term>, que viene con R, tiene {GEISER.length} erupciones: cuánto duró
            cada una y cuántos minutos hubo que esperar hasta la siguiente. Estos son los datos reales.
          </p>
          <p>
            Se ven dos nubes: erupciones cortas con esperas cortas y erupciones largas con esperas largas. Es un dato{" "}
            <Term k="bimodal">bimodal</Term>.
          </p>
        </>,
        <>
          <p>
            Las columnas están en escalas distintas: la duración varía unos 3,5 minutos y la espera, más de 50. Primero las
            estandarizamos (cada una dividida por su <Term k="desvio-estandar">desvío estándar</Term>) y después corremos
            DBSCAN con minPts = 4, el valor del paper para dos columnas.
          </p>
          <p>
            Con ε = 0,3 salen dos grupos grandes ({RES_03.tamanos[0]} largas y {RES_03.tamanos[1]} cortas), un grupito de{" "}
            {RES_03.tamanos[2]} erupciones de duración intermedia, de unos 3 a 3,5 minutos, y {RES_03.ruido} erupciones raras
            como ruido.
          </p>
        </>,
        <>
          <p>
            <span className="ac-try">Probá: mové ε y arrastrá la erupción nueva</span>
            <br />
            La elipse es el círculo ε pasado a minutos. Con ε = 0,3 abarca {fmt(0.3 * GEISER_SD.x, 2)} minutos de duración
            hacia cada lado y {fmt(0.3 * GEISER_SD.y, 1)} de espera: estandarizar mide cada columna en proporción a cuánto
            varía.
          </p>
          <p>Desafío: dejá el géiser en dos grupos con, como mucho, una erupción marcada como ruido.</p>
        </>,
        <>
          <p>
            Ahora sin estandarizar, con ε = 2 minutos. También salen dos grupos ({RES_CRUDO.tamanos[0]} y{" "}
            {RES_CRUDO.tamanos[1]}), pero mirá dónde corta: una línea casi horizontal. Un círculo de 2 minutos cubre más de la
            mitad del rango de la duración, así que sólo la espera decide.
          </p>
          <p>
            <span className="ac-try">Probá: alterná «Sin escalar» y «Estandarizado»</span>
            <br />
            Erupciones cortas con esperas largas quedan con las largas. Es la falla de unidades del capítulo anterior, con datos
            reales.
          </p>
        </>,
      ]}
    />
  );
}

function GeiserGraphic({ step }: { step: number }) {
  const [crudo, setCrudo] = useStepOverride(step, step === 3);
  const [epsE, setEpsE] = useState(0.3);
  const [epsC, setEpsC] = useState(2);
  const [q, setQ] = useState<[number, number]>([3.3, 66]);
  const [toco, setToco] = useState(false);
  const [done, mark] = useReto("geiser");
  const eps = crudo ? epsC : epsE;
  const res = useMemo(() => (crudo ? dbscan(GEISER, epsC, MIN_G) : dbscan(GEISER, epsE, MIN_G, GEISER_SD.x, GEISER_SD.y)), [crudo, epsC, epsE]);
  useEffect(() => {
    if (toco && !crudo && res.grupos === 2 && res.ruido <= 1 && !done) mark();
  }, [toco, crudo, res.grupos, res.ruido, done, mark]);
  const ver = step >= 1;
  const rx = crudo ? eps : eps * GEISER_SD.x;
  const ry = crudo ? eps : eps * GEISER_SD.y;

  return (
    <Frame
      readout={
        !ver ? (
          <Readout label="Old Faithful (R, faithful)" value={`${GEISER.length} erupciones`} sub="duración y espera, en minutos" />
        ) : (
          <Readout
            label={`${crudo ? "Sin escalar" : "Estandarizado"} · ε = ${crudo ? `${fmt(eps, 2)} min` : fmt(eps, 2)} · minPts = ${MIN_G}`}
            value={`${res.grupos} ${res.grupos === 1 ? "grupo" : "grupos"} · ${res.ruido} ruido`}
            sub={res.tamanos.length ? `tamaños: ${res.tamanos.slice(0, 6).join(", ")}${res.tamanos.length > 6 ? "…" : ""}` : "nada es denso"}
          />
        )
      }
      controls={
        step >= 2 ? (
          <>
            {step >= 3 && (
              <>
                <Btn active={crudo} onClick={() => setCrudo(true)}>
                  Sin escalar
                </Btn>
                <Btn active={!crudo} onClick={() => setCrudo(false)}>
                  Estandarizado
                </Btn>
              </>
            )}
            {crudo ? (
              <Range label="ε (min)" value={epsC} min={0.5} max={4} step={0.25} onChange={setEpsC} format={(v) => fmt(v, 2)} />
            ) : (
              <Range
                label="ε"
                value={epsE}
                min={0.1}
                max={0.6}
                step={0.05}
                onChange={(v) => {
                  setEpsE(v);
                  setToco(true);
                }}
                format={(v) => fmt(v, 2)}
              />
            )}
            {step === 2 && <RetoBadge done={done}>2 grupos, ≤ 1 de ruido</RetoBadge>}
          </>
        ) : undefined
      }
    >
      <Canvas label="Erupciones del géiser Old Faithful según duración y espera, agrupadas por DBSCAN">
        {(w, h) => {
          const s = makeScale(w, h, GEISER_X, GEISER_Y, MR);
          return (
            <>
              <defs>
                <clipPath id="dbscan-geiser-clip">
                  <rect x={s.L} y={s.T} width={w - s.L - s.R} height={h - s.T - s.B} />
                </clipPath>
              </defs>
              <Axes s={s} xt={[2, 3, 4, 5]} yt={[50, 60, 70, 80, 90]} xl="Duración de la erupción (min)" yl="Espera hasta la siguiente (min)" />
              <Layer on={ver}>
                <g clipPath="url(#dbscan-geiser-clip)">
                  <ellipse
                    cx={s.sx(q[0])}
                    cy={s.sy(q[1])}
                    rx={Math.abs(s.sx(q[0] + rx) - s.sx(q[0]))}
                    ry={Math.abs(s.sy(q[1] + ry) - s.sy(q[1]))}
                    fill="rgba(10,10,15,.05)"
                    stroke="#6b7280"
                    strokeDasharray="4 4"
                  />
                </g>
              </Layer>
              <Puntos pts={GEISER} s={s} r={4} labels={ver ? res.labels : undefined} />
              <Layer on={step >= 2} interactive={step >= 2}>
                <Handle
                  cx={s.sx(q[0])}
                  cy={s.sy(q[1])}
                  r={6}
                  color="#0a0a0a"
                  pulse={step === 2}
                  label="Erupción nueva"
                  onDrag={(x, y) => {
                    setToco(true);
                    setQ([clamp(s.ix(x), GEISER_X[0], GEISER_X[1]), clamp(s.iy(y), GEISER_Y[0], GEISER_Y[1])]);
                  }}
                />
              </Layer>
              <Layer on={ver}>
                <Etiqueta x={w - s.R - 6} y={s.T + 14} anchor="end" size={11.5} color={RUIDO}>
                  {`○ ruido`}
                </Etiqueta>
              </Layer>
              <text x={w - s.R - 4} y={h - s.B - 6} textAnchor="end" fontSize={11} fill="var(--muted)">
                fuente: R datasets · faithful
              </text>
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}
