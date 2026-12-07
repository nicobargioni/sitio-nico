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
  rng,
  useReto,
  useStepOverride,
} from "@/app/academy/_kit";
import { REC_DOW } from "../_series-comun/datos";
import { EjesFecha, Franja, Recorte, linea } from "../_series-comun/graf";
import { dow, mae, mean } from "../_series-comun/math";
import { Rotulo, SerieDiaria, START, dominio, idxDe } from "./comun";
import { ALFA_OPT, FUT, HIST, MAE_REGLA, N, O, REC, REGLAS, SEM, SEM_FUT, SEM_HIST, SEM_X, Y, maeSuav, suavizar, type ReglaId, type Suav } from "./math";

const V0 = O - 120;
const VENT_Y = dominio([...Y.slice(V0), 1500, 8000]);
const NOCHEBUENA = idxDe("2025-12-24");
const MEJOR_REGLA = MAE_REGLA.anioCrec;

/* ═══════════════════════ 1. ¿Cuánto tráfico vas a tener? ═══════════════════════ */

export function EscenaIntro() {
  return (
    <Scene
      id="pronostico"
      eyebrow="Empecemos por vos"
      title="¿Cuántas visitas vas a tener en diciembre?"
      steps={[
        <>
          <p>
            Es fin de octubre de 2025. Llevás el SEO de un sitio de recetas y tu jefa te pide un número para el plan de
            fin de año: cuántos clics va a traer Google cada día de noviembre y diciembre.
          </p>
          <p>
            Cada punto negro es un día de los últimos cuatro meses, sacado de Search Console. La franja gris de la
            derecha son las ocho semanas que te piden. Los datos son ilustrativos.
          </p>
        </>,
        <>
          <p>
            Esa pregunta es un <Term k="pronostico">pronóstico</Term>: adivinar los próximos valores de una{" "}
            <Term k="serie-temporal">serie temporal</Term>, una lista de números ordenados por fecha.
          </p>
          <p>
            <span className="ac-try">Probá: arrastrá los dos círculos cian</span>
            <br />
            Dibujá tu pronóstico. Arriba ves cuánto clics por día promedia tu recta.
          </p>
        </>,
        <>
          <p>
            Ahora aparece lo que pasó de verdad, en <span className="ac-k">coral</span>. Los domingos suben, diciembre
            sube y la Nochebuena explota. Con una recta no hay forma de dibujar eso.
          </p>
          <p>
            Arriba está tu <Term k="mae">error medio</Term> por día. Seguí moviendo los círculos: la regla más simple de
            esta lección, que vas a ver en tres pantallas, se equivoca en {fmt(MEJOR_REGLA, 0)} clics por día.
          </p>
        </>,
      ]}
      graphic={(step) => <IntroGraphic step={step} />}
    />
  );
}

function IntroGraphic({ step }: { step: number }) {
  const [g, setG] = useState<[number, number]>([4300, 4300]);
  const userAt = (i: number) => g[0] + ((g[1] - g[0]) * (i - O)) / (N - 1 - O);
  const userPron = FUT.map((_, h) => userAt(O + h));
  const err = mae(FUT, userPron);
  return (
    <Frame
      readout={
        step >= 1 ? (
          <Readout
            label={step >= 2 ? "Tu error medio por día" : "Tu pronóstico, promedio por día"}
            value={step >= 2 ? `${fmt(err, 0)} clics` : `${fmt(mean(userPron), 0)} clics`}
            sub={step >= 2 ? `la regla simple: ${fmt(MEJOR_REGLA, 0)}` : `para Nochebuena: ${fmt(userAt(NOCHEBUENA), 0)}`}
          />
        ) : undefined
      }
    >
      <Canvas label="Clics diarios desde Google a un sitio de recetas, con las ocho semanas a pronosticar">
        {(w, h) => {
          const s = makeScale(w, h, [V0, N - 1], VENT_Y.d, MR);
          return (
            <>
              <Recorte id="intro-clip" s={s} />
              <Franja s={s} a={O - 0.5} b={N - 0.5} rotulo={w > 420 ? "8 semanas a pronosticar" : "a pronosticar"} />
              <EjesFecha s={s} start={START} yt={VENT_Y.t} yl="Clics por día" />
              <g clipPath="url(#intro-clip)">
                <SerieDiaria s={s} ys={HIST.slice(V0)} x0={V0} />
                <Layer on={step === 0}>
                  <text x={s.sx(O + 28)} y={s.sy(4600)} textAnchor="middle" fontSize={30} fontWeight={700} fill="var(--coral)">
                    ?
                  </text>
                </Layer>
                <Layer on={step >= 2}>
                  <SerieDiaria s={s} ys={FUT} x0={O} color="#f0521f" r={2.2} />
                  <Rotulo x={s.sx(NOCHEBUENA) - 6} y={s.sy(FUT[NOCHEBUENA - O]) + 4} anchor="end" color="var(--coral)">
                    Nochebuena
                  </Rotulo>
                </Layer>
                <Layer on={step >= 1}>
                  <line x1={s.sx(O)} x2={s.sx(N - 1)} y1={s.sy(g[0])} y2={s.sy(g[1])} stroke="var(--cyan)" strokeWidth={2.6} strokeDasharray="7 5" />
                </Layer>
              </g>
              <Layer on={step >= 1} interactive>
                {[O, N - 1].map((x, k) => (
                  <Handle
                    key={x}
                    cx={s.sx(x)}
                    cy={s.sy(g[k])}
                    pulse={step === 1}
                    label={k === 0 ? "Inicio de tu pronóstico" : "Final de tu pronóstico"}
                    onDrag={(_, py) => {
                      const v = clamp(s.iy(py), 1800, 7800);
                      setG((o) => (k === 0 ? [v, o[1]] : [o[0], v]));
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

/* ═══════════════════════ 3. Tres piezas sumadas ═══════════════════════ */

type Piezas = { t: number[]; s: number[]; r: number[]; y: number[] };
const REAL: Piezas = {
  t: REC.t.slice(0, O),
  s: REC.a.slice(0, O).map((a, i) => a + REC.w[i] + REC.f[i]),
  r: REC.e.slice(0, O),
  y: HIST,
};
const RUIDO = (() => {
  const r = rng(3);
  return Array.from({ length: O }, () => r.gauss());
})();

function piezasPropias(pend: number, anual: number, semanal: number, ruido: number): Piezas {
  const t = HIST.map((_, i) => 3000 + pend * i);
  const s = HIST.map((_, i) => anual * (REC.a[i] / 1000) + semanal * REC_DOW[dow(START, i)]);
  const r = RUIDO.map((v) => v * ruido);
  return { t, s, r, y: t.map((v, i) => v + s[i] + r[i]) };
}

export function EscenaPiezas() {
  return (
    <Scene
      id="piezas"
      eyebrow="La idea"
      title="Una serie son tres piezas sumadas"
      steps={[
        <>
          <p>
            Arriba están los dos años de historia completos. Mirá tres cosas: la nube sube, tiene una ola con cresta en
            diciembre y es gruesa, como si temblara.
          </p>
          <p>Cada una de esas tres cosas tiene nombre, y separarlas es el primer paso de cualquier pronóstico.</p>
        </>,
        <>
          <p>
            La <Term k="tendencia">tendencia</Term> es hacia dónde va la serie si le sacás las olas: el panel cian de
            abajo. Este sitio gana unos 1,6 clics por día, cada día.
          </p>
        </>,
        <>
          <p>
            La <Term k="estacionalidad">estacionalidad</Term> es lo que se repite con el calendario. Acá hay dos olas
            superpuestas: una anual (diciembre arriba, junio abajo, con los picos de las fiestas) y una semanal.
          </p>
        </>,
        <>
          <p>
            Acercamos las últimas ocho semanas para ver la ola semanal: los domingos la gente cocina y busca recetas; los
            viernes, no tanto. Lo que no explica ninguna ola es el <Term k="resto">resto</Term>: el ruido de cada día.
          </p>
          <div className="ac-eq">clics = tendencia + estacionalidad + resto</div>
          <p>
            Como los datos son ilustrativos, conocemos las piezas exactas. Con datos reales hay que estimarlas, y para eso
            existe la <Term k="descomposicion">descomposición</Term>.
          </p>
        </>,
        <>
          <p>
            <span className="ac-try">Probá: armá tu propia serie con los deslizadores</span>
            <br />
            Subí el ruido hasta que la ola anual casi no se vea: eso le pasa a un sitio chico con pocos clics. Apagá la
            pendiente y la serie se vuelve plana.
          </p>
          <p>
            El método más usado para separarlas en datos reales se llama <Term k="stl">STL</Term>. Lo publicaron
            Cleveland, Cleveland, McRae y Terpenning en <span className="ac-year">1990</span> y lo vas a usar en la
            lección de anomalías.
          </p>
        </>,
      ]}
      graphic={(step) => <PiezasGraphic step={step} />}
    />
  );
}

function PiezasGraphic({ step }: { step: number }) {
  const [pend, setPend] = useState(1.6);
  const [anual, setAnual] = useState(1000);
  const [sem, setSem] = useState(1);
  const [ruido, setRuido] = useState(170);
  const propia = step >= 4;
  const P = propia ? piezasPropias(pend, anual, sem, ruido) : REAL;
  const x0 = step === 3 ? O - 56 : 0;
  const x1 = O - 1;
  return (
    <Frame
      readout={
        <Readout
          show={propia}
          label="Tu serie"
          value={`${fmt(mean(P.y), 0)} clics/día`}
          sub={`tendencia ${fmt(pend, 1)}/día · ruido ±${fmt(ruido, 0)}`}
        />
      }
      controls={
        propia ? (
          <>
            <Range label="Pendiente" value={pend} min={0} max={3} step={0.1} onChange={setPend} format={(v) => fmt(v, 1)} />
            <Range label="Ola anual" value={anual} min={0} max={2000} step={50} onChange={setAnual} format={(v) => fmt(v, 0)} />
            <Range label="Ola semanal" value={sem} min={0} max={2} step={0.1} onChange={setSem} format={(v) => `×${fmt(v, 1)}`} />
            <Range label="Ruido" value={ruido} min={0} max={900} step={10} onChange={setRuido} format={(v) => fmt(v, 0)} />
          </>
        ) : undefined
      }
    >
      <Canvas label="La serie arriba y sus tres piezas abajo: tendencia, estacionalidad y resto">
        {(w, h) => {
          const top = propia ? 72 : 14;
          const H = h - top - 30;
          const hTop = H * 0.43;
          const hP = (H - hTop) / 3;
          const xs = Array.from({ length: x1 - x0 + 1 }, (_, k) => x0 + k);
          const sl = (a: number[]) => a.slice(x0, x1 + 1);
          const dY = dominio(sl(P.y), 0.05, 3);
          const mk = (yt: number, ht: number, d: [number, number]) => makeScale(w, h, [x0 - 0.5, x1 + 0.5], d, { L: 52, R: 14, T: yt, B: h - yt - ht + 6 });
          const sTop = mk(top, hTop, dY.d);
          const panels: { k: keyof Piezas; nombre: string; color: string; on: boolean }[] = [
            { k: "t", nombre: "tendencia", color: "var(--cyan)", on: step >= 1 },
            { k: "s", nombre: "estacionalidad", color: "#7c3aed", on: step >= 2 },
            { k: "r", nombre: "resto", color: "var(--coral)", on: step >= 3 },
          ];
          const ajuste = P.y.map((_, i) => (step >= 1 ? P.t[i] : NaN) + (step >= 2 ? P.s[i] : 0));
          return (
            <>
              <Axes s={sTop} xt={[]} yt={dY.t} yf={(v) => fmt(v, 0)} />
              <path d={linea(sTop, sl(P.y), 0, xs)} fill="none" stroke="#0a0a0a" strokeWidth={x1 - x0 < 100 ? 1.4 : 0.9} strokeOpacity={0.8} />
              {step >= 1 && <path d={linea(sTop, sl(ajuste), 0, xs)} fill="none" stroke={step >= 2 ? "#7c3aed" : "var(--cyan)"} strokeWidth={2.2} />}
              <Rotulo x={sTop.L + 6} y={top + 12} color="#0a0a0a" bold>
                clics por día
              </Rotulo>
              {panels.map((p, k) => {
                const d = p.k === "t" ? dominio(sl(P.t), 0.1, 2) : dominio([...sl(P[p.k]), 0], 0.1, 2);
                const sp = mk(top + hTop + 8 + k * hP, hP - 8, d.d);
                return (
                  <Layer key={p.k} on={p.on}>
                    <rect x={sp.L} y={sp.T - 2} width={w - sp.L - sp.R} height={sp.h - sp.T - sp.B + 4} fill="rgba(10,10,15,.025)" />
                    <path
                      d={linea(sp, sl(P[p.k]), 0, xs)}
                      fill="none"
                      stroke={p.color}
                      strokeWidth={p.k === "r" ? 0.9 : 1.6}
                    />
                    {p.k !== "t" && <line x1={sp.L} x2={w - sp.R} y1={sp.sy(0)} y2={sp.sy(0)} stroke="rgba(10,10,15,.2)" />}
                    <Rotulo x={sp.L + 6} y={sp.T + 11} color={p.color} bold>
                      {p.nombre}
                    </Rotulo>
                  </Layer>
                );
              })}
              <EjesFecha s={{ ...mk(top, H, dY.d) }} start={START} yt={[]} />
              {step === 3 &&
                xs
                  .filter((i) => dow(START, i) === 0)
                  .map((i) => (
                    <text key={i} x={sTop.sx(i)} y={top + hTop - 2} textAnchor="middle" fontSize={11} fill="#7c3aed">
                      dom
                    </text>
                  ))}
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}

/* ═══════════════════════ 4. Antes de un modelo, una vara ═══════════════════════ */

const ORDEN: ReglaId[] = ["promedio", "ayer", "semana", "anio", "anioCrec"];
const RANK = [...ORDEN].sort((a, b) => MAE_REGLA[a] - MAE_REGLA[b]);

export function EscenaVara() {
  return (
    <Scene
      id="vara"
      eyebrow="Reglas simples"
      title="Antes de un modelo, una vara para medirlo"
      steps={[
        <>
          <p>
            Antes de cualquier modelo, armá un pronóstico tonto. Va a ser tu <Term k="baseline">vara</Term>: si un
            modelo no le gana, no sirve.
          </p>
          <p>
            La más tonta: «mañana va a ser igual que hoy», la <Term k="regla-ingenua">regla ingenua</Term>. La línea
            coral repite el último día. Se equivoca en {fmt(MAE_REGLA.ayer, 0)} clics por día.
          </p>
        </>,
        <>
          <p>
            Mejor: «igual que la semana pasada». Repite los últimos siete días y así copia la ola semanal. Es la{" "}
            <Term k="naive-estacional">regla ingenua estacional</Term>. El error baja a {fmt(MAE_REGLA.semana, 0)}.
          </p>
          <p>Fijate el final: en diciembre se queda corta, porque la semana que copia es de fines de octubre.</p>
        </>,
        <>
          <p>
            «El mismo día de la semana, un año antes» (364 días atrás, así un domingo cae en domingo). Copia diciembre y
            la Nochebuena, pero se queda abajo: el sitio creció.
          </p>
        </>,
        <>
          <p>Corregimos por lo que creció el sitio: el año pasado multiplicado por cuánto subieron las últimas 8 semanas contra las mismas de un año antes.</p>
          <div className="ac-eq">ŷ(t) = y(t − 364) × crecimiento</div>
          <p>Con un {fmt(100 * (REGLAS.anioCrec.pron[0] / Y[O - 364] - 1), 0)} % de crecimiento, el error queda en {fmt(MAE_REGLA.anioCrec, 0)} clics por día.</p>
        </>,
        <>
          <p>
            <span className="ac-try">Probá: tocá cada regla abajo</span>
            <br />
            Ninguna necesita entrenar nada. En la lección de regresión lineal la vara era el promedio; en una serie con
            calendario, la vara honesta es la regla estacional.
          </p>
          <p>
            Cada modelo de acá en adelante tiene que ganarle a {fmt(MAE_REGLA.anioCrec, 0)}. Y en el pronóstico de un
            negocio real, muchas veces no lo logra.
          </p>
        </>,
      ]}
      graphic={(step) => <VaraGraphic step={step} />}
    />
  );
}

function VaraGraphic({ step }: { step: number }) {
  const porDefecto: ReglaId = (["ayer", "semana", "anio", "anioCrec", "anioCrec"] as ReglaId[])[step];
  const [regla, setRegla] = useStepOverride<ReglaId>(step, porDefecto);
  const R = REGLAS[regla];
  const pos = RANK.indexOf(regla) + 1;
  return (
    <Frame
      readout={<Readout label={R.nombre} value={`error ${fmt(MAE_REGLA[regla], 0)} clics/día`} sub={`puesto ${pos} de 5`} />}
      controls={
        <>
          {ORDEN.map((k) => (
            <Btn key={k} active={regla === k} onClick={() => setRegla(k)}>
              {REGLAS[k].corto}
            </Btn>
          ))}
        </>
      }
    >
      <Canvas label="Pronóstico de cada regla simple contra lo que pasó">
        {(w, h) => {
          const s = makeScale(w, h, [V0, N - 1], VENT_Y.d, MR);
          return (
            <>
              <Recorte id="vara-clip" s={s} />
              <Franja s={s} a={O - 0.5} b={N - 0.5} />
              <EjesFecha s={s} start={START} yt={VENT_Y.t} yl="Clics por día" />
              <g clipPath="url(#vara-clip)">
                <SerieDiaria s={s} ys={HIST.slice(V0)} x0={V0} />
                <SerieDiaria s={s} ys={FUT} x0={O} color="#9aa0a8" r={2} />
                <Layer on={regla === "anio" || regla === "anioCrec"}>
                  <path d={linea(s, Y.slice(O - 364 - 56, O - 364), O - 56)} fill="none" stroke="#7c3aed" strokeWidth={1.2} strokeDasharray="3 3" />
                  <Rotulo x={s.sx(O - 54)} y={s.T + 30} color="#7c3aed">
                    hace un año
                  </Rotulo>
                </Layer>
                <path d={linea(s, R.pron, O)} fill="none" stroke="var(--coral)" strokeWidth={2.2} />
              </g>
              <Rotulo x={s.sx(O) + 6} y={s.T + 14} color="var(--muted)">
                {w > 420 ? "gris: lo que pasó · coral: la regla" : "coral: la regla"}
              </Rotulo>
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}

/* ═══════════════════════ 5. Suavizado exponencial ═══════════════════════ */

const SEM_D = dominio(SEM, 0.08, 5);
const SEM_PROM = mean(SEM_HIST);

export function EscenaSuavizado() {
  const [done, mark] = useReto("holt-040");
  return (
    <Scene
      id="suavizado"
      eyebrow="De dónde sale · 1957"
      title="Recordar todo, pero lo reciente pesa más"
      steps={[
        <>
          <span className="ac-year">1957</span>
          <p>
            Pasamos a semanas: cada punto es el total de clics de una semana, en miles. Así la ola semanal desaparece y
            queda más clara la pregunta: ¿cuál es el nivel de hoy?
          </p>
          <p>
            El promedio de toda la historia (línea gris) llega tarde: arrastra semanas de hace dos años. El último valor
            (línea coral) es nervioso: cualquier semana rara lo mueve. Hace falta algo en el medio.
          </p>
        </>,
        <>
          <p>
            Ese algo lo armaron para la Marina de Estados Unidos. Robert G. Brown lo usaba para inventarios en los años
            cincuenta, y Charles Holt, en el Carnegie Institute of Technology, escribió en 1957 un memorándum para la
            Oficina de Investigación Naval. Es el <Term k="suavizado-exponencial">suavizado exponencial</Term>:
          </p>
          <div className="ac-eq">nivel = α · dato nuevo + (1 − α) · nivel anterior</div>
          <p>
            <span className="ac-try">Probá: mové α</span>
            <br />
            Con <Term k="alfa">α</Term> cerca de 0, la línea cian casi no se mueve; cerca de 1, copia cada semana.
          </p>
        </>,
        <>
          <p>
            ¿Por qué «exponencial»? Si desarmás la fórmula, cada semana pasada entra con un peso α·(1 − α)ᵏ: las barras
            de abajo, en el centro. Se achican como una exponencial, así que nada se olvida del todo, pero lo viejo casi no
            cuenta.
          </p>
          <p>El pronóstico es plano: el último nivel, repetido para las 8 semanas.</p>
        </>,
        <>
          <p>
            El problema del pronóstico plano: este sitio crece. Holt le sumó una segunda ecuación que suaviza la{" "}
            <Term k="tendencia">pendiente</Term> de la misma forma. Ahora el pronóstico sube.
          </p>
          <p>
            <span className="ac-try">Probá: elegí «Holt» y buscá el α con menos error</span>
            <br />
            El mejor α para Holt da {fmt(ALFA_OPT.holt.mae, 2)} mil clics de error por semana. El simple, en su mejor α,{" "}
            {fmt(ALFA_OPT.simple.mae, 2)}.
          </p>
        </>,
        <>
          <span className="ac-year">1960</span>
          <p>
            Peter Winters, alumno de Holt, le agregó una tercera ecuación para la estacionalidad en 1960. Ese trío,
            nivel + tendencia + estación, se llama <Term k="holt-winters">Holt-Winters</Term> y sigue siendo de los
            pronósticos más difíciles de batir.
          </p>
          <p>
            Acá no alcanza con dos años de semanas para aprender la ola anual: necesita ver cada semana del año varias
            veces. Lo vas a ver funcionar con datos reales al final de la lección.
          </p>
          {step4Badge(done)}
        </>,
      ]}
      graphic={(step) => <SuavGraphic step={step} mark={mark} done={done} />}
    />
  );
}

function step4Badge(done: boolean) {
  return done ? <p className="ac-c">✓ Desafío superado: Holt con menos de 0,40 mil de error.</p> : null;
}

function SuavGraphic({ step, mark, done }: { step: number; mark: () => void; done: boolean }) {
  const [a, setA] = useStepOverride(step, step >= 3 ? 0.4 : 0.3);
  const [tipoOv, setTipo] = useStepOverride<Suav | null>(step, null);
  const tipo: Suav = tipoOv ?? (step >= 3 ? "holt" : "simple");
  const res = suavizar(tipo, a);
  const err = maeSuav(tipo, a);
  const cambiar = (na: number, nt: Suav) => {
    if (nt === "holt" && maeSuav("holt", na) <= 0.4) mark();
  };
  const nh = SEM_HIST.length;
  return (
    <Frame
      readout={
        step >= 1 ? (
          <Readout label={`${tipo === "holt" ? "Holt" : "Suavizado simple"}: error en las 8 semanas`} value={`${fmt(err, 2)} mil/sem`} sub={`α = ${fmt(a, 2)}`} />
        ) : (
          <Readout label="Error en las 8 semanas" value={`${fmt(mae(SEM_FUT, SEM_FUT.map(() => SEM_PROM)), 1)} · ${fmt(mae(SEM_FUT, SEM_FUT.map(() => SEM_HIST[nh - 1])), 1)}`} sub="promedio · último valor (mil/sem)" />
        )
      }
      controls={
        step >= 1 ? (
          <>
            <Range
              label="α"
              value={a}
              min={0.01}
              max={1}
              step={0.01}
              onChange={(v) => {
                setA(v);
                cambiar(v, tipo);
              }}
              format={(v) => fmt(v, 2)}
            />
            {step >= 3 && (
              <>
                <Btn active={tipo === "simple"} onClick={() => setTipo("simple")}>
                  Simple
                </Btn>
                <Btn
                  active={tipo === "holt"}
                  onClick={() => {
                    setTipo("holt");
                    cambiar(a, "holt");
                  }}
                >
                  Holt
                </Btn>
                <RetoBadge done={done}>Holt bajo 0,40</RetoBadge>
              </>
            )}
          </>
        ) : undefined
      }
    >
      <Canvas label="Clics por semana con el nivel suavizado y su pronóstico">
        {(w, h) => {
          const s = makeScale(w, h, [0, N], SEM_D.d, MR);
          const xf = SEM_X.slice(nh);
          const bw = Math.min(120, w * 0.3);
          return (
            <>
              <Recorte id="suav-clip" s={s} />
              <Franja s={s} a={7 * nh} b={N} />
              <EjesFecha s={s} start={START} yt={SEM_D.t} yl="Miles de clics por semana" />
              <g clipPath="url(#suav-clip)">
                <path d={linea(s, SEM, 0, SEM_X)} fill="none" stroke="#0a0a0a" strokeWidth={1} strokeOpacity={0.4} />
                {SEM.map((v, k) => (
                  <circle key={k} cx={s.sx(SEM_X[k])} cy={s.sy(v)} r={2.6} fill={k < nh ? "#0a0a0a" : "#9aa0a8"} />
                ))}
                <Layer on={step === 0}>
                  <line x1={s.sx(0)} x2={s.sx(N)} y1={s.sy(SEM_PROM)} y2={s.sy(SEM_PROM)} stroke="#9aa0a8" strokeWidth={2} />
                  <line x1={s.sx(7 * nh)} x2={s.sx(N)} y1={s.sy(SEM_HIST[nh - 1])} y2={s.sy(SEM_HIST[nh - 1])} stroke="var(--coral)" strokeWidth={2.2} />
                </Layer>
                <Layer on={step >= 1}>
                  <path d={linea(s, res.unPaso, 0, SEM_X.slice(0, nh))} fill="none" stroke="var(--cyan)" strokeWidth={2.2} />
                  <path d={linea(s, res.pron, 0, xf)} fill="none" stroke="var(--cyan)" strokeWidth={2.6} strokeDasharray="6 4" />
                </Layer>
              </g>
              <Layer on={step === 2}>
                <g transform={`translate(${s.L + (w - s.L - s.R - bw) / 2}, ${h - s.B - 84})`}>
                  <rect x={-6} y={-4} width={bw + 12} height={74} rx={6} fill="rgba(255,255,255,.92)" stroke="var(--border)" />
                  {Array.from({ length: 12 }, (_, k) => {
                    const wk = a * Math.pow(1 - a, k);
                    const bh = 44 * Math.min(1, wk / Math.max(a, 0.05));
                    const x = bw - (k + 1) * (bw / 12);
                    return <rect key={k} x={x + 1} y={50 - bh} width={bw / 12 - 2} height={bh} fill="var(--cyan)" />;
                  })}
                  <text x={bw} y={64} textAnchor="end" fontSize={11} fill="var(--muted)">
                    peso de cada semana ← hoy
                  </text>
                </g>
              </Layer>
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}

export const RETO_HOLT = { id: "holt-040", t: "Con Holt, bajar el error de las 8 semanas de 0,40 mil clics", href: "#suavizado" };
