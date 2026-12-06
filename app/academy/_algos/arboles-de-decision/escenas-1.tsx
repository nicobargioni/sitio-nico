"use client";

import { useMemo, useState } from "react";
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
  useReto,
  useStepOverride,
  type Sc,
} from "@/app/academy/_kit";
import { barrido, camino, corte, entropia, gini, podar, type Criterio, type Nodo } from "../_arboles-comun/arbol";
import { ArbolSVG, Clip, MapaRegiones, Puntos, colorClase, linea, pct } from "../_arboles-comun/dibujo";
import { GIM_B, GIM_NOMBRES } from "../_arboles-comun/datos";
import { GIM, GIM_FULL, INFARTO, aciertosCorte } from "./math";

export const XT = [0, 4, 8, 12, 16];
export const YT = [0, 12, 24, 36];
export const XL = "Visitas por mes";
export const YL = "Meses como socio";
export const gimScale = (w: number, h: number, m = MR) => makeScale(w, h, [GIM_B[0], GIM_B[1]], [GIM_B[2], GIM_B[3]], m);
export const preguntaGim = (n: Nodo) => `${GIM_NOMBRES[n.feat ?? 0]} ≤ ${fmt(n.thr ?? 0, 1)}`;
const snap = (v: number) => Math.round(v - 0.5) + 0.5;
/** Las flechas del teclado mueven la manija 6 px (24 con Shift): eso avanza 1 (o 3) umbrales enteros. */
const pasoTeclado = (d: number) => (Math.abs(Math.abs(d) - 6) < 1e-6 ? Math.sign(d) : Math.abs(Math.abs(d) - 24) < 1e-6 ? 3 * Math.sign(d) : 0);
const ARBOL2 = podar(GIM_FULL, 2);
const MAX1 = Math.max(...Array.from({ length: 16 }, (_, k) => aciertosCorte(GIM, 0, k + 0.5)));

/** Línea de corte vertical (variable 0) u horizontal (variable 1) dentro del área de dibujo. */
function LineaCorte({ s, j, thr, color = "#0a0a0a" }: { s: Sc; j: number; thr: number; color?: string }) {
  return j === 0 ? (
    <line x1={s.sx(thr)} x2={s.sx(thr)} y1={s.T} y2={s.h - s.B} stroke={color} strokeWidth={2.4} strokeDasharray="6 4" />
  ) : (
    <line x1={s.L} x2={s.w - s.R} y1={s.sy(thr)} y2={s.sy(thr)} stroke={color} strokeWidth={2.4} strokeDasharray="6 4" />
  );
}

/* ═══════════════════════ 1. Querés una regla ═══════════════════════ */

export function EscenaIntro() {
  const [thr, setThr] = useState(10.5);
  const ok = aciertosCorte(GIM, 0, thr);
  const okArbol = GIM.filter((d) => (camino(ARBOL2, d.f).at(-1)!.value >= 0.5 ? 1 : 0) === d.c).length;
  return (
    <Scene
      id="regla"
      eyebrow="Empecemos por vos"
      title="Querés una regla que se pueda decir en voz alta"
      steps={[
        <>
          <p>
            Trabajás en un gimnasio y el dueño te pregunta a qué socios conviene llamar antes de que se les venza la cuota. No
            quiere un número mágico: quiere una regla que el de la recepción pueda seguir.
          </p>
          <p>
            Cada punto es un socio del año pasado. Más a la derecha, más visitas por mes; más arriba, más meses en el gimnasio.
            Los <span className="ac-c">cian</span> renovaron y los <span className="ac-k">coral</span> se fueron. Son datos
            ilustrativos.
          </p>
        </>,
        <>
          <p>La primera regla que se te ocurre: «renueva el que viene seguido». Falta decidir qué es «seguido».</p>
          <p>
            <span className="ac-try">Probá: arrastrá la línea punteada</span>
            <br />
            A la derecha de la línea, tu regla dice «renueva». Arriba ves cuántos de los 70 socios acierta.
          </p>
        </>,
        <>
          <p>
            Con una sola línea no pasás de {MAX1} aciertos, ni con la mejor ubicación. Abajo a la izquierda quedan socios
            viejos que vienen poco y renuevan igual.
          </p>
          <p>
            La solución es hacer una segunda pregunta adentro de cada lado. Los rectángulos de color son lo que responde la
            regla en cada zona: {okArbol} de 70 aciertos con dos preguntas.
          </p>
        </>,
        <>
          <p>
            Eso es un <Term k="arbol">árbol de decisión</Term>: una cadena de preguntas de sí o no. A la derecha está el mismo
            árbol dibujado como se lee, de arriba para abajo.
          </p>
          <p>
            «Si viene 5 veces o menos y lleva 17 meses o menos, llamalo.» Esta lección te muestra cómo elige la computadora
            esas preguntas, hasta dónde dejarlo crecer y cuándo no le tenés que creer.
          </p>
        </>,
      ]}
      graphic={(step) => (
        <Frame
          readout={
            step === 1 ? (
              <Readout label={`Tu regla: renueva si viene más de ${fmt(thr, 1)} veces`} value={`${ok} de 70 aciertos`} sub={pct(ok / 70)} />
            ) : step === 2 ? (
              <Readout label="Dos preguntas" value={`${okArbol} de 70 aciertos`} sub={`tu línea sola: ${ok}`} />
            ) : step === 3 ? (
              <Readout label="El mismo árbol, dibujado" value="2 niveles · 4 hojas" sub="sí = izquierda · no = derecha" />
            ) : undefined
          }
        >
          <Canvas label="Socios de un gimnasio según visitas por mes y meses como socio">
            {(w, h) => {
              const s = gimScale(w, h);
              if (step === 3) {
                return (
                  <ArbolSVG
                    t={ARBOL2}
                    x={18}
                    y={86}
                    w={w - 36}
                    h={Math.min(h - 110, 300)}
                    pregunta={preguntaGim}
                    hojaTxt={(n) => `${pct(n.value)} renueva`}
                    hojaCorta={(n) => pct(n.value)}
                  />
                );
              }
              return (
                <>
                  <Clip id="intro-clip" s={s} />
                  <Axes s={s} xt={XT} yt={YT} xl={XL} yl={YL} />
                  <g clipPath="url(#intro-clip)">
                    <Layer on={step === 2}>
                      <MapaRegiones t={ARBOL2} s={s} b={GIM_B} alfa={0.26} />
                    </Layer>
                    <Layer on={step === 1}>
                      <rect x={s.sx(thr)} y={s.T} width={Math.max(0, s.w - s.R - s.sx(thr))} height={s.h - s.T - s.B} fill="rgba(8,145,178,.08)" />
                    </Layer>
                  </g>
                  <Puntos ds={GIM} s={s} />
                  <Layer on={step === 1} interactive>
                    <LineaCorte s={s} j={0} thr={thr} color="var(--cyan)" />
                    <Handle
                      cx={s.sx(thr)}
                      cy={s.T + 14}
                      pulse
                      label={`Umbral de visitas: ${fmt(thr, 1)}`}
                      onDrag={(px) => {
                        const k = pasoTeclado(px - s.sx(thr));
                        setThr(clamp(k ? thr + k : snap(s.ix(px)), 0.5, 15.5));
                      }}
                    />
                  </Layer>
                </>
              );
            }}
          </Canvas>
        </Frame>
      )}
    />
  );
}

/* ═══════════════════════ 2. CART y el infarto (1984) ═══════════════════════ */

const PREG_INFARTO = (n: Nodo) => (n.feat === 0 ? "presión ≤ 91" : n.feat === 1 ? "edad ≤ 62,5" : "sin taquicardia");

export function EscenaCart() {
  return (
    <Scene
      id="cart"
      eyebrow="De dónde sale · 1984"
      title="Tres preguntas en una guardia"
      steps={[
        <>
          <span className="ac-year">1984</span>
          <p>
            Cuatro estadísticos de Estados Unidos, Leo Breiman, Jerome Friedman, Richard Olshen y Charles Stone, publican un
            libro con un nombre largo: <em>Classification and Regression Trees</em>. Desde entonces el método se conoce por
            su sigla, <Term k="cart">CART</Term>.
          </p>
          <p>
            Uno de sus ejemplos venía del centro médico de la Universidad de California en San Diego: 215 pacientes
            internados por un infarto, con 19 mediciones tomadas en las primeras 24 horas.
          </p>
        </>,
        <>
          <p>
            La pregunta era quién estaba en riesgo alto de no sobrevivir 30 días. De las 19 mediciones, el árbol usó
            tres: la <Term k="presion-sistolica">presión sistólica</Term> mínima del primer día, la edad y si había{" "}
            <Term k="taquicardia-sinusal">taquicardia sinusal</Term>.
          </p>
          <p>
            Arriba está la <Term k="raiz">raíz</Term>, la primera pregunta. Cada final coloreado es una{" "}
            <Term k="hoja">hoja</Term>: <span className="ac-k">coral</span> riesgo alto, <span className="ac-c">cian</span>{" "}
            riesgo bajo.
          </p>
        </>,
        <>
          <p>
            Además de acertar, tenía una virtud: un médico la puede seguir de memoria y explicarle a otro por qué decidió lo
            que decidió.
          </p>
          <p>
            <span className="ac-try">Probá: armá un paciente con los controles</span>
            <br />
            El camino que sigue por el árbol se marca en negro.
          </p>
        </>,
        <>
          <span className="ac-year">1986</span>
          <p>
            Por el lado de la inteligencia artificial, J. Ross Quinlan publicó ID3, que elegía las preguntas con una medida
            de la teoría de la información; en 1993 la mejoró en C4.5. Dos comunidades llegaron a la misma idea por caminos
            distintos.
          </p>
          <p>
            El <code className="font-mono text-[0.9em]">DecisionTreeClassifier</code> de scikit-learn usa una versión
            optimizada de CART.
          </p>
        </>,
      ]}
      graphic={(step) => <CartGraphic step={step} />}
    />
  );
}

function CartGraphic({ step }: { step: number }) {
  const [pres, setPres] = useState(118);
  const [edad, setEdad] = useState(70);
  const [taq, setTaq] = useState(true);
  const f = [pres, edad, taq ? 1 : 0];
  const path = camino(INFARTO, f);
  const fin = path.at(-1)!;
  const interactive = step === 2;
  return (
    <Frame
      readout={
        interactive ? (
          <Readout label="Tu paciente" value={fin.value < 0.5 ? "Riesgo alto" : "Riesgo bajo"} sub={`${path.length - 1} pregunta${path.length > 2 ? "s" : ""} hasta la hoja`} />
        ) : (
          <Readout label="Árbol del infarto (CART, 1984)" value="3 preguntas" sub="de 19 mediciones posibles" show={step >= 1} />
        )
      }
      controls={
        interactive ? (
          <>
            <Range label="Presión mín." value={pres} min={60} max={160} step={1} onChange={setPres} format={(v) => `${fmt(v, 0)}`} />
            <Range label="Edad" value={edad} min={30} max={90} step={1} onChange={setEdad} format={(v) => fmt(v, 0)} />
            <Btn active={taq} onClick={() => setTaq(!taq)}>
              Taquicardia: {taq ? "sí" : "no"}
            </Btn>
          </>
        ) : undefined
      }
    >
      <Canvas label="Árbol de decisión del ejemplo del infarto en el libro de CART">
        {(w, h) => (
          <>
            <Layer on={step === 0}>
              <text x={w / 2} y={h / 2 - 10} textAnchor="middle" fontSize={44} fontWeight={700} fill="var(--fg)">
                215
              </text>
              <text x={w / 2} y={h / 2 + 18} textAnchor="middle" fontSize={13} fill="var(--muted)">
                pacientes · 19 mediciones cada uno
              </text>
            </Layer>
            <Layer on={step >= 1}>
              <ArbolSVG
                t={INFARTO}
                x={24}
                y={step >= 1 ? 92 : 40}
                w={w - 48}
                h={Math.min(h - 120, 320)}
                pregunta={PREG_INFARTO}
                hojaTxt={(n) => (n.value < 0.5 ? "alto" : "bajo")}
                marcados={interactive ? new Set(path.map((n) => n.id)) : undefined}
              />
            </Layer>
          </>
        )}
      </Canvas>
    </Frame>
  );
}

/* ═══════════════════════ 3. Un corte por vez: impureza ═══════════════════════ */

const IMP0 = { gini: gini(GIM.filter((d) => d.c).length / GIM.length), entropia: entropia(GIM.filter((d) => d.c).length / GIM.length) };
const MEJOR = (crit: Criterio) =>
  [0, 1]
    .flatMap((j) => barrido(GIM, j, crit).map((c) => ({ ...c, j })))
    .reduce((a, b) => (b.imp < a.imp ? b : a));
const N_CORTES = barrido(GIM, 0, "gini").length + barrido(GIM, 1, "gini").length;

export function EscenaImpureza() {
  return (
    <Scene
      id="impureza"
      eyebrow="La idea"
      title="Un corte por vez, el que más ordena"
      steps={[
        <>
          <p>
            Volvamos al gimnasio. Un corte divide a los socios en dos grupos. Un buen corte deja cada grupo lo más «de un solo
            color» posible.
          </p>
          <p>
            <span className="ac-try">Probá: arrastrá el corte</span>
            <br />
            Arriba ves qué porcentaje renovó de cada lado. Si los dos lados dan parecido, el corte no sirvió para nada.
          </p>
        </>,
        <>
          <p>
            Para comparar cortes hace falta un número que diga qué tan mezclado está un grupo: su{" "}
            <Term k="impureza">impureza</Term>. CART usa el <Term k="gini">índice de Gini</Term>, con p la proporción que
            renovó:
          </p>
          <div className="ac-eq">Gini = 1 − p² − (1 − p)²</div>
          <p>
            Es la probabilidad de que dos socios sacados al azar del grupo sean de colores distintos. Vale 0 si son todos
            iguales y 0,5 si es mitad y mitad. El fondo de cada lado se tiñe más cuanto más puro es.
          </p>
        </>,
        <>
          <p>Un corte se juzga por la impureza que deja, promediando los dos lados según cuántos socios tiene cada uno:</p>
          <div className="ac-eq">impureza después = (nᵢ·Giniᵢ + n_d·Gini_d) / n</div>
          <p>
            La curva de abajo es esa cuenta para cada corte posible. El mejor es el punto más bajo.{" "}
            <span className="ac-try">Desafío: encontrá el mejor corte de todos</span> Probá también cortar por meses.
          </p>
        </>,
        <>
          <p>
            Quinlan usaba la <Term k="entropia">entropía</Term> en lugar de Gini. Mide lo mismo con otra cuenta:
          </p>
          <div className="ac-eq">H = −p·log₂ p − (1 − p)·log₂(1 − p)</div>
          <p>
            <span className="ac-try">Probá: cambiá a entropía</span>
            <br />
            La curva cambia de escala, pero el punto más bajo casi siempre cae en el mismo lugar. Por eso en la práctica la
            elección entre las dos importa poco.
          </p>
        </>,
        <>
          <p>
            La computadora no adivina: prueba todos los cortes de todas las variables ({N_CORTES} acá) y se queda con el que
            deja menos impureza. Después repite lo mismo adentro de cada lado.
          </p>
          <p>
            Nunca vuelve atrás a revisar una decisión: es un algoritmo <Term k="codicioso">codicioso</Term>. Eso lo hace
            rapidísimo, y también explica alguno de sus problemas, que vas a ver más adelante.
          </p>
        </>,
      ]}
      graphic={(step) => <ImpurezaGraphic step={step} />}
    />
  );
}

function ImpurezaGraphic({ step }: { step: number }) {
  const [j, setJ] = useState(0);
  const [thr, setThr] = useState(9.5);
  const [crit, setCrit] = useStepOverride<Criterio>(step, "gini");
  const critUsed: Criterio = step === 3 ? crit : "gini";
  const c = corte(GIM, j, thr, critUsed);
  const pL = c.nL ? c.posL / c.nL : 0;
  const pR = c.nR ? c.posR / c.nR : 0;
  const curva = useMemo(() => barrido(GIM, j, critUsed), [j, critUsed]);
  const best = MEJOR("gini");
  const [done, mark] = useReto("corte-optimo");
  const isBest = Math.abs(corte(GIM, j, thr, "gini").imp - best.imp) < 1e-9;
  const move = (nj: number, nt: number) => {
    setJ(nj);
    setThr(nt);
    if (Math.abs(corte(GIM, nj, nt, "gini").imp - best.imp) < 1e-9) mark();
  };
  const imp0 = IMP0[critUsed === "entropia" ? "entropia" : "gini"];
  const lado = j === 0 ? ["≤", ">"] : ["abajo", "arriba"];

  const readout = (() => {
    const lbl = `${GIM_NOMBRES[j]} ≤ ${fmt(thr, 1)}`;
    if (step === 0) return <Readout label={`Corte: ${lbl}`} value={`${pct(pL)} | ${pct(pR)}`} sub={`renovó de cada lado (${c.nL} y ${c.nR} socios)`} />;
    if (step === 1) return <Readout label={`Gini de cada lado · ${lbl}`} value={`${fmt(c.iL, 2)} | ${fmt(c.iR, 2)}`} sub={`antes de cortar: ${fmt(imp0, 2)}`} />;
    const name = critUsed === "entropia" ? "Entropía" : "Gini";
    if (step === 4) return <Readout label={`Mejor corte de los ${N_CORTES}`} value={`${GIM_NOMBRES[best.j]} ≤ ${fmt(best.thr, 1)}`} sub={`impureza ${fmt(imp0, 3)} → ${fmt(best.imp, 3)}`} />;
    return <Readout label={`${name} después del corte · ${lbl}`} value={fmt(c.imp, 3)} sub={`antes ${fmt(imp0, 3)} · bajó ${fmt(imp0 - c.imp, 3)}`} />;
  })();

  return (
    <Frame
      readout={readout}
      controls={
        <>
          <Btn active={j === 0} onClick={() => move(0, j === 0 ? thr : 9.5)}>
            Cortar por visitas
          </Btn>
          <Btn active={j === 1} onClick={() => move(1, j === 1 ? thr : 23.5)}>
            Por meses
          </Btn>
          {step === 3 && (
            <Btn active={crit === "entropia"} onClick={() => setCrit(crit === "gini" ? "entropia" : "gini")}>
              Usar {crit === "gini" ? "entropía" : "Gini"}
            </Btn>
          )}
          {step === 2 && <RetoBadge done={done || isBest}>el mejor corte</RetoBadge>}
        </>
      }
    >
      <Canvas label="Corte de los socios en dos grupos y su impureza">
        {(w, h) => {
          const curveOn = step >= 2;
          const split = curveOn ? 0.6 : 1;
          const s = gimScale(w, h, { ...MR, B: curveOn ? h * (1 - split) + 26 : MR.B });
          const domX: [number, number] = j === 0 ? [GIM_B[0], GIM_B[1]] : [GIM_B[2], GIM_B[3]];
          const maxI = critUsed === "entropia" ? 1 : 0.5;
          const cs = makeScale(w, h, domX, [0, maxI], { L: 52, R: 14, T: h * split + 8, B: 34 });
          const best2 = curva.reduce((a, b) => (b.imp < a.imp ? b : a), curva[0]);
          const tint = step >= 1;
                    return (
            <>
              <Clip id="imp-clip" s={s} />
              <Axes s={s} xt={XT} yt={YT} xl={curveOn ? undefined : XL} yl={curveOn ? undefined : YL} />
              <g clipPath="url(#imp-clip)">
                <Layer on={tint}>
                  {j === 0 ? (
                    <>
                      <rect x={s.L} y={s.T} width={Math.max(0, s.sx(thr) - s.L)} height={s.h - s.T - s.B} fill={colorClase(pL)} fillOpacity={0.05 + 0.5 * (0.5 - c.iL / (2 * maxI))} />
                      <rect x={s.sx(thr)} y={s.T} width={Math.max(0, s.w - s.R - s.sx(thr))} height={s.h - s.T - s.B} fill={colorClase(pR)} fillOpacity={0.05 + 0.5 * (0.5 - c.iR / (2 * maxI))} />
                    </>
                  ) : (
                    <>
                      <rect x={s.L} y={s.sy(thr)} width={s.w - s.L - s.R} height={Math.max(0, s.h - s.B - s.sy(thr))} fill={colorClase(pL)} fillOpacity={0.05 + 0.5 * (0.5 - c.iL / (2 * maxI))} />
                      <rect x={s.L} y={s.T} width={s.w - s.L - s.R} height={Math.max(0, s.sy(thr) - s.T)} fill={colorClase(pR)} fillOpacity={0.05 + 0.5 * (0.5 - c.iR / (2 * maxI))} />
                    </>
                  )}
                </Layer>
              </g>
              <Puntos ds={GIM} s={s} r={4.5} />
              <LineaCorte s={s} j={j} thr={thr} />
              {j === 0 ? (
                <>
                  <text x={s.sx(thr) - 14} y={s.T + 40} textAnchor="end" fontSize={11.5} fontWeight={600} fill="var(--fg)">
                    {lado[0]}
                  </text>
                  <text x={s.sx(thr) + 14} y={s.T + 40} fontSize={11.5} fontWeight={600} fill="var(--fg)">
                    {lado[1]}
                  </text>
                </>
              ) : null}
              <Handle
                cx={j === 0 ? s.sx(thr) : s.w - s.R - 14}
                cy={j === 0 ? s.T + 14 : s.sy(thr)}
                pulse={step === 0}
                label={`Mover el corte: ${GIM_NOMBRES[j]} ${fmt(thr, 1)}`}
                onDrag={(px, py) => {
                  const kx = pasoTeclado(px - (j === 0 ? s.sx(thr) : s.w - s.R - 14));
                  const ky = -pasoTeclado(py - (j === 0 ? s.T + 14 : s.sy(thr)));
                  const v =
                    j === 0
                      ? clamp(kx ? thr + kx : ky ? thr : snap(s.ix(px)), 0.5, 15.5)
                      : clamp(ky ? thr + ky : kx ? thr : snap(s.iy(py)), 1.5, 35.5);
                  move(j, v);
                }}
              />
              <Layer on={curveOn}>
                <Axes s={cs} xt={j === 0 ? XT : YT} yt={critUsed === "entropia" ? [0, 0.5, 1] : [0, 0.25, 0.5]} yf={(v) => fmt(v, 2)} xl={j === 0 ? XL : YL} yl="Impureza" />
                {curva.length > 0 && (
                  <>
                    <path d={linea(curva.map((k) => [k.thr, k.imp]), cs)} fill="none" stroke="var(--cyan)" strokeWidth={2.4} />
                    <circle cx={cs.sx(best2.thr)} cy={cs.sy(best2.imp)} r={5} fill="none" stroke="var(--coral)" strokeWidth={2} />
                    <circle cx={cs.sx(thr)} cy={cs.sy(c.imp)} r={5} fill="#0a0a0a" />
                  </>
                )}
              </Layer>
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}
