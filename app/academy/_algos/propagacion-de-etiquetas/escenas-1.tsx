"use client";

import { useEffect, useMemo, useState } from "react";
import { Btn, Canvas, Frame, Handle, Layer, Range, Readout, Scene, Term, clamp, fmt, makeScale, useReducedMotion, useStepOverride, useStepReset } from "@/app/academy/_kit";
import { COLOR, Etiqueta, GRIS, MS, Mapa, escalaIgual, pct, rejilla } from "../_semi-comun/dibujo";
import { aciertos, componentes, grafoKnn, leerF, propagar } from "../_semi-comun/math";
import { Aristas, PuntosTinta } from "./dibujo";
import { ANILLOS, BOX, CHICO, CHICO_ARISTAS, CHICO_POS, DOS, D_AN, N, tinta } from "./datos";

const XD: [number, number] = [BOX[0], BOX[1]];
const YD: [number, number] = [BOX[2], BOX[3]];
const VERDAD = ANILLOS.map((p) => p.c);
const SET_DOS = new Set(DOS.map((s) => s[0]));
const G6 = grafoKnn(D_AN, N, 6);
const H6 = propagar(G6, DOS, 2, "fija", 0, 200);
const ITER_TODO = H6.findIndex((F) => Array.from(leerF(F, N, 2).clase).every((c) => c >= 0));
const accDe = (F: Float64Array, sem: [number, number][] = DOS) => aciertos(leerF(F, N, 2).clase, VERDAD, sem);
const conTinta = (F: Float64Array) => Array.from(leerF(F, N, 2).clase).filter((c) => c >= 0).length;

/** Mapa de copiar la etiqueta leída más cercana, con sólo las dos reseñas leídas. */
const MAPA_1NN = rejilla((x, y) => {
  const [a, b] = DOS.map(([i]) => (ANILLOS[i].x - x) ** 2 + (ANILLOS[i].y - y) ** 2);
  return [a < b ? DOS[0][1] : DOS[1][1], 0.6];
}, BOX);
const ACC_1NN = aciertos(
  ANILLOS.map((p) => {
    const [a, b] = DOS.map(([i]) => (ANILLOS[i].x - p.x) ** 2 + (ANILLOS[i].y - p.y) ** 2);
    return a < b ? DOS[0][1] : DOS[1][1];
  }),
  VERDAD,
  DOS,
);

/** Avanza `t` de a uno cada `ms` mientras `on` y no llegue a `fin` (un temporizador por paso). */
export function useReproducir(on: boolean, t: number, fin: number, ms: number, setT: (f: (t: number) => number) => void) {
  useEffect(() => {
    if (!on || t >= fin) return;
    const id = setTimeout(() => setT((v) => Math.min(fin, v + 1)), ms);
    return () => clearTimeout(id);
  }, [on, t, fin, ms, setT]);
}

/* ═══════════════════════ 1. Dos reseñas leídas ═══════════════════════ */

export function EscenaVos() {
  return (
    <Scene
      id="prop-vos"
      eyebrow="Empecemos por vos"
      title="Leíste dos reseñas de 180"
      graphic={(step) => <VosGraphic step={step} />}
      steps={[
        <>
          <p>
            Lanzaste una app y llegaron 180 reseñas. Querés saber cuáles son quejas, pero leerlas todas te lleva la tarde.
            Leíste dos: una contenta, en <span className="ac-c">cian</span>, y una enojada, en{" "}
            <span className="ac-k">coral</span>.
          </p>
          <p>
            Cada punto es una reseña, ubicada según dos números que resumen su texto: reseñas parecidas quedan cerca. Las
            grises no las leíste. (Son datos ilustrativos.)
          </p>
        </>,
        <>
          <p>
            Lo primero que se te ocurre: a cada reseña gris le copiás la etiqueta de la leída más parecida. Es KNN con un
            solo <Term k="vecino">vecino</Term>.
          </p>
          <p>
            <span className="ac-try">Probá: arrastrá el círculo blanco</span>
            <br />
            El plano queda partido al medio por una recta. Acierta {pct(ACC_1NN)}: casi como tirar una moneda, porque corta
            los dos anillos.
          </p>
        </>,
        <>
          <p>
            Ahora otra idea: unís cada reseña con sus 6 más parecidas, y la etiqueta se contagia de vecina en vecina, como
            tinta en papel mojado.
          </p>
          <p>
            <span className="ac-try">Probá: tocá «Contagiar»</span>
            <br />
            La tinta cian da la vuelta por el anillo de adentro y la coral por el de afuera. Nunca saltan de uno al otro.
          </p>
        </>,
        <>
          <p>
            En {ITER_TODO} pasos todas las reseñas tienen color y el acierto es {pct(accDe(H6[H6.length - 1]))}. Con las
            mismas dos etiquetas.
          </p>
          <p>
            Eso es la <Term k="propagacion-de-etiquetas">propagación de etiquetas</Term>, un método de aprendizaje{" "}
            <Term k="semi-supervisado">semi-supervisado</Term>: pocas etiquetas y muchos datos sin etiqueta. Responde la pregunta «¿qué etiqueta
            tienen mis vecinos?», y la pregunta de los vecinos, y así hasta llegar a alguien que sí está etiquetado.
          </p>
        </>,
      ]}
    />
  );
}

function VosGraphic({ step }: { step: number }) {
  const [p, setP] = useState<[number, number]>([0.3, 2.3]);
  const [t, setT] = useState(0);
  const [on, setOn] = useState(false);
  useStepReset(step, (s) => {
    setOn(false);
    setT(s === 3 ? H6.length - 1 : 0);
  });
  const reduce = useReducedMotion();
  const FIN = ITER_TODO + 4;
  useReproducir(on, t, FIN, 140, setT);
  const corriendo = on && t < FIN;
  const F = H6[Math.min(t, H6.length - 1)];
  const [a, b] = DOS.map(([i]) => (ANILLOS[i].x - p[0]) ** 2 + (ANILLOS[i].y - p[1]) ** 2);
  const cp = a < b ? DOS[0][1] : DOS[1][1];
  const propaga = step >= 2;
  return (
    <Frame
      readout={
        step === 0 ? (
          <Readout label="Reseñas leídas" value={`2 de ${N}`} sub="una contenta y una enojada" />
        ) : step === 1 ? (
          <Readout label="Copiar la leída más parecida" value={`acierta ${pct(ACC_1NN)}`} sub={`el círculo blanco sería ${cp === 1 ? "contenta" : "queja"}`} />
        ) : (
          <Readout label={`Paso ${t} del contagio`} value={`acierta ${pct(accDe(F))}`} sub={`${conTinta(F)} de ${N} reseñas con color`} />
        )
      }
      controls={
        step === 2 ? (
          <>
            <Btn
              solid
              onClick={() => {
                if (reduce) return setT(FIN);
                if (t >= FIN) setT(0);
                setOn(true);
              }}
              disabled={corriendo}
            >
              Contagiar
            </Btn>
            <Btn onClick={() => (setOn(false), setT(0))} disabled={t === 0}>
              Borrar
            </Btn>
          </>
        ) : undefined
      }
    >
      <Canvas label="Reseñas en dos anillos; dos leídas y el resto se pinta por contagio entre vecinas">
        {(w, h) => {
          const s = escalaIgual(w, h, XD, YD, MS);
          return (
            <>
              <Layer on={step === 1}>
                <Mapa g={MAPA_1NN} s={s} fuerza={0.3} />
              </Layer>
              <Layer on={propaga}>
                <Aristas pts={ANILLOS} g={G6} s={s} F={F} opacidad={0.45} />
              </Layer>
              <PuntosTinta pts={ANILLOS} s={s} F={propaga ? F : H6[0]} semillas={SET_DOS} />
              <Layer on={step === 1} interactive={step === 1}>
                <Handle cx={s.sx(p[0])} cy={s.sy(p[1])} pulse color={COLOR[cp]} label="Reseña de prueba" onDrag={(x, y) => setP([clamp(s.ix(x), XD[0], XD[1]), clamp(s.iy(y), YD[0], YD[1])])} />
              </Layer>
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}

/* ═══════════════════════ 2. 2002 ═══════════════════════ */

const SEM_CHICO: [number, number][] = [
  [0, 0],
  [9, 1],
];
const H_CHICO = propagar(CHICO, SEM_CHICO, 2, "fija", 0, 80);

export function EscenaHistoria() {
  return (
    <Scene
      id="prop-historia"
      eyebrow="De dónde sale · 2002"
      title="Cada nodo copia el promedio de sus vecinos"
      graphic={(step) => <HistoriaGraphic step={step} />}
      steps={[
        <>
          <span className="ac-year">2002</span>
          <p>
            Xiaojin Zhu y Zoubin Ghahramani, en Carnegie Mellon, publicaron un informe técnico con un título que es casi una
            definición: aprender de datos con y sin etiqueta con propagación de etiquetas.
          </p>
          <p>
            Pensaron los datos como un <Term k="grafo">grafo</Term>: cada punto es un nodo y cada par de puntos parecidos
            está unido por una <Term k="arista">arista</Term>. Acá hay 10 nodos y uno de cada clase ya tiene etiqueta.
          </p>
        </>,
        <>
          <p>
            La regla: en cada paso, cada nodo sin etiqueta toma el promedio de la tinta de sus vecinos. Los etiquetados
            nunca cambian. El número es cuánto cian tiene cada nodo.
          </p>
          <p>
            <span className="ac-try">Probá: tocá «Un paso» varias veces</span>
            <br />
            Mirá el puente del medio: es la única arista entre los dos grupos, así que por ahí pasa poca tinta.
          </p>
        </>,
        <>
          <p>
            Después de muchos pasos los números dejan de moverse. Cada grupo queda del color de su etiqueta, y los dos nodos
            del puente quedan más mezclados: son los casos dudosos.
          </p>
          <p>
            En 2003 Dengyong Zhou y su equipo presentaron una variante que deja que hasta las etiquetas dadas se corrijan si
            sus vecinos no están de acuerdo. scikit-learn trae las dos: <code>LabelPropagation</code> (Zhu y Ghahramani) y{" "}
            <code>LabelSpreading</code> (Zhou y otros).
          </p>
        </>,
      ]}
    />
  );
}

function HistoriaGraphic({ step }: { step: number }) {
  const [t, setT] = useState(0);
  useStepReset(step, (s) => setT(s === 2 ? H_CHICO.length - 1 : 0));
  const F = H_CHICO[t];
  return (
    <Frame
      readout={<Readout label={`Paso ${t}`} value={t >= H_CHICO.length - 1 ? "ya no cambia" : `${Array.from({ length: 10 }, (_, i) => F[2 * i] + F[2 * i + 1]).filter((v) => v > 1e-9).length} de 10 con tinta`} sub="número = % de tinta cian" />}
      controls={
        step >= 1 ? (
          <>
            <Btn solid onClick={() => setT((v) => Math.min(v + 1, H_CHICO.length - 1))}>
              Un paso
            </Btn>
            <Btn onClick={() => setT(0)} disabled={t === 0}>
              Reiniciar
            </Btn>
          </>
        ) : undefined
      }
    >
      <Canvas label="Grafo de diez nodos: dos grupos unidos por una arista, con un nodo etiquetado en cada punta">
        {(w, h) => {
          const s = makeScale(w, h, [0.3, 9.7], [0.4, 5.6], { L: 18, R: 18, T: 86, B: 18 });
          const R = Math.max(15, Math.min(22, w / 26));
          return (
            <>
              {CHICO_ARISTAS.map(([a, b]) => (
                <line key={`${a}-${b}`} x1={s.sx(CHICO_POS[a][0])} y1={s.sy(CHICO_POS[a][1])} x2={s.sx(CHICO_POS[b][0])} y2={s.sy(CHICO_POS[b][1])} stroke={(a === 3 && b === 5) ? "#0a0a0a" : "#c4c8ce"} strokeWidth={(a === 3 && b === 5) ? 2.4 : 2} strokeDasharray={(a === 3 && b === 5) ? "6 4" : undefined} />
              ))}
              <Etiqueta x={s.sx(5)} y={s.sy(3.8) - 10} anchor="middle" color="#555">
                puente
              </Etiqueta>
              {CHICO_POS.map(([x, y], i) => {
                const f0 = F[2 * i];
                const f1 = F[2 * i + 1];
                const tot = f0 + f1;
                const sem = i === 0 || i === 9;
                return (
                  <g key={i}>
                    <circle cx={s.sx(x)} cy={s.sy(y)} r={R} fill={tot > 1e-9 ? tinta(f0, f1, 1.4) : GRIS} stroke={sem ? "#0a0a0a" : "#fff"} strokeWidth={sem ? 3 : 2} />
                    <text x={s.sx(x)} y={s.sy(y) + 4.5} textAnchor="middle" fontSize={12.5} fontWeight={700} fill="#fff" stroke="rgba(10,10,15,.55)" strokeWidth={2.5} paintOrder="stroke">
                      {tot > 1e-9 ? fmt((100 * f1) / tot, 0) : "–"}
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

/* ═══════════════════════ 3. El grafo ═══════════════════════ */

function cruces(g: ReturnType<typeof grafoKnn>) {
  let c = 0;
  g.nb.forEach((l, i) =>
    l.forEach((j) => {
      if (j > i && ANILLOS[i].c !== ANILLOS[j].c) c++;
    }),
  );
  return c;
}

export function EscenaGrafo() {
  return (
    <Scene
      id="prop-grafo"
      eyebrow="La teoría · paso 1"
      title="Primero, decidir quién es vecino de quién"
      graphic={(step) => <GrafoGraphic step={step} />}
      steps={[
        <>
          <p>
            Todo depende del grafo. La forma más común de armarlo: unir cada punto con sus k más cercanos, como en KNN. Si
            vos estás entre los 6 más cercanos de alguien, o esa persona entre los tuyos, quedan unidos.
          </p>
          <p>
            Con k = 6 los dos anillos quedan como dos redes separadas y cada una tiene una etiqueta. Es el escenario ideal.
          </p>
        </>,
        <>
          <p>
            <span className="ac-try">Probá: mové k</span>
            <br />
            Con k = 2 el grafo se rompe en pedazos sueltos. Los pedazos sin ninguna etiqueta quedan grises para siempre: la
            tinta no tiene por dónde llegar.
          </p>
          <p>
            Con k = 15 o más aparecen aristas negras que cruzan de un anillo al otro. Por ahí se filtra la tinta equivocada y
            el acierto se derrumba.
          </p>
        </>,
        <>
          <p>
            Entre los dos extremos hay un rango amplio donde funciona (de 4 a 12, acá). Ese k es un{" "}
            <Term k="hiperparametro">hiperparámetro</Term>: no lo aprende el algoritmo, lo elegís vos. En scikit-learn es{" "}
            <code>kernel=&quot;knn&quot;</code> con <code>n_neighbors</code>, que por defecto vale 7.
          </p>
        </>,
      ]}
    />
  );
}

function GrafoGraphic({ step }: { step: number }) {
  const [k, setK] = useStepOverride(step, step === 1 ? 2 : 6);
  const g = useMemo(() => grafoKnn(D_AN, N, k), [k]);
  const info = useMemo(() => {
    const H = propagar(g, DOS, 2, "fija", 0, 250);
    const F = H[H.length - 1];
    return { F, acc: accDe(F), comp: componentes(g, DOS.map((d) => d[0])), cr: cruces(g), gris: N - conTinta(F) };
  }, [g]);
  return (
    <Frame
      readout={
        <Readout
          label={`k = ${k} · ${info.comp.n} pedazo${info.comp.n > 1 ? "s" : ""}, ${info.comp.huerfanos} sin etiqueta`}
          value={`acierta ${pct(info.acc)}`}
          sub={`${info.cr} aristas cruzan de anillo · ${info.gris} reseñas sin tinta`}
        />
      }
      controls={step >= 1 ? <Range label="k vecinos" value={k} min={1} max={20} step={1} onChange={setK} format={(v) => fmt(v, 0)} /> : undefined}
    >
      <Canvas label="Grafo de k vecinos sobre los dos anillos y el resultado de la propagación">
        {(w, h) => {
          const s = escalaIgual(w, h, XD, YD, MS);
          return (
            <>
              <Aristas pts={ANILLOS} g={g} s={s} F={info.F} cruza opacidad={0.4} />
              <PuntosTinta pts={ANILLOS} s={s} F={info.F} semillas={SET_DOS} />
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}
