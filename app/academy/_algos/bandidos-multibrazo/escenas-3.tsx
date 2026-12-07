"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Axes, Btn, CORAL, CYAN, Canvas, Frame, MR, Range, Readout, RetoBadge, Scene, Term, fmt, makeScale, ticks, useReto, useStepReset } from "@/app/academy/_kit";
import { COLOR_POL, NOMBRE_POL, Serie, usePartida, useVisible } from "./comun";
import { CTR_A, CTR_B, PROBS, P_STAR, curvaCambio, curvaRegret, titulares } from "./math";

/* ═══════════════════════ 8. La carrera ═══════════════════════ */

const T_MAX = 5000;
const PTS = 500;
type Curvas = Record<"epsilon" | "ucb" | "thompson", number[]>;

export function EscenaCarrera() {
  return (
    <Scene
      id="carrera"
      eyebrow="La revancha"
      title="Tu partida contra tres algoritmos"
      graphic={(step) => <CarreraGraphic step={step} />}
      steps={[
        <>
          <p>
            Volvamos a tus 100 fichas. La línea negra es tu arrepentimiento, ficha a ficha. Las de color son{" "}
            <Term k="epsilon-greedy">ε-greedy</Term> (ε = 0,1), <Term k="ucb">UCB</Term> (c = 0,5) y{" "}
            <Term k="muestreo-de-thompson">Thompson</Term> en las mismas cinco máquinas, promediadas en 60 corridas.
          </p>
          <p>
            Con 100 tiradas todos pierden parecido, entre 9 y 11 premios: no alcanza para aprender mucho. Si no
            jugaste, subí a la primera escena: tu línea aparece sola.
          </p>
        </>,
        <>
          <p>
            <span className="ac-try">Probá: cambiá el horizonte a 1000 y a 5000</span>
            <br />
            El <Term k="horizonte">horizonte</Term> es cuántas decisiones vas a tomar en total. Con más tiradas
            aparecen las diferencias.
          </p>
          <p>
            ε-greedy sigue subiendo en línea recta: explora siempre lo mismo. UCB y Thompson se aplanan, porque cada
            vez gastan menos en máquinas que ya saben malas.
          </p>
        </>,
        <>
          <p>
            Que la curva se aplane quiere decir que el arrepentimiento crece como un logaritmo: duplicar las tiradas
            agrega cada vez menos pérdida. Es lo mejor que se puede lograr sin conocer las máquinas de antemano.
          </p>
          <p>
            En estas máquinas Thompson gana con comodidad, y en la práctica suele ganar. Por eso es la opción por
            defecto de muchas herramientas de pruebas de titulares.
          </p>
        </>,
      ]}
    />
  );
}

function CarreraGraphic({ step }: { step: number }) {
  const [T, setT] = useState(100);
  const [curvas, setCurvas] = useState<Curvas | null>(null);
  const stage = useRef<HTMLDivElement>(null);
  const visible = useVisible(stage);
  const p = usePartida();
  useStepReset(step, (s) => setT(s === 0 ? 100 : s === 1 ? 1000 : 5000));
  // Se calcula una sola vez, cuando la escena entra en pantalla, para no frenar la carga de la página.
  useEffect(() => {
    if (!visible || curvas) return;
    const id = window.setTimeout(() => {
      setCurvas({
        epsilon: curvaRegret("epsilon", 0.1, T_MAX, 60, 11, PTS).curva,
        ucb: curvaRegret("ucb", 0.5, T_MAX, 60, 11, PTS).curva,
        thompson: curvaRegret("thompson", 0, T_MAX, 60, 11, PTS).curva,
      });
    }, 60);
    return () => window.clearTimeout(id);
  }, [visible, curvas]);
  const corte = Math.round((T / T_MAX) * PTS);
  const tramo = (c: number[]) => c.slice(0, corte + 1);
  const mia = useMemo(() => p.seq.reduce((acc, i) => [...acc, acc[acc.length - 1] + P_STAR - PROBS[i]], [0]), [p.seq]);
  const fin = (c: number[]) => c[corte];
  const ymax = curvas ? Math.max(12, fin(curvas.epsilon) * 1.1, mia[mia.length - 1] * 1.1) : 12;
  const yt = ticks(0, ymax, 4);
  return (
    <div ref={stage} style={{ height: "100%" }}>
      <Frame
        readout={
          <Readout
            label={`Premios perdidos a las ${fmt(T, 0)} tiradas`}
            value={curvas ? `Thompson ${fmt(fin(curvas.thompson), 1)}` : "calculando…"}
            sub={`${curvas ? `UCB ${fmt(fin(curvas.ucb), 1)} · ε-greedy ${fmt(fin(curvas.epsilon), 1)} · ` : ""}${p.seq.length ? `vos ${fmt(mia[mia.length - 1], 1)} en ${p.seq.length} fichas` : "vos: sin jugar"}`}
          />
        }
        controls={
          <>
            {[100, 1000, 5000].map((v) => (
              <Btn key={v} active={T === v} onClick={() => setT(v)}>
                {fmt(v, 0)} tiradas
              </Btn>
            ))}
          </>
        }
      >
        <Canvas label="Arrepentimiento acumulado de tu partida y de tres algoritmos según la cantidad de tiradas">
          {(w, h) => {
            const s = makeScale(w, h, [0, T], [0, ymax], { ...MR, R: 24 });
            return (
              <>
                <Axes s={s} xt={ticks(0, T, 4)} yt={yt} xl="Tiradas" yl="Premios perdidos" />
                {curvas &&
                  (["epsilon", "ucb", "thompson"] as const).map((k) => {
                    const d = tramo(curvas[k]);
                    return (
                      <g key={k}>
                        <Serie s={s} data={d} T={T} color={COLOR_POL[k]} width={2.6} />
                        <text x={s.sx(T) - 4} y={s.sy(d[d.length - 1]) - 6} textAnchor="end" fontSize={11.5} fontWeight={700} fill={COLOR_POL[k]}>
                          {NOMBRE_POL[k]}
                        </text>
                      </g>
                    );
                  })}
                {p.seq.length > 0 && (
                  <polyline
                    points={mia
                      .filter((_, i) => i <= T)
                      .map((v, i) => `${s.sx(i)},${s.sy(v)}`)
                      .join(" ")}
                    fill="none"
                    stroke={COLOR_POL.vos}
                    strokeWidth={2.4}
                    strokeDasharray="5 3"
                  />
                )}
              </>
            );
          }}
        </Canvas>
      </Frame>
    </div>
  );
}

/* ═══════════════════════ 9. Dónde falla ═══════════════════════ */

export function EscenaFalla() {
  return (
    <Scene
      id="falla"
      eyebrow="Dónde falla"
      title="Cuando el mundo cambia a mitad de camino"
      graphic={(step) => <FallaGraphic step={step} />}
      steps={[
        <>
          <p>
            Hasta acá las máquinas pagaban siempre lo mismo. Un titular no: a la mañana funciona uno, a la tarde la
            noticia avanzó y funciona otro. Cuando las probabilidades cambian con el tiempo, el problema es{" "}
            <Term k="no-estacionario">no estacionario</Term>.
          </p>
          <p>
            En esta prueba, a mitad de camino (tirada 1000) la B pasa a pagar 70 % y la D baja a 50 %. La curva gris
            es ε-greedy con promedio simple: mide qué parte de las veces juega la mejor del momento. Después del
            cambio se queda pegada a la D, porque mil tiradas viejas pesan más que las nuevas.
          </p>
        </>,
        <>
          <p>
            El arreglo: en lugar de dividir por n, corregir siempre con el mismo <Term k="paso-fijo">paso α</Term>{" "}
            (alfa).
          </p>
          <p className="ac-eq">Q(a) ← Q(a) + α · (r − Q(a))</p>
          <p>
            Así cada premio viejo pierde peso de a poco y los recientes mandan. La curva cian usa ese paso.
          </p>
          <p>
            <span className="ac-try">Probá: mové α y apagá el cambio</span>
            <br />
            Un α grande se adapta rápido pero se distrae con la mala racha de cualquier máquina. Buscá un α que pase el
            80 % con cambio y sin cambio.
          </p>
        </>,
        <>
          <p>Otras dudas que seguro tenés, y son válidas:</p>
          <p>
            <strong>¿Y si el premio llega tarde?</strong> Una suscripción se concreta días después del clic. El bandido
            aprende con la señal que tenga a mano; si mide clics, optimiza clics.
          </p>
          <p>
            <strong>¿Y si cada lector es distinto?</strong> El titular que le sirve a quien lee deportes no es el de
            quien lee política. Para eso existe el <Term k="bandido-contextual">bandido contextual</Term>, que decide
            mirando datos del lector.
          </p>
          <p>
            <strong>¿Y si la recompensa está mal elegida?</strong> Premiar clics premia el anzuelo: el bandido va a
            encontrar el titular más engañoso más rápido que cualquier editor.
          </p>
        </>,
      ]}
    />
  );
}

function FallaGraphic({ step }: { step: number }) {
  const [alpha, setAlpha] = useState(0.1);
  const [cambia, setCambia] = useState(true);
  const [done, mark] = useReto("alfa-equilibrio");
  useStepReset(step, () => {
    setAlpha(0.1);
    setCambia(true);
  });
  const prom = useMemo(() => curvaCambio(0, cambia), [cambia]);
  const finCon = useMemo(() => curvaCambio(alpha, true), [alpha]);
  const finSin = useMemo(() => curvaCambio(alpha, false), [alpha]);
  const fijo = cambia ? finCon : finSin;
  const ult = (c: number[]) => c.slice(-10).reduce((a, b) => a + b, 0) / 10;
  useEffect(() => {
    if (step >= 1 && ult(finCon) >= 0.8 && ult(finSin) >= 0.8) mark();
  }, [step, finCon, finSin, mark]);
  return (
    <Frame
      readout={
        <Readout
          label={cambia ? "Juega la mejor del momento (últimas 500 tiradas)" : "Sin cambio (últimas 500 tiradas)"}
          value={`promedio ${fmt(ult(prom) * 100, 0)} %${step >= 1 ? ` · α fijo ${fmt(ult(fijo) * 100, 0)} %` : ""}`}
          sub={step >= 1 ? `con α = ${fmt(alpha, 2)}: ${fmt(ult(finCon) * 100, 0)} % con cambio, ${fmt(ult(finSin) * 100, 0)} % sin cambio` : "ε-greedy con ε = 0,1 · 150 corridas"}
        />
      }
      controls={
        step >= 1 ? (
          <>
            <Range label="α" value={alpha} min={0.01} max={0.4} step={0.01} onChange={setAlpha} format={(v) => fmt(v, 2)} />
            <Btn active={cambia} onClick={() => setCambia(!cambia)}>
              El mundo cambia
            </Btn>
            <RetoBadge done={done}>pasar 80 % en los dos casos</RetoBadge>
          </>
        ) : undefined
      }
    >
      <Canvas label="Porcentaje de veces que se juega la mejor máquina a lo largo de 2000 tiradas, con un cambio en la mitad">
        {(w, h) => {
          const s = makeScale(w, h, [0, 2000], [0, 1], { ...MR, R: 24 });
          return (
            <>
              <Axes s={s} xt={[0, 500, 1000, 1500, 2000]} yt={[0, 0.25, 0.5, 0.75, 1]} yf={(v) => `${fmt(v * 100, 0)}%`} xl="Tiradas" yl="Juega la mejor" />
              {cambia && (
                <g>
                  <line x1={s.sx(1000)} x2={s.sx(1000)} y1={s.T} y2={s.h - s.B} stroke={CORAL} strokeWidth={2} strokeDasharray="5 4" />
                  <text x={s.sx(1000) + 6} y={s.T + 14} fontSize={12} fontWeight={600} fill={CORAL}>
                    la B pasa a ser la mejor
                  </text>
                </g>
              )}
              <Serie s={s} data={[prom[0], ...prom]} T={2000} color="#9aa0a8" width={2.6} />
              {step >= 1 && <Serie s={s} data={[fijo[0], ...fijo]} T={2000} color={CYAN} width={2.8} />}
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}

/* ═══════════════════════ 10. Caso real: titulares ═══════════════════════ */

const VISITAS = 20000;

export function EscenaTitulares() {
  return (
    <Scene
      id="titulares"
      eyebrow="Caso real"
      title="Qué titular mostrar en la portada"
      graphic={(step) => <TitularesGraphic step={step} />}
      steps={[
        <>
          <p>
            Una redacción publica una nota con dos titulares posibles. El A consigue clics en el 4 % de las veces que se
            muestra y el B en el 5 %, pero nadie lo sabe todavía. La nota va a tener 20 000 lectores en portada.
            Los números son ilustrativos. A esa proporción de clics por vez mostrada se la llama{" "}
            <Term k="ctr">CTR</Term>.
          </p>
          <p>
            El <Term k="test-ab">test A/B</Term> clásico: mitad y mitad durante un rato, después todo al ganador.
          </p>
        </>,
        <>
          <p>
            La curva coral son los clics que perdés con el test A/B respecto de haber mostrado siempre el B, en promedio
            de 100 simulaciones. Sube mientras dura la prueba (la mitad del público ve el peor) y después se aplana.
          </p>
          <p>
            <span className="ac-try">Probá: mové la duración del test</span>
            <br />
            Un test corto pierde poco tráfico pero se equivoca de ganador más seguido: arriba ves con qué frecuencia
            eligió el A.
          </p>
        </>,
        <>
          <p>
            La curva cian es un bandido con muestreo de Thompson que actualiza sus campanas cada 100 lectores. Empieza
            mitad y mitad y en cuanto el B se despega le manda casi todo el tráfico, sin un «fin del test».
          </p>
          <p>
            Es lo que hacen las herramientas de prueba de titulares. El <em>Washington Post</em> presentó en febrero de
            2016 Bandito, una herramienta propia que muestra más el titular que mejor funciona en ese momento.
            Chartbeat documenta que su prueba de titulares usa muestreo de Thompson. Y en 2010 un equipo de Yahoo!
            midió 12,5 % más clics en las noticias de su portada con un bandido contextual que con uno sin contexto.
          </p>
        </>,
        <>
          <p>¿Entonces el test A/B murió? No: responden preguntas distintas.</p>
          <p>
            Un test A/B te da una respuesta limpia, con su <Term k="significancia">significancia estadística</Term>,
            para una decisión que vas a mantener meses: el diseño del sitio, el precio de la suscripción. Un bandido
            gana clics mientras aprende, y conviene cuando la ventana es corta: un titular vive horas.
          </p>
          <p>
            Regla práctica: si necesitás <strong>aprender</strong>, A/B; si necesitás <strong>ganar</strong> mientras
            aprendés, bandido.
          </p>
        </>,
      ]}
    />
  );
}

function TitularesGraphic({ step }: { step: number }) {
  const [frac, setFrac] = useState(0.5);
  useStepReset(step, () => setFrac(0.5));
  const sim = useMemo(() => titulares(VISITAS, frac, 100), [frac]);
  const fin = (c: number[]) => c[c.length - 1];
  const totalB = VISITAS * CTR_B;
  return (
    <Frame
      readout={
        <Readout
          label={step >= 2 ? "Clics perdidos sobre 20 000 lectores" : `Test A/B con el ${fmt(frac * 100, 0)} % del tráfico`}
          value={step >= 2 ? `A/B ${fmt(fin(sim.ab), 0)} · bandido ${fmt(fin(sim.ts), 0)}` : step >= 1 ? `${fmt(fin(sim.ab), 0)} clics perdidos` : `A: ${fmt(CTR_A * 100, 0)} % · B: ${fmt(CTR_B * 100, 0)} %`}
          sub={step >= 1 ? `de ${fmt(totalB, 0)} posibles · el test eligió mal el ${fmt(sim.equivocado * 100, 0)} % de las veces` : "dos titulares para la misma nota"}
        />
      }
      controls={step >= 1 ? <Range label="Duración del test" value={frac} min={0.05} max={1} step={0.05} onChange={setFrac} format={(v) => `${fmt(v * 100, 0)} %`} /> : undefined}
    >
      <Canvas label="Clics perdidos a lo largo de los lectores con un test A/B y con un bandido">
        {(w, h) => {
          if (step === 0) {
            const bw = Math.min(w - 40, 360);
            const x0 = (w - bw) / 2;
            const y0 = 96;
            const tit = [
              { k: "A", t: "Qué cambia con la nueva ley de alquileres", c: CORAL },
              { k: "B", t: "Alquileres: cuánto vas a pagar desde marzo", c: CYAN },
            ];
            return (
              <g>
                {tit.map((x, i) => (
                  <g key={x.k}>
                    <rect x={x0} y={y0 + i * 92} width={bw} height={76} rx={12} fill="#fff" stroke="rgba(10,10,15,.14)" />
                    <rect x={x0} y={y0 + i * 92} width={8} height={76} rx={4} fill={x.c} />
                    <text x={x0 + 22} y={y0 + i * 92 + 26} fontSize={12} fontWeight={700} fill={x.c}>
                      Titular {x.k}
                    </text>
                    <text x={x0 + 22} y={y0 + i * 92 + 52} fontSize={Math.min(15, (bw - 34) / 24)} fontWeight={600} fill="var(--fg)">
                      {x.t}
                    </text>
                  </g>
                ))}
                <text x={w / 2} y={y0 + 200} textAnchor="middle" fontSize={12} fill="var(--muted)">
                  ejemplo ilustrativo
                </text>
              </g>
            );
          }
          const ymax = Math.max(40, fin(sim.ab) * 1.15);
          const s = makeScale(w, h, [0, VISITAS], [0, ymax], { ...MR, R: 26 });
          return (
            <>
              <Axes s={s} xt={[0, 5000, 10000, 15000, 20000]} xf={(v) => (v ? `${fmt(v / 1000, 0)} mil` : "0")} yt={ticks(0, ymax, 4)} xl="Lectores" yl="Clics perdidos" />
              <line x1={s.sx(VISITAS * frac)} x2={s.sx(VISITAS * frac)} y1={s.T} y2={s.h - s.B} stroke={CORAL} strokeDasharray="4 4" opacity={0.6} />
              <text x={Math.min(s.sx(VISITAS * frac) + 5, w - 110)} y={s.T + 13} fontSize={11.5} fill={CORAL}>
                fin del test
              </text>
              <Serie s={s} data={sim.ab} T={VISITAS} color={CORAL} width={2.8} />
              {step >= 2 && <Serie s={s} data={sim.ts} T={VISITAS} color={CYAN} width={2.8} />}
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}
