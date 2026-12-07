"use client";

import { useState } from "react";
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
  useStepReset,
} from "@/app/academy/_kit";
import { Clip, MT, camino, pct, pv, sg } from "./comun";
import { CAMBIO, CTR_A, CTR_B, DIAS, SEMILLA_AA, TRAFICO, antesDespues, did, nNecesario, potencia, resumenAA, testAA } from "./math";

/* ═══════════════════════ 5. Mirar antes de tiempo ═══════════════════════ */

let RES: ReturnType<typeof resumenAA> | null = null;
const resumen = () => (RES ??= resumenAA(500));

export function EscenaEspiar() {
  return (
    <Scene
      id="espiar"
      eyebrow="El error más común"
      title="Si mirás todos los días, el p-valor te miente"
      steps={[
        <>
          <p>
            Arrancás un test y cada mañana abrís el tablero. Para ver el problema en limpio, este es un{" "}
            <Term k="test-aa">test A/A</Term>: las dos versiones son idénticas, 1.000 visitas por día cada una y una tasa
            de clics de 4 %. No hay nada que encontrar.
          </p>
          <p>
            La línea es el p-valor con los datos acumulados hasta cada día. Baila: entre los días 4 y 14 queda debajo de
            0,05 (los puntos <span className="ac-k">coral</span>) y al día 30 termina en 0,82.
          </p>
        </>,
        <>
          <p>
            Si cortabas el test la primera vez que viste p &lt; 0,05, declarabas ganador a un título que es igual al otro.
            Eso es <Term k="peeking">mirar antes de tiempo</Term>.
          </p>
          <p>
            <span className="ac-try">Probá: «Otro test» varias veces y mové el día</span>
            <br />
            Cada test es otro sorteo de visitantes. Fijate cuántos cruzan la línea en algún momento.
          </p>
        </>,
        <>
          <span className="ac-year">2010</span>
          <p>
            Evan Miller lo explicó en «How Not To Run an A/B Test», un artículo que todavía circula entre equipos de
            producto. Las barras son la cuenta sobre 500 tests A/A simulados acá mismo.
          </p>
          <p>
            Mirando sólo el día 30, {pct(resumen().final, 0)} declara ganador (cerca del 5 % prometido). Mirando todos los
            días y frenando en el primer p &lt; 0,05, {pct(resumen().alguna, 0)}: unas {fmt(resumen().alguna / resumen().final, 0)} veces más falsos ganadores.
          </p>
        </>,
        <>
          <p>Tres formas de no caer:</p>
          <p>
            1) Decidí el tamaño de muestra antes de empezar (la escena siguiente) y no mires la decisión hasta llegar.
            2) Si necesitás mirar, usá métodos secuenciales, que suben la vara en cada vistazo. 3) Corré semanas
            completas: el lunes no se comporta como el domingo.
          </p>
        </>,
      ]}
      graphic={(step) => <EspiarGraphic step={step} />}
    />
  );
}

function EspiarGraphic({ step }: { step: number }) {
  const [semilla, setSemilla] = useState(SEMILLA_AA);
  const [dia, setDia] = useState(DIAS);
  const [done, mark] = useReto("ganador-falso");
  useStepReset(step, (s) => {
    if (s === 0) {
      setSemilla(SEMILLA_AA);
      setDia(DIAS);
    }
  });
  const ps = testAA(semilla);
  const barras = step >= 2;
  const mover = (d: number) => {
    setDia(d);
    if (ps[d - 1] < 0.05) mark();
  };
  const otro = () => {
    setSemilla((v) => v + 1);
    setDia(DIAS);
  };
  const r = barras ? resumen() : null;
  return (
    <Frame
      readout={
        barras && r ? (
          <Readout label={`De ${r.n} tests A/A, declaran un ganador falso`} value={`${pct(r.alguna, 0)} vs ${pct(r.final, 0)}`} sub="mirando todos los días vs sólo el día 30" />
        ) : (
          <Readout
            label={`Test A/A n.º ${semilla - SEMILLA_AA + 1} · día ${dia}`}
            value={`p = ${pv(ps[dia - 1])}`}
            sub={ps[dia - 1] < 0.05 ? "si frenás hoy, «ganó» un título idéntico" : ps.some((p) => p < 0.05) ? "cruzó 0,05 algún día" : "nunca cruzó 0,05"}
          />
        )
      }
      controls={
        step === 1 ? (
          <>
            <Range label="Día" value={dia} min={1} max={DIAS} step={1} onChange={mover} format={(v) => fmt(v, 0)} />
            <Btn solid onClick={otro}>
              Otro test
            </Btn>
            <RetoBadge done={done}>frená en un ganador falso</RetoBadge>
          </>
        ) : undefined
      }
    >
      <Canvas label={barras ? "Porcentaje de tests A/A que declaran ganador según cuándo mirás" : "p-valor acumulado de un test A/A día por día"}>
        {(w, h) => {
          if (barras && r) {
            const s = makeScale(w, h, [0, 2], [0, 0.4], MR);
            const bw = Math.min(90, (s.sx(1) - s.sx(0)) * 0.55);
            const bars = [
              { x: 0.5, v: r.alguna, t: "Todos los días", c: "var(--coral)" },
              { x: 1.5, v: r.final, t: "Sólo el día 30", c: "var(--cyan)" },
            ];
            return (
              <>
                <Axes s={s} xt={[]} yt={[0, 0.1, 0.2, 0.3, 0.4]} yf={(v) => pct(v, 0)} yl="Tests con ganador falso" />
                <line x1={s.L} x2={w - s.R} y1={s.sy(0.05)} y2={s.sy(0.05)} stroke="#0a0a0a" strokeDasharray="4 4" />
                <text x={w - s.R - 4} y={s.sy(0.05) - 6} textAnchor="end" fontSize={12} fill="var(--muted)">
                  lo prometido: 5 %
                </text>
                {bars.map((b) => (
                  <g key={b.t}>
                    <rect x={s.sx(b.x) - bw / 2} y={s.sy(b.v)} width={bw} height={s.sy(0) - s.sy(b.v)} rx={4} fill={b.c} />
                    <text x={s.sx(b.x)} y={s.sy(b.v) - 7} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--fg)">
                      {pct(b.v, 0)}
                    </text>
                    <text x={s.sx(b.x)} y={h - s.B + 18} textAnchor="middle" fontSize={12} fill="var(--muted)">
                      {b.t}
                    </text>
                  </g>
                ))}
              </>
            );
          }
          const s = makeScale(w, h, [1, DIAS], [0, 1], MR);
          return (
            <>
              <Axes s={s} xt={[1, 5, 10, 15, 20, 25, 30]} yt={[0, 0.25, 0.5, 0.75, 1]} yf={(v) => fmt(v, 2)} xl="Día del test" yl="p-valor acumulado" />
              <rect x={s.L} y={s.sy(0.05)} width={w - s.L - s.R} height={s.sy(0) - s.sy(0.05)} fill="rgba(240,82,31,.12)" />
              <text x={w - s.R - 4} y={s.sy(0.05) - 5} textAnchor="end" fontSize={12} fill="var(--coral)">
                p &lt; 0,05
              </text>
              <path d={camino(s, ps.map((p, i) => [i + 1, p]))} fill="none" stroke="#0a0a0a" strokeWidth={2} />
              {ps.map((p, i) => (p < 0.05 ? <circle key={i} cx={s.sx(i + 1)} cy={s.sy(p)} r={4} fill="var(--coral)" /> : null))}
              <line x1={s.sx(dia)} x2={s.sx(dia)} y1={s.T} y2={h - s.B} stroke="var(--cyan)" strokeWidth={1.6} strokeDasharray="4 3" />
              <circle cx={s.sx(dia)} cy={s.sy(ps[dia - 1])} r={6} fill="#fff" stroke="var(--cyan)" strokeWidth={3} />
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}

/* ═══════════════════════ 6. Potencia y tamaño de muestra ═══════════════════════ */

const BASE = CTR_A;
const LIFT_AB = CTR_B / CTR_A - 1;

export function EscenaPotencia() {
  return (
    <Scene
      id="potencia"
      eyebrow="Antes de empezar"
      title="¿Cuánta gente necesitás para ver la diferencia?"
      steps={[
        <>
          <p>
            Hay un error del otro lado: que B sea mejor de verdad y el test no lo detecte. Es el{" "}
            <Term k="error-tipo-2">error de tipo II</Term>. La probabilidad de no cometerlo, de encontrar una mejora que sí
            existe, es la <Term k="potencia">potencia</Term>.
          </p>
          <p>
            La curva es la potencia para el caso de tus títulos (de {pct(BASE)} a {pct(CTR_B)}, una mejora relativa de{" "}
            {sg(LIFT_AB, 0)}) según las visitas por versión. Con 2.000 visitas, sólo {pct(potencia(BASE, CTR_B, 2000), 0)}:
            el test casi siempre te diría «no hay diferencia».
          </p>
        </>,
        <>
          <p>
            La costumbre es pedir 80 % de potencia. Para este caso hacen falta {fmt(nNecesario(BASE, CTR_B), 0)} visitas por
            versión.
          </p>
          <p>
            <span className="ac-try">Probá: achicá la mejora que querés detectar</span>
            <br />
            Para la mitad de mejora hace falta cuatro veces más gente. Detectar {sg(0.05, 0)} pide{" "}
            {fmt(nNecesario(BASE, BASE * 1.05), 0)} por versión.
          </p>
        </>,
        <>
          <p>
            La cuenta que hace la curva, para α = 0,05 y potencia 80 % (z de 1,96 y de 0,84):
          </p>
          <div className="ac-eq">n = (z₁₋α/₂ + z₁₋β)² · [p₁(1−p₁) + p₂(1−p₂)] / (p₂ − p₁)²</div>
          <p>
            La mejora más chica que te interesa detectar es el <Term k="efecto-minimo">efecto mínimo detectable</Term>. Se
            elige antes de empezar, según lo que valdría la pena para el negocio, y de ahí sale cuánto dura el test.
          </p>
        </>,
        <>
          <p>
            Bajado a tierra: si tu nota recibe 3.000 visitas por semana desde Google, juntar {fmt(nNecesario(BASE, BASE * 1.05), 0)}{" "}
            por versión (el doble en total, porque cada visita ve una sola versión) lleva cerca de dos años. En sitios chicos conviene probar cambios grandes, agrupar muchas páginas en el
            mismo test o aceptar que algunas preguntas no se pueden responder con un A/B.
          </p>
          <p>
            <span className="ac-try">Desafío: 80 % de potencia para una mejora de 10 % o menos</span>
          </p>
        </>,
      ]}
      graphic={(step) => <PotenciaGraphic step={step} />}
    />
  );
}

function PotenciaGraphic({ step }: { step: number }) {
  const [lift, setLift] = useState(LIFT_AB);
  const [ln, setLn] = useState(Math.log10(2000));
  const [done, mark] = useReto("potencia-80");
  useStepReset(step, (s) => {
    if (s === 0) {
      setLift(LIFT_AB);
      setLn(Math.log10(2000));
    }
  });
  const n = Math.round(10 ** ln / 100) * 100;
  const p2 = BASE * (1 + lift);
  const pot = potencia(BASE, p2, n);
  const nec = nNecesario(BASE, p2);
  const revisar = (l: number, x: number) => {
    const nn = Math.round(10 ** x / 100) * 100;
    if (l <= 0.1 + 1e-9 && potencia(BASE, BASE * (1 + l), nn) >= 0.8) mark();
  };
  return (
    <Frame
      readout={<Readout label={`Potencia con ${fmt(n, 0)} visitas por versión`} value={pct(pot, 0)} sub={`para 80 % hacen falta ${fmt(nec, 0)} por versión`} />}
      controls={
        step >= 1 ? (
          <>
            <Range
              label="Mejora a detectar"
              value={lift}
              min={0.03}
              max={0.3}
              step={0.01}
              onChange={(v) => {
                setLift(v);
                revisar(v, ln);
              }}
              format={(v) => sg(v, 0)}
            />
            <Range
              label="Visitas"
              value={ln}
              min={3}
              max={5.5}
              step={0.02}
              onChange={(v) => {
                setLn(v);
                revisar(lift, v);
              }}
              format={() => fmt(n, 0)}
            />
            {step === 3 && <RetoBadge done={done}>80 % con mejora ≤ 10 %</RetoBadge>}
          </>
        ) : undefined
      }
    >
      <Canvas label="Potencia del test según las visitas por versión">
        {(w, h) => {
          const s = makeScale(w, h, [3, 5.5], [0, 1], MR);
          const pts: [number, number][] = Array.from({ length: 121 }, (_, i) => {
            const x = 3 + (2.5 * i) / 120;
            return [x, potencia(BASE, p2, 10 ** x)];
          });
          const xNec = Math.log10(nec);
          return (
            <>
              <Clip id="pot-clip" s={s} />
              <Axes s={s} xt={[3, 4, 5]} yt={[0, 0.2, 0.4, 0.6, 0.8, 1]} xf={(v) => fmt(10 ** v, 0)} yf={(v) => pct(v, 0)} xl="Visitas por versión (escala logarítmica)" yl="Potencia" />
              <line x1={s.L} x2={w - s.R} y1={s.sy(0.8)} y2={s.sy(0.8)} stroke="var(--coral)" strokeDasharray="5 4" />
              <text x={s.L + 4} y={s.sy(0.8) - 6} fontSize={12} fill="var(--coral)">
                80 %
              </text>
              <g clipPath="url(#pot-clip)">
                <path d={camino(s, pts)} fill="none" stroke="var(--cyan)" strokeWidth={2.6} />
                <Layer on={step >= 1 && xNec <= 5.5}>
                  <line x1={s.sx(xNec)} x2={s.sx(xNec)} y1={s.sy(0.8)} y2={h - s.B} stroke="var(--coral)" strokeWidth={1.4} strokeDasharray="3 3" />
                </Layer>
              </g>
              <circle cx={s.sx(ln)} cy={s.sy(pot)} r={7} fill="#fff" stroke="#0a0a0a" strokeWidth={3} />
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}

/* ═══════════════════════ 7. Confusores: la comparación antes/después ═══════════════════════ */

export function EscenaConfusores() {
  return (
    <Scene
      id="confusores"
      eyebrow="Cuando no hubo sorteo"
      title="Sin grupo de control, la temporada se lleva el mérito"
      steps={[
        <>
          <p>
            Volvé al cambio de títulos del principio. Ahí no sorteaste nada: lo aplicaste a las 40 notas a la vez. La línea
            negra muestra esas notas como índice: 100 es su promedio en las semanas previas.
          </p>
          <p>
            La temporada es un <Term k="confusor">confusor</Term>: algo que coincide con tu cambio y que también mueve el
            tráfico. Mientras no la separes, el antes/después le asigna a tu cambio la suba entera.
          </p>
        </>,
        <>
          <p>
            Necesitás notas parecidas que no tocaste: las de la misma sección y el mismo tema. Son la línea{" "}
            <span className="ac-k">coral</span>, el <Term k="grupo-control">grupo de control</Term>. Viven la misma
            temporada, pero sin tu cambio.
          </p>
          <p>
            También suben, y bastante. La parte de la suba que tienen las dos es de la temporada. Lo tuyo es lo que tus
            notas suben <em>por encima</em> del control.
          </p>
        </>,
        <>
          <p>
            <span className="ac-try">Probá: cambiá las semanas que comparás</span>
            <br />
            El antes/después salta de {sg(antesDespues(CAMBIO, 4).cambio, 0)} con 4 semanas a {sg(antesDespues(CAMBIO, 20).cambio, 0)} con 20,
            porque cada ventana agarra otro pedazo de la ola. La comparación contra el control se queda cerca de{" "}
            {sg(did(CAMBIO, 8).efecto, 0)}.
          </p>
        </>,
        <>
          <p>
            Ese cociente tiene nombre: <strong>diferencias en diferencias</strong>. Cuánto cambiaron tus notas, dividido
            cuánto cambiaron las de control. En estos datos ilustrativos el efecto real que puse es de +8 %: el antes/después
            lo infla más de tres veces.
          </p>
        </>,
      ]}
      graphic={(step) => <ConfusoresGraphic step={step} />}
    />
  );
}

function ConfusoresGraphic({ step }: { step: number }) {
  const [v, setV] = useState(8);
  useStepReset(step, (s) => {
    if (s < 2) setV(8);
  });
  const d = did(CAMBIO, v);
  const x0 = CAMBIO - 24;
  const x1 = CAMBIO + 24;
  const tramo = TRAFICO.slice(x0, x1 + 1);
  const conCtrl = step >= 1;
  return (
    <Frame
      readout={
        conCtrl ? (
          <Readout label={`${v} semanas antes → ${v} después`} value={`${sg(d.t.cambio, 0)} vs ${sg(d.c.cambio, 0)}`} sub={`tus notas vs control · lo tuyo: ${sg(d.efecto, 1)}`} />
        ) : (
          <Readout label="Antes → después (tus 40 notas)" value={sg(d.t.cambio, 0)} sub="sin comparar con nada" />
        )
      }
      controls={step >= 2 ? <Range label="Semanas a cada lado" value={v} min={4} max={20} step={1} onChange={setV} format={(x) => fmt(x, 0)} /> : undefined}
    >
      <Canvas label="Índice de clics de tus notas y de las notas de control alrededor del cambio">
        {(w, h) => {
          const s = makeScale(w, h, [x0, x1], [60, 160], MT);
          const kT = 100 / d.t.a;
          const kC = 100 / d.c.a;
          return (
            <>
              <Clip id="conf-clip" s={s} />
              <Axes s={s} xt={[x0, CAMBIO - 12, CAMBIO, CAMBIO + 12, x1]} yt={[60, 80, 100, 120, 140, 160]} xl="Semana" yl="Índice (antes = 100)" />
              <g clipPath="url(#conf-clip)">
                <rect x={s.sx(CAMBIO - v)} width={s.sx(CAMBIO) - s.sx(CAMBIO - v)} y={s.T} height={h - s.T - s.B} fill="rgba(10,10,15,.05)" />
                <rect x={s.sx(CAMBIO)} width={s.sx(CAMBIO + v) - s.sx(CAMBIO)} y={s.T} height={h - s.T - s.B} fill="rgba(8,145,178,.1)" />
                <line x1={s.L} x2={w - s.R} y1={s.sy(100)} y2={s.sy(100)} stroke="rgba(10,10,15,.25)" />
                <Layer on={conCtrl}>
                  <path d={camino(s, tramo.map((p) => [p.t, p.ctrl * kC]))} fill="none" stroke="var(--coral)" strokeWidth={2} />
                  <line x1={s.sx(CAMBIO)} x2={s.sx(CAMBIO + v)} y1={s.sy(100 * (1 + d.c.cambio))} y2={s.sy(100 * (1 + d.c.cambio))} stroke="var(--coral)" strokeWidth={3} />
                </Layer>
                <path d={camino(s, tramo.map((p) => [p.t, p.trat * kT]))} fill="none" stroke="#0a0a0a" strokeWidth={2} />
                <line x1={s.sx(CAMBIO)} x2={s.sx(CAMBIO + v)} y1={s.sy(100 * (1 + d.t.cambio))} y2={s.sy(100 * (1 + d.t.cambio))} stroke="#0a0a0a" strokeWidth={3} />
              </g>
              <line x1={s.sx(CAMBIO)} x2={s.sx(CAMBIO)} y1={s.T} y2={h - s.B} stroke="#0a0a0a" strokeDasharray="3 3" />
              <g fontSize={12} fontWeight={600}>
                <text x={s.L + 6} y={s.T + 14} fill="#0a0a0a">
                  tus notas
                </text>
                {conCtrl && (
                  <text x={s.L + 6} y={s.T + 30} fill="var(--coral)">
                    control (sin tocar)
                  </text>
                )}
              </g>
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}

