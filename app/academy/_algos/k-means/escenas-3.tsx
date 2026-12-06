"use client";

import { useEffect, useState } from "react";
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
  useStepReset,
} from "@/app/academy/_kit";
import { Centro, Etiqueta, GRUPO, Puntos, SIN, escalaIgual, pct, ticksEn } from "./comun";
import { ESPECIES, FALLAS, IRIS_FITS, IRIS_PTS, IRIS_X, IRIS_Y, acuerdo, kmFalla, silueta, type Caso } from "./math";

/* ═══════════════════════ 6. Dónde se equivoca ═══════════════════════ */

const CASOS: Caso[] = ["lunas", "tamanos", "alargados", "escala", "ruido"];
const RES = Object.fromEntries(CASOS.map((c) => [c, kmFalla(c)])) as Record<Caso, ReturnType<typeof kmFalla>>;
const ESCALA_STD = kmFalla("escala", true);
const RUIDO_K = [2, 3, 4, 5, 6].map((k) => kmFalla("ruido", false, k));
const SIL_RUIDO = silueta(FALLAS.ruido.pts, RES.ruido.lab, 3);
const SIL_ESCALA = silueta(FALLAS.escala.pts, RES.escala.lab, 2);

export function EscenaFallas() {
  return (
    <Scene
      id="km-falla"
      eyebrow="Dónde falla"
      title="Cuando K-Means ve grupos que no son"
      graphic={(step) => <FallaGraphic step={step} />}
      steps={[
        <>
          <h3>Formas que no son redondas</h3>
          <p>
            Para K-Means un grupo es todo lo que está más cerca de un centro que de otro. Eso dibuja zonas con bordes rectos
            y asume grupos más o menos redondos, <Term k="grupo-esferico">esféricos</Term>. Dos medialunas encastradas lo
            rompen: las corta por la mitad.
          </p>
          <p>
            <span className="ac-try">Probá: tocá «Ver grupos reales»</span>
            <br />
            Estos datos los generé yo, así que sé qué grupo es cada punto. K-Means coincide en el {pct(RES.lunas.acuerdo)}.
          </p>
        </>,
        <>
          <h3>Tamaños distintos</h3>
          <p>
            Un grupo grande y desparramado al lado de uno chico y apretado. El borde de K-Means queda a mitad de camino entre
            los centros, así que le roba al grupo grande todo un costado: coincide sólo en el {pct(RES.tamanos.acuerdo)}.
          </p>
          <p>
            <span className="ac-try">Probá: alterná «Ver grupos reales»</span>
            <br />
            Pariente de este problema: un solo <Term k="outlier">outlier</Term> arrastra a su centro, porque el promedio se
            deja tirar. <Term k="k-medoids">K-Medoids</Term> usa como centro un punto real del grupo y aguanta mejor.
          </p>
        </>,
        <>
          <h3>Grupos alargados</h3>
          <p>
            Dos franjas largas y paralelas. A K-Means le sale más barato cortar a lo ancho (izquierda y derecha) que seguir
            las franjas: coincide en el {pct(RES.alargados.acuerdo)}, lo mismo que tirar una moneda. Para grupos con forma
            de elipse vas a necesitar las <Term k="mezcla-gaussiana">mezclas gaussianas</Term>, la lección que sigue.
          </p>
          <p>
            <span className="ac-try">Probá: alterná «Ver grupos reales»</span>
          </p>
        </>,
        <>
          <h3>Columnas en unidades distintas</h3>
          <p>
            Clientes con su ingreso en miles de pesos y su edad en años. Los grupos reales son dos franjas de edad, pero el
            ingreso se mueve en cientos y la edad en decenas: la distancia la decide casi sólo el ingreso, y K-Means corta
            por ahí ({pct(RES.escala.acuerdo)}).
          </p>
          <p>
            <span className="ac-try">Probá: tocá «Estandarizar»</span>
            <br />
            Con cada columna llevada a media 0 y desvío 1 (<Term k="escalado">estandarizar</Term>), el acuerdo pasa al{" "}
            {pct(ESCALA_STD.acuerdo)}. Desafío: conseguilo.
          </p>
        </>,
        <>
          <h3>La objeción que ya tenías: ¿y si no hay grupos?</h3>
          <p>
            Puntos tirados al azar, parejos, sin ningún grupo. Le pedís k = 3 y K-Means te devuelve tres grupos prolijos,
            con sus centros y sus bordes. Siempre devuelve k grupos: nunca te dice «acá no hay nada».
          </p>
          <p>
            Peor: la silueta media da {fmt(SIL_RUIDO, 2)}, no muy lejos del {fmt(SIL_ESCALA, 2)} que daba el caso de las
            unidades, que estaba mal agrupado. <span className="ac-try">Probá: mové k</span> y fijate que cualquier k
            «funciona». Validar un agrupamiento es mirar los grupos y preguntarte si significan algo para tu problema.
          </p>
        </>,
      ]}
    />
  );
}

function FallaGraphic({ step }: { step: number }) {
  const caso = CASOS[Math.min(step, CASOS.length - 1)];
  const f = FALLAS[caso];
  const [real, setReal] = useState(false);
  const [std, setStd] = useState(false);
  const [kr, setKr] = useStepOverride(step, 3);
  const [done, mark] = useReto("escala-100");
  useStepReset(step, () => {
    setReal(false);
    setStd(false);
  });
  const ruidoFit = caso === "ruido" ? RUIDO_K[kr - 2] : null;
  const r = caso === "escala" && std ? ESCALA_STD : ruidoFit ?? RES[caso];
  useEffect(() => {
    if (step === 3 && std && !done) mark();
  }, [step, std, done, mark]);

  const lab = real ? f.pts.map((p) => p.g) : r.lab;
  const k = caso === "ruido" ? kr : f.k;

  return (
    <Frame
      readout={
        caso === "ruido" ? (
          <Readout label={`K-Means con k = ${k} sobre ruido puro`} value={`silueta ${fmt(silueta(f.pts, r.lab, k), 2)}`} sub="no hay ningún grupo de verdad" />
        ) : (
          <Readout
            label={real ? "Grupos con los que generé los datos" : "Coincide con los grupos reales"}
            value={real ? `${f.k} grupos` : pct(r.acuerdo)}
            sub={real ? "en datos tuyos no tenés esta respuesta" : "en datos tuyos no podrías medirlo"}
          />
        )
      }
      controls={
        <>
          {caso !== "ruido" && (
            <Btn active={real} onClick={() => setReal(!real)}>
              Ver grupos reales
            </Btn>
          )}
          {caso === "escala" && (
            <>
              <Btn active={std} onClick={() => setStd(!std)}>
                Estandarizar
              </Btn>
              <RetoBadge done={done}>100 % de acuerdo</RetoBadge>
            </>
          )}
          {caso === "ruido" && <Range label="k" value={kr} min={2} max={6} step={1} onChange={setKr} format={(v) => fmt(v, 0)} />}
        </>
      }
    >
      <Canvas label="Casos donde K-Means agrupa mal: medialunas, tamaños distintos, franjas alargadas, unidades distintas y ruido sin grupos">
        {(w, h) => {
          const s = caso === "escala" ? makeScale(w, h, f.x, f.y, MR) : escalaIgual(w, h, f.x, f.y, MR);
          const xt = caso === "escala" ? [0, 500, 1000, 1500] : ticksEn(f.x[0], f.x[1], s.x0, s.x1, 4);
          const yt = caso === "escala" ? [20, 40, 60] : ticksEn(f.y[0], f.y[1], s.y0, s.y1, 4);
          return (
            <>
              <Axes s={s} xt={xt} yt={yt} xl={f.xl} yl={f.yl} />
              <Puntos pts={f.pts} s={s} lab={lab} r={4.2} />
              <Layer on={!real}>
                {r.cs.map((c, j) => (
                  <Centro key={j} c={c} s={s} k={j} size={8} />
                ))}
              </Layer>
              {caso === "escala" && !std && !real && (
                <Etiqueta x={s.sx(900)} y={s.T + 2} anchor="middle" color="#565f6b" size={11.5}>
                  corta por ingreso
                </Etiqueta>
              )}
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}



/* ═══════════════════════ 7. Caso real: Iris ═══════════════════════ */

const FORMAS = ["circle", "square", "triangle"] as const;

function Marca({ x, y, forma, color, r = 4.6 }: { x: number; y: number; forma: (typeof FORMAS)[number]; color: string; r?: number }) {
  if (forma === "circle") return <circle cx={x} cy={y} r={r} fill={color} stroke="#fff" strokeWidth={1.2} />;
  if (forma === "square") return <rect x={x - r} y={y - r} width={2 * r} height={2 * r} fill={color} stroke="#fff" strokeWidth={1.2} />;
  const a = r * 1.25;
  return <polygon points={`${x},${y - a} ${x + a},${y + a * 0.8} ${x - a},${y + a * 0.8}`} fill={color} stroke="#fff" strokeWidth={1.2} />;
}

const I3 = IRIS_FITS[1];
const VERDAD = IRIS_PTS.map((p) => p.g);
const ACUERDO_3 = acuerdo(I3.c.lab, VERDAD, 3);
/** Para cada especie, cuántas flores caen en el grupo mayoritario de esa especie. */
const POR_ESPECIE = [0, 1, 2].map((sp) => {
  const cnt = [0, 0, 0];
  IRIS_PTS.forEach((p, i) => {
    if (p.g === sp) cnt[I3.c.lab[i]]++;
  });
  return Math.max(...cnt);
});

export function EscenaIris() {
  return (
    <Scene
      id="km-iris"
      eyebrow="Caso real · Iris"
      title="150 flores y una respuesta escondida"
      graphic={(step) => <IrisGraphic step={step} />}
      steps={[
        <>
          <p>
            El <Term k="iris">dataset Iris</Term> es real: 150 flores de tres especies medidas por el botánico Edgar Anderson, que
            Ronald Fisher usó en un artículo de <span className="ac-k">1936</span>. Ya no es ilustrativo: viene con sklearn
            (<code>load_iris</code>). Usamos dos de sus cuatro columnas: el largo y el ancho del pétalo.
          </p>
          <p>
            Hagamos de cuenta que no sabemos la especie de ninguna: puntos grises. Es la situación de siempre en el
            aprendizaje no supervisado.
          </p>
        </>,
        <>
          <p>
            K-Means con k = 3, la mejor de 10 corridas con k-means++. Aparecen un grupo chico abajo a la izquierda, bien
            separado, y dos más grandes que se tocan.
          </p>
          <p>
            <span className="ac-try">Probá: mové k</span>
            <br />
            Mirá cómo cambia la <Term k="silueta">silueta</Term> media arriba.
          </p>
        </>,
        <>
          <p>
            Ahora sacamos la respuesta del cajón: la forma de cada punto es su especie real (círculo setosa, cuadrado
            versicolor, triángulo virginica) y el color, el grupo de K-Means.
          </p>
          <p>
            <span className="ac-try">Probá: tocá «Mostrar especies»</span>
            <br />
            Con k = 3 coinciden {Math.round(ACUERDO_3 * 150)} de 150 flores ({pct(ACUERDO_3)}): las 50 setosa, {POR_ESPECIE[1]}{" "}
            versicolor y {POR_ESPECIE[2]} virginica. Los errores están todos en la frontera entre las dos últimas.
          </p>
        </>,
        <>
          <p>
            Y la sorpresa: la silueta media prefiere k = 2 ({fmt(IRIS_FITS[0].sil, 2)}) antes que k = 3 ({fmt(I3.sil, 2)}).
            Geométricamente tiene razón: versicolor y virginica forman casi una sola nube. La botánica dice tres.
          </p>
          <p>
            Esa es la lección del aprendizaje no supervisado: los números te dicen qué tan nítidos son los grupos, y vos
            decidís si esos grupos significan algo. Acá pudimos comparar con las especies porque alguien las anotó. En tus
            datos, el chequeo es mostrarle los grupos a alguien que conozca el negocio.
          </p>
        </>,
      ]}
    />
  );
}

function IrisGraphic({ step }: { step: number }) {
  const [k, setK] = useStepOverride(step, 3);
  const [esp, setEsp] = useStepOverride(step, step === 3);
  const fit = IRIS_FITS.find((f) => f.k === k) ?? I3;
  const pint = step >= 1;
  return (
    <Frame
      readout={
        step === 0 ? (
          <Readout label="Flores de Iris" value="150" sub="la especie, escondida" />
        ) : esp && k === 3 ? (
          <Readout label="Coinciden con la especie" value={`${Math.round(ACUERDO_3 * 150)} de 150`} sub={ESPECIES.map((e, i) => `${e} ${i === 0 ? 50 : POR_ESPECIE[i]}`).join(" · ")} />
        ) : (
          <Readout label={`K-Means con k = ${k}`} value={`silueta ${fmt(fit.sil, 2)}`} sub={`inercia ${fmt(fit.c.J, 1)}`} />
        )
      }
      controls={
        step >= 1 ? (
          <>
            <Range label="k" value={k} min={2} max={6} step={1} onChange={setK} format={(v) => fmt(v, 0)} />
            {step >= 2 && (
              <Btn active={esp} onClick={() => setEsp(!esp)}>
                Mostrar especies
              </Btn>
            )}
          </>
        ) : undefined
      }
    >
      <Canvas label="Flores de Iris según largo y ancho del pétalo, agrupadas por K-Means">
        {(w, h) => {
          const s = escalaIgual(w, h, IRIS_X, IRIS_Y, MR);
          return (
            <>
              <Axes s={s} xt={ticksEn(1, 7, s.x0, s.x1, 6)} yt={ticksEn(0, 2.5, s.y0, s.y1, 5)} yf={(t) => fmt(t, 1)} xl="Largo del pétalo (cm)" yl="Ancho del pétalo (cm)" />
              {esp ? (
                <g>
                  {IRIS_PTS.map((p, i) => (
                    <Marca key={i} x={s.sx(p.x)} y={s.sy(p.y)} forma={FORMAS[p.g]} color={pint ? GRUPO[fit.c.lab[i]] : SIN} />
                  ))}
                </g>
              ) : (
                <Puntos pts={IRIS_PTS} s={s} lab={pint ? fit.c.lab : undefined} r={4.2} />
              )}
              <Layer on={pint}>
                {fit.c.cs.map((c, j) => (
                  <Centro key={j} c={c} s={s} k={j} size={7} />
                ))}
              </Layer>
              {esp && (
                <>
                  <Etiqueta x={s.sx(1.5)} y={s.sy(0.75)} anchor="middle">
                    setosa
                  </Etiqueta>
                  <Etiqueta x={s.sx(3.9)} y={s.sy(1.75)} anchor="middle">
                    versicolor
                  </Etiqueta>
                  <Etiqueta x={s.sx(6.1)} y={s.sy(2.65)} anchor="middle">
                    virginica
                  </Etiqueta>
                </>
              )}
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}
