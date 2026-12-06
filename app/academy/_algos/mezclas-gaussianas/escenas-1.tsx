"use client";

import { useEffect, useState } from "react";
import {
  Axes,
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
  rng,
  useReto,
  useStepOverride,
} from "@/app/academy/_kit";
import { COLORES, Elipse, Etiqueta, Puntos, colorMezcla, escalaIgual, pct, ticksEn } from "./comun";
import { CANGREJOS, CRAB, CRAB_BINS, CRAB_EM, CRAB_HIST, CRAB_X, TIENDA, TIENDA_FIT, covDe, desajuste, eStep, npdf, pdf, resp, type G, type Pt } from "./math";

const [C0, C1] = COLORES;

/* ═══════════════════════ 1. ¿De qué grupo es esta compra? ═══════════════════════ */

const T_X: [number, number] = [8, 24];
const T_Y: [number, number] = [0, 56];
const T_R = eStep(TIENDA_FIT.mix, TIENDA);
const hora = (v: number) => `${fmt(v, 0)} h`;

export function EscenaVos() {
  return (
    <Scene
      id="gmm-vos"
      eyebrow="Empecemos por vos"
      title="¿De qué grupo es esta compra?"
      graphic={(step) => <VosGraphic step={step} />}
      steps={[
        <>
          <p>
            Tenés una tienda online. Cada punto es una compra del último mes: más a la derecha, más tarde en el día; más
            arriba, más plata. (Son datos ilustrativos.)
          </p>
          <p>
            Fijate qué falta: nadie anotó qué tipo de cliente hizo cada compra. Los puntos no traen{" "}
            <Term k="etiqueta">etiqueta</Term>, así que no hay una respuesta correcta contra la cual comparar.
          </p>
        </>,
        <>
          <p>
            Igual, a ojo ves dos nubes: compras chicas cerca del mediodía y compras grandes a la noche. Buscar esos grupos
            sin que nadie te los dé es <Term k="no-supervisado">aprendizaje no supervisado</Term>.
          </p>
          <p>
            Las elipses son una <Term k="mezcla-gaussiana">mezcla gaussiana</Term> ajustada a estos puntos: el modelo
            supone que cada grupo es una campana y busca dónde está, qué forma tiene y cuánto pesa.
          </p>
        </>,
        <>
          <p>
            <span className="ac-try">Probá: arrastrá la compra del borde negro</span>
            <br />
            Arriba ves con qué <Term k="probabilidad">probabilidad</Term> viene de cada grupo. Cerca de las 17 h la respuesta
            ya no es «de uno o de otro»: queda alrededor de 60 % mediodía y 40 % noche.
          </p>
          <p>
            Eso es la <Term k="pertenencia-blanda">pertenencia blanda</Term>, y es lo que distingue a esta lección. Cada
            punto toma un color mezclado según sus probabilidades.
          </p>
        </>,
        <>
          <p>
            Si ya viste <Term k="k-means">K-Means</Term>, la diferencia salta: K-Means le pone a la compra de las 17 h un
            solo grupo, con la misma seguridad que a una de las 13 h. La mezcla te avisa cuándo duda.
          </p>
          <p>
            Y queda la pregunta incómoda de todo agrupamiento: si los datos no traen la respuesta, ¿cómo sabés que los
            grupos están bien? Esta lección te da tres herramientas: cuánto explica el modelo los datos, un puntaje para
            elegir cuántos grupos, y mirar dónde duda.
          </p>
        </>,
      ]}
    />
  );
}

function VosGraphic({ step }: { step: number }) {
  const [p, setP] = useState<[number, number]>([17, 22]);
  const r = resp(TIENDA_FIT.mix, p[0], p[1]);
  const pinta = step >= 2;
  return (
    <Frame
      readout={
        step < 2 ? (
          <Readout label="Compras del último mes" value={`${TIENDA.length}`} sub={step === 0 ? "sin etiqueta: nadie dijo de qué grupo son" : "dos campanas ajustadas"} />
        ) : (
          <Readout
            label={`Compra de las ${fmt(p[0], 1)} h por $${fmt(p[1], 0)} mil`}
            value={`${pct(r[0])} · ${pct(r[1])}`}
            sub={step === 3 ? `K-Means diría: 100 % ${r[0] >= 0.5 ? "mediodía" : "noche"}` : "mediodía · noche"}
          />
        )
      }
    >
      <Canvas label="Compras de una tienda según la hora y el monto, con dos campanas que las agrupan y una compra nueva arrastrable">
        {(w, h) => {
          const s = makeScale(w, h, T_X, T_Y, MR);
          return (
            <>
              <Axes s={s} xt={[8, 12, 16, 20, 24]} yt={[0, 10, 20, 30, 40, 50]} xf={hora} xl="Hora de la compra" yl="Monto (miles de $)" />
              <Layer on={step >= 1}>
                {TIENDA_FIT.mix.g.map((g, k) => (
                  <g key={k}>
                    <Elipse g={g} s={s} ns={1} color={COLORES[k]} width={1.5} dash="4 4" />
                    <Elipse g={g} s={s} ns={2} color={COLORES[k]} fill={COLORES[k]} />
                  </g>
                ))}
                <Etiqueta x={s.sx(11)} y={s.sy(32)} color={C0} anchor="middle">
                  mediodía
                </Etiqueta>
                <Etiqueta x={s.sx(20.5)} y={s.sy(53)} color={C1} anchor="middle">
                  noche
                </Etiqueta>
              </Layer>
              <Puntos pts={TIENDA} s={s} R={pinta ? T_R : undefined} />
              <Layer on={step >= 2} interactive={step >= 2}>
                <Handle
                  cx={s.sx(p[0])}
                  cy={s.sy(p[1])}
                  r={9}
                  fill={colorMezcla(r)}
                  color="#0a0a0a"
                  pulse={step === 2}
                  label="Compra nueva"
                  onDrag={(px, py) => setP([clamp(s.ix(px), 8.5, 23.5), clamp(s.iy(py), 1, 54)])}
                />
              </Layer>
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}

/* ═══════════════════════ 2. Pearson y los cangrejos ═══════════════════════ */

const A = CANGREJOS.a;
const SB = CANGREJOS.b.s;
const BW = (CRAB_X[1] - CRAB_X[0]) / CRAB_BINS;
const C_MEAN = CRAB.reduce((s, v) => s + v, 0) / CRAB.length;
const C_SD = Math.sqrt(CRAB.reduce((s, v) => s + (v - C_MEAN) ** 2, 0) / CRAB.length);
const D_UNA = desajuste(1, C_MEAN, C_SD, 0.6, 0.01) / 2;
const D_EM = desajuste(CRAB_EM.wa, CRAB_EM.ma, CRAB_EM.sa, CRAB_EM.mb, CRAB_EM.sb) / 2;
const META = 0.08;

export function EscenaPearson() {
  return (
    <Scene
      id="gmm-pearson"
      eyebrow="De dónde sale · 1894"
      title="Unos cangrejos con dos jorobas"
      graphic={(step) => <PearsonGraphic step={step} />}
      steps={[
        <>
          <span className="ac-year">1892</span>
          <p>
            El zoólogo Walter Weldon y su esposa midieron 1000 cangrejos de la bahía de Nápoles. Una de las medidas, el
            ancho de la frente dividido el largo del caparazón, no daba la <Term k="distribucion-normal">campana</Term> de
            siempre.
          </p>
          <p>
            Las barras son un <Term k="histograma">histograma</Term> con esa forma (los datos son ilustrativos). La curva
            gris es la mejor campana única: le sobra en el medio y le falta en los costados. Un {pct(D_UNA)} del área no
            coincide.
          </p>
        </>,
        <>
          <span className="ac-year">1894</span>
          <p>
            Karl Pearson propuso otra lectura: quizás ahí había dos poblaciones mezcladas, cada una con su campana. La
            curva negra es la suma de dos campanas: la <span className="ac-c">cian</span> y la{" "}
            <span className="ac-k">coral</span>.
          </p>
          <p>
            <span className="ac-try">Probá: mové la media de B y el peso de A</span>
            <br />
            Desafío: que menos del {pct(META)} del área quede sin coincidir.
          </p>
        </>,
        <>
          <p>
            Pearson no tenía computadora. Usó el <Term k="metodo-de-momentos">método de momentos</Term>: buscó las dos
            campanas cuyos primeros cinco momentos (el promedio, la dispersión, la asimetría y dos más) coincidieran con los
            de los datos, y terminó resolviendo a mano
            una ecuación de grado 9.
          </p>
          <p>
            La curva negra ahora es la que encuentra en milisegundos el algoritmo que vas a ver en esta lección: deja
            {" "}
            {pct(D_EM, 1)} del área sin coincidir. La distribución tiene dos jorobas: es <Term k="bimodal">bimodal</Term>.
          </p>
        </>,
        <>
          <span className="ac-year">1977</span>
          <p>
            Arthur Dempster, Nan Laird y Donald Rubin publicaron en el <em>Journal of the Royal Statistical Society</em> la
            forma general del algoritmo y le pusieron nombre: <Term k="em">EM</Term>. Es el que usa sklearn.
          </p>
          <p>
            Un aviso que vale desde Pearson: que una mezcla de dos campanas calce bien no prueba que haya dos especies. El
            modelo describe la forma de los datos; la explicación la tenés que buscar afuera.
          </p>
        </>,
      ]}
    />
  );
}

function PearsonGraphic({ step }: { step: number }) {
  const [mb, setMb] = useState(0.645);
  const [wa, setWa] = useState(0.5);
  const [done, mark] = useReto("calce-pearson");
  const usarEm = step === 2;
  const P = usarEm ? { wa: CRAB_EM.wa, ma: CRAB_EM.ma, sa: CRAB_EM.sa, mb: CRAB_EM.mb, sb: CRAB_EM.sb } : { wa, ma: A.m, sa: A.s, mb, sb: SB };
  const d = desajuste(P.wa, P.ma, P.sa, P.mb, P.sb) / 2;
  useEffect(() => {
    if (step === 1 && d < META && !done) mark();
  }, [step, d, done, mark]);

  const curva = (f: (x: number) => number, s: ReturnType<typeof makeScale>) => {
    const n = 120;
    return Array.from({ length: n + 1 }, (_, i) => {
      const x = CRAB_X[0] + ((CRAB_X[1] - CRAB_X[0]) * i) / n;
      return `${i ? "L" : "M"}${s.sx(x).toFixed(1)},${s.sy(f(x)).toFixed(1)}`;
    }).join("");
  };

  return (
    <Frame
      readout={
        step === 0 ? (
          <Readout label="Una sola campana" value={`${pct(D_UNA)} no coincide`} sub="1000 cangrejos (ilustrativo)" />
        ) : (
          <Readout
            label={usarEm ? "Dos campanas ajustadas con EM" : "Tu mezcla de dos campanas"}
            value={`${pct(d, 1)} no coincide`}
            sub={`peso A ${fmt(P.wa, 2)} · media B ${fmt(P.mb, 3)}`}
          />
        )
      }
      controls={
        step === 1 || step === 3 ? (
          <>
            <Range label="Media de B" value={mb} min={0.63} max={0.68} step={0.001} onChange={setMb} format={(v) => fmt(v, 3)} />
            <Range label="Peso de A" value={wa} min={0.1} max={0.9} step={0.01} onChange={setWa} format={(v) => fmt(v, 2)} />
            {step === 1 && <RetoBadge done={done}>menos de {pct(META)}</RetoBadge>}
          </>
        ) : undefined
      }
    >
      <Canvas label="Histograma de la relación frente sobre largo de 1000 cangrejos, con una campana única y una mezcla de dos campanas">
        {(w, h) => {
          const s = makeScale(w, h, CRAB_X, [0, 30], MR);
          return (
            <>
              <Axes s={s} xt={[0.58, 0.61, 0.64, 0.67, 0.7].filter((t) => t <= CRAB_X[1])} yt={[0, 10, 20, 30]} xf={(v) => fmt(v, 2)} xl="Ancho de la frente ÷ largo del caparazón" yl="Densidad" />
              {CRAB_HIST.map((v, i) => (
                <rect key={i} x={s.sx(CRAB_X[0] + i * BW) + 0.5} y={s.sy(v)} width={Math.max(1, s.sx(BW) - s.sx(0) - 1)} height={s.sy(0) - s.sy(v)} fill="#d6dbe1" />
              ))}
              <Layer on={step === 0}>
                <path d={curva((x) => npdf(x, C_MEAN, C_SD), s)} fill="none" stroke="#6b7280" strokeWidth={2.4} strokeDasharray="6 4" />
              </Layer>
              <Layer on={step >= 1}>
                <path d={curva((x) => P.wa * npdf(x, P.ma, P.sa), s)} fill="none" stroke={C0} strokeWidth={2} />
                <path d={curva((x) => (1 - P.wa) * npdf(x, P.mb, P.sb), s)} fill="none" stroke={C1} strokeWidth={2} />
                <path d={curva((x) => P.wa * npdf(x, P.ma, P.sa) + (1 - P.wa) * npdf(x, P.mb, P.sb), s)} fill="none" stroke="#0a0a0a" strokeWidth={2.6} />
                <Etiqueta x={s.sx(P.ma) - 8} y={s.sy(P.wa * npdf(P.ma, P.ma, P.sa)) - 8} color={C0} anchor="end">
                  A
                </Etiqueta>
                <Etiqueta x={s.sx(P.mb) + 8} y={s.sy((1 - P.wa) * npdf(P.mb, P.mb, P.sb)) - 8} color={C1}>
                  B
                </Etiqueta>
              </Layer>
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}

/* ═══════════════════════ 3. Una campana en dos dimensiones ═══════════════════════ */

const Z = (() => {
  const r = rng(321);
  return Array.from({ length: 90 }, () => [r.gauss(), r.gauss()] as [number, number]);
})();
const MU1: [number, number] = [-1.1, 0.5];
const G2: G = { mx: 1.7, my: -0.9, ...covDe(0.75, 0.45, -0.5) };
const D2: [number, number] = [-4.2, 4.2];

export function EscenaCampana() {
  return (
    <Scene
      id="gmm-campana"
      eyebrow="La idea"
      title="Cada grupo es una montaña vista desde arriba"
      graphic={(step) => <CampanaGraphic step={step} />}
      steps={[
        <>
          <p>
            Una campana en dos dimensiones es una montaña. Vista desde arriba, las curvas de igual altura son elipses. Se
            llama <Term k="gaussiana">gaussiana</Term> y la definen dos cosas: su centro, la <Term k="media">media</Term>, y
            su forma, la <Term k="covarianza">covarianza</Term>.
          </p>
          <p>
            <span className="ac-try">Probá: estirá y girá la campana</span>
            <br />
            Los puntos son 90 casos sacados de esa campana. Arriba ves los tres números de la covarianza.
          </p>
        </>,
        <>
          <p>¿Cuánta probabilidad le da la campana a cada lugar? Depende de qué tan lejos queda del centro, medido en elipses:</p>
          <div className="ac-eq">N(x | μ, Σ) ∝ exp( −½ (x−μ)ᵀ Σ⁻¹ (x−μ) )</div>
          <p>
            μ (mu) es la media y Σ (sigma mayúscula) la covarianza. Dentro de la elipse punteada, a un{" "}
            <Term k="desvio-estandar">desvío</Term>, cae el 39 % de los puntos; dentro de la llena, a dos desvíos, el 86 %.
          </p>
        </>,
        <>
          <p>Ahora sumá una segunda campana, la coral. Una mezcla es eso: campanas sumadas, cada una con su peso π (pi):</p>
          <div className="ac-eq">p(x) = π₁·N(x | μ₁, Σ₁) + π₂·N(x | μ₂, Σ₂)</div>
          <p>
            Cada campana es una <Term k="componente">componente</Term> y π es su <Term k="peso-de-mezcla">peso</Term>: qué
            parte de los datos le toca. Los pesos suman 1.
          </p>
          <p>
            <span className="ac-try">Probá: mové el peso de la cian</span>
          </p>
        </>,
        <>
          <p>¿De cuál vino un punto? Comparás cuánto lo explica cada campana, con su peso, y repartís:</p>
          <div className="ac-eq">γ₁ = π₁·N₁ / (π₁·N₁ + π₂·N₂)</div>
          <p>
            Ese γ (gamma) es la <Term k="responsabilidad">responsabilidad</Term> de la campana 1 sobre el punto.{" "}
            <span className="ac-try">Arrastrá el punto del borde negro</span> y mirá cómo cambian las cuentas de arriba.
          </p>
        </>,
      ]}
    />
  );
}

function CampanaGraphic({ step }: { step: number }) {
  const [est, setEst] = useState(2.4);
  const [ang, setAng] = useState(30);
  const [w1, setW1] = useStepOverride(step, 0.6);
  const [q, setQ] = useState<[number, number]>([0.4, -0.1]);
  const s1 = Math.sqrt(est) * 0.8;
  const s2 = 0.8 / Math.sqrt(est);
  const g1: G = { mx: MU1[0], my: MU1[1], ...covDe(s1, s2, (ang * Math.PI) / 180) };
  const ca = Math.cos((ang * Math.PI) / 180);
  const sa = Math.sin((ang * Math.PI) / 180);
  const dos = step >= 2;
  const n1 = dos ? Math.round(90 * w1) : 90;
  const pts: Pt[] = [];
  for (let i = 0; i < n1; i++) {
    const [u, v] = [Z[i][0] * s1, Z[i][1] * s2];
    pts.push({ x: g1.mx + u * ca - v * sa, y: g1.my + u * sa + v * ca, c: 0 });
  }
  const e2 = (() => {
    const t = -0.5;
    return [Math.cos(t), Math.sin(t)];
  })();
  if (dos)
    for (let i = n1; i < 90; i++) {
      const [u, v] = [Z[i][0] * 0.75, Z[i][1] * 0.45];
      pts.push({ x: G2.mx + u * e2[0] - v * e2[1], y: G2.my + u * e2[1] + v * e2[0], c: 1 });
    }
  const mix = { w: [w1, 1 - w1], g: [g1, G2] };
  const R = dos ? pts.map((p) => resp(mix, p.x, p.y)) : undefined;
  const n1q = w1 * pdf(g1, q[0], q[1]);
  const n2q = (1 - w1) * pdf(G2, q[0], q[1]);
  const gq = n1q / (n1q + n2q || 1);

  const readout =
    step <= 1 ? (
      <Readout label="Covarianza Σ" value={`[${fmt(g1.a, 2)}  ${fmt(g1.b, 2)} ; ${fmt(g1.b, 2)}  ${fmt(g1.c, 2)}]`} sub="ancho en x · se mueven juntos · ancho en y" />
    ) : step === 2 ? (
      <Readout label="Pesos de la mezcla" value={`π₁ ${fmt(w1, 2)} · π₂ ${fmt(1 - w1, 2)}`} sub={`${n1} puntos cian · ${90 - n1} coral`} />
    ) : (
      <Readout label={`π₁N₁ = ${fmt(n1q, 3)} · π₂N₂ = ${fmt(n2q, 3)}`} value={`γ₁ = ${pct(gq)}`} sub={`γ₂ = ${pct(1 - gq)}`} />
    );

  return (
    <Frame
      readout={readout}
      controls={
        step <= 1 ? (
          <>
            <Range label="Estirar" value={est} min={1} max={6} step={0.1} onChange={setEst} format={(v) => `${fmt(v, 1)}×`} />
            <Range label="Girar" value={ang} min={-90} max={90} step={1} onChange={setAng} format={(v) => `${v}°`} />
          </>
        ) : (
          <Range label="Peso de la cian" value={w1} min={0.1} max={0.9} step={0.01} onChange={setW1} format={(v) => fmt(v, 2)} />
        )
      }
    >
      <Canvas label="Una campana gaussiana en dos dimensiones vista desde arriba como elipses, y después una mezcla de dos campanas">
        {(w, h) => {
          const s = escalaIgual(w, h, D2, D2, MR);
          return (
            <>
              <Axes s={s} xt={ticksEn(-4, 4, s.x0, s.x1, 4)} yt={ticksEn(-4, 4, s.y0, s.y1, 4)} xl="x₁" yl="x₂" />
              <Elipse g={g1} s={s} ns={1} color={C0} width={1.5} dash="4 4" />
              <Elipse g={g1} s={s} ns={2} color={C0} fill={C0} />
              <Layer on={dos}>
                <Elipse g={G2} s={s} ns={1} color={C1} width={1.5} dash="4 4" />
                <Elipse g={G2} s={s} ns={2} color={C1} fill={C1} />
              </Layer>
              <Puntos pts={pts} s={s} R={R} r={4} colores={R ? undefined : pts.map(() => C0)} />
              <circle cx={s.sx(g1.mx)} cy={s.sy(g1.my)} r={4} fill="#0a0a0a" />
              <Etiqueta x={s.sx(g1.mx) + 8} y={s.sy(g1.my) - 8}>
                μ
              </Etiqueta>
              <Layer on={step === 3} interactive={step === 3}>
                <Handle cx={s.sx(q[0])} cy={s.sy(q[1])} r={8} fill={colorMezcla([gq, 1 - gq])} color="#0a0a0a" pulse label="Punto a repartir" onDrag={(px, py) => setQ([clamp(s.ix(px), -4, 4), clamp(s.iy(py), -4, 4)])} />
              </Layer>
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}
