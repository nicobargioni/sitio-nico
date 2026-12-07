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
  useStepOverride,
  useStepReset,
} from "@/app/academy/_kit";
import { Clip, MT, camino, mil, pct, pv, sg } from "./comun";
import { CAMBIO, CTR_A, CTR_B, PACIENTES, TE, TRAFICO, antesDespues, asignar, balance, phi, zProp } from "./math";

const V = 8;
const REAL = antesDespues(CAMBIO, V);
const ANIO = antesDespues(CAMBIO - 52, V);
const GRIS = "#64748b";

/* ═══════════════════════ 1. ¿Fuiste vos o fue la temporada? ═══════════════════════ */

export function EscenaIntro() {
  return (
    <Scene
      id="pregunta"
      eyebrow="Empecemos por vos"
      title="El tráfico subió. ¿Fuiste vos o fue la temporada?"
      steps={[
        <>
          <p>
            Trabajás en SEO para un medio. En la semana {CAMBIO} les cambiaste el título a 40 notas viejas para que
            respondan mejor lo que la gente busca. La línea negra son los clics semanales de esas 40 notas, durante dos
            años. Son datos ilustrativos.
          </p>
          <p>
            Comparás las 8 semanas anteriores con las 8 siguientes: <strong>{sg(REAL.cambio, 0)}</strong>. El cliente
            está feliz y te pide el mismo cambio en todo el sitio.
          </p>
        </>,
        <>
          <p>Antes de festejar, hacé la misma cuenta en semanas donde no tocaste nada.</p>
          <p>
            <span className="ac-try">Probá: arrastrá la línea del cambio</span>
            <br />
            Ponela en la semana 56, ocho semanas antes de tu cambio: también da una suba grande. Ponela en la 30: da una
            caída, y ahí tampoco hiciste nada.
          </p>
        </>,
        <>
          <p>
            El año pasado, en esas mismas semanas, el tráfico subió {sg(ANIO.cambio, 0)} sin que nadie tocara un
            título. Son las franjas <span className="ac-k">coral</span>: es la{" "}
            <Term k="estacionalidad">estacionalidad</Term> del tema, que en esta época del año se busca más.
          </p>
          <p>
            Tu cambio cayó justo encima de la ola. Comparar antes contra después mezcla dos cosas: lo que hiciste y lo
            que iba a pasar igual.
          </p>
        </>,
        <>
          <p>
            La pregunta real es otra: <strong>¿cuántos clics hubo de más respecto de lo que habría pasado sin el
            cambio?</strong> Eso es el <Term k="efecto-causal">efecto causal</Term>, y el «habría pasado» tiene nombre:
            el <Term k="contrafactual">contrafactual</Term>.
          </p>
          <p>
            Nadie puede ver ese mundo paralelo. Esta lección es sobre las formas de estimarlo: sortear quién recibe el
            cambio (un test A/B) y, cuando no se puede sortear, usar un grupo de comparación.
          </p>
        </>,
      ]}
      graphic={(step) => <IntroGraphic step={step} />}
    />
  );
}

function IntroGraphic({ step }: { step: number }) {
  const [d, setD] = useStepOverride(step, CAMBIO);
  const fecha = step >= 2 ? CAMBIO : d;
  const ad = antesDespues(fecha, V);
  return (
    <Frame
      readout={
        step <= 1 ? (
          <Readout label={`8 semanas antes → 8 después de la semana ${fecha}`} value={sg(ad.cambio, 0)} sub={`${mil(ad.a)} → ${mil(ad.b)} clics por semana`} />
        ) : step === 2 ? (
          <Readout label="Mismas semanas, un año antes (sin cambio)" value={sg(ANIO.cambio, 0)} sub={`este año: ${sg(REAL.cambio, 0)}`} />
        ) : (
          <Readout label={`¿Cuánto de ese ${sg(REAL.cambio, 0)} es tuyo?`} value="?" sub="eso responde esta lección" />
        )
      }
    >
      <Canvas label="Clics semanales de las 40 notas durante dos años, con la semana del cambio de títulos marcada">
        {(w, h) => {
          const s = makeScale(w, h, [0, 104], [0, 17000], MT);
          const franja = (a: number, b: number, fill: string) => (
            <rect x={s.sx(a)} width={Math.max(0, s.sx(b) - s.sx(a))} y={s.T} height={h - s.T - s.B} fill={fill} />
          );
          const yearD = CAMBIO - 52;
          return (
            <>
              <Clip id="intro-clip" s={s} />
              <Axes s={s} xt={[0, 26, 52, 78, 104]} yt={[0, 5000, 10000, 15000]} yf={mil} xl="Semana" yl="Clics por semana" />
              <g clipPath="url(#intro-clip)">
                {franja(fecha - V, fecha, "rgba(10,10,15,.06)")}
                {franja(fecha, fecha + V, "rgba(8,145,178,.12)")}
                <Layer on={step >= 2}>
                  {franja(yearD - V, yearD, "rgba(240,82,31,.07)")}
                  {franja(yearD, yearD + V, "rgba(240,82,31,.16)")}
                  <line x1={s.sx(yearD - V)} x2={s.sx(yearD)} y1={s.sy(ANIO.a)} y2={s.sy(ANIO.a)} stroke="var(--coral)" strokeWidth={2.4} />
                  <line x1={s.sx(yearD)} x2={s.sx(yearD + V)} y1={s.sy(ANIO.b)} y2={s.sy(ANIO.b)} stroke="var(--coral)" strokeWidth={2.4} />
                </Layer>
                <path d={camino(s, TRAFICO.map((p) => [p.t, p.trat]))} fill="none" stroke="#0a0a0a" strokeWidth={1.8} />
                <line x1={s.sx(fecha - V)} x2={s.sx(fecha)} y1={s.sy(ad.a)} y2={s.sy(ad.a)} stroke={GRIS} strokeWidth={2.6} strokeDasharray="5 3" />
                <line x1={s.sx(fecha)} x2={s.sx(fecha + V)} y1={s.sy(ad.b)} y2={s.sy(ad.b)} stroke="var(--cyan)" strokeWidth={2.8} />
              </g>
              <line x1={s.sx(fecha)} x2={s.sx(fecha)} y1={s.T} y2={h - s.B} stroke="#0a0a0a" strokeWidth={1.4} strokeDasharray="3 3" />
              <text x={s.sx(fecha) + (fecha > 80 ? -6 : 6)} y={s.T + 14} fontSize={12} textAnchor={fecha > 80 ? "end" : "start"} fill="var(--fg)">
                {fecha === CAMBIO ? "cambio de títulos" : "acá no pasó nada"}
              </text>
              <Layer on={step <= 1} interactive>
                <Handle cx={s.sx(fecha)} cy={s.sy(1500)} pulse={step === 1} label="Semana del supuesto cambio" onDrag={(px) => setD(Math.round(clamp(s.ix(px), V, 104 - V)))} />
              </Layer>
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}

/* ═══════════════════════ 3. El té de Fisher y la estreptomicina ═══════════════════════ */

export function EscenaHistoria() {
  return (
    <Scene
      id="historia"
      eyebrow="De dónde sale · 1935 y 1948"
      title="Una taza de té y un sorteo que cambiaron la medicina"
      steps={[
        <>
          <span className="ac-year">1935</span>
          <p>
            En su libro <em>The Design of Experiments</em>, Ronald Fisher cuenta una escena de la estación agrícola de
            Rothamsted, a principios de los años veinte: la científica Muriel Bristol decía que se daba cuenta si al té
            le habían puesto la leche antes o después.
          </p>
          <p>
            Fisher propone una prueba: 8 tazas, 4 de cada tipo, en orden al azar. Ella tiene que elegir las 4 con leche
            primero. Hay 70 formas de elegir 4 tazas de 8; las barras cuentan cuántas de esas formas aciertan 0, 2, 4, 6
            u 8 tazas.
          </p>
        </>,
        <>
          <p>
            La pregunta de Fisher: si ella adivinara al azar, ¿qué tan raro sería acertar tanto? Esa suposición de «no
            hay nada» es la <Term k="hipotesis-nula">hipótesis nula</Term>, y la probabilidad de un resultado igual o más
            extremo bajo esa suposición es el <Term k="p-valor">p-valor</Term>.
          </p>
          <p>
            <span className="ac-try">Probá: mové cuántas tazas acierta</span>
            <br />
            Acertar las 8 al azar pasa 1 vez en 70 (1,4 %). Acertar 6 o más pasa 17 veces en 70: no alcanza para creerle.
            Según los relatos de la época, ella acertó todas.
          </p>
        </>,
        <>
          <span className="ac-year">1948</span>
          <p>
            El Consejo de Investigación Médica británico prueba la estreptomicina contra la tuberculosis. Austin Bradford
            Hill decide quién la recibe con números al azar en sobres cerrados: 55 pacientes con el remedio y 52 con
            reposo en cama.
          </p>
          <p>
            <span className="ac-try">Probá: «Que elija el médico» y después «Sortear»</span>
            <br />
            Los puntos <span className="ac-k">coral</span> son los pacientes más graves (gravedad ilustrativa). Si elige el
            médico, los graves terminan todos de un lado. El sorteo los reparte parejo.
          </p>
        </>,
        <>
          <p>
            A los seis meses habían muerto 4 de los 55 tratados (7 %) y 14 de los 52 en reposo (27 %), según el informe
            publicado en el <em>British Medical Journal</em> en octubre de 1948. Las cruces cuentan esas muertes; a qué punto le toca cada una es ilustrativo.
          </p>
          <p>
            Como el azar repartió parejo la gravedad (y todo lo demás, incluso lo que nadie midió), la diferencia sólo se
            puede atribuir al remedio. Eso es un <Term k="ensayo-aleatorizado">ensayo controlado aleatorizado</Term>. Un{" "}
            <Term k="test-ab">test A/B</Term> es lo mismo con títulos en lugar de remedios.
          </p>
        </>,
      ]}
      graphic={(step) => <HistoriaGraphic step={step} />}
    />
  );
}

function HistoriaGraphic({ step }: { step: number }) {
  const [tazas, setTazas] = useStepOverride(step, 8);
  const [modo, setModo] = useState<"sorteo" | "medico">("sorteo");
  const [semilla, setSemilla] = useState(1);
  useStepReset(step, (s) => {
    if (s === 2) {
      setModo("medico");
      setSemilla(1);
    }
    if (s === 3) setModo("sorteo");
  });
  const te = step <= 1;
  const kMin = tazas / 2;
  const formas = TE.slice(kMin).reduce((a, b) => a + b, 0);
  const asig = asignar(modo, semilla);
  const bal = balance(asig);
  return (
    <Frame
      readout={
        te ? (
          <Readout label={`Si adivina al azar, acertar ${tazas === 8 ? "las 8" : `${tazas} o más`} tazas`} value={pct(formas / 70)} sub={`${formas} de las 70 formas posibles`} show={step === 1 || tazas === 8} />
        ) : step === 2 ? (
          <Readout label={modo === "medico" ? "Elige el médico: pacientes graves" : `Sorteo n.º ${semilla}: pacientes graves`} value={`${pct(bal.trat, 0)} · ${pct(bal.ctrl, 0)}`} sub="con remedio · en reposo" />
        ) : (
          <Readout label="Murieron a los 6 meses (BMJ, 1948)" value="7 % · 27 %" sub="4 de 55 con remedio · 14 de 52 en reposo" />
        )
      }
      controls={
        step === 1 ? (
          <Range label="Tazas bien clasificadas" value={tazas} min={0} max={8} step={2} onChange={setTazas} format={(v) => `${fmt(v, 0)} de 8`} />
        ) : step === 2 ? (
          <>
            <Btn active={modo === "medico"} onClick={() => setModo("medico")}>
              Que elija el médico
            </Btn>
            <Btn
              solid
              onClick={() => {
                setModo("sorteo");
                setSemilla((v) => v + 1);
              }}
            >
              Sortear
            </Btn>
          </>
        ) : undefined
      }
    >
      <Canvas label={te ? "Cuántas de las 70 formas de elegir 4 tazas aciertan cada cantidad" : "Pacientes repartidos entre estreptomicina y reposo, coloreados según su gravedad"}>
        {(w, h) => (te ? <Tazas w={w} h={h} kMin={kMin} activo={step === 1 || tazas === 8} /> : <Pacientes w={w} h={h} asig={asig} muertes={step === 3} />)}
      </Canvas>
    </Frame>
  );
}

function Tazas({ w, h, kMin, activo }: { w: number; h: number; kMin: number; activo: boolean }) {
  const s = makeScale(w, h, [-0.6, 4.6], [0, 42], MR);
  const bw = Math.min(60, (s.sx(1) - s.sx(0)) * 0.7);
  return (
    <>
      <Axes s={s} xt={[0, 1, 2, 3, 4]} yt={[0, 10, 20, 30, 40]} xf={(v) => `${fmt(v * 2, 0)}`} xl="Tazas bien clasificadas (de 8)" yl="Formas de elegir" />
      {TE.map((c, k) => {
        const on = activo && k >= kMin;
        return (
          <g key={k}>
            <rect x={s.sx(k) - bw / 2} y={s.sy(c)} width={bw} height={s.sy(0) - s.sy(c)} rx={3} fill={on ? "var(--coral)" : "rgba(10,10,15,.18)"} />
            <text x={s.sx(k)} y={s.sy(c) - 6} textAnchor="middle" fontSize={12} fontWeight={600} fill="var(--fg)">
              {c}
            </text>
          </g>
        );
      })}
    </>
  );
}

function Pacientes({ w, h, asig, muertes }: { w: number; h: number; asig: boolean[]; muertes: boolean }) {
  const T = 84;
  const B = 34;
  const cols = 8;
  const gw = (w - 36) / 2;
  const cell = Math.max(6, Math.min(gw / cols, (h - T - B) / 7));
  const r = cell * 0.36;
  const grupos = [0, 1].map((g) =>
    PACIENTES.map((p, i) => ({ ...p, i }))
      .filter((p) => (g === 0 ? asig[p.i] : !asig[p.i]))
      .sort((a, b) => b.grave - a.grave),
  );
  const nMuertes = [4, 14];
  return (
    <>
      {grupos.map((ps, g) => {
        const x0 = 12 + g * (gw + 12) + (gw - cols * cell) / 2;
        return (
          <g key={g}>
            {ps.map((p, j) => {
              const cx = x0 + (j % cols) * cell + cell / 2;
              const cy = T + Math.floor(j / cols) * cell + cell / 2;
              const grave = p.grave > 0.6;
              return (
                <g key={p.i}>
                  <circle cx={cx} cy={cy} r={r} fill={grave ? "var(--coral)" : "#cbd5e1"} stroke={g === 0 ? "var(--cyan)" : "#fff"} strokeWidth={g === 0 ? 1.6 : 1} />
                  {muertes && j < nMuertes[g] && (
                    <path d={`M${cx - r * 0.6},${cy - r * 0.6}L${cx + r * 0.6},${cy + r * 0.6}M${cx + r * 0.6},${cy - r * 0.6}L${cx - r * 0.6},${cy + r * 0.6}`} stroke="#0a0a0a" strokeWidth={1.8} />
                  )}
                </g>
              );
            })}
            <text x={12 + g * (gw + 12) + gw / 2} y={h - 12} textAnchor="middle" fontSize={12} fontWeight={600} fill={g === 0 ? "var(--cyan)" : "var(--muted)"}>
              {g === 0 ? `Estreptomicina (${ps.length})` : `Reposo (${ps.length})`}
            </text>
          </g>
        );
      })}
    </>
  );
}

/* ═══════════════════════ 4. Dos títulos y una moneda ═══════════════════════ */

export function EscenaAB() {
  return (
    <Scene
      id="ab"
      eyebrow="La teoría"
      title="Dos títulos, la mitad de la gente para cada uno"
      steps={[
        <>
          <p>
            Volvé a tus notas. Ahora no cambiás el título para todos: a cada visitante que llega desde Google le toca al
            azar el título viejo (A) o el nuevo (B). Lo que medís es la <Term k="ctr">tasa de clics (CTR)</Term> de cada
            uno.
          </p>
          <p>
            Supongamos que con 2.000 visitas por versión el A tiene {pct(CTR_A)} y el B {pct(CTR_B)}. Las campanas
            muestran cuánto podría moverse cada tasa si repitieras el test con otra gente: el{" "}
            <Term k="error-estandar">error estándar</Term>.
          </p>
        </>,
        <>
          <p>
            Las campanas se superponen: con esta cantidad de gente, una diferencia así puede salir de pura suerte.
          </p>
          <p>
            <span className="ac-try">Probá: subí las visitas por versión</span>
            <br />
            El ancho de cada campana baja con la raíz de las visitas: para que sea la mitad de ancha necesitás cuatro
            veces más gente. Con 10.000 por versión ya casi no se tocan.
          </p>
        </>,
        <>
          <p>
            Para decidir, el test supone que los dos títulos son iguales (la hipótesis nula) y mira qué tan rara sería la
            diferencia que viste. La campana gris es la diferencia que saldría sólo por azar; las colas{" "}
            <span className="ac-k">coral</span> son el p-valor.
          </p>
          <div className="ac-eq">z = (p̂B − p̂A) / √( p̂(1−p̂)·(1/nA + 1/nB) )</div>
          <p>
            p̂ es la tasa de las dos versiones juntas. Es la <Term k="prueba-z">prueba z</Term> de dos proporciones.
          </p>
        </>,
        <>
          <p>
            La costumbre es declarar ganador si el p-valor queda debajo de 0,05: es la{" "}
            <Term k="significancia">significancia</Term> (α). Equivale a aceptar que 1 de cada 20 tests sin diferencia real
            te va a dar un ganador falso: un <Term k="error-tipo-1">error de tipo I</Term>.
          </p>
          <p>
            Ojo con lo que el p-valor no dice: no es la probabilidad de que B sea mejor ni el tamaño de la mejora. Es qué
            tan sorprendente sería tu dato si no hubiera ninguna diferencia.
          </p>
        </>,
      ]}
      graphic={(step) => <ABGraphic step={step} />}
    />
  );
}

function ABGraphic({ step }: { step: number }) {
  const [n, setN] = useState(2000);
  useStepReset(step, (s) => {
    if (s === 0) setN(2000);
  });
  const xA = Math.round(n * CTR_A);
  const xB = Math.round(n * CTR_B);
  const t = zProp(xA, n, xB, n);
  const nula = step >= 2;
  return (
    <Frame
      readout={
        nula ? (
          <Readout label="Diferencia B − A y p-valor" value={`p = ${pv(t.p)}`} sub={`${t.p < 0.05 ? "debajo" : "arriba"} de 0,05 · z = ${fmt(t.z, 2)}`} />
        ) : (
          <Readout label={`Con ${fmt(n, 0)} visitas por versión`} value={`A ${pct(t.pA)} · B ${pct(t.pB)}`} sub={`p-valor ${pv(t.p)}`} />
        )
      }
      controls={step >= 1 ? <Range label="Visitas por versión" value={n} min={200} max={20000} step={100} onChange={setN} format={(v) => fmt(v, 0)} /> : undefined}
    >
      <Canvas label={nula ? "Distribución de la diferencia si los dos títulos fueran iguales, con las colas del p-valor" : "Campanas de la tasa de clics de cada título"}>
        {(w, h) => (nula ? <Nula w={w} h={h} se={t.se} dif={t.pB - t.pA} /> : <Campanas w={w} h={h} n={n} pA={t.pA} pB={t.pB} />)}
      </Canvas>
    </Frame>
  );
}

function curvaNormal(mu: number, sd: number, a: number, b: number, k = 140) {
  return Array.from({ length: k + 1 }, (_, i) => {
    const x = a + ((b - a) * i) / k;
    return [x, phi((x - mu) / sd) / sd] as [number, number];
  });
}

function Campanas({ w, h, n, pA, pB }: { w: number; h: number; n: number; pA: number; pB: number }) {
  const sdA = Math.sqrt((pA * (1 - pA)) / n);
  const sdB = Math.sqrt((pB * (1 - pB)) / n);
  const top = phi(0) / Math.min(sdA, sdB);
  const s = makeScale(w, h, [0.025, 0.065], [0, top * 1.18], MR);
  const cA = curvaNormal(pA, sdA, 0.025, 0.065);
  const cB = curvaNormal(pB, sdB, 0.025, 0.065);
  const area = (c: [number, number][]) => `${camino(s, c)}L${s.sx(0.065)},${s.sy(0)}L${s.sx(0.025)},${s.sy(0)}Z`;
  return (
    <>
      <Clip id="ab-clip" s={s} />
      <Axes s={s} xt={[0.03, 0.04, 0.05, 0.06]} yt={[]} xf={(v) => pct(v, 0)} xl="Tasa de clics (CTR)" />
      <g clipPath="url(#ab-clip)">
        <path d={area(cA)} fill="rgba(100,116,139,.18)" />
        <path d={camino(s, cA)} fill="none" stroke={GRIS} strokeWidth={2.2} />
        <path d={area(cB)} fill="rgba(8,145,178,.16)" />
        <path d={camino(s, cB)} fill="none" stroke="var(--cyan)" strokeWidth={2.4} />
      </g>
      <text x={s.sx(pA) - 6} y={Math.max(s.T + 12, s.sy(phi(0) / sdA) - 8)} textAnchor="end" fontSize={12.5} fontWeight={700} fill={GRIS}>
        A
      </text>
      <text x={s.sx(pB) + 6} y={Math.max(s.T + 12, s.sy(phi(0) / sdB) - 8)} fontSize={12.5} fontWeight={700} fill="var(--cyan)">
        B
      </text>
    </>
  );
}

function Nula({ w, h, se, dif }: { w: number; h: number; se: number; dif: number }) {
  const lim = Math.max(4 * se, Math.abs(dif) * 1.35);
  const s = makeScale(w, h, [-lim, lim], [0, (phi(0) / se) * 1.15], MR);
  const c = curvaNormal(0, se, -lim, lim, 200);
  const cola = (a: number, b: number) => {
    const pts = c.filter(([x]) => x >= a && x <= b);
    if (pts.length < 2) return "";
    return `${camino(s, pts)}L${s.sx(pts[pts.length - 1][0])},${s.sy(0)}L${s.sx(pts[0][0])},${s.sy(0)}Z`;
  };
  const d = Math.abs(dif);
  const tk = [-lim * 0.75, 0, lim * 0.75].map((v) => Math.round(v * 1000) / 1000);
  return (
    <>
      <Clip id="nula-clip" s={s} />
      <Axes s={s} xt={tk} yt={[]} xf={(v) => `${v > 0 ? "+" : v < 0 ? "−" : ""}${fmt(Math.abs(v) * 100, 1)}`} xl="Diferencia de CTR que da el azar (puntos)" />
      <g clipPath="url(#nula-clip)">
        <path d={cola(-lim, -d)} fill="rgba(240,82,31,.5)" />
        <path d={cola(d, lim)} fill="rgba(240,82,31,.5)" />
        <path d={camino(s, c)} fill="none" stroke={GRIS} strokeWidth={2.2} />
      </g>
      <line x1={s.sx(dif)} x2={s.sx(dif)} y1={s.T} y2={h - s.B} stroke="var(--cyan)" strokeWidth={2.4} />
      <text x={s.sx(dif) + (dif > lim * 0.5 ? -6 : 6)} y={s.T + 14} fontSize={12} fontWeight={600} textAnchor={dif > lim * 0.5 ? "end" : "start"} fill="var(--cyan)">
        lo que viste: +{fmt(dif * 100, 1)}
      </text>
    </>
  );
}
