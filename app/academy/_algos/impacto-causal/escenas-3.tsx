"use client";

import { useState } from "react";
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
  useStepReset,
} from "@/app/academy/_kit";
import { Clip, MT, banda, camino, mil, pct, pv, sg } from "./comun";
import { CAMBIO, COOKIE, SEMANAS, TRAFICO, contrafactual, cookieTest, did, novedad, pVariantes } from "./math";

const GRIS = "#64748b";

/* ═══════════════════════ 8. Diferencias en diferencias ═══════════════════════ */

export function EscenaDiD() {
  return (
    <Scene
      id="did"
      eyebrow="Una idea de 1854"
      title="Diferencias en diferencias: comparar cómo cambió cada grupo"
      steps={[
        <>
          <span className="ac-year">1854</span>
          <p>
            En Londres, dos compañías llevaban agua a los mismos barrios. Entre los brotes de cólera de 1849 y de 1854, la
            Lambeth movió su toma río arriba, lejos de las cloacas; la Southwark &amp; Vauxhall siguió tomando del tramo
            sucio.
          </p>
          <p>
            John Snow comparó cómo cambiaron las muertes en cada grupo de casas: los de Lambeth estaban algo peor en 1849 y
            mucho mejor en 1854. Es la misma idea que usaste recién.
          </p>
        </>,
        <>
          <p>
            Tus datos en cuatro números: el promedio semanal de tus notas y del control, antes y después. La línea punteada
            es tu contrafactual: lo que habrían hecho tus notas si hubieran crecido igual que el control.
          </p>
          <div className="ac-eq">efecto = (T_desp / T_antes) ÷ (C_desp / C_antes) − 1</div>
          <p>
            Es la <Term k="diferencias-en-diferencias">diferencia en diferencias</Term> en proporciones (en logaritmos,
            una resta de restas). La distancia entre la punta negra y la punteada es lo tuyo.
          </p>
        </>,
        <>
          <p>
            Todo depende de un supuesto: sin tu cambio, los dos grupos se habrían movido en paralelo. Son las{" "}
            <Term k="tendencias-paralelas">tendencias paralelas</Term>, y no se pueden probar en el período después, sólo
            revisar que se cumplían antes.
          </p>
          <p>
            <span className="ac-try">Probá: cambiá el control por notas de otro tema</span>
            <br />
            Esas notas no tienen la ola de temporada. El supuesto se rompe y el método te devuelve casi toda la suba como
            si fuera tuya.
          </p>
        </>,
        <>
          <span className="ac-year">1994</span>
          <p>
            David Card y Alan Krueger usaron esta comparación en un estudio famoso: encuestaron 410 locales de comida rápida
            en Nueva Jersey, que subió el salario mínimo en abril de 1992, y en el este de Pensilvania, que no lo subió. No
            encontraron la caída de empleo que se esperaba.
          </p>
          <p>
            El resultado se discutió durante años, justamente sobre si Pensilvania era un buen control. La técnica es tan
            buena como el grupo de comparación que elegís.
          </p>
        </>,
      ]}
      graphic={(step) => <DiDGraphic step={step} />}
    />
  );
}

function DiDGraphic({ step }: { step: number }) {
  const [ctl, setCtl] = useState<"ctrl" | "otro">("ctrl");
  useStepReset(step, (s) => {
    if (s !== 2) setCtl("ctrl");
  });
  const d = did(CAMBIO, 8, ctl);
  const cf = d.t.a * (1 + d.c.cambio);
  const visible = step >= 1;
  return (
    <Frame
      readout={
        visible ? (
          <Readout label={ctl === "ctrl" ? "Control: mismo tema" : "Control: otro tema (sin temporada)"} value={`efecto ${sg(d.efecto, 1)}`} sub={`tus notas ${sg(d.t.cambio, 0)} · control ${sg(d.c.cambio, 0)}`} />
        ) : (
          <Readout label="Snow comparó grupos de casas" value="antes y después" sub="tus notas y el control, igual" />
        )
      }
      controls={
        step === 2 ? (
          <>
            <Btn active={ctl === "ctrl"} onClick={() => setCtl("ctrl")}>
              Mismo tema
            </Btn>
            <Btn active={ctl === "otro"} onClick={() => setCtl("otro")}>
              Otro tema
            </Btn>
          </>
        ) : undefined
      }
    >
      <Canvas label="Promedio semanal de tus notas y del control antes y después del cambio, con el contrafactual punteado">
        {(w, h) => {
          const s = makeScale(w, h, [-0.35, 1.35], [0, 16000], MT);
          const P = (x: number, y: number, c: string) => <circle cx={s.sx(x)} cy={s.sy(y)} r={7} fill={c} stroke="#fff" strokeWidth={2} />;
          const cC = ctl === "ctrl" ? "var(--coral)" : GRIS;
          return (
            <>
              <Axes s={s} xt={[0, 1]} yt={[0, 4000, 8000, 12000, 16000]} xf={(v) => (v === 0 ? "8 semanas antes" : "8 semanas después")} yf={mil} yl="Clics por semana (promedio)" />
              <Layer on={visible}>
                <line x1={s.sx(0)} y1={s.sy(d.c.a)} x2={s.sx(1)} y2={s.sy(d.c.b)} stroke={cC} strokeWidth={2.6} />
                {P(0, d.c.a, cC)}
                {P(1, d.c.b, cC)}
                <line x1={s.sx(0)} y1={s.sy(d.t.a)} x2={s.sx(1)} y2={s.sy(cf)} stroke="#0a0a0a" strokeWidth={2} strokeDasharray="6 5" opacity={0.6} />
                <line x1={s.sx(0)} y1={s.sy(d.t.a)} x2={s.sx(1)} y2={s.sy(d.t.b)} stroke="#0a0a0a" strokeWidth={2.6} />
                {P(0, d.t.a, "#0a0a0a")}
                {P(1, d.t.b, "#0a0a0a")}
                <circle cx={s.sx(1)} cy={s.sy(cf)} r={6} fill="#fff" stroke="#0a0a0a" strokeWidth={2} strokeDasharray="2 2" />
                <line x1={s.sx(1) + 14} x2={s.sx(1) + 14} y1={s.sy(d.t.b)} y2={s.sy(cf)} stroke="var(--cyan)" strokeWidth={3} />
                <text x={s.sx(1) + 20} y={(s.sy(d.t.b) + s.sy(cf)) / 2 + 4} fontSize={12} fontWeight={700} fill="var(--cyan)">
                  {sg(d.efecto, 0)}
                </text>
                <g fontSize={12} fontWeight={600}>
                  <text x={s.sx(0) - 12} y={s.sy(d.t.a) - 10} textAnchor="end" fill="#0a0a0a">
                    tus notas
                  </text>
                  <text x={s.sx(0) - 12} y={s.sy(d.c.a) + 18} textAnchor="end" fill={cC}>
                    control
                  </text>
                </g>
              </Layer>
              <Layer on={!visible}>
                <text x={w / 2} y={s.sy(8000)} textAnchor="middle" fontSize={13} fill="var(--muted)">
                  Lambeth vs Southwark &amp; Vauxhall · 1849 → 1854
                </text>
              </Layer>
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}

/* ═══════════════════════ 9. El contrafactual con una serie de control ═══════════════════════ */

const H = 12;

export function EscenaContrafactual() {
  const real = contrafactual(CAMBIO, H);
  const plac = contrafactual(40, H);
  return (
    <Scene
      id="contrafactual"
      eyebrow="Google, 2015"
      title="Pronosticar el mundo donde no hiciste el cambio"
      steps={[
        <>
          <span className="ac-year">2015</span>
          <p>
            Kay Brodersen y su equipo en Google publican en <em>The Annals of Applied Statistics</em> un método para medir
            campañas sin grupo sorteado, junto con un paquete de R llamado CausalImpact.
          </p>
          <p>
            La idea: usar series que tu cambio no tocó (el control) para pronosticar semana a semana qué habrían hecho tus
            notas sin él. Las cuatro medias de la escena anterior se vuelven una serie entera.
          </p>
        </>,
        <>
          <p>
            Primero, en las semanas previas al cambio, se aprende la relación entre tus notas y el control con una{" "}
            <Term k="regresion">regresión</Term>, como en la lección de regresión lineal:
          </p>
          <div className="ac-eq">ŷ = a + b · control</div>
          <p>
            La línea <span className="ac-c">cian</span> punteada es ese ajuste: sigue a la negra de cerca porque las dos
            viven la misma temporada.
          </p>
        </>,
        <>
          <p>
            Después del cambio, la cian sigue con lo que dicta el control: es el <Term k="contrafactual">contrafactual</Term>
            , con una banda de incertidumbre. La distancia entre la negra y la banda es el efecto.
          </p>
          <p>
            <span className="ac-try">Probá: arrastrá la fecha del cambio</span>
            <br />
            En la semana real da {sg(real.efecto, 1)} en las {H} semanas siguientes, con un rango de {sg(real.lo, 1)} a{" "}
            {sg(real.hi, 1)}. El efecto que puse en los datos es +8 %.
          </p>
        </>,
        <>
          <p>
            La prueba de fuego es un <Term k="test-placebo">test placebo</Term>: poner la fecha donde no pasó nada. En la
            semana 40 el método da {sg(plac.efecto, 1)}, con un rango que incluye el cero. Si un placebo diera un efecto
            claro, el método estaría viendo fantasmas.
          </p>
          <p>
            La banda de acá es una versión simplificada. CausalImpact suma la incertidumbre de a y b, la tendencia y la
            estacionalidad propias, y que una semana se parece a la anterior; la lección de series temporales cubre esa
            parte.
          </p>
        </>,
      ]}
      graphic={(step) => <ContrafactualGraphic step={step} />}
    />
  );
}

function ContrafactualGraphic({ step }: { step: number }) {
  const [d, setD] = useStepOverride(step, step === 3 ? 40 : CAMBIO);
  const c = contrafactual(d, H);
  const post = step >= 2;
  const cero = c.lo <= 0 && c.hi >= 0;
  const xs = Array.from({ length: c.fin - d }, (_, i) => d + i);
  return (
    <Frame
      readout={
        post ? (
          <Readout label={`Efecto en las ${H} semanas desde la ${d}`} value={sg(c.efecto, 1)} sub={`rango ${sg(c.lo, 1)} a ${sg(c.hi, 1)}${cero ? " · incluye el cero" : ""}`} />
        ) : step === 1 ? (
          <Readout label="Ajuste antes del cambio" value={`ŷ = ${fmt(c.a, 0)} + ${fmt(c.b, 2)}·control`} sub={`error típico: ${fmt(c.sd, 0)} clics por semana`} />
        ) : (
          <Readout label="Tus notas y el control" value="dos series" sub="la que tocaste y la que no" />
        )
      }
    >
      <Canvas label="Clics semanales reales de tus notas, el contrafactual pronosticado con el control y su banda">
        {(w, h) => {
          const s = makeScale(w, h, [0, SEMANAS], [0, 17000], MT);
          return (
            <>
              <Clip id="cf-clip" s={s} />
              <Axes s={s} xt={[0, 26, 52, 78, 104]} yt={[0, 5000, 10000, 15000]} yf={mil} xl="Semana" yl="Clics por semana" />
              <g clipPath="url(#cf-clip)">
                <Layer on={step === 0}>
                  <path d={camino(s, TRAFICO.map((p) => [p.t, p.ctrl]))} fill="none" stroke="var(--coral)" strokeWidth={1.6} />
                </Layer>
                <Layer on={post}>
                  <rect x={s.sx(d)} width={s.sx(c.fin) - s.sx(d)} y={s.T} height={h - s.T - s.B} fill="rgba(8,145,178,.06)" />
                  {xs.length > 1 && (
                    <path
                      d={banda(
                        s,
                        xs,
                        xs.map((t) => c.pred[t] - 1.96 * c.sd),
                        xs.map((t) => c.pred[t] + 1.96 * c.sd),
                      )}
                      fill="rgba(8,145,178,.22)"
                    />
                  )}
                </Layer>
                <path d={camino(s, TRAFICO.map((p) => [p.t, p.trat]))} fill="none" stroke="#0a0a0a" strokeWidth={1.8} />
                <Layer on={step >= 1}>
                  <path d={camino(s, TRAFICO.slice(0, post ? c.fin : d).map((p) => [p.t, c.pred[p.t]]))} fill="none" stroke="var(--cyan)" strokeWidth={2.2} strokeDasharray="6 4" />
                </Layer>
              </g>
              <g fontSize={12} fontWeight={600}>
                <text x={s.L + 6} y={s.T + 14} fill="#0a0a0a">
                  tus notas
                </text>
                {step === 0 && (
                  <text x={s.L + 6} y={s.T + 30} fill="var(--coral)">
                    control
                  </text>
                )}
                {step >= 1 && (
                  <text x={s.L + 6} y={s.T + 30} fill="var(--cyan)">
                    {post ? "sin el cambio (pronóstico)" : "ajuste con el control"}
                  </text>
                )}
              </g>
              <Layer on={step >= 1}>
                <line x1={s.sx(d)} x2={s.sx(d)} y1={s.T} y2={h - s.B} stroke="#0a0a0a" strokeDasharray="3 3" />
              </Layer>
              <Layer on={post} interactive>
                <Handle cx={s.sx(d)} cy={s.sy(1500)} pulse={step === 2} label="Fecha del cambio" onDrag={(px) => setD(Math.round(clamp(s.ix(px), 20, 92)))} />
              </Layer>
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}

/* ═══════════════════════ 10. Dónde falla ═══════════════════════ */

const PV = pVariantes(20);

export function EscenaFalla() {
  return (
    <Scene
      id="falla"
      eyebrow="Dónde falla"
      title="Tres formas de encontrar un efecto que no existe"
      steps={[
        <>
          <p>
            «¿Y si en vez de dos títulos pruebo veinte?» Cada barra es una variante comparada contra el original, y{" "}
            <strong>todas son iguales al original</strong> (tests A/A). La línea es 0,05.
          </p>
          <p>
            <span className="ac-try">Probá: sumá variantes</span>
            <br />
            Con 20 variantes, la probabilidad de que alguna «gane» por azar es 64 %. Acá ganó la número 12. Son las{" "}
            <Term k="comparaciones-multiples">comparaciones múltiples</Term>.
          </p>
        </>,
        <>
          <p>
            El arreglo más simple es la corrección de Bonferroni: con k comparaciones, pedirle a cada una p &lt; 0,05 / k.
            La línea <span className="ac-k">coral</span> baja y la variante 12 deja de ganar.
          </p>
          <p>
            Lo mismo vale para las métricas: si mirás clics, tiempo, rebote y suscripciones, alguna va a moverse. Elegí la
            métrica principal antes de empezar.
          </p>
        </>,
        <>
          <p>
            Segundo: el <Term k="efecto-novedad">efecto novedad</Term>. La gente hace clic en lo que cambió porque es nuevo,
            y a las semanas el efecto se apaga. La curva muestra la mejora medida según cuánto dure el test; la línea
            punteada es la mejora real a largo plazo (ilustrativa).
          </p>
          <p>
            <span className="ac-try">Probá: alargá el test</span>
            <br />
            Con una semana medís {sg(novedad(1), 0)}; con ocho, {sg(novedad(8), 0)}.
          </p>
        </>,
        <>
          <p>
            Tercero, cuando no hay sorteo: que otra cosa pase la misma semana. Una actualización del algoritmo de Google,
            una nota que se viraliza, una caída del sitio. Si toca a tus notas y no al control, el método se la asigna a
            tu cambio. Anotá todo lo que pasó en esas semanas antes de mirar el resultado.
          </p>
          <p>Y el control tiene que quedar limpio: si tu cambio también lo afecta (enlaces internos, la misma portada), el efecto se achica.</p>
        </>,
      ]}
      graphic={(step) => <FallaGraphic step={step} />}
    />
  );
}

function FallaGraphic({ step }: { step: number }) {
  const [k, setK] = useStepOverride(step, 20);
  const [sem, setSem] = useStepOverride(step, 1);
  const variantes = step <= 1;
  const corte = step === 1 ? 0.05 / k : 0.05;
  const ganan = PV.slice(0, k).filter((p) => p < corte).length;
  return (
    <Frame
      readout={
        variantes ? (
          <Readout label={`${k} variantes iguales al original`} value={step === 1 ? `${ganan} ganan` : `${pct(1 - 0.95 ** k, 0)} de chance`} sub={step === 1 ? `exigiendo p < ${fmt(corte, 4)}` : `de algún falso ganador · acá ganan ${ganan}`} />
        ) : (
          <Readout label={`Mejora medida con un test de ${sem} semana${sem === 1 ? "" : "s"}`} value={sg(novedad(sem), 1)} sub="la real a largo plazo: +2,0 %" />
        )
      }
      controls={
        step === 0 ? (
          <Range label="Variantes" value={k} min={1} max={20} step={1} onChange={setK} format={(v) => fmt(v, 0)} />
        ) : step === 2 ? (
          <Range label="Semanas de test" value={sem} min={1} max={12} step={1} onChange={setSem} format={(v) => fmt(v, 0)} />
        ) : undefined
      }
    >
      <Canvas label={variantes ? "p-valor de cada variante comparada con el original" : "Mejora medida según la duración del test"}>
        {(w, h) => {
          if (variantes) {
            const s = makeScale(w, h, [0.4, 20.6], [0, 1], MR);
            const bw = Math.max(3, (s.sx(1) - s.sx(0)) * 0.7);
            return (
              <>
                <Axes s={s} xt={[1, 5, 10, 15, 20]} yt={[0, 0.25, 0.5, 0.75, 1]} yf={(v) => fmt(v, 2)} xl="Variante" yl="p-valor" />
                {PV.slice(0, k).map((p, i) => (
                  <rect key={i} x={s.sx(i + 1) - bw / 2} y={s.sy(p)} width={bw} height={s.sy(0) - s.sy(p)} rx={2} fill={p < corte ? "var(--coral)" : "rgba(10,10,15,.22)"} />
                ))}
                <line x1={s.L} x2={w - s.R} y1={s.sy(0.05)} y2={s.sy(0.05)} stroke="#0a0a0a" strokeDasharray="4 4" />
                <Layer on={step === 1}>
                  <line x1={s.L} x2={w - s.R} y1={s.sy(corte)} y2={s.sy(corte)} stroke="var(--coral)" strokeWidth={2} />
                </Layer>
                <text x={w - s.R - 4} y={s.sy(0.05) - 6} textAnchor="end" fontSize={12} fill="var(--muted)">
                  0,05
                </text>
              </>
            );
          }
          const s = makeScale(w, h, [1, 12], [0, 0.1], MR);
          const pts: [number, number][] = Array.from({ length: 111 }, (_, i) => {
            const x = 1 + (11 * i) / 110;
            return [x, novedad(x)];
          });
          return (
            <>
              <Axes s={s} xt={[1, 2, 4, 6, 8, 10, 12]} yt={[0, 0.02, 0.04, 0.06, 0.08, 0.1]} yf={(v) => pct(v, 0)} xl="Semanas de test" yl="Mejora medida" />
              <Layer on={step === 3}>
                <rect x={s.sx(1)} width={s.sx(2) - s.sx(1)} y={s.T} height={h - s.T - s.B} fill="rgba(240,82,31,.1)" />
                <text x={s.sx(1) + 4} y={s.T + 14} fontSize={12} fill="var(--coral)">
                  muy corto
                </text>
              </Layer>
              <line x1={s.L} x2={w - s.R} y1={s.sy(0.02)} y2={s.sy(0.02)} stroke="#0a0a0a" strokeDasharray="5 4" />
              <path d={camino(s, pts)} fill="none" stroke="var(--cyan)" strokeWidth={2.6} />
              <circle cx={s.sx(sem)} cy={s.sy(novedad(sem))} r={7} fill="#fff" stroke="var(--cyan)" strokeWidth={3} />
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}

/* ═══════════════════════ 11. Caso real: Cookie Cats ═══════════════════════ */

export function EscenaCookie() {
  const r1 = cookieTest("r1", 1);
  const r7 = cookieTest("r7", 1);
  return (
    <Scene
      id="cookie"
      eyebrow="Caso real · Cookie Cats"
      title="Mover una puerta del nivel 30 al 40"
      steps={[
        <>
          <p>
            Cookie Cats es un juego para celulares de Tactile Entertainment. En ciertos niveles aparece una puerta: para
            seguir tenés que esperar o pagar. El equipo probó moverla del nivel 30 al 40.
          </p>
          <p>
            Los datos del test son públicos (circulan por Kaggle y DataCamp): {fmt(COOKIE.n30 + COOKIE.n40, 0)} jugadores
            nuevos, sorteados entre la puerta en el nivel 30 ({fmt(COOKIE.n30, 0)}) y en el 40 ({fmt(COOKIE.n40, 0)}). Las
            cuentas de esta escena salen de ese archivo.
          </p>
        </>,
        <>
          <p>
            Primera métrica: cuántos vuelven a jugar al día siguiente. Con la puerta en el 30, {pct(r1.pA)}; en el 40,{" "}
            {pct(r1.pB)}. Las rayas son los intervalos de confianza del 95 %.
          </p>
          <p>
            p = {fmt(r1.p, 3)}: arriba de 0,05. Con esta métrica no hay evidencia de diferencia.
          </p>
        </>,
        <>
          <p>
            Segunda métrica: cuántos siguen jugando a la semana. Con la puerta en el 30, {pct(r7.pA)}; en el 40, {pct(r7.pB)}.
            Menos de un punto de diferencia, pero con 90.000 jugadores el p-valor da {fmt(r7.p, 4)}.
          </p>
          <p>
            <span className="ac-try">Probá: usá menos jugadores</span>
            <br />
            Con las mismas tasas y menos gente, el intervalo se ensancha. Buscá la fracción más chica con la que la semana
            todavía da p &lt; 0,05.
          </p>
        </>,
        <>
          <p>
            La conclusión que suele sacarse: mover la puerta al 40 baja un poco la retención a la semana, así que conviene
            dejarla en el 30. Ojo con dos cosas que ya viste: miramos dos métricas (dos chances de encontrar algo) y la
            diferencia es chica, así que sólo se ve con mucha gente.
          </p>
          <p>Antes de testear, decidí cuál de las dos manda. Si era la del día 1, el test no encontró nada.</p>
        </>,
      ]}
      graphic={(step) => <CookieGraphic step={step} />}
    />
  );
}

function CookieGraphic({ step }: { step: number }) {
  const [f, setF] = useState(1);
  const [done, mark] = useReto("cookie-minimo");
  useStepReset(step, (s) => {
    if (s !== 2) setF(1);
  });
  const dia: "r1" | "r7" = step <= 1 ? "r1" : "r7";
  const t = cookieTest(dia, f);
  const ci = (p: number, n: number) => 1.96 * Math.sqrt((p * (1 - p)) / n);
  const mover = (v: number) => {
    setF(v);
    if (v <= 0.42 && cookieTest("r7", v).p < 0.05) mark();
  };
  const dom: [number, number] = dia === "r1" ? [0.41, 0.47] : [0.16, 0.21];
  return (
    <Frame
      readout={
        step === 0 ? (
          <Readout label="Jugadores sorteados" value={fmt(COOKIE.n30 + COOKIE.n40, 0)} sub="puerta en nivel 30 · puerta en nivel 40" />
        ) : (
          <Readout label={`${dia === "r1" ? "Vuelven al día siguiente" : "Siguen a la semana"} · ${fmt(t.nA + t.nB, 0)} jugadores`} value={`${sg(t.pB - t.pA, 2).replace(" %", " puntos")}`} sub={`p = ${pv(t.p)} · ${t.p < 0.05 ? "significativa" : "no significativa"}`} />
        )
      }
      controls={
        step === 2 ? (
          <>
            <Range label="Fracción de jugadores" value={f} min={0.05} max={1} step={0.01} onChange={mover} format={(v) => pct(v, 0)} />
            <RetoBadge done={done}>p &lt; 0,05 con 42 % o menos</RetoBadge>
          </>
        ) : undefined
      }
    >
      <Canvas label="Retención con la puerta en el nivel 30 y en el 40, con intervalos de confianza">
        {(w, h) => {
          const s = makeScale(w, h, [-0.6, 1.6], dom, MR);
          const g = [
            { x: 0, p: t.pA, n: t.nA, c: GRIS, t: "Puerta en nivel 30" },
            { x: 1, p: t.pB, n: t.nB, c: "var(--cyan)", t: "Puerta en nivel 40" },
          ];
          const tk = dia === "r1" ? [0.42, 0.44, 0.46] : [0.17, 0.18, 0.19, 0.2];
          return (
            <>
              <Clip id="ck-clip" s={s} />
              <Axes s={s} xt={[]} yt={tk} yf={(v) => pct(v, 0)} yl={dia === "r1" ? "Vuelven al día siguiente" : "Siguen jugando a la semana"} />
              <g clipPath="url(#ck-clip)">
                {g.map((G) => {
                  const e = ci(G.p, G.n);
                  return (
                    <g key={G.t}>
                      <line x1={s.sx(G.x)} x2={s.sx(G.x)} y1={s.sy(G.p - e)} y2={s.sy(G.p + e)} stroke={G.c} strokeWidth={3} />
                      <line x1={s.sx(G.x) - 12} x2={s.sx(G.x) + 12} y1={s.sy(G.p - e)} y2={s.sy(G.p - e)} stroke={G.c} strokeWidth={3} />
                      <line x1={s.sx(G.x) - 12} x2={s.sx(G.x) + 12} y1={s.sy(G.p + e)} y2={s.sy(G.p + e)} stroke={G.c} strokeWidth={3} />
                      <circle cx={s.sx(G.x)} cy={s.sy(G.p)} r={8} fill={G.c} stroke="#fff" strokeWidth={2} />
                      <text x={s.sx(G.x) + 16} y={s.sy(G.p) + 4} fontSize={12.5} fontWeight={700} fill="var(--fg)">
                        {pct(G.p)}
                      </text>
                    </g>
                  );
                })}
              </g>
              {g.map((G) => (
                <text key={G.t} x={s.sx(G.x)} y={h - s.B + 20} textAnchor="middle" fontSize={12} fontWeight={600} fill={G.c}>
                  {G.t}
                </text>
              ))}
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}
