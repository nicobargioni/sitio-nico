"use client";

import { useMemo, useState } from "react";
import { Btn, Canvas, Frame, Range, RetoBadge, Scene, Term, fmt, useReto, useStepOverride } from "@/app/academy/_kit";
import { BotonSvg, colorNota, estrella, pct, recortar } from "./comun";
import { DOC, FINAL, NOMBRES, NP, PELIS, R, STATS, colorPeli, llenado, predMF, recomendar, simUsuarios, suavizado } from "./math";

/* ═══════════════════════ 1. Puntuá cinco películas ═══════════════════════ */

const VISIBLES = Array.from({ length: 12 }, (_, i) => i);

export function EscenaVos() {
  return (
    <Scene
      id="rec-vos"
      eyebrow="Empecemos por vos"
      title="¿Qué le muestro a esta persona?"
      graphic={(step) => <VosGraphic step={step} />}
      steps={[
        <>
          <p>
            Trabajás en un medio y tenés que decidir qué tres notas aparecen debajo de la que alguien está leyendo. O en una
            tienda, qué productos van en «también te puede gustar». Hay miles de opciones y lugar para tres.
          </p>
          <p>
            Arranquemos con algo más cercano: películas. A la derecha hay doce, de tres géneros. Vos sos la persona a la
            que hay que recomendarle.
          </p>
          <p>
            <span className="ac-try">Probá: tocá las estrellas y puntuá las que viste</span>
          </p>
        </>,
        <>
          <p>
            La columna de la derecha es lo que el <Term k="sistema-de-recomendacion">sistema de recomendación</Term>{" "}
            predice que le pondrías a cada película que no puntuaste. Las tres en <span className="ac-k">coral</span> son tu
            top 3.
          </p>
          <p>
            <span className="ac-try">Probá: cambiá una nota y mirá cómo se reordena</span>
            <br />
            Ponele 5 a Matrix y 1 a Titanic, y después al revés.
          </p>
        </>,
        <>
          <p>
            Si borrás todo, la lista no queda vacía: te muestra lo mejor puntuado por todo el mundo. Es la misma lista
            para cualquier persona nueva.
          </p>
          <p>
            Con dos o tres notas tuyas, la lista ya cambia. Detrás no hay nadie que sepa de cine: hay 40 personas que
            puntuaron antes que vos (datos ilustrativos) y una cuenta.
          </p>
        </>,
        <>
          <p>
            La cuenta es esta: busca a las personas que puntuaron parecido a vos, tus <Term k="vecino">vecinos</Term>, y
            mira qué les gustó a ellas que vos todavía no viste. Abajo ves quiénes son.
          </p>
          <p>
            Esa idea se llama <Term k="filtrado-colaborativo">filtrado colaborativo</Term> y tiene más de 30 años. Esta
            lección la arma pieza por pieza, la mejora y te muestra dónde se equivoca.
          </p>
        </>,
      ]}
    />
  );
}

function VosGraphic({ step }: { step: number }) {
  const [notas, setNotas] = useState<(number | null)[]>(() => Array(NP).fill(null));
  const [reto, marcar] = useReto("rec-animacion");
  const n = notas.filter((v) => v !== null).length;
  const recs = useMemo(() => recomendar(notas), [notas]);
  const top = recs.slice(0, 3).map((r) => r.i);
  const pred = new Map(recs.map((r) => [r.i, r.pred]));
  const vecinos = useMemo(
    () =>
      R.map((f, u) => ({ u, s: simUsuarios(notas, f).s }))
        .filter((x) => x.s > 0)
        .sort((a, b) => b.s - a.s)
        .slice(0, 3),
    [notas],
  );
  const verPred = step >= 1;

  const poner = (i: number, v: number) => {
    const nuevas = notas.map((x, j) => (j === i ? (x === v ? null : v) : x));
    setNotas(nuevas);
    const r = recomendar(nuevas);
    if (nuevas.filter((x) => x !== null).length >= 3 && r.length && PELIS[r[0].i].g === 1) marcar();
  };

  return (
    <Frame
      controls={
        <>
          <span className="ac-note" style={{ flex: "1 1 200px" }}>
            {step >= 3 && n > 0 && vecinos.length
              ? `Tus vecinos: ${vecinos.map((v) => `${NOMBRES[v.u]} (${fmt(v.s, 2)})`).join(", ")}`
              : n === 0
                ? "Sin notas tuyas: lo mejor puntuado por todos."
                : `${n} ${n === 1 ? "nota tuya" : "notas tuyas"}: tu top 3 sale de gente parecida a vos.`}
          </span>
          {step >= 1 && <RetoBadge done={reto}>que tu n.º 1 sea de animación</RetoBadge>}
          <Btn onClick={() => setNotas(Array(NP).fill(null))} disabled={n === 0}>
            Borrar
          </Btn>
        </>
      }
    >
      <Canvas label="Doce películas para puntuar con estrellas y la nota que el sistema predice para cada una">
        {(w, h) => {
          const top0 = 26;
          const rowH = Math.min(36, (h - top0 - 6) / VISIBLES.length);
          const predW = verPred ? 58 : 8;
          const sw = Math.min(30, Math.max(22, (w * 0.42) / 5));
          const xs = w - predW - 5 * sw - 4;
          const fs = rowH < 26 ? 11.5 : 12.5;
          return (
            <>
              <text x={24} y={16} fontSize={11.5} fill="var(--muted)">
                Película
              </text>
              <text x={xs + 2.5 * sw} y={16} fontSize={11.5} fill="var(--muted)" textAnchor="middle">
                Tu nota
              </text>
              {verPred && (
                <text x={w - predW / 2 - 2} y={16} fontSize={11.5} fill="var(--muted)" textAnchor="middle">
                  Predicción
                </text>
              )}
              {VISIBLES.map((i, row) => {
                const y = top0 + row * rowH;
                const cy = y + rowH / 2;
                const v = notas[i];
                const p = pred.get(i);
                const rank = top.indexOf(i);
                return (
                  <g key={i}>
                    <rect x={2} y={y + 1} width={w - 4} height={rowH - 2} rx={6} fill={rank >= 0 && verPred ? "#fff3ee" : row % 2 ? "rgba(10,10,15,.025)" : "transparent"} />
                    <circle cx={13} cy={cy} r={4.5} fill={colorPeli(i)} />
                    <text x={24} y={cy + 4} fontSize={fs} fill="var(--fg)" fontWeight={v !== null ? 600 : 400}>
                      {recortar(PELIS[i].t, xs - 30, fs)}
                    </text>
                    {[1, 2, 3, 4, 5].map((s) => {
                      const cx = xs + (s - 0.5) * sw;
                      const lleno = v !== null && s <= v;
                      return (
                        <BotonSvg key={s} label={`${PELIS[i].t}: ${s} estrellas`} pressed={v === s} onClick={() => poner(i, s)}>
                          <rect x={cx - sw / 2} y={y} width={sw} height={rowH} fill="transparent" />
                          <polygon
                            points={estrella(cx, cy, Math.min(9, rowH * 0.32))}
                            fill={lleno ? "#f5b301" : "#fff"}
                            stroke={lleno ? "#d99a00" : "#c4c8ce"}
                            strokeWidth={1.3}
                          />
                        </BotonSvg>
                      );
                    })}
                    {verPred && v === null && p !== undefined && (
                      <text
                        x={w - predW / 2 - 2}
                        y={cy + 4}
                        fontSize={12.5}
                        textAnchor="middle"
                        fontWeight={rank >= 0 ? 700 : 500}
                        fill={rank >= 0 ? "var(--coral)" : "var(--muted)"}
                        fontFamily="var(--font-geist-mono), monospace"
                      >
                        {rank >= 0 ? `#${rank + 1} ` : ""}
                        {fmt(p, 1)}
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

/* ═══════════════════════ 2. De dónde sale ═══════════════════════ */

const HITOS = [
  {
    y: "1992",
    t: "Tapestry, en Xerox PARC",
    d: "Un sistema para filtrar la catarata de mails internos. Cada persona anotaba si un mensaje le había servido, y las demás podían pedir «mostrame lo que Juan marcó como bueno». El artículo, en Communications of the ACM, bautizó la idea: filtrado colaborativo.",
  },
  {
    y: "1994",
    t: "GroupLens y las noticias de Usenet",
    d: "Paul Resnick, John Riedl y su equipo (MIT y Universidad de Minnesota) automatizaron la idea: los lectores puntuaban artículos de los foros de Usenet y unos servidores predecían cuánto le iba a gustar cada artículo a cada persona, con un supuesto simple: quienes coincidieron antes van a volver a coincidir.",
  },
  {
    y: "1998",
    t: "MovieLens publica sus datos",
    d: "El mismo grupo de Minnesota armó un sitio de recomendación de películas y en abril de 1998 liberó 100.000 puntuaciones de 943 personas sobre 1.682 películas. Es el conjunto de datos de práctica más usado del tema, y lo vas a ver al final.",
  },
  {
    y: "2003",
    t: "Amazon da vuelta el problema",
    d: "Greg Linden, Brent Smith y Jeremy York contaron en IEEE Internet Computing cómo recomendaba Amazon: en lugar de buscar clientes parecidos, calculaban qué productos se compran juntos. Así funcionaba en tiempo real con millones de clientes.",
  },
  {
    y: "2006",
    t: "El Netflix Prize: un millón de dólares",
    d: "El 2 de octubre de 2006 Netflix publicó 100.480.507 notas de 480.189 clientes sobre 17.770 películas y ofreció un millón de dólares a quien mejorara un 10 % el error de su sistema, Cinematch.",
  },
];

export function EscenaHistoria() {
  return (
    <Scene
      id="rec-historia"
      eyebrow="De dónde sale · 1992–2009"
      title="Treinta años de «gente como vos»"
      graphic={(step) => <HistoriaGraphic step={step} />}
      steps={[
        <>
          <span className="ac-year">diciembre de 1992</span>
          <p>
            En Xerox PARC, en California, David Goldberg, David Nichols, Brian Oki y Douglas Terry tenían un problema que
            hoy tiene cualquier redacción: llegaban más mensajes de los que alguien puede leer.
          </p>
          <p>
            <span className="ac-try">Probá: tocá los años de arriba</span>
            <br />
            Cada uno abre un momento de la historia.
          </p>
        </>,
        <>
          <span className="ac-year">octubre de 1994</span>
          <p>
            GroupLens hizo que la cuenta la hiciera una máquina, sin que nadie tuviera que elegir a quién seguir. Las notas
            de cada lector se juntaban en una tabla y la tabla predecía.
          </p>
        </>,
        <>
          <span className="ac-year">abril de 1998</span>
          <p>
            Para comparar métodos hacía falta un mismo examen para todos. MovieLens lo dio, y desde entonces casi cada
            artículo sobre recomendación reporta su resultado en esos datos.
          </p>
        </>,
        <>
          <span className="ac-year">enero de 2003</span>
          <p>
            Amazon tenía decenas de millones de clientes. Comparar a cada uno contra todos los demás era imposible en el
            momento de mostrar la página. Comparar productos entre sí, en cambio, se podía calcular de antemano.
          </p>
        </>,
        <>
          <span className="ac-year">21 de septiembre de 2009</span>
          <p>
            Tres años después, el equipo BellKor&apos;s Pragmatic Chaos ganó con una mejora del 10,06 %. Otro equipo, The
            Ensemble, llegó al mismo número, y el desempate fue quién lo entregó primero: unos veinte minutos.
          </p>
          <p>
            <span className="ac-try">Probá: mové la mejora y mirá el error</span>
            <br />
            Netflix no puso en producción la solución ganadora completa: según su equipo, la ganancia no justificaba el
            esfuerzo de ingeniería. Sí adoptó dos piezas, entre ellas la factorización de matrices que vas a ver más abajo.
          </p>
        </>,
      ]}
    />
  );
}

const CINEMATCH = 0.9514;
const META = 0.8572;

function HistoriaGraphic({ step }: { step: number }) {
  const [sel, setSel] = useStepOverride(step, step);
  const [mejora, setMejora] = useStepOverride(step, 10.06);
  const h = HITOS[sel];
  const rmse = CINEMATCH * (1 - mejora / 100);
  return (
    <Frame
      controls={
        sel === 4 ? (
          <Range label="Mejora sobre Cinematch" value={mejora} min={0} max={12} step={0.01} onChange={setMejora} format={(v) => `${fmt(v, 2)} %`} />
        ) : (
          <span className="ac-note">Fuentes: los artículos originales de cada sistema.</span>
        )
      }
    >
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", padding: "12px 14px", gap: 12, overflowY: "auto" }}>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          {HITOS.map((x, i) => (
            <Btn key={x.y} active={i === sel} onClick={() => setSel(i)}>
              {x.y}
            </Btn>
          ))}
        </div>
        <div>
          <div style={{ font: "700 18px/1.25 var(--font-space-grotesk), sans-serif", color: "var(--fg)", marginBottom: 6 }}>{h.t}</div>
          <p style={{ fontSize: 14, lineHeight: 1.55, color: "rgba(10,10,10,.82)", margin: 0 }}>{h.d}</p>
        </div>
        {sel === 0 && <Cita>FILTER mensajes WHERE Juan los marcó como «buenos»</Cita>}
        {sel === 1 && <Cita>predicción(Ana, artículo) ← notas de quienes coincidieron con Ana antes</Cita>}
        {sel === 2 && (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(90px, 1fr))", gap: 8 }}>
            {[
              ["943", "personas"],
              ["1.682", "películas"],
              ["100.000", "notas"],
              ["93,7 %", "celdas vacías"],
            ].map(([v, l]) => (
              <div key={l} style={{ background: "#fff", border: "1px solid var(--border)", borderRadius: 10, padding: "8px 10px" }}>
                <div style={{ font: "600 18px var(--font-geist-mono), monospace" }}>{v}</div>
                <div style={{ fontSize: 12, color: "var(--muted)" }}>{l}</div>
              </div>
            ))}
          </div>
        )}
        {sel === 3 && <Cita>Quienes compraron este producto también compraron…</Cita>}
        {sel === 4 && (
          <div style={{ position: "relative", height: 116, flex: "0 0 auto" }}>
            <Canvas label="Error de Cinematch, la meta del concurso y la mejora elegida">
              {(w) => {
                const x0 = 14;
                const x1 = w - 14;
                const sx = (v: number) => x0 + ((v - 0.8) / (1 - 0.8)) * (x1 - x0);
                const llego = rmse <= META + 1e-9;
                return (
                  <>
                    <text x={x0} y={14} fontSize={12} fill="var(--muted)">
                      Error típico (RMSE): menos es mejor
                    </text>
                    <rect x={sx(0.8)} y={30} width={sx(CINEMATCH) - sx(0.8)} height={16} rx={4} fill="#e5e7eb" />
                    <rect x={sx(0.8)} y={54} width={Math.max(0, sx(rmse) - sx(0.8))} height={16} rx={4} fill={llego ? "var(--cyan)" : "var(--coral)"} />
                    <line x1={sx(META)} x2={sx(META)} y1={24} y2={80} stroke="var(--fg)" strokeDasharray="4 3" />
                    <text x={sx(CINEMATCH) + 4} y={43} fontSize={12} fill="var(--muted)">
                      Cinematch {fmt(CINEMATCH, 4)}
                    </text>
                    <text x={sx(rmse) + 4} y={67} fontSize={12} fill="var(--fg)" fontWeight={600}>
                      {fmt(rmse, 4)}
                    </text>
                    <text x={sx(META)} y={96} fontSize={12} textAnchor="middle" fill="var(--fg)">
                      meta {fmt(META, 4)}
                    </text>
                    <text x={x0} y={112} fontSize={11.5} fill={llego ? "#047857" : "var(--muted)"}>
                      {llego ? "Llegaste al premio" : `Te falta ${fmt(10 - mejora, 2)} puntos de mejora`}
                    </text>
                  </>
                );
              }}
            </Canvas>
          </div>
        )}
      </div>
    </Frame>
  );
}

function Cita({ children }: { children: string }) {
  return (
    <div style={{ font: "500 13px/1.5 var(--font-geist-mono), monospace", background: "#0b1117", color: "#d6e2ee", borderRadius: 10, padding: "10px 12px" }}>
      {children}
    </div>
  );
}

/* ═══════════════════════ 3. La grilla con huecos ═══════════════════════ */

const FILAS = 16;
const LLENO = llenado(R);

export function EscenaMatriz() {
  return (
    <Scene
      id="rec-matriz"
      eyebrow="El problema"
      title="Una tabla casi vacía"
      graphic={(step) => <MatrizGraphic step={step} />}
      steps={[
        <>
          <p>
            Todo recomendador arranca con la misma tabla: una fila por persona, una columna por película, y en cada celda la
            nota que esa persona le puso. Se llama <Term k="matriz-de-valoraciones">matriz de valoraciones</Term>.
          </p>
          <p>
            Ves las primeras 16 personas. Ana, arriba de todo, va a ser nuestra protagonista: le gusta la acción y no
            soporta el romance.
          </p>
          <p>
            <span className="ac-try">Probá: tocá una celda</span>
          </p>
        </>,
        <>
          <p>
            Las celdas grises son huecos: películas que esa persona no vio. En esta tabla de juguete hay dato en el{" "}
            {pct(LLENO.frac)} de las celdas.
          </p>
          <p>
            En la vida real es mucho peor. En MovieLens 100K hay dato en el 6,3 %, y en los datos del concurso de Netflix,
            en el 1,2 %. Una tabla así se llama <Term k="dispersion">dispersa</Term>.
          </p>
        </>,
        <>
          <p>
            Recomendar, entonces, es <strong>llenar los huecos</strong>: estimar qué nota pondría cada persona en cada
            película que no vio, y mostrarle las de nota más alta.
          </p>
          <p>
            <span className="ac-try">Probá: tocá «Llenar los huecos»</span>
            <br />
            Los números en coral son las predicciones de un modelo que vas a armar más abajo.
          </p>
        </>,
        <>
          <p>
            Las estrellas son <Term k="feedback-explicito">feedback explícito</Term>: la persona te dice qué le pareció. En
            un medio casi nunca las tenés. Tenés clics, minutos de lectura y si terminó la nota: <Term k="feedback-implicito">feedback implícito</Term>.
          </p>
          <p>
            <span className="ac-try">Probá: «Ver como clics»</span>
            <br />
            Con clics sabés quién vio qué, pero no si le gustó. Y un hueco ya no significa «no le gustó»: quizás nunca la
            encontró.
          </p>
        </>,
      ]}
    />
  );
}

function MatrizGraphic({ step }: { step: number }) {
  const [sel, setSel] = useState<[number, number]>([0, 8]);
  const [llenar, setLlenar] = useStepOverride(step, false);
  const [clics, setClics] = useStepOverride(step, false);
  const [u, i] = sel;
  const v = R[u][i];
  const p = i === DOC ? null : Math.max(1, Math.min(5, predMF(FINAL, u, i)));
  const info =
    v !== null
      ? `${NOMBRES[u]} · ${PELIS[i].t}: ${clics ? "la vio" : `${v} ★`}`
      : `${NOMBRES[u]} · ${PELIS[i].t}: hueco${p !== null && llenar ? ` (predicción ${fmt(p, 1)})` : ""}`;
  return (
    <Frame
      controls={
        <>
          <span className="ac-note" style={{ flex: "1 1 220px" }}>
            {info}
          </span>
          {step >= 2 && (
            <Btn active={llenar} onClick={() => setLlenar(!llenar)}>
              Llenar los huecos
            </Btn>
          )}
          {step >= 3 && (
            <Btn active={clics} onClick={() => setClics(!clics)}>
              Ver como clics
            </Btn>
          )}
        </>
      }
    >
      <Canvas label="Matriz de 16 personas por 13 películas con las notas conocidas y los huecos">
        {(w, h) => {
          const L = 46;
          const T = 22;
          const cw = (w - L - 8) / NP;
          const ch = (h - T - 6) / FILAS;
          const conTexto = cw >= 16 && ch >= 14;
          return (
            <>
              {PELIS.map((pe, j) => (
                <circle key={j} cx={L + (j + 0.5) * cw} cy={11} r={4.5} fill={colorPeli(j)} opacity={j === i ? 1 : 0.7} stroke={j === i ? "var(--fg)" : "none"} />
              ))}
              {Array.from({ length: FILAS }, (_, uu) => (
                <text key={uu} x={L - 6} y={T + (uu + 0.5) * ch + 4} fontSize={11} textAnchor="end" fill={uu === u ? "var(--fg)" : "var(--muted)"} fontWeight={uu === 0 ? 700 : 400}>
                  {uu === 0 ? "Ana" : `P${uu + 1}`}
                </text>
              ))}
              {Array.from({ length: FILAS }, (_, uu) =>
                PELIS.map((_, j) => {
                  const val = R[uu][j];
                  const x = L + j * cw;
                  const y = T + uu * ch;
                  const pr = j === DOC ? null : Math.max(1, Math.min(5, predMF(FINAL, uu, j)));
                  const elegido = uu === u && j === i;
                  let fill = "#f1f2f4";
                  let txt = "";
                  let tc = "var(--muted)";
                  if (val !== null) {
                    fill = clics ? "#334155" : colorNota(val);
                    txt = clics ? "1" : String(val);
                    tc = clics || val >= 4 ? "#fff" : "var(--fg)";
                  } else if (clics) {
                    txt = "?";
                  } else if (llenar && pr !== null) {
                    fill = `rgba(240,82,31,${0.08 + 0.1 * (pr - 1)})`;
                    txt = cw < 26 ? fmt(pr, 0) : fmt(pr, 1);
                    tc = "var(--coral)";
                  }
                  return (
                    <BotonSvg key={`${uu}-${j}`} label={`${NOMBRES[uu]}, ${PELIS[j].t}`} onClick={() => setSel([uu, j])}>
                      <rect x={x + 1} y={y + 1} width={cw - 2} height={ch - 2} rx={3} fill={fill} stroke={elegido ? "var(--fg)" : "none"} strokeWidth={2} />
                      {conTexto && txt && (
                        <text x={x + cw / 2} y={y + ch / 2 + 4} fontSize={11} textAnchor="middle" fill={tc} fontStyle={val === null ? "italic" : undefined}>
                          {txt}
                        </text>
                      )}
                    </BotonSvg>
                  );
                }),
              )}
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}

/* ═══════════════════════ 4. La regla simple: lo más popular ═══════════════════════ */

type Modo = "n" | "media" | "suav";

export function EscenaPopularidad() {
  return (
    <Scene
      id="rec-popularidad"
      eyebrow="La regla simple"
      title="Lo más visto, para todo el mundo"
      graphic={(step) => <PopGraphic step={step} />}
      steps={[
        <>
          <p>
            Antes de cualquier cosa sofisticada, la regla que usa casi todo sitio el primer día: mostrar lo más visto. Es la
            recomendación por <Term k="popularidad">popularidad</Term>.
          </p>
          <p>
            Las barras cuentan cuántas personas vio cada película. Matrix gana con 30 de 40.
          </p>
          <p>
            <span className="ac-try">Probá: cambiá el criterio abajo</span>
          </p>
        </>,
        <>
          <p>
            «Lo más visto» premia lo conocido aunque no guste tanto. ¿Y si ordenás por nota promedio?
          </p>
          <p>
            Arriba de todo aparece <span className="ac-k">el documental de tu primo</span>, con un 5 perfecto. Lo vieron
            dos personas: tu primo y su novia.
          </p>
        </>,
        <>
          <p>
            El arreglo clásico es el <Term k="promedio-suavizado">promedio suavizado</Term>: a cada película le sumás m
            votos imaginarios con la nota promedio de todo el catálogo, C.
          </p>
          <div className="ac-eq">nota = (n · media + m · C) / (n + m)</div>
          <p>
            Con muchos votos reales, los imaginarios no pesan. Con dos, la nota se acerca a C.
          </p>
          <p>
            <span className="ac-try">Probá: subí m hasta sacar al documental del podio</span>
          </p>
        </>,
        <>
          <p>
            Por más arreglada que esté, esta lista es la misma para Ana, que ama la acción, y para alguien que sólo ve
            romance. Además nunca muestra la <Term k="cola-larga">cola larga</Term>: lo que vieron pocos.
          </p>
          <p>
            Pero no la tires. Es la <Term k="baseline">vara mínima</Term>: cualquier método personalizado que no le gane a
            esta lista no merece existir. Y es lo único que tenés para alguien que acaba de llegar.
          </p>
        </>,
      ]}
    />
  );
}

function PopGraphic({ step }: { step: number }) {
  const [modo, setModo] = useStepOverride<Modo>(step, step === 0 ? "n" : step === 1 ? "media" : "suav");
  const [m, setM] = useState(5);
  const [reto, marcar] = useReto("rec-doc-fuera");
  const C = STATS.C;
  const valor = (i: number) => {
    const p = STATS.pelis[i];
    return modo === "n" ? p.n : modo === "media" ? p.media : suavizado(p.n, p.media, m, C);
  };
  const orden = PELIS.map((_, i) => i).sort((a, b) => valor(b) - valor(a));
  const pos = new Map(orden.map((i, k) => [i, k]));
  const max = modo === "n" ? 40 : 5;
  return (
    <Frame
      controls={
        <>
          <Btn active={modo === "n"} onClick={() => setModo("n")}>
            Más vistas
          </Btn>
          <Btn active={modo === "media"} onClick={() => setModo("media")}>
            Mejor promedio
          </Btn>
          <Btn active={modo === "suav"} onClick={() => setModo("suav")}>
            Suavizado
          </Btn>
          {modo === "suav" && (
            <Range
              label="m"
              value={m}
              min={0}
              max={30}
              step={1}
              onChange={(v) => {
                setM(v);
                const top3 = PELIS.map((_, i) => i)
                  .sort((a, b) => suavizado(STATS.pelis[b].n, STATS.pelis[b].media, v, C) - suavizado(STATS.pelis[a].n, STATS.pelis[a].media, v, C))
                  .slice(0, 3);
                if (!top3.includes(DOC)) marcar();
              }}
              format={(v) => fmt(v, 0)}
            />
          )}
          {step >= 2 && <RetoBadge done={reto}>documental fuera del podio</RetoBadge>}
        </>
      }
    >
      <Canvas label="Películas ordenadas por cantidad de vistas, promedio o promedio suavizado">
        {(w, h) => {
          const T = 8;
          const rowH = (h - T - 6) / NP;
          const L = Math.min(150, w * 0.38);
          const x1 = w - (modo === "n" ? 40 : 100);
          const bw = (v: number) => Math.max(2, ((x1 - L - 6) * v) / max);
          return (
            <>
              {modo !== "n" && (
                <>
                  <line x1={L + bw(C)} x2={L + bw(C)} y1={T} y2={h - 6} stroke="var(--muted)" strokeDasharray="3 4" />
                  <text x={L + bw(C) + 4} y={h - 10} fontSize={11} fill="var(--muted)">
                    C = {fmt(C, 2)}
                  </text>
                </>
              )}
              {PELIS.map((pe, i) => {
                const k = pos.get(i) ?? 0;
                const v = valor(i);
                const doc = i === DOC;
                return (
                  <g key={i} style={{ transform: `translateY(${T + k * rowH}px)`, transition: "transform .5s ease" }}>
                    <text x={L - 8} y={rowH / 2 + 4} fontSize={rowH < 22 ? 11 : 12} textAnchor="end" fill={doc ? "var(--coral)" : "var(--fg)"} fontWeight={doc || k < 3 ? 600 : 400}>
                      {recortar(pe.corto, L - 14, 12)}
                    </text>
                    <rect x={L} y={3} width={bw(v)} height={Math.max(4, rowH - 6)} rx={3} fill={colorPeli(i)} opacity={k < 3 ? 1 : 0.55} />
                    <text x={L + bw(v) + 5} y={rowH / 2 + 4} fontSize={11.5} fill="var(--fg)" fontFamily="var(--font-geist-mono), monospace">
                      {modo === "n" ? fmt(v, 0) : fmt(v, 2)}
                      {doc && modo !== "n" ? ` (${STATS.pelis[i].n} votos)` : ""}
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
