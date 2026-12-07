"use client";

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
  useStepOverride,
} from "@/app/academy/_kit";
import { AIR } from "../_series-comun/datos";
import { EjesFecha, Franja, Recorte, banda, linea } from "../_series-comun/graf";
import { fechaCorta } from "../_series-comun/math";
import { Rotulo, SerieDiaria, START, dominio, idxDe } from "./comun";
import {
  AIRE_OPT,
  AIR_SNAIVE,
  FUT,
  HIST,
  MAPE_SNAIVE,
  N,
  N_ORIGENES,
  O,
  PRON_SEM,
  TODO,
  UPDATE,
  Y,
  Y_UPD,
  cono,
  hwAire,
  modeloCal,
} from "./math";

const V0 = O - 120;
const VENT_Y = dominio([...Y.slice(V0), 1000, 9000]);
const NOCHEBUENA = idxDe("2025-12-24");

/* ═══════════════════════ 9. Intervalos ═══════════════════════ */

export function EscenaIntervalos() {
  const c80 = cono(0.8);
  const nb = NOCHEBUENA - O;
  return (
    <Scene
      id="intervalos"
      eyebrow="Cuánto confiar"
      title="Un pronóstico es un rango que se abre"
      steps={[
        <>
          <p>
            Volvamos a la regla «igual que la semana pasada» (línea coral). Para Nochebuena dice {fmt(PRON_SEM[nb], 0)}{" "}
            clics. Dicho así suena exacto, y no lo es: le falta decir cuánto se puede equivocar.
          </p>
        </>,
        <>
          <p>
            Podemos medirlo con su propia historia. Durante el último año hicimos {N_ORIGENES} pronósticos de prueba, uno
            por semana, y anotamos el error a 1 día, a 2 días… hasta 56. Para cada distancia, la banda cian cubre el 80 %
            de esos errores.
          </p>
          <p>
            Eso es un <Term k="intervalo-de-pronostico">intervalo de pronóstico</Term>. Mirá cómo se abre con el{" "}
            <Term k="horizonte">horizonte</Term>: mide {fmt(c80.ancho1, 0)} clics de ancho para mañana y{" "}
            {fmt(c80.ancho56, 0)} para dentro de ocho semanas.
          </p>
          <p>
            <span className="ac-try">Probá: cambiá el nivel de confianza</span>
          </p>
        </>,
        <>
          <p>
            Ahora aparece lo que pasó (gris). Un intervalo del 80 % tendría que atrapar cerca de 80 de cada 100 días: esa
            proporción es la <Term k="cobertura">cobertura</Term>. Acá atrapó {c80.dentro} de 56: un poco más de lo
            prometido, o sea que el intervalo es conservador.
          </p>
          <p>
            Si la cobertura real queda muy por debajo de la prometida, tu intervalo es optimista y tus decisiones van a
            sorprenderte.
          </p>
        </>,
        <>
          <p>
            ¿Por qué se abre? Porque los errores se acumulan: cuanto más lejos, más cosas pueden cambiar. ARIMA y
            Holt-Winters lo calculan con una fórmula que supone errores con forma de campana; el método de acá, con errores
            reales, no supone nada.
          </p>
          <p>
            Para tu jefa: «para Nochebuena esperamos entre {fmt(c80.L[nb], 0)} y {fmt(c80.H[nb], 0)} clics, con 80 % de
            confianza». Es un número menos lindo y mucho más útil.
          </p>
          <p>
            Ojo con el punto negro de la derecha: la Nochebuena real ({fmt(FUT[nb], 0)}) quedó afuera. El intervalo sólo
            conoce los errores de la regla, y la regla no sabe de fiestas.
          </p>
        </>,
      ]}
      graphic={(step) => <IntGraphic step={step} />}
    />
  );
}

function IntGraphic({ step }: { step: number }) {
  const [nivel, setNivel] = useStepOverride(step, 0.8);
  const c = cono(nivel);
  const nb = NOCHEBUENA - O;
  return (
    <Frame
      readout={
        step === 0 ? (
          <Readout label="Pronóstico para Nochebuena" value={`${fmt(PRON_SEM[nb], 0)} clics`} sub="¿y cuánto se puede equivocar?" />
        ) : step === 1 ? (
          <Readout label={`Ancho del intervalo del ${fmt(100 * nivel, 0)} %`} value={`${fmt(c.ancho1, 0)} → ${fmt(c.ancho56, 0)}`} sub="mañana → en 8 semanas" />
        ) : (
          <Readout label="Días que cayeron adentro" value={`${c.dentro} de 56`} sub={`${fmt((100 * c.dentro) / 56, 0)} % contra ${fmt(100 * nivel, 0)} % prometido`} />
        )
      }
      controls={step >= 1 ? <Range label="Confianza" value={nivel} min={0.5} max={0.95} step={0.05} onChange={setNivel} format={(v) => `${fmt(100 * v, 0)} %`} /> : undefined}
    >
      <Canvas label="Pronóstico con su intervalo, que se abre a medida que se aleja">
        {(w, h) => {
          const s = makeScale(w, h, [V0, N - 1], VENT_Y.d, MR);
          return (
            <>
              <Recorte id="int-clip" s={s} />
              <Franja s={s} a={O - 0.5} b={N - 0.5} />
              <EjesFecha s={s} start={START} yt={VENT_Y.t} yl="Clics por día" />
              <g clipPath="url(#int-clip)">
                <Layer on={step >= 1}>
                  <path d={banda(s, c.L, c.H, O)} fill="rgba(8,145,178,.2)" stroke="var(--cyan)" strokeWidth={1} />
                </Layer>
                <SerieDiaria s={s} ys={HIST.slice(V0)} x0={V0} />
                <Layer on={step >= 2}>
                  {FUT.map((v, k) => {
                    const fuera = v < c.L[k] || v > c.H[k];
                    return <circle key={k} cx={s.sx(O + k)} cy={s.sy(v)} r={fuera ? 3.4 : 2.2} fill={fuera ? "#0a0a0a" : "#9aa0a8"} stroke={fuera ? "#fff" : "none"} />;
                  })}
                </Layer>
                <path d={linea(s, PRON_SEM, O)} fill="none" stroke="var(--coral)" strokeWidth={2} />
              </g>
              <Layer on={step >= 2}>
                <Rotulo x={w - s.R - 4} y={s.T + 14} anchor="end">
                  negro grande: cayó afuera
                </Rotulo>
              </Layer>
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}

/* ═══════════════════════ 10. Dónde falla ═══════════════════════ */

type Op = "todo" | "despues" | "marca";
const OPS: Record<Op, { nombre: string; corto: string; m: ReturnType<typeof modeloCal> }> = {
  todo: { nombre: "Entrenado con los dos años", corto: "Todo", m: modeloCal(TODO, Y_UPD) },
  despues: { nombre: "Sólo después del update", corto: "Sólo después", m: modeloCal(TODO, Y_UPD, UPDATE) },
  marca: { nombre: "Con columna «después del update»", corto: "Con columna", m: modeloCal(TODO, Y_UPD, 0, UPDATE) },
};
const F0 = O - 200;
const FD = dominio([...Y_UPD.slice(F0), 1000, 7000]);

export function EscenaFalla() {
  return (
    <Scene
      id="falla"
      eyebrow="Dónde falla"
      title="Cuando el pasado deja de valer"
      steps={[
        <>
          <p>
            Todo pronóstico supone que el futuro se va a parecer al pasado. A veces algo cambia de golpe. En SEO pasa con
            los updates de Google: el core update de marzo de 2024, por ejemplo, empezó el 5 de marzo y terminó de
            desplegarse el 19 de abril.
          </p>
          <p>
            En esta versión ilustrativa del sitio, el {fechaCorta(START, UPDATE, true)} un update le saca el 28 % de los
            clics. Es un <Term k="cambio-de-regimen">cambio de régimen</Term>.
          </p>
        </>,
        <>
          <p>
            El modelo de calendario entrenado con los dos años promedia el antes y el después: su pronóstico (coral) queda
            arriba de lo que pasa. Error: {fmt(OPS.todo.m.mae, 0)} clics por día.
          </p>
          <p>
            <span className="ac-try">Probá: tocá las tres opciones de abajo</span>
          </p>
        </>,
        <>
          <p>
            Opción 1: entrenar sólo con los {O - UPDATE} días posteriores. Mejora ({fmt(OPS.despues.m.mae, 0)}), pero con
            diez semanas el modelo no ve ningún diciembre y la ola anual queda adivinada.
          </p>
          <p>
            Opción 2: usar los dos años y agregar una columna «¿es después del update?». La ola anual se aprende de toda
            la historia y el salto, de lo reciente: {fmt(OPS.marca.m.mae, 0)}.
          </p>
        </>,
        <>
          <p>
            La duda que seguro tenés: ¿no conviene siempre el modelo más sofisticado? Spyros Makridakis organiza
            competencias de pronóstico desde 1982, las <Term k="competencia-m">competencias M</Term>.
          </p>
          <p>
            En la primera (1.001 series) y en la M3 (3.003 series, publicada en 2000), los métodos simples empataron o le
            ganaron a los complejos. En la M4 (2018, 100.000 series) ganó un híbrido de suavizado exponencial y red
            neuronal, y el machine learning puro quedó atrás. En la M5 ganó LightGBM, con muchas series relacionadas y
            variables de calendario.
          </p>
          <p>Lo sofisticado paga cuando tenés muchas series parecidas y buenas columnas. Con una sola serie corta, compará siempre contra la regla simple.</p>
        </>,
      ]}
      graphic={(step) => <FallaGraphic step={step} />}
    />
  );
}

function FallaGraphic({ step }: { step: number }) {
  const [op, setOp] = useStepOverride<Op>(step, step === 2 ? "marca" : "todo");
  const M = OPS[op].m;
  return (
    <Frame
      readout={step >= 1 ? <Readout label={OPS[op].nombre} value={`error ${fmt(M.mae, 0)} clics/día`} sub="en las 8 semanas" /> : undefined}
      controls={
        step >= 1 ? (
          <>
            {(Object.keys(OPS) as Op[]).map((k) => (
              <Btn key={k} active={op === k} onClick={() => setOp(k)}>
                {OPS[k].corto}
              </Btn>
            ))}
          </>
        ) : undefined
      }
    >
      <Canvas label="Clics de un sitio que sufre un update de Google, con el pronóstico de cada opción">
        {(w, h) => {
          const s = makeScale(w, h, [F0, N - 1], FD.d, MR);
          return (
            <>
              <Recorte id="falla-clip" s={s} />
              <Franja s={s} a={O - 0.5} b={N - 0.5} />
              <Franja s={s} a={UPDATE - 0.5} b={UPDATE + 0.5} fill="rgba(240,82,31,.5)" />
              <EjesFecha s={s} start={START} yt={FD.t} yl="Clics por día" />
              <Rotulo x={s.sx(UPDATE) - 6} y={s.T + 14} anchor="end" color="var(--coral)" bold>
                update
              </Rotulo>
              <g clipPath="url(#falla-clip)">
                <SerieDiaria s={s} ys={Y_UPD.slice(F0, O)} x0={F0} />
                <SerieDiaria s={s} ys={Y_UPD.slice(O)} x0={O} color="#9aa0a8" r={2} />
                <Layer on={step >= 1}>
                  <path d={linea(s, M.pred.slice(op === "despues" ? UPDATE : F0), op === "despues" ? UPDATE : F0)} fill="none" stroke="var(--coral)" strokeWidth={2} />
                </Layer>
              </g>
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}

/* ═══════════════════════ 11. Caso real: pasajeros de aerolíneas ═══════════════════════ */

type Met = "snaive" | "hw";
const ANIOS = Array.from({ length: 13 }, (_, k) => 12 * k);

export function EscenaAerolineas() {
  const [done, mark] = useReto("aire-5");
  return (
    <Scene
      id="aerolineas"
      eyebrow="Caso real · 1949-1960"
      title="Los pasajeros de avión que usan todos los libros"
      steps={[
        <>
          <span className="ac-year">1970</span>
          <p>
            Estos datos son reales: los pasajeros de vuelos internacionales por mes, de enero de 1949 a diciembre de
            1960, en miles. Box y Jenkins los publicaron en su libro como «Series G» y desde entonces son el ejemplo de
            casi cualquier curso de pronóstico.
          </p>
          <p>Mirá la ola de cada verano: crece a medida que crece la serie.</p>
        </>,
        <>
          <p>
            Cuando la ola crece con el nivel, la estacionalidad es <Term k="multiplicativa">multiplicativa</Term>: julio
            no suma 50 mil pasajeros, multiplica por 1,2.
          </p>
          <p>
            <span className="ac-try">Probá: tocá «Escala logarítmica»</span>
            <br />
            En <Term k="escala-logaritmica">escala logarítmica</Term> multiplicar se vuelve sumar, y la ola queda del
            mismo ancho todos los años. Por eso los modelos se ajustan sobre el logaritmo.
          </p>
        </>,
        <>
          <p>
            Entrenamos con 1949-1958 y pronosticamos 1959 y 1960 (la franja gris). La vara: repetir el último año. Se
            equivoca, en promedio, un {fmt(MAPE_SNAIVE, 1)} % de cada mes.
          </p>
          <p>
            Esa medida es el <Term k="mape">MAPE</Term>: el error como porcentaje del valor real. Sirve para comparar
            series de tamaños distintos.
          </p>
        </>,
        <>
          <p>
            Ahora Holt-Winters sobre el logaritmo: nivel, tendencia y la ola de 12 meses que agregó Winters.
          </p>
          <p>
            <span className="ac-try">Probá: mové α o tocá «Elegido con el pasado»</span>
            <br />
            «Elegido con el pasado» busca α, β y γ mirando sólo 1949-1958, sin espiar el test: α = {fmt(AIRE_OPT.a, 2)}, γ ={" "}
            {fmt(AIRE_OPT.g, 2)}. Da {fmt(AIRE_OPT.mape, 1)} % de error.
          </p>
        </>,
        <>
          <p>
            Con la misma partición, statsmodels da 6,4 % para Holt-Winters multiplicativo y 8,5 % para el modelo SARIMA
            que Box y Jenkins propusieron para estos datos, el «modelo aerolínea». Las cifras cambian según cómo se elijan
            los parámetros.
          </p>
          <p>
            Todos le ganan con claridad a la regla del {fmt(MAPE_SNAIVE, 1)} %. Con otra fecha de corte el ranking entre
            ellos puede cambiar: por eso el backtesting.
          </p>
        </>,
      ]}
      graphic={(step) => <AireGraphic step={step} mark={mark} done={done} />}
    />
  );
}

function AireGraphic({ step, mark, done }: { step: number; mark: () => void; done: boolean }) {
  const [logOv, setLog] = useStepOverride<boolean | null>(step, null);
  const log = logOv ?? step === 1;
  const [met, setMet] = useStepOverride<Met>(step, step >= 3 ? "hw" : "snaive");
  const [a, setA] = useStepOverride(step, step >= 3 ? 0.8 : AIRE_OPT.a);
  const hw = hwAire(a, AIRE_OPT.b, AIRE_OPT.g);
  const pron = met === "hw" ? hw.pron : AIR_SNAIVE;
  const err = met === "hw" ? hw.mape : MAPE_SNAIVE;
  const tf = (v: number) => (log ? Math.log(v) : v);
  const yt = log ? [100, 200, 300, 400, 600] : [100, 200, 300, 400, 500, 600];
  const setAlfa = (v: number) => {
    setA(v);
    if (hwAire(v, AIRE_OPT.b, AIRE_OPT.g).mape < 5) mark();
  };
  return (
    <Frame
      readout={
        step >= 2 ? (
          <Readout label={met === "hw" ? `Holt-Winters · α = ${fmt(a, 2)}` : "Repetir el último año"} value={`MAPE ${fmt(err, 1)} %`} sub="1959-1960" />
        ) : (
          <Readout label="Pasajeros por mes" value={`${fmt(AIR[0], 0)} → ${fmt(AIR[143], 0)} mil`} sub="enero 1949 → diciembre 1960" />
        )
      }
      controls={
        <>
          <Btn active={log} onClick={() => setLog(!log)}>
            Escala logarítmica
          </Btn>
          {step >= 2 && (
            <>
              <Btn active={met === "snaive"} onClick={() => setMet("snaive")}>
                Último año
              </Btn>
              <Btn active={met === "hw"} onClick={() => setMet("hw")}>
                Holt-Winters
              </Btn>
            </>
          )}
          {step >= 3 && met === "hw" && (
            <>
              <Range label="α" value={a} min={0.05} max={1} step={0.05} onChange={setAlfa} format={(v) => fmt(v, 2)} />
              <Btn onClick={() => setAlfa(AIRE_OPT.a)}>Elegido con el pasado</Btn>
              <RetoBadge done={done}>MAPE bajo 5 %</RetoBadge>
            </>
          )}
        </>
      }
    >
      <Canvas label="Pasajeros internacionales de aerolíneas por mes, 1949 a 1960, con el pronóstico de 1959 y 1960">
        {(w, h) => {
          const s = makeScale(w, h, [-1, 144], log ? [Math.log(90), Math.log(680)] : [60, 680], MR);
          const cada = w < 480 ? 2 : 1;
          return (
            <>
              <Layer on={step >= 2}>
                <Franja s={s} a={119.5} b={144} rotulo="test" />
              </Layer>
              <Axes
                s={s}
                xt={ANIOS.filter((_, k) => k % cada === 0)}
                yt={yt.map(tf)}
                xf={(v) => `${w < 480 ? "'" + String(49 + v / 12) : 1949 + v / 12}`}
                yf={(v) => fmt(log ? Math.exp(v) : v, 0)}
                yl="Miles de pasajeros"
              />
              <path d={linea(s, AIR.map(tf))} fill="none" stroke="#0a0a0a" strokeWidth={1.6} />
              {AIR.map((v, i) => (
                <circle key={i} cx={s.sx(i)} cy={s.sy(tf(v))} r={1.8} fill={i >= 120 && step >= 2 ? "#9aa0a8" : "#0a0a0a"} />
              ))}
              <Layer on={step >= 3 && met === "hw"}>
                <path d={linea(s, hw.ajuste.map(tf).slice(12), 12)} fill="none" stroke="var(--cyan)" strokeWidth={1.3} strokeOpacity={0.8} />
              </Layer>
              <Layer on={step >= 2}>
                <path d={linea(s, pron.map(tf), 120)} fill="none" stroke="var(--coral)" strokeWidth={2.4} />
              </Layer>
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}
