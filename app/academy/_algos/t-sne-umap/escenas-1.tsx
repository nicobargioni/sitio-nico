"use client";

/** Apertura (los dígitos se ordenan solos), la historia SNE → t-SNE y la teoría de la perplejidad. */

import { useEffect, useState } from "react";
import {
  Btn,
  Canvas,
  CORAL,
  CYAN,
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
} from "@/app/academy/_kit";
import { CLAVE_TSNE_DIG, MapaDigitos, PCA_DIG, crearTsneDigitos } from "./datos";
import { dist2, filaP } from "./math";
import { Visor, useCorrida } from "./vivo";

/* ═══════════════════════ 1. Apertura: 600 dibujos se ordenan solos ═══════════════════════ */

export function EscenaApertura() {
  return (
    <Scene
      id="tsne-apertura"
      eyebrow="Empecemos por vos"
      title="Un mapa de 600 dibujos"
      graphic={(step) => <AperturaGraphic step={step} />}
      steps={[
        <>
          <p>
            Tenés 600 dígitos escritos a mano, cada uno una imagen de 8 × 8 píxeles: 64 números por dibujo, o sea 64 <Term k="dimension">dimensiones</Term>. Querés un
            mapa donde los parecidos queden juntos, para ver qué grupos hay y cuáles se confunden.
          </p>
          <p>
            Éste es el mejor mapa de <Term k="pca">PCA</Term>: la sombra más larga. Cada dibujo aparece con su número
            y su color, que el método no vio. Los grupos se pisan.
          </p>
        </>,
        <>
          <p>
            Ahora otra idea: olvidate de conservar las distancias y cuidá sólo quién es <Term k="vecino">vecino</Term>{" "}
            de quién.
          </p>
          <p>
            <span className="ac-try">Probá: tocá «Ordenar por vecinos»</span>
            <br />
            Es t-SNE corriendo de verdad en tu navegador, arrancando desde el mapa de PCA.
          </p>
        </>,
        <>
          <p>
            Diez islas, casi una por número. Nadie le dijo a t-SNE qué número era cada dibujo (no usó la <Term k="etiqueta">etiqueta</Term>): sólo miró qué imágenes
            se parecen píxel a píxel.
          </p>
          <p>
            Fijate en los que quedaron en la isla equivocada: son los dibujos ambiguos, un 1 con pinta de 7 o un 9 que
            parece 3.
          </p>
        </>,
        <>
          <p>
            Este mapa es muy convincente, y por eso mismo es peligroso. Algunas cosas que parece decir no las dice.
          </p>
          <p>
            t-SNE y UMAP son métodos de <Term k="reduccion-de-dimensionalidad">reducción de dimensionalidad</Term>{" "}
            <Term k="no-supervisado">no supervisados</Term>. Esta lección te muestra cómo lo arma t-SNE, cómo lo hace UMAP, qué podés leer y qué no, y cuándo te
            conviene cada uno.
          </p>
        </>,
      ]}
    />
  );
}

function AperturaGraphic({ step }: { step: number }) {
  const { ref, est, correr, pausar, reiniciar } = useCorrida({ clave: CLAVE_TSNE_DIG, crear: crearTsneDigitos, maxIter: 1000, porCuadro: 5 });
  const empezo = est.iter > 0;
  const Y = step === 0 || !empezo || !est.Y.length ? PCA_DIG : est.Y;
  const terminado = est.iter >= 1000;
  useEffect(() => {
    if (step >= 2 && !empezo) correr();
  }, [step, empezo, correr]);

  return (
    <Frame
      readout={
        step === 0 || !empezo ? (
          <Readout label="Mapa de PCA" value="2 de 64 dimensiones" sub="los colores son la etiqueta real" />
        ) : (
          <Readout label={terminado ? "t-SNE terminado" : "t-SNE ordenando"} value={`iteración ${est.iter}`} sub={est.kl !== null ? `desacuerdo con los datos (KL): ${fmt(est.kl, 2)}` : "midiendo…"} />
        )
      }
      controls={
        step >= 1 ? (
          <>
            {!est.corriendo && !terminado && (
              <Btn solid onClick={correr}>
                {empezo ? "Seguir" : "Ordenar por vecinos"}
              </Btn>
            )}
            {est.corriendo && <Btn onClick={pausar}>Pausar</Btn>}
            {terminado && <Btn onClick={reiniciar}>Volver a empezar</Btn>}
          </>
        ) : undefined
      }
    >
      <Visor vref={ref}>
        <Canvas label="Mapa de 600 dígitos escritos a mano, primero con PCA y después ordenado por t-SNE">
          {(w, h) => <MapaDigitos Y={Y} w={w} h={h} top={MR.T} />}
        </Canvas>
      </Visor>
    </Frame>
  );
}

/* ═══════════════════════ 2. Historia: SNE (2002) y t-SNE (2008) ═══════════════════════ */

const campana = (d: number) => Math.exp(-d * d);
const studentT = (d: number) => 1 / (1 + d * d);

export function EscenaHistoria() {
  return (
    <Scene
      id="tsne-historia"
      eyebrow="De dónde sale · 2002 y 2008"
      title="El problema de que no entran todos"
      graphic={(step) => <HistoriaGraphic step={step} />}
      steps={[
        <>
          <span className="ac-year">2002</span>
          <p>
            Geoffrey Hinton y Sam Roweis presentaron el <strong>Stochastic Neighbor Embedding</strong> (SNE). La idea:
            convertir <Term k="distancia">distancias</Term> en <Term k="probabilidad">probabilidades</Term> de ser vecinos, con una{" "}
            <Term k="distribucion-normal">campana</Term>. Cerca, probabilidad alta; lejos,
            casi cero.
          </p>
          <p>
            Después buscaban un mapa 2D donde esas probabilidades, medidas con la misma campana cian, se parecieran a
            las de los datos.
          </p>
        </>,
        <>
          <p>
            Choca con un problema de espacio. En 10 dimensiones podés tener 11 puntos todos a la misma distancia entre
            sí; en un plano, sólo 3. Los «medio lejanos» no entran en el mapa a la distancia que les corresponde.
          </p>
          <p>
            Con la campana, un parecido moderado obliga a dejarlos bastante cerca: todo termina amontonado en el
            centro. Se lo conoce como <Term k="problema-de-amontonamiento">problema de amontonamiento</Term>.
          </p>
        </>,
        <>
          <span className="ac-year">Noviembre de 2008</span>
          <p>
            Laurens van der Maaten y Hinton publicaron t-SNE en el <em>Journal of Machine Learning Research</em>. El
            cambio clave: en el mapa, una <Term k="t-de-student">t de Student</Term> (la curva{" "}
            <span className="ac-k">coral</span>), que cae mucho más despacio.
          </p>
          <p>
            <span className="ac-try">Probá: mové el parecido</span>
            <br />
            Para un mismo parecido, mirá a qué distancia en el mapa lo pone cada curva.
          </p>
        </>,
        <>
          <p>
            Con la cola larga de la t, los medio lejanos se pueden ir bastante más lejos sin que cueste caro. Se hace
            lugar, y aparecen los huecos entre grupos que viste en la apertura.
          </p>
          <p>
            El artículo de 2008 lo mostró con 6000 dígitos de MNIST, un conjunto famoso de 70 000 dígitos a mano: las
            islas por número salieron mucho más separadas que con los métodos de entonces.
          </p>
        </>,
      ]}
    />
  );
}

function HistoriaGraphic({ step }: { step: number }) {
  const [sim, setSim] = useState(0.25);
  const dG = Math.sqrt(-Math.log(sim));
  const dT = Math.sqrt(1 / sim - 1);
  const verT = step >= 2;

  return (
    <Frame
      readout={
        verT ? (
          <Readout label={`Parecido ${fmt(sim, 2)}: distancia en el mapa`} value={`${fmt(dG, 2)} → ${fmt(dT, 2)}`} sub={`campana → t de Student (×${fmt(dT / dG, 1)})`} />
        ) : (
          <Readout label="Similitud según la distancia" value="campana" sub="exp(−d²)" />
        )
      }
      controls={verT ? <Range label="Parecido" value={sim} min={0.02} max={0.9} step={0.01} onChange={setSim} format={(v) => fmt(v, 2)} /> : undefined}
    >
      <Canvas label="Similitud según la distancia con una campana y con una t de Student">
        {(w, h) => {
          const s = makeScale(w, h, [0, 5], [0, 1.05], MR);
          const curva = (f: (d: number) => number) =>
            Array.from({ length: 101 }, (_, i) => {
              const d = (i / 100) * 5;
              return `${s.sx(d)},${s.sy(f(d))}`;
            }).join(" ");
          return (
            <>
              <g className="ac-ax" aria-hidden>
                {[0, 0.25, 0.5, 0.75, 1].map((t) => (
                  <g key={t}>
                    <line x1={s.L} x2={w - s.R} y1={s.sy(t)} y2={s.sy(t)} stroke="rgba(10,10,15,.08)" />
                    <text x={s.L - 7} y={s.sy(t) + 4} textAnchor="end">
                      {fmt(t, 2)}
                    </text>
                  </g>
                ))}
                {[0, 1, 2, 3, 4, 5].map((t) => (
                  <text key={t} x={s.sx(t)} y={h - s.B + 17} textAnchor="middle">
                    {t}
                  </text>
                ))}
                <text className="ac-axl" x={s.L + (w - s.L - s.R) / 2} y={h - 6} textAnchor="middle">
                  Distancia en el mapa
                </text>
                <text className="ac-axl" x={13} y={(s.T + h - s.B) / 2} textAnchor="middle" transform={`rotate(-90 13 ${(s.T + h - s.B) / 2})`}>
                  Similitud
                </text>
              </g>
              <polyline points={curva(campana)} fill="none" stroke={CYAN} strokeWidth={2.6} />
              <text x={s.sx(0.95) - 10} y={s.sy(campana(0.95)) + 4} textAnchor="end" fontSize={12.5} fontWeight={700} fill={CYAN}>
                campana
              </text>
              <Layer on={step === 1}>
                <rect x={s.sx(0)} y={s.T} width={s.sx(1.2) - s.sx(0)} height={h - s.T - s.B} fill="rgba(240,82,31,.08)" />
                <text x={s.sx(0.6)} y={s.sy(0.08)} textAnchor="middle" fontSize={12} fill={CORAL} fontWeight={600}>
                  todos acá
                </text>
              </Layer>
              <Layer on={verT}>
                <polyline points={curva(studentT)} fill="none" stroke={CORAL} strokeWidth={2.6} />
                <text x={s.sx(3)} y={s.sy(studentT(3)) - 8} fontSize={12.5} fontWeight={700} fill={CORAL}>
                  t de Student
                </text>
                <line x1={s.L} x2={s.sx(Math.min(dT, 5))} y1={s.sy(sim)} y2={s.sy(sim)} stroke="#0a0a0a" strokeDasharray="4 4" />
                <circle cx={s.sx(dG)} cy={s.sy(sim)} r={6} fill={CYAN} stroke="#fff" strokeWidth={2} />
                {dT <= 5 && <circle cx={s.sx(dT)} cy={s.sy(sim)} r={6} fill={CORAL} stroke="#fff" strokeWidth={2} />}
              </Layer>
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}

/* ═══════════════════════ 3. Teoría: vecinos como probabilidades y perplejidad ═══════════════════════ */

const BASE: [number, number][] = [
  [-2.6, 0.2],
  [-2.0, 0.9],
  [-1.6, -0.3],
  [-2.3, -0.8],
  [-1.2, 0.5],
  [-2.9, -0.2],
  [1.6, 0.6],
  [2.1, 1.1],
  [2.5, 0.2],
  [1.9, -0.4],
  [2.8, 0.8],
  [0.3, -1.6],
  [0.1, 1.9],
  [3.4, -1.3],
];

export function EscenaTeoria() {
  return (
    <Scene
      id="tsne-teoria"
      eyebrow="La cuenta"
      title="A cuántos vecinos escucha cada punto"
      graphic={(step) => <TeoriaGraphic step={step} />}
      steps={[
        <>
          <p>
            Para cada punto i, t-SNE reparte una probabilidad entre todos los demás: cuánto «elegiría» a j como vecino.
            Usa una campana centrada en i, con un ancho σᵢ propio:
          </p>
          <p className="ac-eq">p(j|i) = exp(−‖xᵢ − xⱼ‖² / 2σᵢ²) / Σₖ exp(−‖xᵢ − xₖ‖² / 2σᵢ²)</p>
          <p>
            <span className="ac-try">Probá: arrastrá el punto cian</span>
            <br />
            El grosor de cada línea es su probabilidad.
          </p>
        </>,
        <>
          <p>
            ¿Qué ancho usar? Vos elegís la <Term k="perplejidad">perplejidad</Term>, más o menos a cuántos vecinos
            escucha cada punto, y t-SNE busca el σᵢ que la cumple:
          </p>
          <p className="ac-eq">perplejidad = 2^H, con H = −Σ p(j|i) log₂ p(j|i)</p>
          <p>
            <span className="ac-try">Probá: mové la perplejidad</span> y meté el punto en un grupo apretado: el
            círculo se achica solo, porque ahí los vecinos están más cerca.
          </p>
        </>,
        <>
          <p>
            En el mapa, t-SNE mide lo mismo con la t de Student: q_ij. Y mueve los puntos del mapa para que las q se
            parezcan a las p, minimizando la <Term k="divergencia-kl">divergencia de Kullback-Leibler</Term>:
          </p>
          <p className="ac-eq">C = Σ p_ij · log(p_ij / q_ij)</p>
          <p>
            Esta cuenta castiga distinto según el error. Separar dos vecinos (p alto, q bajo) cuesta muchísimo; juntar dos lejanos (p
            bajo, q alto) cuesta casi nada.
          </p>
        </>,
        <>
          <p>
            De ahí sale la regla para leer cualquier mapa de t-SNE: <strong>los vecinos son confiables y las
            distancias grandes no</strong>. El método las sacrificó a propósito.
          </p>
          <p>
            Para mover los puntos usa <Term k="descenso-de-gradiente">descenso de gradiente</Term>: cada par tira
            (si en el mapa están más lejos de lo que deberían) o empuja (si están demasiado cerca).
          </p>
        </>,
      ]}
    />
  );
}

function TeoriaGraphic({ step }: { step: number }) {
  const [foco, setFoco] = useState<[number, number]>([-0.6, 0.1]);
  const [perp, setPerp] = useState(4);
  const [done, mark] = useReto("perplejidad");
  const pts = [foco, ...BASE];
  const n = pts.length;
  const D = dist2(pts);
  const fila = new Float64Array(n);
  const beta = filaP(D, n, 0, perp, fila);
  const sigma = Math.sqrt(1 / (2 * beta));
  const pmax = Math.max(...Array.from(fila));
  const enGrupo = sigma < 0.6;
  useEffect(() => {
    if (step === 1 && enGrupo && perp >= 4 && !done) mark();
  });

  return (
    <Frame
      readout={
        <Readout
          label={`Perplejidad ${fmt(perp, 1)}`}
          value={`σ = ${fmt(sigma, 2)}`}
          sub={`el vecino más probable: ${fmt(pmax * 100, 0)} %`}
        />
      }
      controls={
        step >= 1 ? (
          <>
            <Range label="Perplejidad" value={perp} min={1.5} max={12} step={0.5} onChange={setPerp} format={(v) => fmt(v, 1)} />
            {step === 1 && <RetoBadge done={done}>σ menor que 0,6 con perplejidad 4 o más</RetoBadge>}
          </>
        ) : undefined
      }
    >
      <Canvas label="Puntos con las probabilidades de vecino de un punto elegido">
        {(w, h) => {
          const pw = w - 32;
          const ph = h - MR.T - 16;
          const u = Math.min(pw / 8, ph / 5);
          const s = makeScale(w, h, [-pw / u / 2, pw / u / 2], [-ph / u / 2, ph / u / 2], { L: 16, R: 16, T: MR.T, B: 16 });
          const fx = s.sx(foco[0]);
          const fy = s.sy(foco[1]);
          return (
            <>
              <circle cx={fx} cy={fy} r={sigma * u} fill="rgba(8,145,178,.08)" stroke={CYAN} strokeDasharray="4 4" />
              <circle cx={fx} cy={fy} r={2 * sigma * u} fill="none" stroke={CYAN} strokeDasharray="2 6" opacity={0.5} />
              {BASE.map((p, k) => {
                const pj = fila[k + 1];
                return <line key={k} x1={fx} y1={fy} x2={s.sx(p[0])} y2={s.sy(p[1])} stroke={CORAL} strokeWidth={0.6 + 9 * pj} opacity={0.25 + 0.75 * Math.min(1, pj / pmax)} />;
              })}
              {BASE.map((p, k) => {
                const pj = fila[k + 1];
                return (
                  <g key={k}>
                    <circle cx={s.sx(p[0])} cy={s.sy(p[1])} r={5 + 10 * Math.sqrt(pj)} fill="#0a0a0a" stroke="#fff" strokeWidth={1.5} />
                    {pj > 0.06 && (
                      <text x={s.sx(p[0])} y={s.sy(p[1]) - 10 - 10 * Math.sqrt(pj)} textAnchor="middle" fontSize={11.5} fontWeight={600} fill="#0a0a0a">
                        {fmt(pj * 100, 0)} %
                      </text>
                    )}
                  </g>
                );
              })}
              <Handle
                cx={fx}
                cy={fy}
                color={CYAN}
                fill={CYAN}
                pulse
                label="Punto elegido"
                onDrag={(px, py) => setFoco([clamp(s.ix(px), s.x0 + 0.3, s.x1 - 0.3), clamp(s.iy(py), s.y0 + 0.3, s.y1 - 0.3)])}
              />
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}
