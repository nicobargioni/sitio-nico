"use client";

import { useMemo, useState } from "react";
import { Axes, Btn, Canvas, Frame, Layer, MR, Range, Readout, Scene, Term, fmt, makeScale, type Sc } from "@/app/academy/_kit";
import { exactitud, predecir } from "../_arboles-comun/arbol";
import { Clip, FronteraGrilla, MapaGrilla, MapaRegiones, Puntos, linea, pct } from "../_arboles-comun/dibujo";
import {
  ACC_ARBOL,
  ACC_BOSQUE,
  ACC_UNO,
  BUEY,
  COB,
  COB_ARBOL,
  COB_B,
  COB_BOSQUE,
  COB_TEST,
  NG,
  OOB,
  SIGMA,
  apuestas,
  arbolDeBolsa,
  bolsa,
  errTeorico,
  grillaPromedio,
  grillasBosque,
} from "./math";

export const COB_T = [-4, -2, 0, 2, 4];
export const cobScale = (w: number, h: number, m = MR) => makeScale(w, h, [COB_B[0], COB_B[1]], [COB_B[2], COB_B[3]], m);
export const kmF = (v: number) => fmt(v, 0);

/** El local, en el centro del plano. */
export function Local({ s }: { s: Sc }) {
  return (
    <g pointerEvents="none">
      <rect x={s.sx(0) - 7} y={s.sy(0) - 7} width={14} height={14} rx={3} fill="#0a0a0a" stroke="#fff" strokeWidth={2} />
      <text x={s.sx(0)} y={s.sy(0) + 22} textAnchor="middle" fontSize={11.5} fontWeight={700} fill="#0a0a0a" stroke="#fff" strokeWidth={3} paintOrder="stroke">
        local
      </text>
    </g>
  );
}

export function EjesCob({ s, labels = true }: { s: Sc; labels?: boolean }) {
  return <Axes s={s} xt={COB_T} yt={COB_T} xf={kmF} yf={kmF} xl={labels ? "km al este del local" : undefined} yl={labels ? "km al norte" : undefined} />;
}

/* ═══════════════════════ 1. Un árbol solo no alcanza ═══════════════════════ */

const N_TIEMPO = COB.filter((d) => d.c).length;

export function EscenaIntro() {
  return (
    <Scene
      id="uno-solo"
      eyebrow="Empecemos por vos"
      title="Le preguntaste a un solo árbol"
      steps={[
        <>
          <p>
            Tenés un local de comida y querés saber hasta dónde prometer «llega en 30 minutos». Cada punto es un pedido del
            mes pasado, ubicado según la dirección de entrega.
          </p>
          <p>
            <span className="ac-c">Cian</span>: llegó a tiempo. <span className="ac-k">Coral</span>: llegó tarde. Son {COB.length}{" "}
            pedidos ilustrativos; {N_TIEMPO} llegaron bien.
          </p>
        </>,
        <>
          <p>
            Con lo de la lección anterior, entrenás un <Term k="arbol">árbol de decisión</Term> y te dibuja la{" "}
            <Term k="frontera-de-decision">frontera</Term> de la zona como un rompecabezas de rectángulos.
          </p>
          <p>
            <span className="ac-try">Probá: tocá «Otro árbol»</span>
            <br />
            Cada árbol se entrenó con un sorteo distinto de los mismos pedidos. La zona cambia de forma cada vez: el árbol tiene <Term k="varianza-alta">varianza alta</Term>.
          </p>
        </>,
        <>
          <p>¿A cuál le creés? Acá están las fronteras de 25 de esos árboles a la vez, en coral. Ninguna es redonda.</p>
          <p>Pero sus errores apuntan para lados distintos. El promedio de los 25, la línea negra, se redondea y se acerca a la forma de la zona real.</p>
        </>,
        <>
          <p>
            Eso es un <Term k="random-forest">random forest</Term>: cientos de árboles distintos a propósito, y la respuesta
            es lo que dice la mayoría. Es un <Term k="ensamble">ensamble</Term>.
          </p>
          <p>
            Con 1.000 pedidos nuevos, el árbol entrenado con todos los datos tiene una{" "}
            <Term k="exactitud">exactitud</Term> de {pct(ACC_ARBOL)}. El bosque de 100,{" "}
            {pct(ACC_BOSQUE)}. Esta lección te muestra de dónde sale esa diferencia y cuándo no alcanza.
          </p>
        </>,
      ]}
      graphic={(step) => <IntroGraphic step={step} />}
    />
  );
}

function IntroGraphic({ step }: { step: number }) {
  const [k, setK] = useState(0);
  const t = COB_BOSQUE.arboles[k % COB_BOSQUE.arboles.length];
  const acc = useMemo(() => exactitud(COB_TEST, (f) => predecir(t, f)), [t]);
  const g25 = useMemo(() => (step >= 2 ? grillasBosque().slice(0, 25) : []), [step]);
  const prom25 = useMemo(() => (step === 2 ? grillaPromedio(25) : null), [step]);
  const prom100 = useMemo(() => (step === 3 ? grillaPromedio(100) : null), [step]);
  const readout =
    step === 0 ? (
      <Readout label="Pedidos del mes pasado" value={`${N_TIEMPO} de ${COB.length} a tiempo`} sub="datos ilustrativos" />
    ) : step === 1 ? (
      <Readout label={`Árbol n.º ${(k % 100) + 1}`} value={`${pct(acc)} de aciertos`} sub="en 1.000 pedidos nuevos" />
    ) : step === 2 ? (
      <Readout label="25 árboles" value="25 zonas distintas" sub="negro: el promedio de todos" />
    ) : (
      <Readout label="Bosque de 100 árboles" value={`${pct(ACC_BOSQUE)} de aciertos`} sub={`un árbol suelto: ${pct(ACC_UNO)} en promedio`} />
    );
  return (
    <Frame
      readout={readout}
      controls={
        step === 1 ? (
          <Btn solid onClick={() => setK((v) => v + 1)}>
            Otro árbol
          </Btn>
        ) : undefined
      }
    >
      <Canvas label="Pedidos alrededor del local, a tiempo o tarde, con la zona que predice el modelo">
        {(w, h) => {
          const s = cobScale(w, h);
          return (
            <>
              <Clip id="rf-intro" s={s} />
              <EjesCob s={s} />
              <g clipPath="url(#rf-intro)">
                {step === 1 && <MapaRegiones t={t} s={s} b={COB_B} alfa={0.26} />}
                {step === 3 && prom100 && <MapaGrilla v={prom100} nx={NG} ny={NG} s={s} b={COB_B} />}
                {step === 2 && (
                  <>
                    {g25.map((g, i) => (
                      <FronteraGrilla key={i} v={g} nx={NG} ny={NG} s={s} b={COB_B} color="var(--coral)" ancho={1.2} opacidad={0.45} />
                    ))}
                    {prom25 && <FronteraGrilla v={prom25} nx={NG} ny={NG} s={s} b={COB_B} color="#0a0a0a" ancho={3.2} />}
                  </>
                )}
                {step === 3 && prom100 && <FronteraGrilla v={prom100} nx={NG} ny={NG} s={s} b={COB_B} color="#0a0a0a" ancho={2.4} />}
                <Puntos ds={COB} s={s} r={4.2} opacidad={step === 2 ? 0.55 : 1} />
              </g>
              <Local s={s} />
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}

/* ═══════════════════════ 2. La multitud y el buey (1907) ═══════════════════════ */

export function EscenaMultitud() {
  return (
    <Scene
      id="multitud"
      eyebrow="De dónde sale · 1907"
      title="787 apuestas sobre un buey"
      steps={[
        <>
          <span className="ac-year">1907</span>
          <p>
            En una feria de ganado en Plymouth, Inglaterra, la gente pagaba por adivinar cuánto iba a pesar un buey una vez
            faenado. Francis Galton juntó las 787 tarjetas y lo publicó en la revista <em>Nature</em> con el título{" "}
            <em>Vox Populi</em>.
          </p>
          <p>
            La apuesta del medio, la <Term k="mediana">mediana</Term>, fue 1.207 libras. El buey pesó 1.198: menos de 1 % de
            diferencia.
          </p>
        </>,
        <>
          <p>
            ¿Por qué funciona? Cada apuesta se equivoca, pero unos se pasan y otros no llegan, y al promediar los errores se
            cancelan. Los puntos son apuestas ilustrativas con un error típico de {SIGMA} libras.
          </p>
          <p>
            <span className="ac-try">Probá: cambiá cuántas personas opinan</span>
            <br />
            La línea cian es el promedio. Su error típico baja como σ/√B: con 100 personas, diez veces menos.
          </p>
        </>,
        <>
          <p>
            La trampa: eso vale si cada uno piensa por su cuenta. Si todos escucharon el mismo rumor, sus errores van para el
            mismo lado. Eso es la <Term k="correlacion">correlación</Term> ρ entre los errores.
          </p>
          <div className="ac-eq">error² del promedio = ρ·σ² + (1 − ρ)·σ²/B</div>
          <p>
            <span className="ac-try">Probá: subí ρ</span> Por más gente que sumes, el primer término no baja nunca.
          </p>
        </>,
        <>
          <span className="ac-year">2001</span>
          <p>
            Leo Breiman, el mismo de CART, llevó esa idea a los árboles. En 1996 propuso el <Term k="bagging">bagging</Term>:
            entrenar muchos árboles con sorteos distintos de los datos y promediarlos. En 2001 publicó <em>Random Forests</em>,
            que además sortea variables para que los árboles se parezcan menos entre sí. Retomaba ideas de Tin Kam Ho, que en
            1995 había usado el nombre «random decision forests».
          </p>
          <p>Toda la lección sale de esa fórmula: muchos árboles (B grande) que se equivoquen distinto (ρ chico).</p>
        </>,
      ]}
      graphic={(step) => <MultitudGraphic step={step} />}
    />
  );
}

function MultitudGraphic({ step }: { step: number }) {
  const [B, setB] = useState(30);
  const [rho, setRho] = useState(0.3);
  const Bu = step === 0 ? 787 : B;
  const ru = step <= 1 ? 0 : rho;
  const ap = useMemo(() => apuestas(ru), [ru]);
  const usadas = ap.slice(0, Bu);
  const prom = usadas.reduce((a, p) => a + p.v, 0) / usadas.length;
  const readout =
    step === 0 ? (
      <Readout label="Galton, 1907 (datos publicados)" value="1.207 lb vs 1.198 lb" sub="la mediana de 787 apuestas vs el peso real" />
    ) : (
      <Readout
        label={`Promedio de ${Bu} apuesta${Bu > 1 ? "s" : ""}${ru > 0 ? ` con ρ = ${fmt(ru, 2)}` : ""}`}
        value={`${fmt(prom, 0)} lb`}
        sub={`le erra por ${fmt(Math.abs(prom - BUEY), 0)} lb · error típico esperado ${fmt(errTeorico(Bu, ru), 0)} lb`}
      />
    );
  return (
    <Frame
      readout={readout}
      controls={
        step >= 1 ? (
          <>
            <Range label="Personas (B)" value={B} min={1} max={500} step={1} onChange={setB} format={(v) => fmt(v, 0)} />
            {step >= 2 && <Range label="ρ" value={rho} min={0} max={0.9} step={0.05} onChange={setRho} format={(v) => fmt(v, 2)} />}
          </>
        ) : (
          <span className="ac-note">Puntos ilustrativos; los números de arriba son los de Galton</span>
        )
      }
    >
      <Canvas label="Apuestas sobre el peso del buey y su promedio">
        {(w, h) => {
          const top = makeScale(w, h, [850, 1550], [0, 1], { L: 20, R: 20, T: 86, B: step >= 1 ? h * 0.42 + 30 : 42 });
          const bot = makeScale(w, h, [1, 500], [0, 80], { L: 52, R: 16, T: h * 0.58 + 14, B: 36 });
          const curve = (r: number) => {
            const pts: [number, number][] = [];
            for (let b = 1; b <= 500; b += b < 20 ? 1 : 5) pts.push([b, errTeorico(b, r)]);
            return linea(pts, bot);
          };
          return (
            <>
              <g className="ac-ax">
                {[900, 1000, 1100, 1200, 1300, 1400, 1500].map((v) => (
                  <text key={v} x={top.sx(v)} y={top.h - top.B + 16} textAnchor="middle">
                    {fmt(v, 0)}
                  </text>
                ))}
                <text className="ac-axl" x={w / 2} y={top.h - top.B + 32} textAnchor="middle">
                  Peso apostado (libras)
                </text>
              </g>
              {ap.map((p, i) => (
                <circle key={i} cx={top.sx(Math.max(860, Math.min(1540, p.v)))} cy={top.sy(0.08 + p.y * 0.84)} r={i < Bu ? 2.6 : 1.6} fill={i < Bu ? "#0a0a0a" : "rgba(10,10,15,.12)"} />
              ))}
              <line x1={top.sx(BUEY)} x2={top.sx(BUEY)} y1={top.T - 6} y2={top.h - top.B} stroke="var(--coral)" strokeWidth={2.4} />
              <text x={top.sx(BUEY) + 5} y={top.T + 4} fontSize={11.5} fontWeight={600} fill="var(--coral)">
                peso real
              </text>
              <Layer on={step >= 1}>
                <line x1={top.sx(prom)} x2={top.sx(prom)} y1={top.T + 10} y2={top.h - top.B} stroke="var(--cyan)" strokeWidth={3} />
                <Axes s={bot} xt={[1, 100, 200, 300, 400, 500]} yt={[0, 40, 80]} xl="Personas que opinan (B)" yl="Error típico (lb)" />
                <path d={curve(0)} fill="none" stroke="#9aa0a8" strokeWidth={2} strokeDasharray="5 4" />
                {ru > 0 && <path d={curve(ru)} fill="none" stroke="var(--cyan)" strokeWidth={2.6} />}
                <circle cx={bot.sx(Bu)} cy={bot.sy(errTeorico(Bu, ru))} r={5} fill="#0a0a0a" />
                {ru > 0 && (
                  <text x={w - bot.R - 4} y={bot.sy(SIGMA * Math.sqrt(ru)) - 6} textAnchor="end" fontSize={11} fill="var(--cyan)" fontWeight={600}>
                    piso: σ·√ρ = {fmt(SIGMA * Math.sqrt(ru), 0)} lb
                  </text>
                )}
              </Layer>
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}

/* ═══════════════════════ 3. Bootstrap: sortear con reposición ═══════════════════════ */

export function EscenaBootstrap() {
  return (
    <Scene
      id="bootstrap"
      eyebrow="Ingrediente 1"
      title="Sortear los datos con reposición"
      steps={[
        <>
          <p>
            Para que los árboles se equivoquen distinto, cada uno tiene que ver datos un poco distintos. Pero tenés un solo
            mes de pedidos.
          </p>
          <p>
            El truco es el <Term k="bootstrap">bootstrap</Term>: sacás {COB.length} pedidos al azar <strong>con reposición</strong>,
            como bolillas que volvés a meter en el bolillero. Los puntos grandes salieron repetidos.{" "}
            <span className="ac-try">Probá: tocá «Sortear otra bolsa»</span>
          </p>
        </>,
        <>
          <p>
            Los puntos huecos no salieron nunca. Siempre son más o menos un tercio: la probabilidad de que un pedido no salga
            en ningún sorteo es
          </p>
          <div className="ac-eq">(1 − 1/n)ⁿ → 1/e ≈ 36,8 %</div>
          <p>Cada árbol entrena con unos dos tercios de los pedidos distintos, y cada árbol con otros dos tercios.</p>
        </>,
        <>
          <p>
            Este es el árbol que crece con esa bolsa. Sorteá otra y mirá cómo cambia: los rectángulos (cada uno, una <Term k="hoja">hoja</Term>) se mueven alrededor de
            los pedidos repetidos y se olvidan de los que faltaron.
          </p>
          <p>Promediar árboles entrenados así es el bagging de Breiman (por <em>bootstrap aggregating</em>).</p>
        </>,
        <>
          <p>
            Regalo extra: los pedidos que un árbol no vio sirven para evaluarlo gratis. Si cada pedido lo votan sólo los
            árboles que no lo vieron, sale el acierto <Term k="fuera-de-la-bolsa">fuera de la bolsa</Term>.
          </p>
          <p>
            Acá da {pct(OOB)}, cerca del {pct(ACC_BOSQUE)} que se mide con 1.000 pedidos nuevos. Es una estimación honesta sin
            separar un conjunto de test.
          </p>
        </>,
      ]}
      graphic={(step) => <BootstrapGraphic step={step} />}
    />
  );
}

function BootstrapGraphic({ step }: { step: number }) {
  const [k, setK] = useState(0);
  const cnt = useMemo(() => bolsa(k), [k]);
  const t = useMemo(() => (step >= 2 ? arbolDeBolsa(cnt) : COB_ARBOL), [cnt, step]);
  const fuera = cnt.filter((c) => c === 0).length;
  const rep = cnt.filter((c) => c > 1).length;
  const maxc = Math.max(...cnt);
  const tam = cnt.map((c) => (c === 0 ? 0 : 3 + 1.9 * c));
  const fueraDs = COB.filter((_, i) => cnt[i] === 0);
  const bosqueG = useMemo(() => (step === 3 ? grillaPromedio(100) : null), [step]);
  const readout =
    step === 0 ? (
      <Readout label={`Bolsa n.º ${k + 1}: ${COB.length} sorteos`} value={`${rep} pedidos repetidos`} sub={`uno salió ${maxc} veces`} />
    ) : step === 3 ? (
      <Readout label="Bosque de 100 árboles" value={`${pct(OOB)} fuera de la bolsa`} sub={`${pct(ACC_BOSQUE)} en 1.000 pedidos nuevos`} />
    ) : (
      <Readout label={`Bolsa n.º ${k + 1}`} value={`${fuera} de ${COB.length} afuera`} sub={`${pct(fuera / COB.length, 1)} · la teoría dice 36,6 % con n = 120`} />
    );
  return (
    <Frame
      readout={readout}
      controls={
        step <= 2 ? (
          <Btn solid onClick={() => setK((v) => v + 1)}>
            Sortear otra bolsa
          </Btn>
        ) : undefined
      }
    >
      <Canvas label="Pedidos sorteados con reposición: tamaño según cuántas veces salió cada uno">
        {(w, h) => {
          const s = cobScale(w, h);
          return (
            <>
              <Clip id="rf-boot" s={s} />
              <EjesCob s={s} />
              <g clipPath="url(#rf-boot)">
                {step === 2 && <MapaRegiones t={t} s={s} b={COB_B} alfa={0.26} />}
                {step === 3 && bosqueG && <MapaGrilla v={bosqueG} nx={NG} ny={NG} s={s} b={COB_B} />}
                {step < 3 ? (
                  <>
                    <Layer on={step >= 1}>
                      <Puntos ds={fueraDs} s={s} r={4} hueco />
                    </Layer>
                    <Puntos ds={COB} s={s} tam={tam} opacidad={0.9} />
                  </>
                ) : (
                  <Puntos ds={COB} s={s} r={4} />
                )}
              </g>
              <Local s={s} />
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}
