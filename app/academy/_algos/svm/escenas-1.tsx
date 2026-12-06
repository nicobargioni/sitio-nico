"use client";

import { useMemo, useState } from "react";
import { Axes, Btn, Canvas, Frame, Handle, Layer, MR, Readout, Scene, Term, clamp, fmt, makeScale, rng, useStepOverride } from "@/app/academy/_kit";
import { Calle, Clip, Mapa, Puntos, colorDe, svSet } from "./dibujo";
import { ancho, circulos, grupos, separa, svm, type P } from "./math";

const G = grupos();
const DURO = svm(G, 1e4);
const XD: [number, number] = [0, 10];
const T = [0, 2, 4, 6, 8, 10];
const XL = "Variable 1";
const YL = "Variable 2";

/** Cinco rectas que separan a los dos grupos sin ningún error, con márgenes distintos. */
const GRISES = (() => {
  const r = rng(5);
  const ok: { a: [number, number]; b: [number, number]; m: number }[] = [];
  for (let k = 0; k < 600 && ok.length < 60; k++) {
    const cx = 5 + r.gauss() * 0.5;
    const cy = 5 + r.gauss() * 0.5;
    const t = (-15 - r.next() * 60) * (Math.PI / 180);
    const a: [number, number] = [cx - 6 * Math.cos(t), cy - 6 * Math.sin(t)];
    const b: [number, number] = [cx + 6 * Math.cos(t), cy + 6 * Math.sin(t)];
    const m = separa(G, a, b);
    if (m !== null) ok.push({ a, b, m });
  }
  ok.sort((p, q) => p.m - q.m);
  return [0, 0.2, 0.45, 0.7, 0.95].map((q) => ok[Math.floor(q * (ok.length - 1))]);
})();

const MARGEN_SVM = ancho(DURO.w) / 2;

/* ═══════════════════════ 1. Dónde trazo la línea ═══════════════════════ */

export function EscenaApertura() {
  return (
    <Scene
      id="svm-linea"
      eyebrow="Empecemos por vos"
      title="¿Dónde trazo la línea más segura?"
      graphic={(st) => <AperturaGraphic step={st} />}
      steps={[
        <>
          <p>
            Tenés dos grupos de casos que ya conocés: los puntos <span className="ac-c">cian</span> son mails que
            resultaron legítimos y los <span className="ac-k">coral</span>, mails que resultaron fraude. Cada uno está
            ubicado según dos números que medís de cada mail. Los datos son ilustrativos.
          </p>
          <p>Mañana llega un mail nuevo. Querés trazar una línea que diga de qué lado cae.</p>
        </>,
        <>
          <p>
            <span className="ac-try">Probá: arrastrá los dos círculos negros</span>
            <br />
            Dejá la línea donde te parezca. Arriba a la izquierda ves si separa a los dos grupos y su{" "}
            <Term k="margen">margen</Term>: la distancia al punto más cercano.
          </p>
        </>,
        <>
          <p>
            Las líneas grises también separan sin un solo error. Si sólo contás aciertos, las cinco empatan. ¿Con cuál te
            quedás?
          </p>
          <p>
            <span className="ac-try">Probá: tocá «Otra línea»</span>
            <br />
            Mirá el margen de cada una. La que pasa rozando un punto va a equivocarse con el primer mail que caiga un
            poquito corrido.
          </p>
        </>,
        <>
          <p>
            La recta negra es la que elige una <strong>máquina de vectores de soporte</strong> (SVM, por{" "}
            <em>support vector machine</em>): la que deja la calle gris más ancha posible entre los dos grupos.
          </p>
          <p>
            Los puntos con anillo tocan el borde de la calle. Son los <Term k="vector-de-soporte">vectores de soporte</Term> y le dan el
            nombre al método. Esta lección va de esa idea: la línea más segura es la que queda más lejos de todos.
          </p>
        </>,
      ]}
    />
  );
}

function AperturaGraphic({ step }: { step: number }) {
  const [ab, setAb] = useState<[[number, number], [number, number]]>([
    [1.4, 7.2],
    [8.6, 3.6],
  ]);
  const [gi, setGi] = useState(2);
  const m = separa(G, ab[0], ab[1]);
  const gris = GRISES[gi];
  return (
    <Frame
      readout={
        step === 1 ? (
          <Readout label="Tu línea" value={m === null ? "deja puntos mal" : `margen ${fmt(m, 2)}`} sub={m === null ? "hay puntos del lado equivocado" : "separa a los dos grupos"} />
        ) : step === 2 ? (
          <Readout label={`Línea gris ${gi + 1} de 5 · 0 errores`} value={`margen ${fmt(gris.m, 2)}`} sub={`las cinco van de ${fmt(GRISES[0].m, 2)} a ${fmt(GRISES[4].m, 2)}`} />
        ) : step >= 3 ? (
          <Readout label="Margen de la SVM" value={fmt(MARGEN_SVM, 2)} sub={m === null ? "tu línea no separaba" : `el de tu línea: ${fmt(m, 2)}`} />
        ) : undefined
      }
      controls={
        step === 2 ? (
          <>
            <Btn onClick={() => setGi((g) => (g + 1) % 5)}>Otra línea</Btn>
            <span className="ac-note">Todas separan sin errores.</span>
          </>
        ) : undefined
      }
    >
      <Canvas label="Dos grupos de puntos y líneas que los separan">
        {(w, h) => {
          const s = makeScale(w, h, XD, XD, MR);
          return (
            <>
              <Clip id="svm-ap-clip" s={s} />
              <Axes s={s} xt={T} yt={T} xl={XL} yl={YL} />
              <Layer on={step >= 3}>
                <Calle w={DURO.w} b={DURO.b} s={s} clip="svm-ap-clip" />
              </Layer>
              <Layer on={step === 2}>
                <g clipPath="url(#svm-ap-clip)">
                  {GRISES.map((g, i) => (
                    <line
                      key={i}
                      x1={s.sx(g.a[0])}
                      y1={s.sy(g.a[1])}
                      x2={s.sx(g.b[0])}
                      y2={s.sy(g.b[1])}
                      stroke={i === gi ? "#0a0a0a" : "#a3a9b1"}
                      strokeWidth={i === gi ? 2.6 : 1.6}
                    />
                  ))}
                </g>
              </Layer>
              <Puntos pts={G} s={s} sv={step >= 3 ? svSet(DURO) : undefined} />
              <Layer on={step === 1 || step >= 3} interactive={step === 1}>
                <line
                  x1={s.sx(ab[0][0])}
                  y1={s.sy(ab[0][1])}
                  x2={s.sx(ab[1][0])}
                  y2={s.sy(ab[1][1])}
                  stroke={step >= 3 ? "#9aa0a8" : m === null ? "var(--coral)" : "var(--cyan)"}
                  strokeWidth={2.4}
                  strokeDasharray={step >= 3 ? "6 5" : undefined}
                />
                {step === 1 &&
                  ab.map((p, i) => (
                    <Handle
                      key={i}
                      cx={s.sx(p[0])}
                      cy={s.sy(p[1])}
                      pulse
                      color="#0a0a0a"
                      label={`Extremo ${i + 1} de tu línea`}
                      onDrag={(px, py) => {
                        const v: [number, number] = [clamp(s.ix(px), 0, 10), clamp(s.iy(py), 0, 10)];
                        setAb((cur) => (i === 0 ? [v, cur[1]] : [cur[0], v]));
                      }}
                    />
                  ))}
              </Layer>
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}

/* ═══════════════════════ 2. Historia: 1963, 1992, 1995 ═══════════════════════ */

const CIRC = circulos(16, 24, 5);
const KER = svm(CIRC, 1e4, "rbf", 1);
const CON_INTRUSO: P[] = [...G, { x: 7.6, y: 6.2, c: -1 }];
const BLANDO = svm(CON_INTRUSO, 1);
const XI = Math.max(0, 1 - -1 * BLANDO.f(7.6, 6.2));
const ANIOS = ["1963", "1992", "1995"] as const;

export function EscenaHistoria() {
  return (
    <Scene
      id="svm-historia"
      eyebrow="De dónde sale · 1963–1995"
      title="Treinta años para una calle"
      graphic={(st) => <HistoriaGraphic step={st} />}
      steps={[
        <>
          <span className="ac-year">1963 · Moscú</span>
          <p>
            Vladimir Vapnik y Alexander Lerner publican el método del «retrato generalizado»: entre todas las rectas que
            separan dos grupos sin errores, elegir la que queda más lejos de los dos. Es la calle que viste recién.
          </p>
          <p>
            Con Alexey Chervonenkis, Vapnik arma después la teoría que explica por qué un margen ancho se equivoca menos
            con casos nuevos.
          </p>
          <span className="ac-try">Probá: tocá los años abajo del gráfico</span>
        </>,
        <>
          <span className="ac-year">1992 · AT&amp;T Bell Labs</span>
          <p>
            La recta tenía un límite: si los grupos se ubican uno adentro del otro, ninguna los separa. Bernhard Boser,
            Isabelle Guyon y Vapnik presentan en la conferencia COLT una SVM que usa el{" "}
            <Term k="truco-del-kernel">truco del kernel</Term>, una idea que venía de Aizerman, Braverman y Rozonoer
            (1964).
          </p>
          <p>Resultado: la misma calle, ahora curva. En el gráfico rodea al grupo cian del medio.</p>
        </>,
        <>
          <span className="ac-year">1995 · revista Machine Learning</span>
          <p>
            Corinna Cortes y Vapnik publican «Support-vector networks». Agregan el{" "}
            <Term k="margen-blando">margen blando</Term>: la SVM puede dejar algunos puntos mal ubicados si eso le compra
            una calle mucho más ancha. Lo prueban reconociendo dígitos escritos a mano.
          </p>
          <p>
            En el gráfico, el punto coral metido entre los cian queda perdonado: la calle no se tuerce por él. Con esas
            tres piezas, la SVM fue durante una década uno de los clasificadores más usados.
          </p>
        </>,
      ]}
    />
  );
}

function HistoriaGraphic({ step }: { step: number }) {
  const [anio, setAnio] = useStepOverride<(typeof ANIOS)[number]>(step, ANIOS[Math.min(step, 2)]);
  const circ = anio === "1992";
  return (
    <Frame
      readout={
        anio === "1963" ? (
          <Readout label="1963 · recta de margen máximo" value="0 errores" sub={`${DURO.sv.length} vectores de soporte`} />
        ) : anio === "1992" ? (
          <Readout label="1992 · kernel" value="frontera curva" sub={`${KER.sv.length} vectores de soporte`} />
        ) : (
          <Readout label="1995 · margen blando" value="1 punto perdonado" sub={`su holgura ξ = ${fmt(XI, 2)}`} />
        )
      }
      controls={
        <>
          {ANIOS.map((a) => (
            <Btn key={a} active={anio === a} onClick={() => setAnio(a)}>
              {a}
            </Btn>
          ))}
        </>
      }
    >
      <Canvas label="Ejemplos de cada etapa de la SVM: recta, curva y margen blando">
        {(w, h) => {
          const s = circ ? makeScale(w, h, [-2.7, 2.7], [-2.7, 2.7], MR) : makeScale(w, h, XD, XD, MR);
          const tt = circ ? [-2, -1, 0, 1, 2] : T;
          return (
            <>
              <Clip id="svm-hi-clip" s={s} />
              <Axes s={s} xt={tt} yt={tt} xl={XL} yl={YL} />
              {anio === "1963" && (
                <>
                  <Calle w={DURO.w} b={DURO.b} s={s} clip="svm-hi-clip" />
                  <Puntos pts={G} s={s} sv={svSet(DURO)} />
                </>
              )}
              {anio === "1992" && (
                <>
                  <Mapa f={KER.f} s={s} clip="svm-hi-clip" nx={44} ny={34} />
                  <Puntos pts={CIRC} s={s} sv={svSet(KER)} />
                </>
              )}
              {anio === "1995" && (
                <>
                  <Calle w={BLANDO.w} b={BLANDO.b} s={s} clip="svm-hi-clip" />
                  <Puntos pts={CON_INTRUSO} s={s} sv={svSet(BLANDO)} />
                  <text x={s.sx(7.6)} y={s.sy(6.2) - 14} textAnchor="middle" fontSize={12.5} fontWeight={600} fill={colorDe(-1)} stroke="#fff" strokeWidth={4} paintOrder="stroke">
                    perdonado
                  </text>
                </>
              )}
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}

/* ═══════════════════════ 3. La calle, en fórmulas ═══════════════════════ */

const mismo = (a: { w: [number, number]; b: number }, b: { w: [number, number]; b: number }) =>
  Math.abs(a.w[0] - b.w[0]) + Math.abs(a.w[1] - b.w[1]) + Math.abs(a.b - b.b) < 1e-3;

export function EscenaMargen() {
  return (
    <Scene
      id="svm-margen"
      eyebrow="La teoría"
      title="Sólo importan los puntos del borde"
      graphic={(st) => <MargenGraphic step={st} />}
      steps={[
        <>
          <h3>Una recta escrita con w y b</h3>
          <p>
            Con dos variables, la frontera es una recta; con más, un <Term k="hiperplano">hiperplano</Term>. La escribís
            con un vector de pesos <strong>w</strong> y un número <strong>b</strong>:
          </p>
          <div className="ac-eq">w · x + b = 0</div>
          <p>
            El punto entre w y x es el <Term k="producto-escalar">producto escalar</Term>. Del lado cian la cuenta da
            positivo; del coral, negativo. Los bordes punteados de la calle son donde da exactamente +1 y −1.
          </p>
        </>,
        <>
          <h3>Qué tan ancha es la calle</h3>
          <p>
            La distancia entre los dos bordes depende sólo del largo de w, su <Term k="norma">norma</Term>:
          </p>
          <div className="ac-eq">ancho = 2 / ‖w‖</div>
          <p>Calle ancha es lo mismo que w corto. Entonces la SVM resuelve este problema:</p>
          <div className="ac-eq">minimizar ½‖w‖² con yᵢ(w · xᵢ + b) ≥ 1 para todo i</div>
          <p>
            La condición dice que cada punto (con yᵢ = +1 si es cian y −1 si es coral) queda afuera de la calle y de su
            lado. Arriba ves w, b y el ancho que salen de los datos.
          </p>
        </>,
        <>
          <h3>Mové un punto</h3>
          <p>
            <span className="ac-try">Probá: arrastrá cualquier punto</span>
            <br />
            La SVM se vuelve a entrenar en cada movimiento. Si movés un punto lejano, la calle no cambia ni un milímetro.
            Si movés uno con anillo, la calle se acomoda.
          </p>
          <p>Los puntos de atrás no votan: sólo los del borde sostienen la calle.</p>
        </>,
        <>
          <h3>Cada punto con su peso α</h3>
          <p>
            La SVM se entrena en su <Term k="dual">forma dual</Term>: busca un peso αᵢ para cada punto y la frontera queda
          </p>
          <div className="ac-eq">f(x) = Σ αᵢ yᵢ (xᵢ · x) + b</div>
          <p>
            Casi todos los α dan cero. Los que no, son los <Term k="vector-de-soporte">vectores de soporte</Term> (el
            número junto a cada anillo). scikit-learn los encuentra con <Term k="smo">SMO</Term>, el mismo método que corre
            en tu navegador para este gráfico.
          </p>
        </>,
      ]}
    />
  );
}

function MargenGraphic({ step }: { step: number }) {
  const [pts, setPts] = useState<P[]>(G);
  const [movido, setMovido] = useState<number | null>(null);
  const fit = useMemo(() => svm(pts, 1e4), [pts]);
  const sv = svSet(fit);
  const cambio = !mismo(fit, DURO);
  const errores = pts.filter((p) => p.c * fit.f(p.x, p.y) <= 0).length;
  const drag = step >= 2;

  const readout =
    step <= 1 ? (
      <Readout
        label={step === 0 ? "La frontera que encontró la SVM" : "Ancho de la calle"}
        value={step === 0 ? `w = (${fmt(fit.w[0], 2)}; ${fmt(fit.w[1], 2)})` : fmt(ancho(fit.w), 2)}
        sub={step === 0 ? `b = ${fmt(fit.b, 2)}` : `‖w‖ = ${fmt(Math.hypot(...fit.w), 3)} · 2 / ‖w‖ = ${fmt(ancho(fit.w), 2)}`}
      />
    ) : step === 2 ? (
      <Readout
        label="Comparada con la calle original"
        value={movido === null ? "arrastrá un punto" : errores > 0 ? "ya no se separan" : cambio ? "la calle se movió" : "nada cambió"}
        sub={movido === null ? `${fit.sv.length} vectores de soporte de ${pts.length} puntos` : errores > 0 ? "ninguna recta separa sin errores" : `ancho ${fmt(ancho(fit.w), 2)} · el original: ${fmt(ancho(DURO.w), 2)}`}
      />
    ) : (
      <Readout label="Puntos con α distinto de cero" value={`${fit.sv.length} de ${pts.length}`} sub="los demás no entran en la cuenta" />
    );

  return (
    <Frame
      readout={readout}
      controls={
        drag ? (
          <>
            <Btn
              onClick={() => {
                setPts(G);
                setMovido(null);
              }}
            >
              Volver a los datos originales
            </Btn>
            <span className="ac-note">Anillo = vector de soporte</span>
          </>
        ) : undefined
      }
    >
      <Canvas label="Calle de margen máximo con puntos arrastrables">
        {(w, h) => {
          const s = makeScale(w, h, XD, XD, MR);
          return (
            <>
              <Clip id="svm-mg-clip" s={s} />
              <Axes s={s} xt={T} yt={T} xl={XL} yl={YL} />
              {step >= 2 && cambio && <Calle w={DURO.w} b={DURO.b} s={s} clip="svm-mg-clip" color="#a3a9b1" relleno={false} />}
              <Calle w={fit.w} b={fit.b} s={s} clip="svm-mg-clip" />
              <Layer on={step <= 1}>
                {(() => {
                  // Flecha w desde el centro de la calle, para ver hacia dónde apunta.
                  const n2 = fit.w[0] ** 2 + fit.w[1] ** 2;
                  const cx = 5 - ((fit.w[0] * 5 + fit.w[1] * 5 + fit.b) * fit.w[0]) / n2;
                  const cy = 5 - ((fit.w[0] * 5 + fit.w[1] * 5 + fit.b) * fit.w[1]) / n2;
                  const ex = cx + fit.w[0] / n2;
                  const ey = cy + fit.w[1] / n2;
                  return (
                    <g>
                      <line x1={s.sx(cx)} y1={s.sy(cy)} x2={s.sx(ex)} y2={s.sy(ey)} stroke="var(--cyan)" strokeWidth={2.4} markerEnd="url(#svm-flecha)" />
                      <defs>
                        <marker id="svm-flecha" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
                          <path d="M0,0L10,5L0,10z" fill="var(--cyan)" />
                        </marker>
                      </defs>
                      <text x={s.sx(ex) + 8} y={s.sy(ey) - 6} fontSize={12.5} fontWeight={600} fill="var(--cyan)">
                        {step === 0 ? "w" : "medio ancho = 1 / ‖w‖"}
                      </text>
                    </g>
                  );
                })()}
              </Layer>
              {!drag && <Puntos pts={pts} s={s} sv={sv} />}
              {drag &&
                pts.map((p, i) => (
                  <g key={i}>
                    {sv.has(i) && <circle cx={s.sx(p.x)} cy={s.sy(p.y)} r={10} fill="none" stroke="#0a0a0a" strokeWidth={1.8} />}
                    <Handle
                      cx={s.sx(p.x)}
                      cy={s.sy(p.y)}
                      r={6}
                      color={colorDe(p.c)}
                      fill={i === movido ? "#fff" : colorDe(p.c)}
                      label={`Punto ${i + 1} (${p.c === 1 ? "cian" : "coral"})`}
                      onDrag={(px, py) => {
                        const x = clamp(s.ix(px), 0.2, 9.8);
                        const y = clamp(s.iy(py), 0.2, 9.8);
                        setMovido(i);
                        setPts((cur) => cur.map((q, k) => (k === i ? { ...q, x, y } : q)));
                      }}
                    />
                    {step === 3 && sv.has(i) && (
                      <text x={s.sx(p.x) + 13} y={s.sy(p.y) - 9} fontSize={12} fontWeight={600} fill="#0a0a0a">
                        α = {fmt(fit.alpha[i], 2)}
                      </text>
                    )}
                  </g>
                ))}
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}
