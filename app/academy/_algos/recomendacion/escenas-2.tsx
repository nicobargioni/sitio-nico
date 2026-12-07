"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Btn, Canvas, Frame, Handle, Layer, MR, Range, Readout, RetoBadge, Scene, Term, clamp, fmt, useAnimated, useReto, useStepEffect, useStepOverride } from "@/app/academy/_kit";
import { BotonSvg, Leyenda, escalaIgual, recortar } from "./comun";
import { DOC, FINAL, FOTOS, NOMBRES, NU, PELIS, R, SIM_ITEMS, SPLIT, colorPeli, predUsuarios, recPunto, simUsuarios } from "./math";

/* ═══════════════════════ 5. Vecinos de usuarios ═══════════════════════ */

const ANA = R[0];
const HUECOS_ANA = [2, 5, 7, 10];
const SIMS_ANA = Array.from({ length: NU }, (_, u) => ({ u, ...simUsuarios(ANA, R[u]) }))
  .filter((x) => x.u !== 0)
  .sort((a, b) => b.s - a.s);
const MEDIA_ANA = ANA.filter((v): v is number => v !== null).reduce((s, v, _, a) => s + v / a.length, 0);

export function EscenaUsuarios() {
  return (
    <Scene
      id="rec-usuarios"
      eyebrow="Primera idea"
      title="Buscá a la gente que piensa como vos"
      graphic={(step) => <UsuariosGraphic step={step} />}
      steps={[
        <>
          <p>
            Para predecir qué le pondría Ana a <span className="ac-k">Duro de matar</span>, que no vio, buscás a quienes
            puntuaron como ella las películas que vieron en común.
          </p>
          <p>
            Las barras <span className="ac-c">cian</span> miden ese parecido con la <Term k="similitud-coseno">similitud coseno</Term>:
            tratás las notas de cada persona como una flecha y medís si apuntan para el mismo lado. 1 es idéntico, 0 es sin
            relación.
          </p>
          <div className="ac-eq">sim(a, b) = Σ (rₐ − 3)(r_b − 3) / (‖rₐ − 3‖ · ‖r_b − 3‖)</div>
        </>,
        <>
          <p>
            De los más parecidos, te quedás con los k que vieron la película. Ellos votan. Es la misma idea de la lección de{" "}
            <Link className="text-cyan hover:underline" href="/academy/supervisado/knn">
              k vecinos más cercanos
            </Link>
            , con personas en lugar de puntos.
          </p>
          <p>
            <span className="ac-try">Probá: elegí otra película y mové k</span>
            <br />
            Las filas resaltadas son los vecinos que votan. A la derecha, la nota que le puso cada uno.
          </p>
        </>,
        <>
          <p>
            El voto no es un promedio simple. Hay gente generosa que pone 5 a todo y gente exigente: el{" "}
            <Term k="sesgo-de-usuario">sesgo de cada persona</Term>. Por eso promediás cuánto se alejó cada vecino de su
            propia media, y se lo sumás a la media de Ana ({fmt(MEDIA_ANA, 2)}).
          </p>
          <div className="ac-eq">r̂(Ana, i) = media_Ana + Σ sim · (r_v,i − media_v) / Σ sim</div>
          <p>
            Este método se llama <Term k="vecinos-de-usuarios">vecinos de usuarios</Term>. Es, casi sin cambios, lo que hacía
            GroupLens en 1994.
          </p>
        </>,
        <>
          <p>
            Tiene dos problemas. Con pocas películas en común, el parecido es puro azar: dos coincidencias no dicen nada. Acá
            lo achicamos multiplicando por n / (n + 2), donde n es cuántas vieron los dos.
          </p>
          <p>
            Y es caro: para cada persona hay que compararla con todas las demás, y la gente cambia de gusto todos los días.
            Con 40 personas no importa. Con 40 millones, sí.
          </p>
        </>,
      ]}
    />
  );
}

function UsuariosGraphic({ step }: { step: number }) {
  const [peli, setPeli] = useStepOverride(step, 2);
  const [k, setK] = useStepOverride(step, 5);
  const verVoto = step >= 1;
  const res = useMemo(() => predUsuarios(ANA, peli, k, 0), [peli, k]);
  const votan = new Set(res.top.map((v) => v.u));
  const filas = SIMS_ANA.slice(0, 10);
  return (
    <Frame
      readout={
        <Readout
          label={verVoto ? `Predicción para Ana · ${PELIS[peli].corto}` : "Ana vio 8 de 12 películas"}
          value={verVoto ? `${fmt(res.pred, 1)} ★` : `media ${fmt(MEDIA_ANA, 2)} ★`}
          sub={verVoto ? `votan ${res.top.length} vecinos` : "le gusta la acción, no el romance"}
        />
      }
      controls={
        verVoto ? (
          <>
            {HUECOS_ANA.map((i) => (
              <Btn key={i} active={peli === i} onClick={() => setPeli(i)}>
                {PELIS[i].corto}
              </Btn>
            ))}
            <Range label="k" value={k} min={1} max={10} step={1} onChange={setK} format={(v) => fmt(v, 0)} />
          </>
        ) : (
          <span className="ac-note">Las 10 personas más parecidas a Ana, de 39.</span>
        )
      }
    >
      <Canvas label="Personas más parecidas a Ana, con su similitud y la nota que le pusieron a la película elegida">
        {(w, h) => {
          const T = MR.T;
          const rowH = Math.min(30, (h - T - 8) / filas.length);
          const L = 86;
          const notaW = verVoto ? 64 : 10;
          const bx1 = w - notaW - 10;
          const sx = (s: number) => L + (bx1 - L) * s;
          return (
            <>
              <text x={L} y={T - 6} fontSize={11.5} fill="var(--muted)">
                Parecido con Ana
              </text>
              {verVoto && (
                <text x={w - notaW / 2 - 4} y={T - 6} fontSize={11.5} fill="var(--muted)" textAnchor="middle">
                  Su nota
                </text>
              )}
              {filas.map((f, j) => {
                const y = T + j * rowH;
                const cy = y + rowH / 2;
                const vota = verVoto && votan.has(f.u);
                const nota = R[f.u][peli];
                return (
                  <g key={f.u}>
                    {vota && <rect x={2} y={y + 1} width={w - 4} height={rowH - 2} rx={6} fill="#ecfeff" stroke="var(--cyan)" />}
                    <text x={L - 8} y={cy + 4} fontSize={11.5} textAnchor="end" fill="var(--fg)" fontWeight={vota ? 700 : 400}>
                      {NOMBRES[f.u]}
                    </text>
                    <rect x={L} y={cy - Math.min(7, rowH * 0.3)} width={Math.max(2, sx(f.s) - L)} height={Math.min(14, rowH * 0.6)} rx={3} fill="var(--cyan)" opacity={vota || !verVoto ? 1 : 0.45} />
                    <text x={sx(f.s) + 5} y={cy + 4} fontSize={11} fill="var(--muted)" fontFamily="var(--font-geist-mono), monospace">
                      {fmt(f.s, 2)}
                    </text>
                    {verVoto && (
                      <text x={w - notaW / 2 - 4} y={cy + 4} fontSize={12} textAnchor="middle" fill={nota === null ? "var(--muted)" : "var(--fg)"} fontWeight={vota ? 700 : 400}>
                        {nota === null ? "no la vio" : `${nota} ★`}
                      </text>
                    )}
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

/* ═══════════════════════ 6. Vecinos de ítems ═══════════════════════ */

const N12 = 12;
const parecidas = (i: number) =>
  SIM_ITEMS.S[i]
    .map((s, j) => ({ j, s }))
    .filter((x) => x.j !== i && x.j !== DOC)
    .sort((a, b) => b.s - a.s)
    .slice(0, 3);

function colorSim(s: number) {
  if (s >= 0) return `rgba(8,145,178,${Math.min(1, s * 1.25).toFixed(2)})`;
  return `rgba(240,82,31,${Math.min(1, -s * 1.6).toFixed(2)})`;
}

export function EscenaItems() {
  return (
    <Scene
      id="rec-items"
      eyebrow="Segunda idea · 2003"
      title="Mejor comparar películas que personas"
      graphic={(step) => <ItemsGraphic step={step} />}
      steps={[
        <>
          <p>
            Ahora das vuelta la tabla. En lugar de comparar filas (personas), comparás columnas (películas): dos películas
            se parecen si la misma gente las puntúa alto y la misma gente las puntúa bajo.
          </p>
          <p>
            Cada casilla es el parecido entre dos películas. <span className="ac-c">Cian</span> es «van juntas»,{" "}
            <span className="ac-k">coral</span> es «a quien le gusta una no le gusta la otra».
          </p>
          <p>
            Mirá los tres bloques cian de la diagonal. Nadie le dijo a la cuenta qué película es de qué género.
          </p>
        </>,
        <>
          <p>
            <span className="ac-try">Probá: tocá una fila</span>
            <br />
            Abajo aparecen las tres más parecidas. Es la frase de cualquier tienda: «quienes vieron esto también vieron…».
          </p>
          <p>
            Para que no pese la gente generosa, a cada nota le restás el promedio de quien la puso antes de comparar. Se llama
            coseno ajustado.
          </p>
          <div className="ac-eq">sim(i, j) = Σᵤ (r_u,i − r̄_u)(r_u,j − r̄_u) / (‖·‖ ‖·‖)</div>
        </>,
        <>
          <p>
            Esto es lo que Amazon describió en 2003: <Term k="vecinos-de-items">vecinos de ítems</Term>. La ventaja es
            práctica. Los productos cambian mucho menos que las personas, así que la tabla de parecidos se calcula de noche y
            al mostrar la página sólo hay que leerla.
          </p>
          <p>
            Para recomendarle a Ana, sumás los parecidos de las películas que ya vio, pesados por la nota que les puso.
          </p>
        </>,
        <>
          <p>
            Si viste la lección de{" "}
            <Link className="text-cyan hover:underline" href="/academy/no-supervisado/reglas-de-asociacion">
              reglas de asociación
            </Link>
            , esto te suena. La diferencia: las reglas cuentan qué aparece junto en un mismo carrito; acá medís si a la misma
            gente le gusta lo mismo, con notas.
          </p>
          <p>
            En un medio, este es el bloque de <strong>notas relacionadas</strong>: para cada nota, las que más lee la misma
            gente. Se calcula una vez por nota y sirve para cualquier lector, aun para uno anónimo.
          </p>
        </>,
      ]}
    />
  );
}

function ItemsGraphic({ step }: { step: number }) {
  const [sel, setSel] = useState(0);
  const tocar = step >= 1;
  const par = parecidas(sel);
  return (
    <Frame
      controls={
        tocar ? (
          <span className="ac-note">
            Parecidas a <b>{PELIS[sel].corto}</b>: {par.map((x) => `${PELIS[x.j].corto} (${fmt(x.s, 2)})`).join(", ")}
          </span>
        ) : (
          <Leyenda />
        )
      }
    >
      <Canvas label="Mapa de calor del parecido entre las doce películas">
        {(w, h) => {
          const L = Math.min(130, w * 0.32);
          const T = 18;
          const size = Math.min(w - L - 8, h - T - 8);
          const c = size / N12;
          const top3 = new Set(par.map((x) => x.j));
          return (
            <>
              {Array.from({ length: N12 }, (_, j) => (
                <circle key={j} cx={L + (j + 0.5) * c} cy={9} r={4} fill={colorPeli(j)} stroke={tocar && top3.has(j) ? "var(--fg)" : "none"} strokeWidth={1.5} />
              ))}
              {Array.from({ length: N12 }, (_, i) => {
                const y = T + i * c;
                const on = tocar && i === sel;
                return (
                  <BotonSvg key={i} label={`Ver películas parecidas a ${PELIS[i].t}`} pressed={on} onClick={() => setSel(i)}>
                    <rect x={0} y={y} width={L + size} height={c} fill={on ? "rgba(10,10,15,.05)" : "transparent"} />
                    <circle cx={8} cy={y + c / 2} r={3.5} fill={colorPeli(i)} />
                    <text x={16} y={y + c / 2 + 4} fontSize={c < 20 ? 11 : 12} fill="var(--fg)" fontWeight={on ? 700 : 400}>
                      {recortar(PELIS[i].corto, L - 20, c < 20 ? 11 : 12)}
                    </text>
                    {Array.from({ length: N12 }, (_, j) => (
                      <rect
                        key={j}
                        x={L + j * c + 0.5}
                        y={y + 0.5}
                        width={c - 1}
                        height={c - 1}
                        fill={i === j ? "#0b1117" : colorSim(SIM_ITEMS.S[i][j])}
                        stroke={on && top3.has(j) ? "var(--fg)" : "none"}
                        strokeWidth={2}
                      />
                    ))}
                  </BotonSvg>
                );
              })}
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}

/* ═══════════════════════ 7. Factorizar: entrenar el mapa de gustos ═══════════════════════ */

const PELIS_MF = Array.from({ length: 12 }, (_, i) => i);
const DOM = (() => {
  let m = 0;
  FINAL.Q.forEach((q, i) => i !== DOC && (m = Math.max(m, Math.abs(q[0]), Math.abs(q[1]))));
  FINAL.P.forEach((p) => (m = Math.max(m, Math.abs(p[0]), Math.abs(p[1]))));
  return m * 1.12;
})();
const EP = FOTOS.length - 1;

export function EscenaFactorizar() {
  return (
    <Scene
      id="rec-factorizar"
      eyebrow="La idea que ganó el millón"
      title="Dos números por película, dos por persona"
      graphic={(step) => <FactorizarGraphic step={step} />}
      steps={[
        <>
          <p>
            Los dos métodos anteriores comparan contra toda la tabla cada vez. La <Term k="factorizacion-de-matrices">factorización de matrices</Term>{" "}
            la resume: a cada persona y a cada película le asigna unos pocos números, acá dos, que son su lugar en un mapa.
          </p>
          <p>
            La nota predicha es la nota promedio de todo el catálogo, más los sesgos, más cuánto coinciden la persona y la
            película en ese mapa:
          </p>
          <div className="ac-eq">r̂(u, i) = μ + b_u + b_i + p_u · q_i</div>
          <p>Ahora los números son al azar: los puntos están amontonados sin orden.</p>
        </>,
        <>
          <p>
            <span className="ac-try">Probá: tocá «Entrenar» o mové la época</span>
          </p>
          <p>
            El entrenamiento recorre las {SPLIT.tr.length} notas conocidas de a una. Para cada una calcula el
            error y empuja un poquito el punto de la persona y el de la película para achicarlo. Eso es el{" "}
            <Term k="sgd">descenso de gradiente estocástico</Term>; cada pasada completa es una <Term k="epoca">época</Term>.
          </p>
          <div className="ac-eq">e = r − r̂</div>
          <div className="ac-eq">p_u ← p_u + η (e · q_i − λ p_u)</div>
        </>,
        <>
          <p>
            Mirá la época {EP}: las películas se separaron en tres grupos por color. Esos dos ejes son{" "}
            <Term k="factor-latente">factores latentes</Term>: el modelo los inventó para explicar las notas, y recién después
            vos ves que uno separa la acción del romance.
          </p>
          <p>
            Arriba ves dos errores. El de las notas que usó para entrenar baja hasta {fmt(FOTOS[EP].rmseTr, 2)}. El de 36
            notas que escondimos, el que importa, baja de {fmt(FOTOS[0].rmseTe, 2)} a {fmt(FOTOS[EP].rmseTe, 2)}. Esa distancia
            entre los dos es el <Term k="sobreajuste">sobreajuste</Term>, y λ es la <Term k="regularizacion">regularización</Term> que lo frena.
          </p>
        </>,
        <>
          <span className="ac-year">2006</span>
          <p>
            En pleno Netflix Prize, un participante que firmaba Simon Funk contó en su blog cómo entrenar esto con un
            programa cortito. La idea se volvió famosa justamente por eso: un método simple que andaba muy bien.
          </p>
          <p>
            En 2009 Yehuda Koren, Robert Bell y Chris Volinsky, del equipo ganador, publicaron la versión con sesgos que
            estás viendo en «Matrix Factorization Techniques for Recommender Systems».
          </p>
        </>,
      ]}
    />
  );
}

function FactorizarGraphic({ step }: { step: number }) {
  const [ep, setEp, jumpEp] = useAnimated([0]);
  const [reto, marcar] = useReto("rec-entrenar");
  useStepEffect(step, (s) => {
    if (s === 0) setEp([0], 600);
    else if (s >= 2) setEp([EP], 900);
  });
  const e = Math.round(clamp(ep[0], 0, EP));
  const f = FOTOS[e];
  useEffect(() => {
    if (e === EP && step >= 1) marcar();
  }, [e, step, marcar]);
  return (
    <Frame
      readout={<Readout label={`Época ${e} de ${EP}`} value={`error ${fmt(f.rmseTe, 2)}`} sub={`en notas escondidas · en las de entrenar: ${fmt(f.rmseTr, 2)}`} />}
      controls={
        <>
          <Btn solid onClick={() => (jumpEp([0]), setEp([EP], 3200))}>
            Entrenar
          </Btn>
          <Range label="Época" value={e} min={0} max={EP} step={1} onChange={(v) => jumpEp([v])} format={(v) => fmt(v, 0)} />
          {step >= 1 && <RetoBadge done={reto}>entrená hasta la última época</RetoBadge>}
        </>
      }
    >
      <MapaGustos snap={f} />
    </Frame>
  );
}

/** Ubica los nombres de las películas sin que se pisen: si un rótulo choca con otro, lo baja o lo sube de a una línea. */
function rotulos(snap: (typeof FOTOS)[number], s: ReturnType<typeof escalaIgual>, w: number) {
  const cajas: { x0: number; x1: number; y0: number; y1: number }[] = [];
  const pts = PELIS_MF.map((i) => ({ i, px: s.sx(snap.Q[i][0]), py: s.sy(snap.Q[i][1]) }));
  pts.forEach((p) => cajas.push({ x0: p.px - 7, x1: p.px + 7, y0: p.py - 7, y1: p.py + 7 }));
  return [...pts]
    .sort((a, b) => a.py - b.py)
    .map((p) => {
      const t = PELIS[p.i].corto.length > 14 ? `${PELIS[p.i].corto.slice(0, 12)}…` : PELIS[p.i].corto;
      const tw = t.length * 6.6;
      const izq = p.px > w * 0.6;
      const x = izq ? p.px - 10 : p.px + 10;
      const x0 = izq ? x - tw : x;
      let y = p.py + 4;
      const choca = (yy: number) => cajas.some((c) => x0 < c.x1 && x0 + tw > c.x0 && yy - 11 < c.y1 && yy + 2 > c.y0);
      for (let k = 1; k < 12 && choca(y); k++) y = p.py + 4 + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 13;
      cajas.push({ x0, x1: x0 + tw, y0: y - 11, y1: y + 2 });
      return { i: p.i, t, x, y, izq, px: p.px, py: p.py, lx: izq ? x + 2 : x - 2, mov: Math.abs(y - p.py - 4) > 6 };
    });
}

function MapaGustos({ snap, children, label = "Mapa de gustos: películas y personas como puntos en dos dimensiones" }: { snap: (typeof FOTOS)[number]; children?: (s: ReturnType<typeof escalaIgual>) => ReactNode; label?: string }) {
  return (
    <Canvas label={label}>
      {(w, h) => {
        const s = escalaIgual(w, h, [-DOM, DOM], [-DOM, DOM], { L: 12, R: 12, T: MR.T, B: 12 });
        return (
          <>
            <line x1={s.sx(s.x0)} x2={s.sx(s.x1)} y1={s.sy(0)} y2={s.sy(0)} stroke="rgba(10,10,15,.12)" />
            <line x1={s.sx(0)} x2={s.sx(0)} y1={s.sy(s.y0)} y2={s.sy(s.y1)} stroke="rgba(10,10,15,.12)" />
            <text x={s.sx(s.x1) - 4} y={s.sy(0) - 6} fontSize={11} textAnchor="end" fill="var(--muted)">
              factor 1
            </text>
            <text x={s.sx(0) + 6} y={s.sy(s.y1) + 12} fontSize={11} fill="var(--muted)">
              factor 2
            </text>
            {snap.P.map((p, u) => (
              <circle key={u} cx={s.sx(p[0])} cy={s.sy(p[1])} r={u === 0 ? 5 : 3} fill={u === 0 ? "var(--fg)" : "#9aa0a8"} opacity={u === 0 ? 1 : 0.55} />
            ))}
            <text x={s.sx(snap.P[0][0]) + 7} y={s.sy(snap.P[0][1]) + 4} fontSize={11} fontWeight={700} fill="var(--fg)">
              Ana
            </text>
            {PELIS_MF.map((i) => (
              <circle key={i} cx={s.sx(snap.Q[i][0])} cy={s.sy(snap.Q[i][1])} r={6.5} fill={colorPeli(i)} stroke="#fff" strokeWidth={1.5} />
            ))}
            {rotulos(snap, s, w).map((r) => (
              <g key={r.i}>
                {r.mov && <line x1={r.px} y1={r.py} x2={r.lx} y2={r.y - 4} stroke={colorPeli(r.i)} strokeOpacity={0.5} />}
                <text x={r.x} y={r.y} fontSize={11.5} fontWeight={600} textAnchor={r.izq ? "end" : "start"} fill={colorPeli(r.i)} style={{ paintOrder: "stroke", stroke: "#fff", strokeWidth: 3 }}>
                  {r.t}
                </text>
              </g>
            ))}
            {children?.(s)}
          </>
        );
      }}
    </Canvas>
  );
}

/* ═══════════════════════ 8. El mapa: recomendar es medir sombras ═══════════════════════ */

export function EscenaMapa() {
  return (
    <Scene
      id="rec-mapa"
      eyebrow="Laboratorio"
      title="Ponete en el mapa"
      graphic={(step) => <MapaGraphic step={step} />}
      steps={[
        <>
          <p>
            Este es el mapa ya entrenado. Cada película quedó en un lugar y cada persona también (los puntos grises). Es un{" "}
            <Term k="espacio-latente">espacio de gustos</Term>: lo que está cerca se parece.
          </p>
          <p>
            <span className="ac-try">Probá: arrastrá el círculo «vos»</span>
            <br />
            Arriba cambia tu top 3. Las películas resaltadas son las que te recomendaría.
          </p>
        </>,
        <>
          <p>
            La cuenta detrás es el <Term k="producto-punto">producto punto</Term> p · q: imaginá tu flecha desde el centro
            hasta «vos» y proyectá cada película sobre ella. Cuanto más larga la sombra hacia tu lado, más alta la nota.
          </p>
          <p>
            Las franjas marcan nota predicha parecida: todo lo que cae en una misma franja recibe casi la misma nota. Por eso
            importa la dirección más que la distancia exacta.
          </p>
        </>,
        <>
          <p>
            Acercate al centro: tu flecha se achica y todas las películas reciben notas parecidas, cerca de su sesgo. Es una
            persona de gustos tibios. Lejos del centro, gustos intensos: lo de tu lado sube y lo opuesto se hunde.
          </p>
          <p>
            <span className="ac-try">Desafío: armá un top 3 con dos géneros</span>
          </p>
        </>,
        <>
          <p>
            Acá hay dos factores para poder dibujarlos. Un sistema real usa 50 o 200, y la cuenta es la misma: un producto
            punto. Por eso la factorización es rapidísima al recomendar.
          </p>
          <p>
            La misma idea de resumir una tabla en pocas direcciones aparece en PCA. Y buscar las películas más cercanas a un
            punto es la búsqueda de vecinos de KNN, que en sistemas grandes se hace con índices aproximados.
          </p>
        </>,
      ]}
    />
  );
}

function MapaGraphic({ step }: { step: number }) {
  const [p, setP] = useState<[number, number]>([0.9, -0.6]);
  const [reto, marcar] = useReto("rec-mezcla");
  const recs = recPunto(p);
  const top = recs.slice(0, 3);
  const topSet = new Set(top.map((r) => r.i));
  const verFranjas = step >= 1;
  const norma = Math.hypot(p[0], p[1]);
  return (
    <Frame
      readout={
        <Readout
          label="Te recomendamos"
          value={`${PELIS[top[0].i].corto} ${fmt(top[0].pred, 1)}`}
          sub={`después: ${top
            .slice(1)
            .map((r) => `${PELIS[r.i].corto} ${fmt(r.pred, 1)}`)
            .join(" · ")}`}
        />
      }
      controls={
        <>
          <Leyenda />
          {step >= 2 && <RetoBadge done={reto}>top 3 con dos géneros</RetoBadge>}
        </>
      }
    >
      <MapaGustos snap={FINAL} label="Mapa de gustos entrenado con tu punto arrastrable y tus tres recomendaciones">
        {(s) => {
          const ux = norma ? p[0] / norma : 1;
          const uy = norma ? p[1] / norma : 0;
          const bandas = [-1.5, -1, -0.5, 0, 0.5, 1, 1.5];
          const L2 = DOM * 3;
          return (
            <>
              <Layer on={verFranjas}>
                {bandas.map((d) => {
                  // Recta perpendicular a tu flecha: puntos con proyección d sobre ella.
                  const cx = ux * d;
                  const cy = uy * d;
                  return (
                    <line
                      key={d}
                      x1={s.sx(cx - uy * L2)}
                      y1={s.sy(cy + ux * L2)}
                      x2={s.sx(cx + uy * L2)}
                      y2={s.sy(cy - ux * L2)}
                      stroke={d > 0 ? "var(--coral)" : "#9aa0a8"}
                      strokeOpacity={0.18 + Math.abs(d) * 0.12}
                      strokeDasharray="4 5"
                    />
                  );
                })}
                {top.map((r) => {
                  const q = FINAL.Q[r.i];
                  const pr = q[0] * ux + q[1] * uy;
                  return <line key={r.i} x1={s.sx(q[0])} y1={s.sy(q[1])} x2={s.sx(ux * pr)} y2={s.sy(uy * pr)} stroke="var(--coral)" strokeWidth={1.5} />;
                })}
              </Layer>
              {PELIS_MF.filter((i) => topSet.has(i)).map((i) => (
                <circle key={i} cx={s.sx(FINAL.Q[i][0])} cy={s.sy(FINAL.Q[i][1])} r={11} fill="none" stroke="var(--fg)" strokeWidth={2} />
              ))}
              <line x1={s.sx(0)} y1={s.sy(0)} x2={s.sx(p[0])} y2={s.sy(p[1])} stroke="var(--fg)" strokeWidth={2.2} />
              <Handle
                cx={s.sx(p[0])}
                cy={s.sy(p[1])}
                pulse={step === 0}
                color="var(--fg)"
                label="Tu lugar en el mapa de gustos"
                onDrag={(x, y) => {
                  const np: [number, number] = [clamp(s.ix(x), -DOM, DOM), clamp(s.iy(y), -DOM, DOM)];
                  setP(np);
                  const g = new Set(recPunto(np).slice(0, 3).map((r) => PELIS[r.i].g));
                  if (g.size >= 2) marcar();
                }}
              />
              <text x={s.sx(p[0])} y={s.sy(p[1]) - 14} fontSize={12} fontWeight={700} textAnchor="middle" fill="var(--fg)">
                vos
              </text>
            </>
          );
        }}
      </MapaGustos>
    </Frame>
  );
}
