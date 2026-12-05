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
  Scene,
  Term,
  clamp,
  fmt,
  makeScale,
  useAnimated,
  useStepEffect,
  useStepOverride,
} from "@/app/academy/_kit";
import { Clip, Filas, MA, Puntos, XD, XL, XT, YD, curva, pct } from "./comun";
import { aciertosCorte, alumnos, fit1, malthus, ols, sig, verhulst, type Caso } from "./math";

export const ALUMNOS = alumnos();
export const FIT = fit1(ALUMNOS);
const siNo = (v: number) => (v === 1 ? "sí" : v === 0 ? "no" : "");

/* ═══════════════════════ 1. ¿Sí o no? ═══════════════════════ */

const BAND: [number, number] = [3.5, 6.1];
const enBanda = ALUMNOS.filter((p) => p.x >= BAND[0] && p.x <= BAND[1]);
const bandaSi = enBanda.filter((p) => p.y).length;

export function EscenaIntro() {
  return (
    <Scene
      id="si-o-no"
      eyebrow="Empecemos por vos"
      title="Tenés que decir sí o no"
      steps={[
        <>
          <p>
            Sos docente y faltan dos semanas para el final. Querés saber qué alumnos van a aprobar para ofrecerles
            tutorías a los que no. La respuesta es <strong>sí o no</strong>: aprueba o no aprueba.
          </p>
          <p>
            Cada punto es un alumno del año pasado. A la derecha, más horas de estudio. Los de arriba (<span className="ac-c">cian</span>)
            aprobaron y los de abajo (<span className="ac-k">coral</span>) no. Son datos ilustrativos.
          </p>
        </>,
        <>
          <p>
            La primera idea es una regla: «el que estudió más de tantas horas, aprueba». Eso ya es un{" "}
            <Term k="clasificacion">clasificador</Term>.
          </p>
          <p>
            <span className="ac-try">Probá: arrastrá la línea negra</span>
            <br />
            Arriba a la izquierda ves cuántos alumnos acierta tu regla. Con el mejor corte se llega a 33 de 40.
          </p>
        </>,
        <>
          <p>
            Por más que la muevas, en la franja gris hay de los dos: entre {fmt(BAND[0])} y {fmt(BAND[1])} horas
            aprobaron {bandaSi} y desaprobaron {enBanda.length - bandaSi}.
          </p>
          <p>
            Ahí un «sí» seco miente. Lo honesto sería decir «este tiene 60 % de chances». Y para ofrecer tutorías te
            sirve más ese número que un sí o un no.
          </p>
        </>,
        <>
          <p>
            Eso hace la <strong><Term k="regresion-logistica">regresión logística</Term></strong>: la curva negra da, para cada cantidad de horas, la{" "}
            <Term k="probabilidad">probabilidad</Term> de aprobar. Abajo casi 0, arriba casi 1, y en el medio sube
            en forma de S.
          </p>
          <p>
            El sí o el no llega después, cuando vos elegís desde qué probabilidad decís que sí. Esta lección es la
            historia de esa curva.
          </p>
        </>,
      ]}
      graphic={(step) => <IntroGraphic step={step} />}
    />
  );
}

function IntroGraphic({ step }: { step: number }) {
  const [corte, setCorte] = useState(3);
  const ac = aciertosCorte(ALUMNOS, corte);
  const prob = step >= 3;
  return (
    <Frame
      readout={
        step === 1 ? (
          <Readout label="Tu regla: aprueba si estudió más de" value={`${fmt(corte)} h`} sub={`acierta ${ac} de ${ALUMNOS.length} alumnos`} />
        ) : step === 2 ? (
          <Readout label="En la franja gris" value={`${bandaSi} sí · ${enBanda.length - bandaSi} no`} sub="la regla no puede acertarles a todos" />
        ) : step === 3 ? (
          <Readout label="Probabilidad de aprobar con 6 h" value={pct(sig(FIT.w * 6 + FIT.b))} sub={`con 3 h: ${pct(sig(FIT.w * 3 + FIT.b))}`} />
        ) : undefined
      }
    >
      <Canvas label="Alumnos según horas de estudio: arriba los que aprobaron, abajo los que no">
        {(w, h) => {
          const s = makeScale(w, h, XD, YD, MA);
          return (
            <>
              <Axes s={s} xt={XT} yt={prob ? [0, 0.5, 1] : [0, 1]} yf={prob ? pct : siNo} xl={XL} yl={prob ? "Probabilidad de aprobar" : "¿Aprobó?"} />
              <Layer on={step === 2}>
                <rect x={s.sx(BAND[0])} width={s.sx(BAND[1]) - s.sx(BAND[0])} y={s.T} height={h - s.T - s.B} fill="rgba(10,10,15,.07)" />
              </Layer>
              <Layer on={prob}>
                <path d={curva(s, FIT.w, FIT.b)} fill="none" stroke="#0a0a0a" strokeWidth={2.6} />
              </Layer>
              <Puntos pts={ALUMNOS} s={s} dim={step === 1 ? (p) => (p.x >= corte ? 1 : 0) === p.y : undefined} />
              <Filas s={s} />
              <Layer on={step === 1} interactive>
                <line x1={s.sx(corte)} x2={s.sx(corte)} y1={s.T} y2={h - s.B} stroke="#0a0a0a" strokeWidth={2.4} />
                <text x={s.sx(corte) + 6} y={s.T + 14} fontSize={12} fill="var(--muted)">
                  aprueba →
                </text>
                <Handle cx={s.sx(corte)} cy={s.sy(0.5)} pulse label="Corte de horas" onDrag={(px) => setCorte(Math.round(clamp(s.ix(px), 0, 10) * 10) / 10)} />
              </Layer>
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}

/* ═══════════════════════ 3. Verhulst, Berkson y Cox ═══════════════════════ */

export function EscenaHistoria() {
  return (
    <Scene
      id="verhulst"
      eyebrow="De dónde sale · 1838"
      title="Una curva para poblaciones que no pueden crecer para siempre"
      steps={[
        <>
          <span className="ac-year">1798</span>
          <p>
            Thomas Malthus advierte que una población que crece a ritmo fijo se multiplica sin freno: la curva cian
            punteada, que se dispara hacia arriba.
          </p>
        </>,
        <>
          <span className="ac-year">1838</span>
          <p>
            El matemático belga Pierre-François Verhulst le pone un techo: cuando la población se acerca a lo que el
            lugar puede sostener, el crecimiento se frena. Sale la curva coral, una S. Unos años después la llamó{" "}
            <em>logística</em>.
          </p>
          <p>
            <span className="ac-try">Probá: mové la velocidad de crecimiento</span>
            <br />
            La S se empina o se estira, pero nunca pasa el techo punteado.
          </p>
        </>,
        <>
          <span className="ac-year">1944</span>
          <p>
            Joseph Berkson, estadístico de la Clínica Mayo, usa la misma S para otra cosa: qué proporción de animales
            responde a cada dosis de un remedio. El techo ahora es 100 %. Él bautizó <em>logit</em> a la cuenta que la
            endereza.
          </p>
        </>,
        <>
          <span className="ac-year">1958</span>
          <p>
            David Cox publica cómo hacer una <Term k="regresion">regresión</Term> cuando la respuesta es un sí o un no.
            Cada caso aporta un punto arriba o abajo, como tus alumnos, y la S se ajusta a ellos.
          </p>
          <p>Por eso se llama «regresión» aunque se use para clasificar: es una regresión sobre la probabilidad.</p>
        </>,
      ]}
      graphic={(step) => <HistoriaGraphic step={step} />}
    />
  );
}

function HistoriaGraphic({ step }: { step: number }) {
  const [r, setR] = useStepOverride(step, 0.55);
  const pob = step <= 1;
  return (
    <Frame
      readout={
        step === 1 ? (
          <Readout label="Población en el año 12 (esquema)" value={fmt(verhulst(12, r), 1)} sub={`sin techo serían ${fmt(malthus(12, r), 0)}`} />
        ) : step === 3 ? (
          <Readout label="Cada alumno es un sí o un no" value="la S los resume" />
        ) : undefined
      }
      controls={step === 1 ? <Range label="Velocidad de crecimiento" value={r} min={0.25} max={1.2} step={0.05} onChange={setR} format={(v) => fmt(v, 2)} /> : undefined}
    >
      <Canvas label="Curva logística de Verhulst comparada con el crecimiento sin techo">
        {(w, h) => {
          if (step <= 2) {
            const s = makeScale(w, h, [0, 20], pob ? [0, 12] : [0, 1.08], { ...MR, L: 62 });
            const K = pob ? 10 : 1;
            const f = (t: number) => (pob ? verhulst(t, r) : verhulst(t, 0.6, 1, 0.025));
            return (
              <>
                <Clip id="hist-clip" s={s} />
                <Axes
                  s={s}
                  xt={[0, 5, 10, 15, 20]}
                  yt={pob ? [0, 5, 10] : [0, 0.5, 1]}
                  yf={pob ? (v) => fmt(v, 0) : pct}
                  xl={pob ? "Años (esquema)" : "Dosis del remedio (esquema)"}
                  yl={pob ? "Población (esquema)" : "Proporción que responde"}
                />
                <line x1={s.L} x2={w - s.R} y1={s.sy(K)} y2={s.sy(K)} stroke="#0a0a0a" strokeDasharray="4 5" strokeWidth={1.4} />
                <text x={w - s.R - 4} y={s.sy(K) - 6} textAnchor="end" fontSize={12} fill="var(--muted)">
                  {pob ? "techo" : "100 %"}
                </text>
                <g clipPath="url(#hist-clip)">
                  <Layer on={pob}>
                    <path d={curva(s, 0, 0, 0, 20, (t) => malthus(t, r))} fill="none" stroke="var(--cyan)" strokeWidth={2.4} strokeDasharray="6 5" />
                  </Layer>
                  <Layer on={step >= 1}>
                    <path d={curva(s, 0, 0, 0, 20, f)} fill="none" stroke="var(--coral)" strokeWidth={2.8} />
                  </Layer>
                </g>
              </>
            );
          }
          const s = makeScale(w, h, XD, YD, MA);
          return (
            <>
              <Axes s={s} xt={XT} yt={[0, 0.5, 1]} yf={pct} xl={XL} yl="Probabilidad de aprobar" />
              <path d={curva(s, FIT.w, FIT.b)} fill="none" stroke="var(--coral)" strokeWidth={2.8} />
              <Puntos pts={ALUMNOS} s={s} />
              <Filas s={s} />
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}

/* ═══════════════════════ 4. ¿Por qué no una recta? ═══════════════════════ */

const LIN = ols(ALUMNOS);
const GRUPO: Caso[] = [13.5, 15, 16, 17.2, 18.4].map((x, i) => ({ x, y: 1, j: [0.4, -0.6, 0.8, -0.2, 0.1][i] }));

export function EscenaRecta() {
  return (
    <Scene
      id="recta"
      eyebrow="El problema"
      title="¿Por qué no usar una recta?"
      steps={[
        <>
          <p>
            Ya sabés trazar una recta entre puntos. Si contás «aprobó» como 1 y «desaprobó» como 0, la{" "}
            <Term k="regresion">regresión lineal</Term> te da la recta negra. Podrías leerla como probabilidad: con 6
            horas, la recta dice {pct(LIN.w * 6 + LIN.b)}.
          </p>
        </>,
        <>
          <p>
            Mirá las puntas. Con 0 horas la recta dice {pct(LIN.b)} y con 10 horas, {pct(LIN.w * 10 + LIN.b)}. Una
            probabilidad negativa o de más de 100 % no existe: son las zonas rojas.
          </p>
        </>,
        <>
          <p>
            Peor todavía: la recta se deja arrastrar por los casos obvios. Sumá alumnos que estudiaron muchísimo
            (todos aprobaron, nada nuevo) y mirá dónde corta el 50 %.
          </p>
          <p>
            <span className="ac-try">Probá: tocá «Sumar estudiosos» y arrastrá al de más a la derecha</span>
            <br />
            El corte se corre a la izquierda y la recta empieza a dar por aprobados a alumnos que desaprobaron.
          </p>
        </>,
        <>
          <p>
            La curva S con los mismos datos casi no se mueve: para ella, un alumno con 18 horas que aprobó ya estaba
            explicado y no tira de la curva.
          </p>
          <p>
            Hacen falta dos cosas: una salida que quede siempre entre 0 y 1, y una forma de medir el error que no
            castigue a los casos obvios. Las dos vienen a continuación.
          </p>
        </>,
      ]}
      graphic={(step) => <RectaGraphic step={step} />}
    />
  );
}

function RectaGraphic({ step }: { step: number }) {
  const [grupo, setGrupo] = useState(false);
  const [lejos, setLejos] = useState(18.4);
  const [dom, setDom] = useAnimated([10]);
  const usaGrupo = step >= 2 && grupo;
  const datos = usaGrupo ? [...ALUMNOS, ...GRUPO.slice(0, 4), { ...GRUPO[4], x: lejos }] : ALUMNOS;
  const lin = ols(datos);
  const log = fit1(datos);
  const cortaLin = (0.5 - lin.b) / lin.w;
  const cortaLog = -log.b / log.w;
  const malLin = datos.filter((p) => (lin.w * p.x + lin.b >= 0.5 ? 1 : 0) !== p.y).length;

  useStepEffect(step, (st) => setDom([st >= 2 ? 20 : 10], 800));

  return (
    <Frame
      readout={
        step >= 2 ? (
          <Readout
            label="Dónde cada una corta el 50 %"
            value={`recta ${fmt(cortaLin)} h`}
            sub={step >= 3 ? `curva S ${fmt(cortaLog)} h · recta erra ${malLin}` : `la recta erra ${malLin} de ${datos.length}`}
          />
        ) : (
          <Readout label="La recta con 6 horas dice" value={pct(lin.w * 6 + lin.b)} sub={step === 1 ? `con 10 h: ${pct(lin.w * 10 + lin.b)}` : undefined} />
        )
      }
      controls={
        step >= 2 ? (
          <>
            <Btn active={grupo} onClick={() => setGrupo((g) => !g)}>
              {grupo ? "Sacar estudiosos" : "Sumar estudiosos"}
            </Btn>
            <span className="ac-note">5 alumnos de 13 a 18 horas, todos aprobados</span>
          </>
        ) : undefined
      }
    >
      <Canvas label="Recta de regresión lineal sobre datos de aprobó o no">
        {(w, h) => {
          const s = makeScale(w, h, [0, dom[0]], [-0.3, 1.3], MA);
          const xt = dom[0] > 14 ? [0, 5, 10, 15, 20] : [0, 2, 4, 6, 8, 10];
          return (
            <>
              <Clip id="recta-clip" s={s} />
              <Axes s={s} xt={xt} yt={[0, 0.5, 1]} yf={pct} xl={XL} yl="Lo que dice el modelo" />
              <g clipPath="url(#recta-clip)">
                <Layer on={step >= 1}>
                  <rect x={s.L} y={s.T} width={w - s.L - s.R} height={Math.max(0, s.sy(1) - s.T)} fill="rgba(220,38,38,.09)" />
                  <rect x={s.L} y={s.sy(0)} width={w - s.L - s.R} height={Math.max(0, h - s.B - s.sy(0))} fill="rgba(220,38,38,.09)" />
                  <text x={s.L + 8} y={s.T + 15} fontSize={12} fill="#b91c1c">
                    más de 100 %
                  </text>
                  <text x={s.L + 8} y={h - s.B - 7} fontSize={12} fill="#b91c1c">
                    menos de 0 %
                  </text>
                </Layer>
                <line x1={s.sx(0)} x2={s.sx(dom[0])} y1={s.sy(lin.b)} y2={s.sy(lin.w * dom[0] + lin.b)} stroke="#0a0a0a" strokeWidth={2.6} />
                <Layer on={step >= 2}>
                  <line x1={s.sx(cortaLin)} x2={s.sx(cortaLin)} y1={s.sy(0.5) - 30} y2={s.sy(0.5) + 30} stroke="#0a0a0a" strokeWidth={1.5} strokeDasharray="3 3" />
                </Layer>
                <Layer on={step >= 3}>
                  <path d={curva(s, log.w, log.b)} fill="none" stroke="var(--cyan)" strokeWidth={2.6} />
                  <line x1={s.sx(cortaLog)} x2={s.sx(cortaLog)} y1={s.sy(0.5) - 30} y2={s.sy(0.5) + 30} stroke="var(--cyan)" strokeWidth={1.5} strokeDasharray="3 3" />
                </Layer>
                <line x1={s.L} x2={w - s.R} y1={s.sy(0.5)} y2={s.sy(0.5)} stroke="rgba(10,10,15,.25)" strokeDasharray="2 4" />
              </g>
              <Puntos pts={datos.slice(0, ALUMNOS.length)} s={s} r={5} />
              <Layer on={usaGrupo} interactive={usaGrupo}>
                <Puntos pts={GRUPO.slice(0, 4)} s={s} r={5} />
                <Handle
                  cx={s.sx(lejos)}
                  cy={s.sy(1)}
                  r={7}
                  color="var(--cyan)"
                  fill="var(--cyan)"
                  pulse
                  label="Alumno que estudió muchísimo"
                  onDrag={(px) => setLejos(Math.round(clamp(s.ix(px), 10.5, 19.6) * 10) / 10)}
                />
              </Layer>
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}

/* ═══════════════════════ 5. La curva S ═══════════════════════ */

export function EscenaSigmoide() {
  return (
    <Scene
      id="curva-s"
      eyebrow="La idea"
      title="Una función que aplasta cualquier número entre 0 y 1"
      steps={[
        <>
          <p>La primera pieza es una función que recibe cualquier número y devuelve algo entre 0 y 1:</p>
          <div className="ac-eq">σ(z) = 1 / (1 + e^(−z))</div>
          <p>
            Se llama <Term k="sigmoide">sigmoide</Term> (por la forma de S). Si z es muy negativo, da casi 0; si es
            muy positivo, casi 1; con z = 0 da justo 0,5.
          </p>
          <p>
            <span className="ac-try">Probá: arrastrá el círculo por la curva</span>
          </p>
        </>,
        <>
          <p>La segunda pieza es la recta de siempre, que ahora no predice la respuesta sino el z:</p>
          <div className="ac-eq">p = σ(w · horas + b)</div>
          <p>
            El <Term k="peso">peso</Term> <strong>w</strong> decide qué tan empinada es la subida.
          </p>
          <p>
            <span className="ac-try">Probá: mové w</span>
            <br />
            Con w chico, la curva sube despacio y duda en todos lados; con w grande, es casi un escalón.
          </p>
        </>,
        <>
          <p>
            El <Term k="sesgo">sesgo</Term> <strong>b</strong> la corre de lado. La curva cruza el 50 % donde w · horas
            + b = 0, es decir en horas = −b / w. Esa es la <Term k="frontera-de-decision">frontera de decisión</Term>.
          </p>
          <p>
            <span className="ac-try">Probá: mové b y w hasta que la curva pase entre los dos grupos</span>
          </p>
        </>,
        <>
          <p>
            ¿Qué significa w? Pasá la probabilidad a <Term k="chances">chances</Term>: p / (1 − p). Un 80 % son 4 a
            1. El logaritmo de las chances, el <Term k="logit">logit</Term>, es exactamente la recta:
          </p>
          <div className="ac-eq">log( p / (1 − p) ) = w · horas + b</div>
          <p>
            Por eso cada hora de más <strong>multiplica</strong> las chances por e^w. Con el mejor ajuste, w ={" "}
            {fmt(FIT.w, 2)}: cada hora multiplica las chances de aprobar por {fmt(Math.exp(FIT.w), 1)}.
          </p>
        </>,
      ]}
      graphic={(step) => <SigmoideGraphic step={step} />}
    />
  );
}

function SigmoideGraphic({ step }: { step: number }) {
  const [z, setZ] = useState(1.5);
  const [w, setW] = useStepOverride(step, step >= 3 ? FIT.w : 0.5);
  const [b, setB] = useStepOverride(step, step >= 3 ? FIT.b : -2.5);
  const p6 = sig(w * 6 + b);
  const odds = (p: number) => p / (1 - p);
  const frontera = -b / w;
  return (
    <Frame
      readout={
        step === 0 ? (
          <Readout label={`z = ${fmt(z, 1)}`} value={`σ(z) = ${fmt(sig(z), 3)}`} sub={z < -4 ? "casi 0, nunca 0" : z > 4 ? "casi 1, nunca 1" : undefined} />
        ) : step === 3 ? (
          <Readout label="Chances de aprobar" value={`6 h: ${fmt(odds(sig(w * 6 + b)), 1)} a 1`} sub={`7 h: ${fmt(odds(sig(w * 7 + b)), 1)} a 1 (×${fmt(Math.exp(w), 1)})`} />
        ) : (
          <Readout label="Probabilidad de aprobar con 6 h" value={pct(p6)} sub={step === 2 ? `cruza el 50 % en ${frontera > 0 && frontera < 20 ? fmt(frontera) + " h" : "—"}` : `w = ${fmt(w, 2)}`} />
        )
      }
      controls={
        step === 1 || step === 2 ? (
          <>
            <Range label="w" value={w} min={0.1} max={3} step={0.05} onChange={setW} format={(v) => fmt(v, 2)} />
            {step === 2 && <Range label="b" value={b} min={-14} max={0} step={0.1} onChange={setB} format={(v) => fmt(v, 1)} />}
          </>
        ) : undefined
      }
    >
      <Canvas label="Curva sigmoide">
        {(cw, ch) => {
          if (step === 0) {
            const s = makeScale(cw, ch, [-7, 7], [-0.05, 1.08], MR);
            return (
              <>
                <Axes s={s} xt={[-6, -4, -2, 0, 2, 4, 6]} yt={[0, 0.5, 1]} yf={(v) => fmt(v, 1)} xl="z (cualquier número)" yl="σ(z)" />
                <path d={curva(s, 1, 0)} fill="none" stroke="#0a0a0a" strokeWidth={2.8} />
                <line x1={s.sx(z)} x2={s.sx(z)} y1={s.sy(0)} y2={s.sy(sig(z))} stroke="var(--cyan)" strokeDasharray="3 3" />
                <line x1={s.L} x2={s.sx(z)} y1={s.sy(sig(z))} y2={s.sy(sig(z))} stroke="var(--cyan)" strokeDasharray="3 3" />
                <Handle cx={s.sx(z)} cy={s.sy(sig(z))} pulse label="Valor de z" onDrag={(px) => setZ(clamp(s.ix(px), -7, 7))} />
              </>
            );
          }
          const s = makeScale(cw, ch, XD, YD, MA);
          return (
            <>
              <Clip id="sig-clip" s={s} />
              <Axes s={s} xt={XT} yt={[0, 0.5, 1]} yf={pct} xl={XL} yl="Probabilidad de aprobar" />
              <Puntos pts={ALUMNOS} s={s} />
              <Filas s={s} />
              <g clipPath="url(#sig-clip)">
                <Layer on={step >= 2}>
                  <line x1={s.sx(frontera)} x2={s.sx(frontera)} y1={s.T} y2={ch - s.B} stroke="var(--cyan)" strokeWidth={1.6} strokeDasharray="5 4" />
                </Layer>
                <path d={curva(s, w, b)} fill="none" stroke="#0a0a0a" strokeWidth={2.8} />
                <circle cx={s.sx(6)} cy={s.sy(p6)} r={5.5} fill="#0a0a0a" stroke="#fff" strokeWidth={2} />
              </g>
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}
