"use client";

import { useState } from "react";
import { Axes, Btn, Canvas, Frame, Layer, MR, Readout, Scene, Term, fmt, makeScale, useStepOverride, useStepReset } from "@/app/academy/_kit";
import { COLORES, Dendrograma, GRIS, Mancha, Rotulo, colorDe, escalaCaja, partir, type Caja } from "./dibujo";
import { HELADOS, HN, HP, aglomerar, dist, etiquetas, hojasDe, ordenHojas, type P } from "./math";
import { ZOO, ZOO_NOMBRES } from "./zoo";

export const HX: [number, number] = [2, 9.5];
export const HY: [number, number] = [0.5, 9.5];
export const U_PROM = aglomerar(HP, "promedio");
export const OR_PROM = ordenHojas(U_PROM, HN);
export const HOJAS_PROM = hojasDe(U_PROM, HN);
/** Familia de cada sabor si cortás en 4 grupos (sirve para que los colores no salten mientras se arma el árbol). */
export const FAM4 = etiquetas(U_PROM, HN, HN - 4, OR_PROM.orden);
const OSCURO = "#6b7280";

/** Lista de nombres de un nodo, o "grupo de N sabores" si es largo. */
export function nombreNodo(id: number) {
  const h = HOJAS_PROM[id];
  if (h.length === 1) return HELADOS[h[0]].nombre;
  if (h.length === 2) return `${HELADOS[h[0]].nombre} + ${HELADOS[h[1]].nombre}`;
  return `grupo de ${h.length}`;
}

/** Dendrograma horizontal de los helados con los nombres a la izquierda. Devuelve la caja interna (sin nombres). */
export function cajaDendroHelados(c: Caja, nombres: boolean): Caja {
  const lw = nombres ? Math.min(124, c.w * 0.42) : 8;
  return { x: c.x + lw, y: c.y + 14, w: Math.max(40, c.w - lw - 18), h: Math.max(40, c.h - 34) };
}

export function NombresHojas({ caja, orden, n, nombre, color }: { caja: Caja; orden: number[]; n: number; nombre: (i: number) => string; color: (i: number) => string }) {
  const paso = n > 1 ? caja.h / (n - 1) : 0;
  return (
    <g aria-hidden>
      {orden.map((leaf, pos) => (
        <g key={leaf}>
          <circle cx={caja.x} cy={caja.y + pos * paso} r={3.5} fill={color(leaf)} />
          <text x={caja.x - 7} y={caja.y + pos * paso + 4} textAnchor="end" fontSize={11} fill="#374151">
            {nombre(leaf)}
          </text>
        </g>
      ))}
    </g>
  );
}

/* ═══════════════════════ 1. La carta de la heladería ═══════════════════════ */

export function EscenaVos() {
  return (
    <Scene
      id="jer-vos"
      eyebrow="Empecemos por vos"
      title="¿En cuántas secciones partís la carta?"
      graphic={(step) => <VosGraphic step={step} />}
      steps={[
        <>
          <p>
            Tenés una heladería con 12 sabores y vas a rehacer la carta. Querés agruparlos en secciones para que cada
            cliente encuentre rápido lo que le gusta.
          </p>
          <p>
            Para cada sabor anotaste dos números del 0 al 10: qué tan dulce es (a la derecha, más dulce) y qué tan cremoso
            (arriba, más cremoso). Son datos ilustrativos.
          </p>
        </>,
        <>
          <p>
            <span className="ac-try">Probá: tocá un sabor</span>
            <br />
            La línea lo une con el sabor más parecido, el que tiene más cerca en el gráfico. Esa cercanía es una{" "}
            <Term k="distancia">distancia</Term>, y es lo único que vamos a usar.
          </p>
        </>,
        <>
          <p>
            <span className="ac-try">Probá: cambiá la cantidad de secciones</span>
            <br />
            Con 2, quedan los helados al agua contra los cremosos. Con 3, los cremosos se parten en dos. Con 4, los
            chocolates se separan de los dulces de leche.
          </p>
          <p>
            Fijate que cada sección de la carta de 4 vive entera adentro de una de la carta de 3. Los grupos están
            anidados, como cajas adentro de cajas.
          </p>
        </>,
        <>
          <p>
            ¿Cuál es la carta correcta? Depende de qué tan fina la quieras. El{" "}
            <strong>
              <Term k="clustering-jerarquico">clustering jerárquico</Term>
            </strong>{" "}
            no te obliga a elegir la cantidad de grupos de entrada: arma el árbol completo de parecidos, desde cada sabor
            solo hasta todos juntos, y después vos decidís dónde cortar.
          </p>
          <p>Es un método de <Term k="clustering">clustering</Term>: nadie le dice qué sabor va con cuál.</p>
        </>,
      ]}
    />
  );
}

function VosGraphic({ step }: { step: number }) {
  const [sel, setSel] = useState(4);
  const [k, setK] = useStepOverride(step, step >= 3 ? 4 : 3);
  let cerca = -1;
  let dmin = Infinity;
  HP.forEach((p, j) => {
    const d = dist(p, HP[sel]);
    if (j !== sel && d < dmin) {
      dmin = d;
      cerca = j;
    }
  });
  const labs = etiquetas(U_PROM, HN, HN - k, OR_PROM.orden);
  const grupos = step >= 2;

  return (
    <Frame
      readout={
        step === 0 ? (
          <Readout label="Sabores en la carta" value="12" sub="dulzor y cremosidad, de 0 a 10" />
        ) : grupos ? (
          <Readout label="Secciones de la carta" value={`${k}`} sub="cada color es una sección" />
        ) : (
          <Readout label={`Lo más parecido a ${HELADOS[sel].nombre}`} value={HELADOS[cerca].nombre} sub={`a distancia ${fmt(dmin, 2)}`} />
        )
      }
      controls={
        grupos ? (
          <>
            <span className="ac-note">Secciones:</span>
            {[2, 3, 4, 6].map((v) => (
              <Btn key={v} active={k === v} onClick={() => setK(v)}>
                {v}
              </Btn>
            ))}
          </>
        ) : undefined
      }
    >
      <Canvas label="Doce sabores de helado según dulzor y cremosidad">
        {(w, h) => {
          const s = makeScale(w, h, HX, HY, MR);
          const nombres = w >= 470;
          return (
            <>
              <Axes s={s} xt={[2, 4, 6, 8]} yt={[2, 4, 6, 8]} xl="Dulzor" yl="Cremosidad" />
              <Layer on={grupos}>
                {Array.from({ length: k }, (_, g) => (
                  <Mancha key={g} pts={HP.filter((_, i) => labs[i] === g).map((p) => [s.sx(p[0]), s.sy(p[1])] as P)} color={colorDe(g)} r={16} />
                ))}
              </Layer>
              <Layer on={step === 1}>
                <line x1={s.sx(HP[sel][0])} y1={s.sy(HP[sel][1])} x2={s.sx(HP[cerca][0])} y2={s.sy(HP[cerca][1])} stroke="#0a0a0a" strokeWidth={2} strokeDasharray="5 4" />
              </Layer>
              {HP.map((p, i) => {
                const on = step === 1 && (i === sel || i === cerca);
                return (
                  <g
                    key={i}
                    style={{ cursor: step === 1 ? "pointer" : undefined }}
                    onClick={() => step === 1 && setSel(i)}
                    role={step === 1 ? "button" : undefined}
                    aria-label={step === 1 ? HELADOS[i].nombre : undefined}
                  >
                    <circle cx={s.sx(p[0])} cy={s.sy(p[1])} r={18} fill="transparent" />
                    <circle
                      cx={s.sx(p[0])}
                      cy={s.sy(p[1])}
                      r={on ? 8 : 6.5}
                      fill={grupos ? colorDe(labs[i]) : i === sel && step === 1 ? "#0a0a0a" : OSCURO}
                      stroke="#fff"
                      strokeWidth={1.5}
                    />
                  </g>
                );
              })}
              {HP.map((p, i) =>
                nombres || (step === 1 && (i === sel || i === cerca)) ? (
                  <Rotulo key={i} x={s.sx(p[0]) + 10} y={s.sy(p[1]) - 9} size={11.5} weight={step === 1 && (i === sel || i === cerca) ? 700 : 500}>
                    {HELADOS[i].nombre}
                  </Rotulo>
                ) : null,
              )}
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}

/* ═══════════════════════ 2. 1957 y 1963: contar rasgos en común ═══════════════════════ */

const ANIMALES = ["león", "delfín", "murciélago", "pato", "pingüino", "atún", "rana", "abeja"];
const COLS = [0, 1, 2, 3, 4, 5, 7, 11];
const COL_NOM = ["pelo", "plumas", "huevos", "leche", "vuela", "agua", "dientes", "aletas"];
const MATRIZ = ANIMALES.map((a) => {
  const fila = ZOO[ZOO_NOMBRES.indexOf(a)];
  return COLS.map((c) => fila[c + 1] as number);
});
const coincide = (i: number, j: number) => MATRIZ[i].filter((v, c) => v === MATRIZ[j][c]).length;
/** Distancia = rasgos en los que no coinciden. El árbol usa enlace promedio. */
const U_ANI = aglomerar(MATRIZ, "promedio");
const OR_ANI = ordenHojas(U_ANI, ANIMALES.length);

export function EscenaHistoria() {
  return (
    <Scene
      id="jer-historia"
      eyebrow="De dónde sale · 1957"
      title="Contar rasgos en común para ordenar a los seres vivos"
      graphic={(step) => <HistoriaGraphic step={step} />}
      steps={[
        <>
          <span className="ac-year">1957</span>
          <p>
            Peter Sneath, un microbiólogo británico, publicó «La aplicación de las computadoras a la taxonomía». Quería
            clasificar cepas de bacterias sin depender del ojo del experto.
          </p>
          <p>
            Su idea: anotar muchos rasgos de cada cepa y contar en cuántos coinciden dos de ellas. Las que comparten más
            rasgos van juntas. Acá ves esa tabla para 8 animales del dataset Zoo: un cuadrado oscuro es «sí».
          </p>
        </>,
        <>
          <p>
            <span className="ac-try">Probá: tocá dos animales</span>
            <br />
            Arriba ves en cuántos de los 8 rasgos coinciden. Ese conteo es el{" "}
            <Term k="coeficiente-de-coincidencia">coeficiente de coincidencia</Term>, y su opuesto (en cuántos difieren)
            funciona como distancia.
          </p>
          <p>El pato y el pingüino coinciden en 7 de 8: sólo los separa que el pingüino no vuela. El león y el pato coinciden en uno solo.</p>
        </>,
        <>
          <span className="ac-year">1963</span>
          <p>
            Robert Sokal y Sneath convirtieron esa idea en un libro, <em>Principles of Numerical Taxonomy</em>, que fundó
            la <Term k="taxonomia-numerica">taxonomía numérica</Term>. El mismo año, Joe Ward publicó en el{" "}
            <em>Journal of the American Statistical Association</em> un método para formar grupos que vas a ver más abajo.
          </p>
          <p>
            Ordenando las filas por parecido y uniéndolas de a pares sale un árbol: el <Term k="dendrograma">dendrograma</Term>{" "}
            de la derecha. El pato y el pingüino se unen primero. Pero el delfín termina con el atún y la rana (agua,
            dientes), y la abeja con el león y el murciélago (pelo). El árbol agrupa por los rasgos que le das, no por lo
            que sabés de biología.
          </p>
        </>,
      ]}
    />
  );
}

function HistoriaGraphic({ step }: { step: number }) {
  const [par, setPar] = useState<[number, number]>([3, 4]);
  const arbol = step >= 2;
  const filas = arbol ? OR_ANI.orden : ANIMALES.map((_, i) => i);
  const c = coincide(par[0], par[1]);
  const tocar = (i: number) => {
    if (step !== 1 || i === par[0] || i === par[1]) return;
    setPar([par[1], i]);
  };

  return (
    <Frame
      readout={
        step === 0 ? (
          <Readout label="Dataset Zoo (UCI) · 8 animales" value="8 rasgos" sub="oscuro = sí · claro = no" />
        ) : arbol ? (
          <Readout label="Árbol por rasgos en común" value="7 uniones" sub="enlace promedio" />
        ) : (
          <Readout label={`${ANIMALES[par[0]]} y ${ANIMALES[par[1]]}`} value={`coinciden en ${c} de 8`} sub={`difieren en ${8 - c}`} />
        )
      }
    >
      <Canvas label="Tabla de rasgos de ocho animales del dataset Zoo">
        {(w, h) => {
          const top = 84;
          const lw = 92;
          const dw = arbol ? Math.min(150, w * 0.26) : 0;
          const cell = Math.max(14, Math.min(40, (w - lw - dw - 24) / 8, (h - top - 70) / 8));
          const x0 = lw + 8;
          const y0 = top + 62;
          const dendro: Caja = { x: x0 + 8 * cell + 10, y: y0 + cell / 2, w: Math.max(30, dw - 16), h: 7 * cell };
          return (
            <>
              {COL_NOM.map((nm, cI) => (
                <text key={nm} x={x0 + cI * cell + cell / 2} y={y0 - 8} fontSize={11} fill="#374151" transform={`rotate(-50 ${x0 + cI * cell + cell / 2} ${y0 - 8})`}>
                  {nm}
                </text>
              ))}
              {filas.map((i, r) => {
                const on = step === 1 && (i === par[0] || i === par[1]);
                return (
                  <g key={i} onClick={() => tocar(i)} style={{ cursor: step === 1 ? "pointer" : undefined }} role={step === 1 ? "button" : undefined} aria-label={step === 1 ? ANIMALES[i] : undefined}>
                    <rect x={4} y={y0 + r * cell} width={x0 + 8 * cell - 4} height={cell} fill={on ? "rgba(8,145,178,.12)" : "transparent"} rx={4} />
                    <text x={x0 - 8} y={y0 + r * cell + cell / 2 + 4} textAnchor="end" fontSize={12} fontWeight={on ? 700 : 500} fill="#0a0a0a">
                      {ANIMALES[i]}
                    </text>
                    {MATRIZ[i].map((v, cI) => {
                      const dif = step === 1 && on && MATRIZ[par[0]][cI] !== MATRIZ[par[1]][cI];
                      return (
                        <rect
                          key={cI}
                          x={x0 + cI * cell + 2}
                          y={y0 + r * cell + 2}
                          width={cell - 4}
                          height={cell - 4}
                          rx={3}
                          fill={v ? "#1f2937" : "#e5e7eb"}
                          stroke={dif ? COLORES[1] : "none"}
                          strokeWidth={dif ? 2.5 : 0}
                        />
                      );
                    })}
                  </g>
                );
              })}
              <Layer on={step === 1}>
                <text x={x0} y={y0 + 8 * cell + 20} fontSize={12} fill={COLORES[1]} fontWeight={600}>
                  borde coral = no coinciden
                </text>
              </Layer>
              <Layer on={arbol}>
                {arbol && <Dendrograma u={U_ANI} n={ANIMALES.length} x={OR_ANI.x} labs={new Array(8).fill(0)} color={0} caja={dendro} hmax={U_ANI[U_ANI.length - 1].h * 1.05} orient="h" />}
              </Layer>
              <text x={w - 10} y={h - 10} textAnchor="end" fontSize={11} fill="var(--muted)">
                fuente: UCI Zoo (Forsyth, 1990)
              </text>
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}

/* ═══════════════════════ 3. Unir de a dos ═══════════════════════ */

export function EscenaUnir() {
  return (
    <Scene
      id="jer-unir"
      tall
      eyebrow="El algoritmo"
      title="Unir los dos más parecidos, y repetir"
      graphic={(step) => <UnirGraphic step={step} />}
      steps={[
        <>
          <p>Volvamos a los helados. Al principio cada sabor es un grupo de uno: 12 grupos.</p>
          <p>
            La regla tiene una sola línea: buscá los dos grupos más cercanos y unilos. Repetila hasta que quede uno. Como
            arranca de abajo y va juntando, se llama clustering <Term k="aglomerativo">aglomerativo</Term>.
          </p>
          <p className="ac-eq">d(a, b) = √((x₁ − x₂)² + (y₁ − y₂)²)</p>
          <p>
            Entre dos sabores, la distancia es la de la regla: la <Term k="distancia-euclidea">euclídea</Term>.
          </p>
        </>,
        <>
          <p>
            <span className="ac-try">Probá: tocá «Unir» varias veces</span>
            <br />
            Cada vez, la línea punteada marca el par que se une y en el árbol de abajo (o al costado) aparece una rama
            nueva. El árbol es el <Term k="dendrograma">dendrograma</Term>.
          </p>
          <p>
            Cuando un grupo ya tiene varios sabores, hace falta decidir qué distancia hay entre dos grupos. Por ahora usamos
            el promedio de todas las distancias entre sus sabores. Más abajo vas a ver otras tres formas.
          </p>
        </>,
        <>
          <p>
            Mirá hacia dónde crece cada rama: la posición de cada unión a lo largo del árbol es la distancia a la que se
            unieron. Ramas cortas, sabores muy parecidos; ramas largas, grupos que se unieron a regañadientes.
          </p>
          <p>Ya van 5 uniones: quedan 7 grupos, y los colores anticipan las 4 familias que se van a formar.</p>
        </>,
        <>
          <p>
            Con 12 sabores hay 11 uniones, siempre: cada una baja en uno la cantidad de grupos. El árbol guarda las 11 a la
            vez, y por eso de él sale cualquier cantidad de grupos, de 1 a 12, sin volver a calcular nada.
          </p>
          <p>
            La última unión, la que junta los helados al agua con los cremosos, es por lejos la más larga. Esa diferencia
            de largos es una pista para decidir dónde cortar.
          </p>
        </>,
      ]}
    />
  );
}

function UnirGraphic({ step }: { step: number }) {
  const [m, setM] = useState(0);
  useStepReset(step, (s) => setM(s === 2 ? 5 : s === 3 ? HN - 1 : 0));
  const labs = etiquetas(U_PROM, HN, m, OR_PROM.orden);
  const tam = new Map<number, number>();
  labs.forEach((g) => tam.set(g, (tam.get(g) ?? 0) + 1));
  const ult = m > 0 ? U_PROM[m - 1] : null;
  const centro = (id: number): P => {
    const hs = HOJAS_PROM[id];
    return [hs.reduce((a, i) => a + HP[i][0], 0) / hs.length, hs.reduce((a, i) => a + HP[i][1], 0) / hs.length];
  };
  const hmax = U_PROM[HN - 2].h * 1.05;

  return (
    <Frame
      readout={
        ult ? (
          <Readout label={`Unión ${m} de ${HN - 1} · quedan ${HN - m} grupos`} value={`a distancia ${fmt(ult.h, 2)}`} sub={`${nombreNodo(ult.a)} con ${nombreNodo(ult.b)}`} />
        ) : (
          <Readout label="Antes de unir" value="12 grupos" sub="cada sabor solo" />
        )
      }
      controls={
        step >= 1 ? (
          <>
            <Btn solid onClick={() => setM(Math.min(HN - 1, m + 1))} disabled={m >= HN - 1}>
              Unir
            </Btn>
            <Btn onClick={() => setM(Math.max(0, m - 1))} disabled={m === 0}>
              Deshacer
            </Btn>
            <Btn onClick={() => setM(0)} disabled={m === 0}>
              Reiniciar
            </Btn>
          </>
        ) : undefined
      }
    >
      <Canvas label="Sabores de helado uniéndose de a pares y el dendrograma que se va formando">
        {(w, h) => {
          const { a, b, lado } = partir(w, h, 0.5, 70);
          const s = escalaCaja(w, h, a, HX, HY, 18);
          const caja = cajaDendroHelados(b, true);
          const grupos = Array.from(new Set(labs));
          return (
            <>
              {!lado && <line x1={10} x2={w - 10} y1={b.y} y2={b.y} stroke="var(--border)" />}
              {grupos.map((g) => {
                const idx = HP.map((_, i) => i).filter((i) => labs[i] === g);
                if (idx.length < 2) return null;
                const fams = new Set(idx.map((i) => FAM4[i]));
                return (
                  <Mancha key={g} pts={idx.map((i) => [s.sx(HP[i][0]), s.sy(HP[i][1])] as P)} color={fams.size === 1 ? colorDe(FAM4[idx[0]]) : "#374151"} r={13} opacity={fams.size === 1 ? 0.18 : 0.08} />
                );
              })}
              {ult && (
                <line
                  x1={s.sx(centro(ult.a)[0])}
                  y1={s.sy(centro(ult.a)[1])}
                  x2={s.sx(centro(ult.b)[0])}
                  y2={s.sy(centro(ult.b)[1])}
                  stroke="#0a0a0a"
                  strokeWidth={2}
                  strokeDasharray="5 4"
                />
              )}
              {HP.map((p, i) => (
                <circle key={i} cx={s.sx(p[0])} cy={s.sy(p[1])} r={6} fill={(tam.get(labs[i]) ?? 1) > 1 ? colorDe(FAM4[i]) : OSCURO} stroke="#fff" strokeWidth={1.5} />
              ))}
              <NombresHojas caja={caja} orden={OR_PROM.orden} n={HN} nombre={(i) => HELADOS[i].nombre} color={(i) => ((tam.get(labs[i]) ?? 1) > 1 ? colorDe(FAM4[i]) : GRIS)} />
              <Dendrograma u={U_PROM} n={HN} x={OR_PROM.x} labs={FAM4} color={HN - 4} hasta={m} caja={caja} hmax={hmax} orient="h" resalta={m - 1} grosor={2.2} />
              <text x={caja.x + caja.w} y={caja.y + caja.h + 18} textAnchor="end" fontSize={11} fill="var(--muted)">
                distancia de la unión →
              </text>
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}

