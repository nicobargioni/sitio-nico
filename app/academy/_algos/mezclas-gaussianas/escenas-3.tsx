"use client";

import { useEffect, useState } from "react";
import {
  Axes,
  Btn,
  Canvas,
  Frame,
  Handle,
  Layer,
  M as MARG,
  MR,
  Range,
  Readout,
  RetoBadge,
  Scene,
  Term,
  clamp,
  fmt,
  makeScale,
  ticks,
  useReto,
  useStepOverride,
  type Sc,
} from "@/app/academy/_kit";
import { COLORES, Elipse, Etiqueta, GRIS, Puntos, colorMezcla, escalaIgual, pct, ticksEn, useDiferido } from "./comun";
import {
  BARRAS,
  GEISER,
  GEISER_2,
  GEISER_DUDOSOS,
  GEISER_P,
  KS,
  LUNAS,
  PUNTO_COLAPSO,
  RUN_BUENO,
  RUN_MALO,
  TRES,
  TRES_FIT,
  bicDe,
  eStep,
  geiserFits,
  llColapso,
  lunasFits,
  nParams,
  resp,
  type Cov,
  type FilaBic,
} from "./math";

/** Curva de BIC (o cualquier puntaje por k) en un rectángulo, con el k elegido resaltado. */
function CurvaBic({ s, filas, k, color = "#0a0a0a", titulo }: { s: Sc; filas: FilaBic[]; k: number; color?: string; titulo: string }) {
  const best = filas.reduce((b, f) => (f.bic < b.bic ? f : b), filas[0]);
  const pts = filas.map((f) => `${s.sx(f.k)},${s.sy(f.bic)}`).join(" ");
  return (
    <g>
      <text x={s.L} y={s.T - 8} fontSize={12} fontWeight={600} fill="var(--muted)">
        {titulo}
      </text>
      <polyline points={pts} fill="none" stroke={color} strokeWidth={2} />
      {filas.map((f) => (
        <circle key={f.k} cx={s.sx(f.k)} cy={s.sy(f.bic)} r={f.k === k ? 6 : 4} fill={f.k === best.k ? "var(--coral)" : "#fff"} stroke={f.k === k ? "#0a0a0a" : color} strokeWidth={f.k === k ? 2.4 : 1.6} />
      ))}
    </g>
  );
}

/* ═══════════════════════ 7. BIC: cuántos componentes ═══════════════════════ */

const B_X: [number, number] = [-5.2, 4];
const B_Y: [number, number] = [-3.2, 4];
const TIPOS: Cov[] = ["full", "diag", "spherical"];
const TIPO_TXT: Record<Cov, string> = { full: "full", diag: "diag", spherical: "spherical" };

export function EscenaBic() {
  return (
    <Scene
      id="gmm-bic"
      eyebrow="Cuántos grupos"
      title="Un puntaje que castiga la complicación"
      graphic={(step) => <BicGraphic step={step} />}
      steps={[
        <>
          <p>
            Volvé a las barras. Si no supieras que son tres grupos, ¿cuántas campanas pondrías? La log-verosimilitud no
            sirve para decidirlo: con más campanas siempre explica mejor los datos, igual que una curva que pasa por todos
            los puntos.
          </p>
          <p>
            <span className="ac-try">Probá: mové k</span>
            <br />
            Cada campana suma 6 <Term k="parametro">parámetros</Term>. Con muchas, el modelo empieza a dibujar el ruido: es{" "}
            <Term k="sobreajuste">sobreajuste</Term>.
          </p>
        </>,
        <>
          <span className="ac-year">1978</span>
          <p>
            El estadístico Gideon Schwarz propuso cobrar cada parámetro. El{" "}
            <Term k="bic">criterio de información bayesiano (BIC, por <em>Bayesian information criterion</em>)</Term> es:
          </p>
          <div className="ac-eq">BIC = −2·log-verosimilitud + p·ln(n)</div>
          <p>
            p es la cantidad de parámetros y n la de puntos. Más chico es mejor. La curva de abajo marca en coral el mínimo:
            k = 3.
          </p>
        </>,
        <>
          <p>
            También podés elegir qué formas puede tomar cada campana: el <Term k="tipo-de-covarianza">tipo de covarianza</Term>.
            <strong> full</strong> deja cualquier elipse, <strong>diag</strong> sólo elipses derechas y{" "}
            <strong>spherical</strong> sólo círculos, como K-Means.
          </p>
          <p>
            <span className="ac-try">Probá: cambiá de tipo y de k</span>
            <br />
            Con círculos, el BIC pide muchas campanas para cubrir cada barra.
          </p>
        </>,
        <>
          <p>
            Desafío: encontrá la combinación de tipo y k con el BIC más bajo de todos. Ese es el modelo que BIC recomienda.
          </p>
          <p>
            Tomalo como una guía y no como la verdad: BIC te dice qué modelo explica mejor los datos por lo que cuesta. Si
            los grupos que propone no tienen sentido para tu problema, el número no te salva.
          </p>
        </>,
      ]}
    />
  );
}

function BicGraphic({ step }: { step: number }) {
  const [k, setK] = useStepOverride(step, step === 0 ? 2 : 3);
  const [tipo, setTipo] = useStepOverride<Cov>(step, "full");
  const [done, mark] = useReto("bic-minimo");
  const filas = useDiferido(() => bicDe(tipo), 60, tipo);
  const fila = filas?.find((f) => f.k === k);
  const mejor = filas ? filas.reduce((b, f) => (f.bic < b.bic ? f : b), filas[0]) : null;
  useEffect(() => {
    if (step === 3 && filas && tipo === "full" && k === 3 && !done) mark();
  }, [step, filas, tipo, k, done, mark]);
  const R = fila ? eStep(fila.run.mix, BARRAS) : undefined;
  return (
    <Frame
      readout={
        !fila ? (
          <Readout label="Ajustando 6 mezclas…" value="—" />
        ) : step === 0 ? (
          <Readout label={`${k} ${k === 1 ? "campana" : "campanas"}`} value={`log-verosimilitud ${fmt(fila.run.ll, 1)}`} sub="siempre sube con más campanas" />
        ) : (
          <Readout label={`${TIPO_TXT[tipo]}, k = ${k}`} value={`BIC ${fmt(fila.bic, 1)}`} sub={mejor ? `mínimo con ${TIPO_TXT[tipo]}: k = ${mejor.k} (${fmt(mejor.bic, 1)})` : undefined} />
        )
      }
      controls={
        <>
          <Range label="k" value={k} min={1} max={6} step={1} onChange={setK} format={(v) => fmt(v, 0)} />
          {step >= 2 &&
            TIPOS.map((t) => (
              <Btn key={t} active={tipo === t} onClick={() => setTipo(t)}>
                {TIPO_TXT[t]}
              </Btn>
            ))}
          {step === 3 && <RetoBadge done={done}>el BIC más bajo</RetoBadge>}
        </>
      }
    >
      <Canvas label="Mezcla ajustada a las barras con k componentes y, debajo, la curva del BIC para cada k">
        {(w, h) => {
          const conCurva = step >= 1;
          const corte = conCurva ? h - Math.max(96, h * 0.34) : h;
          const tTop = conCurva && h < 460 ? 64 : MR.T;
          const s = escalaIgual(w, corte, B_X, B_Y, { ...MR, T: tTop, B: conCurva ? 24 : 42 });
          const sb = filas
            ? makeScale(w, h, [0.6, 6.4], (() => {
                const v = filas.map((f) => f.bic);
                const pad = (Math.max(...v) - Math.min(...v)) * 0.12 || 1;
                return [Math.min(...v) - pad, Math.max(...v) + pad] as [number, number];
              })(), { L: 52, R: 14, T: corte + 22, B: 30 })
            : null;
          return (
            <>
              <Axes s={s} xt={ticksEn(-5, 4, s.x0, s.x1, 4)} yt={ticksEn(-3, 4, s.y0, s.y1, 4)} />
              {fila?.run.mix.g.map((g, j) => (
                <Elipse key={j} g={g} s={s} ns={2} color={COLORES[j % COLORES.length]} fill={COLORES[j % COLORES.length]} />
              ))}
              <Puntos pts={BARRAS} s={s} R={R} r={3.6} />
              <Layer on={conCurva && !!sb}>
                {sb && filas && (
                  <>
                    <line x1={sb.L} x2={w - sb.R} y1={h - sb.B} y2={h - sb.B} stroke="rgba(10,10,15,.2)" />
                    {KS.map((kk) => (
                      <text key={kk} x={sb.sx(kk)} y={h - sb.B + 16} textAnchor="middle" fontSize={11.5} fill="var(--muted)">
                        k={kk}
                      </text>
                    ))}
                    <CurvaBic s={sb} filas={filas} k={k} titulo={`BIC (${TIPO_TXT[tipo]}) · más bajo, mejor`} />
                  </>
                )}
              </Layer>
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}

/* ═══════════════════════ 8. Dónde falla ═══════════════════════ */

const T_X: [number, number] = [-4.5, 5.5];
const T_Y: [number, number] = [-4, 4];
const L_X: [number, number] = [-1.4, 2.4];
const L_Y: [number, number] = [-0.9, 1.4];
const P17 = TRES[PUNTO_COLAPSO];
const LL_BASE = llColapso(1);
const DIMS = [2, 5, 10, 20, 50, 100];

export function EscenaFalla() {
  return (
    <Scene
      id="gmm-falla"
      eyebrow="Dónde falla"
      title="Cuatro maneras de que una mezcla te engañe"
      graphic={(step) => <FallaGraphic step={step} />}
      steps={[
        <>
          <h3>1. Se queda en una cima falsa</h3>
          <p>
            EM sube siempre, pero sube por la ladera donde arrancó. Desde el arranque B, dos campanas se reparten el grupo
            de abajo y una sola carga con los otros dos: un <Term k="maximo-local">máximo local</Term>.
          </p>
          <p>
            <span className="ac-try">Probá: compará los arranques A y B</span>
            <br />
            Por eso sklearn arranca varias veces (n_init) y se queda con la log-verosimilitud más alta.
          </p>
        </>,
        <>
          <h3>2. Una campana se vuelve aguja</h3>
          <p>
            Ahora una cuarta campana se sienta encima de un solo punto (el del anillo negro) y se achica. Cuanto más angosta,
            más alta en ese punto, y la log-verosimilitud sube sin techo. Es el{" "}
            <Term k="colapso">colapso</Term>: el «mejor» modelo es el peor.
          </p>
          <p>
            <span className="ac-try">Probá: achicá el ancho de la campana extra</span>
            <br />
            sklearn lo evita con <Term k="reg-covar">reg_covar</Term> = 10⁻⁶: le suma eso a cada varianza, así que el ancho
            no baja de 0,001.
          </p>
        </>,
        <>
          <h3>3. Los grupos no son campanas</h3>
          <p>
            Dos medialunas son dos grupos para cualquiera que las mire. Para una mezcla son una pila de elipses: el BIC pide
            6 campanas, y cada luna queda partida en varios pedazos.
          </p>
          <p>
            <span className="ac-try">Probá: mové k</span>
            <br />
            Componente y grupo no siempre son lo mismo. Para formas libres conviene un método por densidad, como DBSCAN.
          </p>
        </>,
        <>
          <h3>4. Demasiadas columnas</h3>
          <p>
            Cada campana full necesita su matriz de covarianza, y esa matriz crece con el cuadrado de las columnas. Con 50
            columnas y 3 grupos son {fmt(nParams(3, "full", 50), 0)} números; con diag, {fmt(nParams(3, "diag", 50), 0)}.
          </p>
          <p>
            <span className="ac-try">Probá: mové las columnas</span>
            <br />
            Es la <Term k="maldicion-de-la-dimension">maldición de la dimensión</Term>: si tenés pocas filas, usá diag, reducí
            columnas antes o pasá a otro método.
          </p>
        </>,
      ]}
    />
  );
}

function FallaGraphic({ step }: { step: number }) {
  const [arr, setArr] = useStepOverride<"A" | "B">(step, "B");
  const [lg, setLg] = useStepOverride(step, -1);
  const [k, setK] = useStepOverride(step, 6);
  const [d, setD] = useStepOverride(step, 50);
  const lunas = useDiferido(() => lunasFits(), 400);
  const sig = Math.pow(10, lg);
  const llc = llColapso(sig);

  if (step === 0) {
    const run = arr === "A" ? RUN_BUENO : RUN_MALO;
    const R = eStep(run.mix, TRES);
    return (
      <Frame
        readout={<Readout label={`Arranque ${arr}: convergió en ${run.iters} pasos`} value={`log-verosimilitud ${fmt(run.ll, 1)}`} sub={arr === "A" ? "la mejor que se conoce" : `${fmt(RUN_BUENO.ll - run.ll, 1)} menos que el arranque A`} />}
        controls={
          <>
            <Btn active={arr === "A"} onClick={() => setArr("A")}>
              Arranque A
            </Btn>
            <Btn active={arr === "B"} onClick={() => setArr("B")}>
              Arranque B
            </Btn>
          </>
        }
      >
        <Canvas label="El mismo algoritmo EM desde dos arranques distintos llega a dos soluciones distintas">
          {(w, h) => {
            const s = escalaIgual(w, h, T_X, T_Y, MR);
            return (
              <>
                <Axes s={s} xt={ticksEn(-4, 5, s.x0, s.x1, 4)} yt={ticksEn(-4, 4, s.y0, s.y1, 4)} />
                {run.mix.g.map((g, j) => (
                  <Elipse key={j} g={g} s={s} ns={2} color={COLORES[j]} fill={COLORES[j]} />
                ))}
                <Puntos pts={TRES} s={s} R={R} r={4} />
              </>
            );
          }}
        </Canvas>
      </Frame>
    );
  }

  if (step === 1) {
    return (
      <Frame
        readout={<Readout label={`Ancho de la campana extra: ${sig < 0.01 ? `10^${fmt(lg, 0)}` : fmt(sig, 2)}`} value={`log-verosimilitud ${fmt(llc, 1)}`} sub={`sin la aguja: ${fmt(LL_BASE, 1)}${sig < 1e-3 ? " · reg_covar no deja llegar acá" : ""}`} />}
        controls={<Range label="Ancho" value={lg} min={-12} max={0} step={0.5} onChange={setLg} format={(v) => (v > -2 ? fmt(Math.pow(10, v), 2) : `10^${fmt(v, 0)}`)} />}
      >
        <Canvas label="Una campana que se achica sobre un solo punto hace subir la verosimilitud sin límite">
          {(w, h) => {
            const s = escalaIgual(w, h, T_X, T_Y, MR);
            const ppu = s.sx(1) - s.sx(0);
            const rr = Math.max(2.5, 2 * sig * ppu);
            return (
              <>
                <Axes s={s} xt={ticksEn(-4, 5, s.x0, s.x1, 4)} yt={ticksEn(-4, 4, s.y0, s.y1, 4)} />
                {TRES_FIT.mix.g.map((g, j) => (
                  <Elipse key={j} g={g} s={s} ns={2} color={COLORES[j]} fill={COLORES[j]} width={1.4} />
                ))}
                <Puntos pts={TRES} s={s} r={3.8} />
                <circle cx={s.sx(P17.x)} cy={s.sy(P17.y)} r={rr} fill="var(--coral)" fillOpacity={0.25} stroke="var(--coral)" strokeWidth={2} />
                <circle cx={s.sx(P17.x)} cy={s.sy(P17.y)} r={10} fill="none" stroke="#0a0a0a" strokeWidth={1.6} />
              </>
            );
          }}
        </Canvas>
      </Frame>
    );
  }

  if (step === 2) {
    const fila = lunas?.find((f) => f.k === k);
    const best = lunas ? lunas.reduce((b, f) => (f.bic < b.bic ? f : b), lunas[0]) : null;
    const R = fila ? eStep(fila.run.mix, LUNAS) : undefined;
    return (
      <Frame
        readout={fila ? <Readout label={`Medialunas con ${k} ${k === 1 ? "campana" : "campanas"}`} value={`BIC ${fmt(fila.bic, 1)}`} sub={best ? `el mínimo: k = ${best.k}` : undefined} /> : <Readout label="Ajustando…" value="—" />}
        controls={<Range label="k" value={k} min={1} max={8} step={1} onChange={setK} format={(v) => fmt(v, 0)} />}
      >
        <Canvas label="Dos medialunas cubiertas por varias elipses de una mezcla gaussiana">
          {(w, h) => {
            const s = escalaIgual(w, h, L_X, L_Y, MR);
            return (
              <>
                <Axes s={s} xt={ticksEn(-1, 2, s.x0, s.x1, 4)} yt={ticksEn(-1, 1, s.y0, s.y1, 3)} xf={(v) => fmt(v, 1)} yf={(v) => fmt(v, 1)} />
                {fila?.run.mix.g.map((g, j) => (
                  <Elipse key={j} g={g} s={s} ns={2} color={COLORES[j % COLORES.length]} fill={COLORES[j % COLORES.length]} />
                ))}
                <Puntos pts={LUNAS} s={s} R={R} r={3.8} />
              </>
            );
          }}
        </Canvas>
      </Frame>
    );
  }

  const full = nParams(3, "full", d);
  const diag = nParams(3, "diag", d);
  return (
    <Frame
      readout={<Readout label={`3 campanas con ${d} columnas`} value={`full: ${fmt(full, 0)}`} sub={`diag: ${fmt(diag, 0)} parámetros`} />}
      controls={<Range label="Columnas" value={DIMS.indexOf(d) < 0 ? 4 : DIMS.indexOf(d)} min={0} max={DIMS.length - 1} step={1} onChange={(i) => setD(DIMS[i])} format={(i) => `${DIMS[i]}`} />}
    >
      <Canvas label="Cantidad de parámetros de una mezcla de tres campanas según la cantidad de columnas, para covarianza full y diag">
        {(w, h) => {
          const top = nParams(3, "full", 100);
          const s = makeScale(w, h, [0, top * 1.05], [0, DIMS.length], { ...MARG, T: 86, L: 52 });
          const bh = Math.min(14, (s.sy(0) - s.sy(1)) / 2 - 3);
          return (
            <>
              <Axes s={s} xt={ticks(0, top, 3)} yt={[]} xf={(v) => fmt(v, 0)} xl="Parámetros a estimar" />
              {DIMS.map((dd, i) => {
                const y = s.sy(DIMS.length - i - 0.5);
                const on = dd === d;
                return (
                  <g key={dd} opacity={on ? 1 : 0.45}>
                    <text x={s.L - 8} y={y + 4} textAnchor="end" fontSize={12} fill="var(--muted)">
                      {dd} col.
                    </text>
                    <rect x={s.L} y={y - bh - 1} width={Math.max(1, s.sx(nParams(3, "full", dd)) - s.L)} height={bh} fill={COLORES[1]} />
                    <rect x={s.L} y={y + 1} width={Math.max(1, s.sx(nParams(3, "diag", dd)) - s.L)} height={bh} fill={COLORES[0]} />
                  </g>
                );
              })}
              <Etiqueta x={w - s.R - 4} y={s.T - 26} anchor="end" color={COLORES[1]} size={12}>
                ■ full
              </Etiqueta>
              <Etiqueta x={w - s.R - 4} y={s.T - 10} anchor="end" color={COLORES[0]} size={12}>
                ■ diag
              </Etiqueta>
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}

/* ═══════════════════════ 9. Caso real: Old Faithful ═══════════════════════ */

const G_X: [number, number] = [1.3, 5.5];
const G_Y: [number, number] = [38, 100];
const G_R = GEISER_P;
const DUDOSO = GEISER_DUDOSOS[0];
const [GC, GL] = GEISER_2.g;
const minutos = (v: number) => `${fmt(v, 0)}`;

export function EscenaGeiser() {
  return (
    <Scene
      id="gmm-geiser"
      eyebrow="Caso real"
      title="Old Faithful: dos tipos de erupción"
      graphic={(step) => <GeiserGraphic step={step} />}
      steps={[
        <>
          <p>
            Old Faithful es un géiser del parque Yellowstone, en Estados Unidos, famoso por lo regular. El dataset{" "}
            <code>faithful</code>, que viene con R, tiene 272 erupciones: cuánto duró cada una y cuántos minutos pasaron
            hasta la siguiente. Son datos reales y públicos.
          </p>
          <p>Nadie etiquetó las erupciones. ¿Hay tipos? ¿Cuántos?</p>
        </>,
        <>
          <p>
            Primero, cuántos grupos. La curva de abajo es el BIC de mezclas full con 1 a 5 campanas, calculado acá en tu
            navegador.
          </p>
          <p>
            <span className="ac-try">Probá: mové k</span>
            <br />
            El mínimo cae en k = 2. Con una campana el BIC es mucho peor; con 3 o más, la mejora no paga los parámetros.
          </p>
        </>,
        <>
          <p>
            Con dos campanas, el {pct(GEISER_2.w[0])} de las erupciones son <span className="ac-c">cortas</span>: duran
            {" "}
            {fmt(GC.mx, 2)} minutos en promedio y la siguiente llega a los {fmt(GC.my, 1)}. El {pct(GEISER_2.w[1])} son{" "}
            <span className="ac-k">largas</span>: {fmt(GL.mx, 2)} minutos y una espera de {fmt(GL.my, 1)}.
          </p>
          <p>
            Es lo mismo que da <code>GaussianMixture(2)</code> de sklearn. Las elipses inclinadas dicen algo más: dentro de
            cada tipo, cuanto más dura la erupción, más larga es la espera.
          </p>
        </>,
        <>
          <p>
            <span className="ac-try">Probá: arrastrá el círculo del borde negro</span>
            <br />
            Arriba ves la probabilidad de cada tipo para una erupción en ese lugar. Desafío: encontrá un lugar donde los dos
            queden entre 40 % y 60 %.
          </p>
          <p>
            De las 272, sólo una tiene menos de 90 % para su grupo (la del anillo negro: {fmt(GEISER[DUDOSO[1]].x, 1)} minutos y{" "}
            {fmt(GEISER[DUDOSO[1]].y, 0)} de espera, {pct(DUDOSO[0])}). Los grupos casi no se pisan.
          </p>
        </>,
        <>
          <p>¿Está bien este agrupamiento? Sin etiquetas, la respuesta se arma con varias pruebas a la vez:</p>
          <p>
            el BIC elige 2 con claridad; casi ningún punto queda en duda; y los grupos tienen sentido físico, con dos
            duraciones distintas y esperas que las acompañan. Como predicción práctica: si la erupción duró 2 minutos,
            esperá unos 55 minutos para la próxima; si duró más de 4, cerca de 80 minutos.
          </p>
        </>,
      ]}
    />
  );
}

function GeiserGraphic({ step }: { step: number }) {
  const [k, setK] = useStepOverride(step, 2);
  const [c, setC] = useState<[number, number]>([3.3, 68]);
  const [done, mark] = useReto("geiser-duda");
  const fits = useDiferido(() => geiserFits(), 800);
  const rc = resp(GEISER_2, c[0], c[1]);
  useEffect(() => {
    if (step === 3 && rc[0] >= 0.4 && rc[0] <= 0.6 && !done) mark();
  }, [step, rc, done, mark]);
  const fila = fits?.find((f) => f.k === k);
  const mixK = step === 1 ? fila?.run.mix : step >= 2 ? GEISER_2 : undefined;
  const R = step === 1 && mixK ? eStep(mixK, GEISER) : step >= 2 ? G_R : undefined;

  const readout =
    step === 0 ? (
      <Readout label="Old Faithful (dataset faithful de R)" value="272 erupciones" sub="duración y espera hasta la siguiente" />
    ) : step === 1 ? (
      fila ? <Readout label={`${k} ${k === 1 ? "campana" : "campanas"}`} value={`BIC ${fmt(fila.bic, 1)}`} sub="más bajo, mejor" /> : <Readout label="Ajustando 5 mezclas…" value="—" />
    ) : step === 3 ? (
      <Readout label={`Erupción de ${fmt(c[0], 1)} min, espera ${fmt(c[1], 0)} min`} value={`${pct(rc[0])} · ${pct(rc[1])}`} sub="corta · larga" />
    ) : (
      <Readout label="Pesos de la mezcla" value={`${pct(GEISER_2.w[0])} · ${pct(GEISER_2.w[1])}`} sub="cortas · largas" />
    );

  return (
    <Frame
      readout={readout}
      controls={
        step === 1 ? (
          <Range label="k" value={k} min={1} max={5} step={1} onChange={setK} format={(v) => fmt(v, 0)} />
        ) : step === 3 ? (
          <RetoBadge done={done}>dos grupos entre 40 % y 60 %</RetoBadge>
        ) : undefined
      }
    >
      <Canvas label="Erupciones del géiser Old Faithful: duración contra espera hasta la siguiente, agrupadas por una mezcla gaussiana">
        {(w, h) => {
          const conCurva = step === 1;
          const corte = conCurva ? h - Math.max(96, h * 0.34) : h;
          const tTop = conCurva && h < 460 ? 64 : MR.T;
          const s = makeScale(w, corte, G_X, G_Y, { ...MR, T: tTop, B: conCurva ? 24 : 42 });
          const sb =
            conCurva && fits
              ? makeScale(w, h, [0.6, 5.4], (() => {
                  const v = fits.map((f) => f.bic);
                  const pad = (Math.max(...v) - Math.min(...v)) * 0.12;
                  return [Math.min(...v) - pad, Math.max(...v) + pad] as [number, number];
                })(), { L: 52, R: 14, T: corte + 22, B: 30 })
              : null;
          return (
            <>
              <Axes s={s} xt={[2, 3, 4, 5]} yt={[40, 60, 80, 100]} yf={minutos} xl={conCurva ? undefined : "Duración de la erupción (min)"} yl="Espera (min)" />
              {mixK?.g.map((g, j) => (
                <Elipse key={j} g={g} s={s} ns={2} color={COLORES[j % COLORES.length]} fill={COLORES[j % COLORES.length]} />
              ))}
              <Puntos pts={GEISER} s={s} R={R} r={3.6} colores={R ? undefined : GEISER.map(() => GRIS)} />
              <Layer on={step >= 3}>
                <circle cx={s.sx(GEISER[DUDOSO[1]].x)} cy={s.sy(GEISER[DUDOSO[1]].y)} r={9} fill="none" stroke="#0a0a0a" strokeWidth={1.8} />
              </Layer>
              <Layer on={step === 3} interactive={step === 3}>
                <Handle cx={s.sx(c[0])} cy={s.sy(c[1])} r={9} fill={colorMezcla(rc)} color="#0a0a0a" pulse label="Erupción imaginaria" onDrag={(px, py) => setC([clamp(s.ix(px), 1.4, 5.4), clamp(s.iy(py), 40, 98)])} />
              </Layer>
              {sb && fits && (
                <>
                  <line x1={sb.L} x2={w - sb.R} y1={h - sb.B} y2={h - sb.B} stroke="rgba(10,10,15,.2)" />
                  {fits.map((f) => (
                    <text key={f.k} x={sb.sx(f.k)} y={h - sb.B + 16} textAnchor="middle" fontSize={11.5} fill="var(--muted)">
                      k={f.k}
                    </text>
                  ))}
                  <CurvaBic s={sb} filas={fits} k={k} titulo="BIC · más bajo, mejor" />
                </>
              )}
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}
