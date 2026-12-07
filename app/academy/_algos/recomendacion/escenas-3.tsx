"use client";

import { useMemo, useState } from "react";
import { Axes, Btn, Canvas, Frame, Layer, M, Range, Readout, RetoBadge, Scene, Term, fmt, makeScale, useReto, useStepOverride } from "@/app/academy/_kit";
import { BotonSvg, recortar } from "./comun";
import { FRIO_MAX, GCOLOR, MOVIELENS, SIM_GEN, SIM_NOMBRE, burbuja, evaluacion, frio, mmr } from "./math";

/* ═══════════════════════ 9. Arranque en frío ═══════════════════════ */

export function EscenaFrio() {
  const f = frio();
  return (
    <Scene
      id="rec-frio"
      eyebrow="Dónde falla · 1"
      title="La persona que acaba de llegar"
      graphic={(step) => <FrioGraphic step={step} />}
      steps={[
        <>
          <p>
            Todo lo anterior necesita historial. Alguien que entra por primera vez no tiene notas, no tiene vecinos y no tiene
            lugar en el mapa. Es el <Term k="arranque-en-frio">arranque en frío</Term>.
          </p>
          <p>
            Para medirlo usamos un catálogo simulado más grande: 400 personas y 45 películas. Tomamos {f.n} personas que el
            modelo nunca vio y le escondimos 5 notas a cada una como examen.
          </p>
          <p>
            Con cero notas, el modelo personalizado no tiene de dónde agarrarse y predice lo mismo que la popularidad: se
            equivoca en {fmt(f.pop[0], 2)} estrellas en promedio.
          </p>
        </>,
        <>
          <p>
            <span className="ac-try">Probá: mové cuántas notas te contó</span>
          </p>
          <p>
            Con cada nota nueva, el modelo <Term k="plegar">ubica a la persona en el mapa</Term> sin reentrenar nada: busca el
            punto que mejor explica esas pocas notas. Con 2 el error baja a {fmt(f.per[2], 2)}; con 10, a {fmt(f.per[10], 2)}.
          </p>
          <p>Las primeras notas son las que más rinden. Después la curva se aplana.</p>
        </>,
        <>
          <p>
            El otro frío es el de lo nuevo. Una película recién estrenada no tiene notas, así que el filtrado colaborativo no
            la recomienda nunca, y si nunca la recomienda, nunca junta notas.
          </p>
          <p>
            En un medio esto es lo normal: <strong>cada nota nace sin lectores</strong> y pierde interés en horas. Por eso ahí
            pesa el <Term k="filtrado-por-contenido">filtrado por contenido</Term>: tema, sección, autor, las palabras del
            texto.
          </p>
        </>,
        <>
          <p>
            En la práctica casi todo recomendador es un <Term k="hibrido">sistema híbrido</Term>: contenido para lo nuevo,
            popularidad para quien llega, filtrado colaborativo cuando ya hay historial.
          </p>
          <p>
            Y un truco viejo que sigue funcionando: preguntarle a la persona tres cosas que le gustan apenas se registra. Con 3
            notas, el error ya recorrió más de dos tercios de lo que baja con 10.
          </p>
        </>,
      ]}
    />
  );
}

function FrioGraphic({ step }: { step: number }) {
  const f = frio();
  const [n, setN] = useStepOverride(step, step === 0 ? 0 : step === 1 ? 2 : 3);
  const ymin = 0.55;
  const ymax = 1.0;
  return (
    <Frame
      readout={<Readout label={`Con ${n} ${n === 1 ? "nota" : "notas"} de la persona nueva`} value={`error ${fmt(f.per[n], 2)} ★`} sub={`popularidad: ${fmt(f.pop[n], 2)} ★ · error absoluto medio`} />}
      controls={<Range label="Notas que te contó" value={n} min={0} max={FRIO_MAX} step={1} onChange={setN} format={(v) => fmt(v, 0)} />}
    >
      <Canvas label="Error de predicción según cuántas notas dio la persona nueva, personalizado contra popularidad">
        {(w, h) => {
          const s = makeScale(w, h, [0, FRIO_MAX], [ymin, ymax], { L: 52, R: 18, T: 84, B: 42 });
          const path = (ys: number[]) => ys.map((y, i) => `${i ? "L" : "M"}${s.sx(i).toFixed(1)},${s.sy(y).toFixed(1)}`).join("");
          return (
            <>
              <Axes s={s} xt={[0, 2, 4, 6, 8, 10]} yt={[0.6, 0.7, 0.8, 0.9, 1.0]} yf={(v) => fmt(v, 1)} xl="Notas que dio la persona nueva" yl="Error promedio (estrellas)" />
              <path d={path(f.pop)} fill="none" stroke="#9aa0a8" strokeWidth={2.4} strokeDasharray="6 5" />
              <path d={path(f.per)} fill="none" stroke="var(--coral)" strokeWidth={2.6} />
              <text x={s.sx(FRIO_MAX) - 2} y={s.sy(f.pop[FRIO_MAX]) - 8} fontSize={12} textAnchor="end" fill="var(--muted)">
                popularidad
              </text>
              <text x={s.sx(FRIO_MAX) - 2} y={s.sy(f.per[FRIO_MAX]) + 18} fontSize={12} textAnchor="end" fill="var(--coral)" fontWeight={600}>
                personalizado
              </text>
              <line x1={s.sx(n)} x2={s.sx(n)} y1={s.T} y2={h - s.B} stroke="var(--fg)" strokeOpacity={0.25} />
              <circle cx={s.sx(n)} cy={s.sy(f.pop[n])} r={5} fill="#9aa0a8" stroke="#fff" strokeWidth={1.5} />
              <circle cx={s.sx(n)} cy={s.sy(f.per[n])} r={6} fill="var(--coral)" stroke="#fff" strokeWidth={1.5} />
              <Layer on={step >= 3}>
                <rect x={s.sx(0)} y={s.T} width={s.sx(3) - s.sx(0)} height={h - s.B - s.T} fill="rgba(8,145,178,.07)" />
                <text x={s.sx(1.5)} y={s.T + 14} fontSize={11.5} textAnchor="middle" fill="var(--cyan)">
                  registro: 3 gustos
                </text>
              </Layer>
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}

/* ═══════════════════════ 10. Burbuja de filtro y diversidad ═══════════════════════ */

export function EscenaBurbuja() {
  const b = burbuja();
  const l1 = mmr(b.cand, b.rel, b.sim, 1, 10);
  const l5 = mmr(b.cand, b.rel, b.sim, 0.5, 10);
  const prom = (l: number[]) => l.reduce((s, i) => s + b.pred(i), 0) / l.length;
  return (
    <Scene
      id="rec-burbuja"
      eyebrow="Dónde falla · 2"
      title="Diez veces la misma película"
      graphic={(step) => <BurbujaGraphic step={step} />}
      steps={[
        <>
          <p>
            Esta es la lista de 10 recomendaciones para una persona fanática de la acción, en el catálogo simulado. Cada una,
            por separado, es una buena apuesta.
          </p>
          <p>
            Juntas son un problema: las 10 son de acción. Si la persona sólo ve lo que le recomendás, cada vez va a puntuar
            más acción y la lista se va a cerrar más. Es la <Term k="burbuja-de-filtro">burbuja de filtro</Term>.
          </p>
        </>,
        <>
          <p>
            Un arreglo simple es armar la lista de a un lugar por vez con <Term k="mmr">relevancia marginal máxima</Term>{" "}
            (MMR, por <em>maximal marginal relevance</em>): elegís lo que más conviene, pero le restás cuánto se parece a lo
            que ya pusiste.
          </p>
          <div className="ac-eq">siguiente = argmax λ · relevancia(i) − (1 − λ) · máx parecido(i, elegidas)</div>
          <p>
            <span className="ac-try">Probá: bajá λ</span>
          </p>
        </>,
        <>
          <p>
            Con λ = 0,5 entran romance y animación. La nota promedio predicha de la lista baja de {fmt(prom(l1), 2)} a{" "}
            {fmt(prom(l5), 2)}: pagás un poco de relevancia por <Term k="diversidad">diversidad</Term>.
          </p>
          <p>
            Ese precio a veces se recupera con <Term k="serendipia">serendipia</Term>: la película que nunca habrías buscado y
            te encantó. La nota predicha no la ve venir; la persona, sí.
          </p>
        </>,
        <>
          <p>
            En un medio la pregunta es editorial: alguien leyó tres notas sobre el dólar. ¿La cuarta también, o una de otra
            sección? Un recomendador que sólo optimiza clics elige siempre la cuarta.
          </p>
          <p>
            No hay un λ correcto en abstracto. Se elige midiendo qué hace la gente a largo plazo con un{" "}
            <Term k="test-ab">test A/B</Term>, y con un criterio que el equipo editorial pueda defender.
          </p>
        </>,
      ]}
    />
  );
}

function BurbujaGraphic({ step }: { step: number }) {
  const b = useMemo(() => burbuja(), []);
  const [lambda, setLambda] = useStepOverride(step, step <= 1 ? 1 : step === 2 ? 0.5 : 0.7);
  const [reto, marcar] = useReto("rec-diversa");
  const lista = useMemo(() => mmr(b.cand, b.rel, b.sim, lambda, 10), [b, lambda]);
  const gen = new Set(lista.map((i) => SIM_GEN[i]));
  const prom = lista.reduce((s, i) => s + b.pred(i), 0) / lista.length;
  const cuenta = [0, 1, 2].map((g) => lista.filter((i) => SIM_GEN[i] === g).length);
  return (
    <Frame
      readout={<Readout label="Tu lista de 10" value={`${gen.size} de 3 géneros`} sub={`nota promedio predicha: ${fmt(prom, 2)}`} />}
      controls={
        <>
          <Range
            label="λ (relevancia)"
            value={lambda}
            min={0}
            max={1}
            step={0.05}
            onChange={(v) => {
              setLambda(v);
              const l = mmr(b.cand, b.rel, b.sim, v, 10);
              const p = l.reduce((s, i) => s + b.pred(i), 0) / l.length;
              if (new Set(l.map((i) => SIM_GEN[i])).size === 3 && p >= 4.4) marcar();
            }}
            format={(v) => fmt(v, 2)}
          />
          {step >= 1 && <RetoBadge done={reto}>3 géneros sin bajar de 4,4</RetoBadge>}
        </>
      }
    >
      <Canvas label="Lista de diez recomendaciones coloreadas por género">
        {(w, h) => {
          const T = 84;
          const barH = 14;
          const rowsT = T + barH + 14;
          const rowH = Math.min(30, (h - rowsT - 6) / 10);
          const x0 = 12;
          const x1 = w - 12;
          let acc = x0;
          return (
            <>
              {cuenta.map((c, g) => {
                const wd = ((x1 - x0) * c) / 10;
                const r = <rect key={g} x={acc} y={T} width={wd} height={barH} fill={GCOLOR[g]} style={{ transition: "all .4s" }} />;
                acc += wd;
                return r;
              })}
              {lista.map((i, k) => {
                const y = rowsT + k * rowH;
                const pr = b.pred(i);
                return (
                  <g key={i}>
                    <text x={x0} y={y + rowH / 2 + 4} fontSize={11.5} fill="var(--muted)" fontFamily="var(--font-geist-mono), monospace">
                      {k + 1}
                    </text>
                    <rect x={x0 + 22} y={y + 2} width={Math.max(10, (x1 - x0 - 90) * ((pr - 1) / 4))} height={rowH - 4} rx={4} fill={GCOLOR[SIM_GEN[i]]} opacity={0.85} />
                    <text x={x0 + 30} y={y + rowH / 2 + 4} fontSize={11.5} fill="#fff" fontWeight={600}>
                      {SIM_NOMBRE[i]}
                    </text>
                    <text x={x1} y={y + rowH / 2 + 4} fontSize={11.5} textAnchor="end" fill="var(--fg)" fontFamily="var(--font-geist-mono), monospace">
                      {fmt(pr, 2)}
                    </text>
                  </g>
                );
              })}
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}

/* ═══════════════════════ 11. Cómo se evalúa ═══════════════════════ */

const METODOS = ["Al azar", "Popularidad", "Factorización"];

export function EscenaEvaluar() {
  const ev = evaluacion();
  return (
    <Scene
      id="rec-evaluar"
      eyebrow="Medir"
      title="¿Lo bueno aparece entre los primeros diez?"
      graphic={(step) => <EvaluarGraphic step={step} />}
      steps={[
        <>
          <p>
            El Netflix Prize medía el error de la nota predicha. Pero nadie mira la recomendación número 37: lo que importa es
            si arriba de la lista hay algo que te sirva. Recomendar es armar un <Term k="ranking">ranking</Term>.
          </p>
          <p>
            Para cada una de {ev.usuarios.length} personas de prueba escondimos parte de sus notas. Las películas que había
            puntuado con 4 o 5 son «lo bueno». Cada columna es la lista que arma un método; el tilde marca un acierto.
          </p>
        </>,
        <>
          <p>
            La <Term k="precision-at-k">precision@k</Term> cuenta qué fracción de los primeros k elementos fue un acierto.
          </p>
          <div className="ac-eq">precision@k = aciertos en el top k / k</div>
          <p>
            <span className="ac-try">Probá: mové k y cambiá de persona</span>
            <br />
            Con k = 10, en promedio: azar {fmt(ev.precisionAt(0, 10), 2)}, popularidad {fmt(ev.precisionAt(1, 10), 2)},
            factorización {fmt(ev.precisionAt(2, 10), 2)}.
          </p>
        </>,
        <>
          <p>
            Su pareja es el <Term k="recall-at-k">recall@k</Term>: de todo lo bueno, qué fracción apareció en el top k. La
            factorización encuentra el {fmt(ev.recallAt(2, 10) * 100, 0)} % en sus primeros 10; la popularidad, el{" "}
            {fmt(ev.recallAt(1, 10) * 100, 0)} %.
          </p>
          <p>
            Ojo con los números absolutos: una película que la persona no vio cuenta como error aunque quizás le hubiera
            encantado. Estas métricas sirven para comparar métodos, no para prometer resultados.
          </p>
        </>,
        <>
          <p>
            Todo esto se mide «fuera de línea», con datos viejos. La prueba que manda es un <Term k="test-ab">test A/B</Term>:
            a la mitad de la gente le mostrás el recomendador nuevo y medís si lee, compra o vuelve más.
          </p>
          <p>
            Hay una trampa: los datos viejos los generó el recomendador viejo. Lo que nunca mostraste no pudo recibir clics, y
            un modelo entrenado con esos clics aprende a repetir al anterior.
          </p>
        </>,
      ]}
    />
  );
}

function EvaluarGraphic({ step }: { step: number }) {
  const ev = useMemo(() => evaluacion(), []);
  const [k, setK] = useStepOverride(step, step === 0 ? 10 : 5);
  const [quien, setQuien] = useState(0);
  const [metrica, setMetrica] = useStepOverride<"p" | "r">(step, step === 2 ? "r" : "p");
  const x = ev.usuarios[quien % ev.usuarios.length];
  const val = (m: number) => (metrica === "p" ? ev.precisionAt(m, k) : ev.recallAt(m, k));
  return (
    <Frame
      readout={
        <Readout
          label={`${metrica === "p" ? "Precision" : "Recall"}@${k} promedio (${ev.usuarios.length} personas)`}
          value={METODOS.map((_, m) => fmt(val(m), 2)).join(" · ")}
          sub="azar · popularidad · factorización"
        />
      }
      controls={
        <>
          <Range label="k" value={k} min={1} max={10} step={1} onChange={setK} format={(v) => fmt(v, 0)} />
          <Btn onClick={() => setQuien(quien + 1)}>Otra persona</Btn>
          {step >= 2 && (
            <>
              <Btn active={metrica === "p"} onClick={() => setMetrica("p")}>
                Precision
              </Btn>
              <Btn active={metrica === "r"} onClick={() => setMetrica("r")}>
                Recall
              </Btn>
            </>
          )}
        </>
      }
    >
      <Canvas label="Las diez primeras recomendaciones de tres métodos para una persona de prueba, con los aciertos marcados">
        {(w, h) => {
          const T = 104;
          const colW = (w - 16) / 3;
          const rowH = Math.min(28, (h - T - 8) / 10);
          return (
            <>
              {METODOS.map((m, c) => {
                const x0 = 8 + c * colW;
                const aciertos = x.listas[c].slice(0, k).filter((i) => x.rel.has(i)).length;
                return (
                  <g key={m}>
                    <text x={x0 + 4} y={T - 18} fontSize={12} fontWeight={700} fill={c === 2 ? "var(--coral)" : "var(--fg)"}>
                      {m}
                    </text>
                    <text x={x0 + 4} y={T - 5} fontSize={11} fill="var(--muted)">
                      {aciertos} de {k} {metrica === "r" ? `· de ${x.rel.size} buenas` : ""}
                    </text>
                    {x.listas[c].slice(0, 10).map((i, r) => {
                      const y = T + r * rowH;
                      const hit = x.rel.has(i);
                      const dentro = r < k;
                      return (
                        <g key={i} opacity={dentro ? 1 : 0.35}>
                          <rect x={x0 + 2} y={y + 2} width={colW - 8} height={rowH - 4} rx={4} fill={hit ? "rgba(8,145,178,.14)" : "#fff"} stroke={hit ? "var(--cyan)" : "var(--border)"} />
                          <circle cx={x0 + 12} cy={y + rowH / 2} r={3.5} fill={GCOLOR[SIM_GEN[i]]} />
                          <text x={x0 + 20} y={y + rowH / 2 + 4} fontSize={11} fill="var(--fg)">
                            {recortar(SIM_NOMBRE[i], colW - 44, 11)}
                          </text>
                          {hit && (
                            <text x={x0 + colW - 12} y={y + rowH / 2 + 4} fontSize={12} textAnchor="end" fill="var(--cyan)" fontWeight={700}>
                              ✓
                            </text>
                          )}
                        </g>
                      );
                    })}
                  </g>
                );
              })}
              <line x1={8} x2={w - 8} y1={T + k * rowH} y2={T + k * rowH} stroke="var(--coral)" strokeWidth={2} strokeDasharray="5 4" />
              <text x={w - 10} y={T + k * rowH - 4} fontSize={11} textAnchor="end" fill="var(--coral)">
                k = {k}
              </text>
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}

/* ═══════════════════════ 12. Caso real: MovieLens 100K ═══════════════════════ */

export function EscenaMovieLens() {
  return (
    <Scene
      id="rec-movielens"
      eyebrow="Caso real · MovieLens 100K"
      title="Nueve métodos, un mismo examen"
      graphic={(step) => <MovieLensGraphic step={step} />}
      steps={[
        <>
          <p>
            Hasta acá los datos eran ilustrativos. Estos son reales: <Term k="movielens">MovieLens</Term> 100K, publicado por
            GroupLens en 1998. 100.000 notas de 943 personas sobre 1.682 películas; cada persona puntuó al menos 20.
          </p>
          <p>
            Las barras son el error típico (RMSE) de nueve métodos según el benchmark que publica la librería de Python
            Surprise: validación cruzada de 5 pliegues, con los parámetros por defecto.
          </p>
        </>,
        <>
          <p>
            Predecir al azar se equivoca en 1,52 estrellas. Cualquier método serio baja a menos de 1. Desde lejos, todos
            parecen iguales.
          </p>
          <p>
            <span className="ac-try">Probá: tocá «Ampliar» y tocá cada barra</span>
          </p>
        </>,
        <>
          <p>
            De cerca aparece la lección más útil. «Sólo sesgos» (μ + b_u + b_i, sin vecinos ni factores) da 0,944. Los vecinos
            simples dan 0,98: <strong>peor que no personalizar</strong>. La factorización (SVD) baja a 0,934 y su versión
            extendida, SVD++, a 0,919.
          </p>
          <p>
            Casi toda la ganancia sale de los sesgos. Lo demás son centésimas, como el 10 % por el que Netflix pagó un
            millón.
          </p>
        </>,
        <>
          <p>
            En medios y ecommerce casi nunca hay estrellas: hay clics, lecturas y compras. Para eso existe una variante de la
            factorización pensada para <Term k="feedback-implicito">feedback implícito</Term> (Hu, Koren y Volinsky, 2008),
            que en Python implementa la librería <code className="font-mono text-[0.9em]">implicit</code>.
          </p>
          <p>
            La receta no cambia: separás un examen, comparás contra popularidad y sesgos, medís el ranking, y recién después
            hacés un test A/B.
          </p>
        </>,
      ]}
    />
  );
}

function MovieLensGraphic({ step }: { step: number }) {
  const [zoom, setZoom] = useStepOverride(step, step >= 2);
  const [met, setMet] = useState<"rmse" | "mae">("rmse");
  const [sel, setSel] = useState(6);
  const dom: [number, number] = zoom ? (met === "rmse" ? [0.9, 1.0] : [0.7, 0.8]) : [0, met === "rmse" ? 1.6 : 1.3];
  const v = (i: number) => MOVIELENS[i][met];
  const base = MOVIELENS.findIndex((x) => x.a === "Sólo sesgos");
  return (
    <Frame
      readout={<Readout label={MOVIELENS[sel].a} value={`${met.toUpperCase()} ${fmt(v(sel), 3)}`} sub={`sólo sesgos: ${fmt(v(base), 3)} · menos es mejor`} />}
      controls={
        <>
          <Btn active={zoom} onClick={() => setZoom(!zoom)}>
            Ampliar
          </Btn>
          <Btn active={met === "rmse"} onClick={() => setMet("rmse")}>
            RMSE
          </Btn>
          <Btn active={met === "mae"} onClick={() => setMet("mae")}>
            MAE
          </Btn>
        </>
      }
    >
      <Canvas label="Error de nueve métodos de recomendación en MovieLens 100K según el benchmark de Surprise">
        {(w, h) => {
          const L = Math.min(140, w * 0.36);
          const s = makeScale(w, h, dom, [0, MOVIELENS.length], { L, R: 18, T: M.T + 72, B: 34 });
          const rowH = (s.sy(0) - s.sy(1)) * 0.98;
          const tk = zoom ? (met === "rmse" ? [0.9, 0.925, 0.95, 0.975, 1.0] : [0.7, 0.725, 0.75, 0.775, 0.8]) : met === "rmse" ? [0, 0.4, 0.8, 1.2, 1.6] : [0, 0.4, 0.8, 1.2];
          return (
            <>
              <Axes s={s} xt={tk} yt={[]} xf={(t) => fmt(t, zoom ? 3 : 1)} xl={met === "rmse" ? "RMSE (estrellas)" : "MAE (estrellas)"} />
              <line x1={s.sx(v(base))} x2={s.sx(v(base))} y1={s.T} y2={h - s.B} stroke="var(--fg)" strokeDasharray="4 4" strokeOpacity={0.5} />
              {MOVIELENS.map((x, i) => {
                const y = s.T + i * rowH;
                const val = v(i);
                const xe = Math.min(s.sx(val), w - s.R);
                const fuera = val > dom[1];
                const color = i === base ? "var(--fg)" : x.a.startsWith("SVD") ? "var(--coral)" : x.a === "Al azar" ? "#9aa0a8" : "var(--cyan)";
                return (
                  <BotonSvg key={x.a} label={`${x.a}: ${fmt(val, 3)}`} pressed={sel === i} onClick={() => setSel(i)}>
                    <rect x={0} y={y} width={w} height={rowH} fill={sel === i ? "rgba(10,10,15,.05)" : "transparent"} />
                    <text x={L - 8} y={y + rowH / 2 + 4} fontSize={rowH < 20 ? 11 : 12} textAnchor="end" fill="var(--fg)" fontWeight={sel === i ? 700 : 400}>
                      {recortar(x.a, L - 12, 12)}
                    </text>
                    <rect x={s.sx(dom[0])} y={y + rowH * 0.18} width={Math.max(2, xe - s.sx(dom[0]))} height={rowH * 0.64} rx={3} fill={color} opacity={sel === i ? 1 : 0.75} />
                    {fuera && (
                      <text x={xe - 4} y={y + rowH / 2 + 4} fontSize={11} textAnchor="end" fill="#fff" fontWeight={700}>
                        {fmt(val, 2)} →
                      </text>
                    )}
                  </BotonSvg>
                );
              })}
              <text x={s.sx(v(base)) + 4} y={s.T - 6} fontSize={11} fill="var(--muted)">
                sólo sesgos
              </text>
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}

