"use client";

import { useMemo, useState } from "react";
import { Btn, Canvas, Frame, Layer, Readout, Scene, Term, useStepReset } from "@/app/academy/_kit";
import { COLOR, Clip, Etiqueta, GRIS, MS, Mapa, MiniCurva, PuntosSemi, escalaIgual, pct } from "../_semi-comun/dibujo";
import { BOX, LUNAS, N, SEMILLAS, SET_SEMILLAS, labDe, mapaDe, rondas } from "./datos";

const XD: [number, number] = [BOX[0], BOX[1]];
const YD: [number, number] = [BOX[2], BOX[3]];
const MIN_POR_PLACA = 5;

/** Marco liviano del área de datos con los nombres de los dos rasgos (ilustrativos). */
function Rasgos({ s, w, h }: { s: ReturnType<typeof escalaIgual>; w: number; h: number }) {
  return (
    <g aria-hidden>
      <rect x={s.L} y={s.T} width={w - s.L - s.R} height={h - s.T - s.B} fill="none" stroke="rgba(10,10,15,.1)" rx={6} />
      <text x={w - s.R - 6} y={h - s.B - 6} textAnchor="end" fontSize={11.5} fill="#8a8f98">
        rasgo 1 de la placa →
      </text>
      <text x={s.L + 6} y={s.T + 14} fontSize={11.5} fill="#8a8f98">
        ↑ rasgo 2
      </text>
    </g>
  );
}

/* ═══════════════════════ 1. Etiquetar cuesta caro ═══════════════════════ */

export function EscenaVos() {
  return (
    <Scene
      id="auto-vos"
      eyebrow="Empecemos por vos"
      title="Etiquetar cuesta caro"
      graphic={(step) => <VosGraphic step={step} />}
      steps={[
        <>
          <p>
            Trabajás en una clínica que quiere un sistema que avise qué placas de tórax conviene mirar primero. Tenés 200
            placas guardadas y una sola médica que puede revisarlas. Cada revisión le lleva {MIN_POR_PLACA} minutos.
          </p>
          <p>
            Cada punto es una placa, ubicada según dos rasgos que una computadora mide en la imagen. La médica ya revisó 6:
            las <span className="ac-k">coral</span> tienen algo para mirar y las <span className="ac-c">cian</span> están
            sanas. Las grises nadie las miró. (Son datos ilustrativos.)
          </p>
        </>,
        <>
          <p>
            Pedirle más placas cuesta tiempo de médica. Esa etiqueta, la respuesta correcta para cada caso, es lo caro del
            aprendizaje <Term k="supervisado">supervisado</Term>.
          </p>
          <p>
            <span className="ac-try">Probá: tocá placas grises</span>
            <br />
            Cada toque es una placa que la médica revisa. Mirá arriba cuánto tiempo suyo vas gastando.
          </p>
        </>,
        <>
          <p>
            Ahora el modelo pinta el plano con lo que aprendió de las placas revisadas. Las 194 grises siguen sin etiqueta,
            pero están ahí: muestran dónde hay placas y dónde no.
          </p>
          <p>
            La pregunta de esta lección: ¿el modelo puede usar sus propias respuestas sobre las grises para aprender más,
            sin gastar otro minuto de la médica? A eso se le llama aprendizaje{" "}
            <Term k="semi-supervisado">semi-supervisado</Term>: pocas etiquetas y muchos{" "}
            <Term k="dato-sin-etiqueta">datos sin etiqueta</Term>.
          </p>
        </>,
      ]}
    />
  );
}

function VosGraphic({ step }: { step: number }) {
  const [vistas, setVistas] = useState<number[]>([]);
  const sem = useMemo<[number, number][]>(() => [...SEMILLAS, ...vistas.map((i) => [i, LUNAS[i].c] as [number, number])], [vistas]);
  const lab = useMemo(() => labDe(sem), [sem]);
  const r0 = useMemo(() => (step >= 2 ? rondas(sem, 2, LUNAS, undefined, 0)[0] : null), [sem, step]);
  const mapa = useMemo(() => (step >= 2 ? mapaDe(lab) : null), [lab, step]);
  const nRev = sem.length;
  const sv = useMemo(() => new Set(sem.map((s) => s[0])), [sem]);

  return (
    <Frame
      readout={
        step < 2 ? (
          <Readout
            label="Placas revisadas por la médica"
            value={`${nRev} de ${N}`}
            sub={`${nRev * MIN_POR_PLACA} minutos de médica · revisar todas: ${Math.round((N * MIN_POR_PLACA) / 60)} horas`}
          />
        ) : (
          <Readout label={`El modelo, con ${nRev} placas revisadas`} value={`acierta ${pct(r0?.acc ?? 0)}`} sub={`en las otras ${N - nRev} (sólo para medir: el modelo no las vio)`} />
        )
      }
      controls={
        step === 1 ? (
          <>
            <Btn onClick={() => setVistas([])} disabled={!vistas.length}>
              Volver a 6 placas
            </Btn>
            <span className="ac-note">Cada toque: {MIN_POR_PLACA} minutos</span>
          </>
        ) : undefined
      }
    >
      <Canvas label="Doscientas placas según dos rasgos de la imagen; seis revisadas por la médica">
        {(w, h) => {
          const s = escalaIgual(w, h, XD, YD, MS);
          return (
            <>
              <Clip id="auto-vos-clip" s={s} />
              <Layer on={step >= 2}>{mapa && <Mapa g={mapa} s={s} />}</Layer>
              <Rasgos s={s} w={w} h={h} />
              <PuntosSemi pts={LUNAS} s={s} lab={lab} semillas={sv} />
              <Layer on={step === 1} interactive={step === 1}>
                {LUNAS.map((p, i) =>
                  sv.has(i) ? null : (
                    <circle
                      key={i}
                      cx={s.sx(p.x)}
                      cy={s.sy(p.y)}
                      r={8}
                      fill="transparent"
                      style={{ cursor: "pointer" }}
                      onClick={() => setVistas((v) => (v.includes(i) ? v : [...v, i]))}
                    >
                      <title>Pedir esta placa</title>
                    </circle>
                  ),
                )}
              </Layer>
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}

/* ═══════════════════════ 2. Yarowsky, 1995 ═══════════════════════ */

type Oracion = { t: string; w: string[]; semilla?: number };
/** Oraciones ilustrativas con la palabra «plant» (0 = planta viva, 1 = fábrica), al estilo del ejemplo de Yarowsky. */
const ORACIONES: Oracion[] = [
  { t: "plant life in the desert", w: ["life", "desert"], semilla: 0 },
  { t: "the manufacturing plant closed", w: ["manufacturing", "closed"], semilla: 1 },
  { t: "animal and plant life", w: ["animal", "life"] },
  { t: "manufacturing plant workers", w: ["manufacturing", "workers"] },
  { t: "plant workers on strike", w: ["workers", "strike"] },
  { t: "animal and plant species", w: ["animal", "species"] },
  { t: "a rare plant species", w: ["rare", "species"] },
  { t: "a strike at the car plant", w: ["strike", "car"] },
  { t: "the car plant expanded", w: ["car", "expanded"] },
  { t: "rare plant flowers", w: ["rare", "flowers"] },
  { t: "plant flowers need water", w: ["flowers", "water"] },
  { t: "a plant in the news", w: ["news"] },
];

/** Una pista vale si aparece en oraciones ya etiquetadas de un solo sentido («un sentido por colocación»). */
function pistas(lab: number[]) {
  const vistas = new Map<string, Set<number>>();
  ORACIONES.forEach((o, i) => {
    if (lab[i] < 0) return;
    for (const w of o.w) {
      if (!vistas.has(w)) vistas.set(w, new Set());
      vistas.get(w)!.add(lab[i]);
    }
  });
  const reglas = new Map<string, number>();
  vistas.forEach((s, w) => {
    if (s.size === 1) reglas.set(w, [...s][0]);
  });
  return reglas;
}

function rondaYarowsky(lab: number[]) {
  const reglas = pistas(lab);
  return lab.map((l, i) => {
    if (l >= 0) return l;
    const votos = ORACIONES[i].w.filter((w) => reglas.has(w)).map((w) => reglas.get(w)!);
    return votos.length && votos.every((v) => v === votos[0]) ? votos[0] : -1;
  });
}

const LAB0 = ORACIONES.map((o) => o.semilla ?? -1);
const HIST_Y: number[][] = (() => {
  const h = [LAB0];
  for (let k = 0; k < 10; k++) {
    const nx = rondaYarowsky(h[h.length - 1]);
    if (nx.every((v, i) => v === h[h.length - 1][i])) break;
    h.push(nx);
  }
  return h;
})();

export function EscenaHistoria() {
  return (
    <Scene
      id="auto-historia"
      eyebrow="De dónde sale · 1995"
      title="Una palabra, dos sentidos y dos pistas"
      graphic={(step) => <HistoriaGraphic step={step} />}
      steps={[
        <>
          <span className="ac-year">1995</span>
          <p>
            David Yarowsky quería que una computadora supiera qué quiere decir «plant» en cada oración en inglés: una
            planta viva o una fábrica. Es un problema de <Term k="desambiguacion">desambiguación</Term>, y para entrenarlo
            hacían falta miles de oraciones etiquetadas a mano.
          </p>
          <p>
            Él arrancó con dos pistas nada más: «life» para la planta viva y «manufacturing» para la fábrica. Son las dos
            oraciones con borde negro: <span className="ac-c">cian</span> para la planta viva y{" "}
            <span className="ac-k">coral</span> para la fábrica. (Las oraciones del gráfico son ilustrativas.)
          </p>
        </>,
        <>
          <p>
            Su primera idea fue «un sentido por <Term k="colocacion">colocación</Term>»: las palabras que acompañan a «plant»
            casi siempre apuntan a un solo sentido. Si una oración etiquetada trae «workers», «workers» pasa a ser pista de
            fábrica.
          </p>
          <p>
            <span className="ac-try">Probá: tocá «Una ronda»</span>
            <br />
            Cada ronda etiqueta las oraciones que tienen alguna pista y aprende pistas nuevas de ellas. Abajo ves las pistas
            que va juntando.
          </p>
        </>,
        <>
          <p>
            La oración de «news» queda gris: no trae ninguna pista y el método no se arriesga. Su segunda idea, «un sentido
            por discurso», ayudaba con esas: dentro de un mismo texto, «plant» casi siempre significa lo mismo.
          </p>
          <p>
            Probado con 12 palabras ambiguas, su método acertó 96,5 % en promedio. El mismo algoritmo entrenado con
            etiquetas hechas a mano daba 96,1 %. Por eso el título del trabajo dice que rivaliza con los métodos
            supervisados. La idea de que una máquina aprenda de sus propias respuestas venía de antes: H. J. Scudder la
            analizó en 1965.
          </p>
        </>,
      ]}
    />
  );
}

function HistoriaGraphic({ step }: { step: number }) {
  const [r, setR] = useState(0);
  useStepReset(step, (s) => setR(s === 2 ? HIST_Y.length - 1 : 0));
  const lab = HIST_Y[r];
  const reglas = [...pistas(lab).entries()];
  const fin = r >= HIST_Y.length - 1;
  const nuevas = r > 0 ? new Set(lab.map((l, i) => (l >= 0 && HIST_Y[r - 1][i] < 0 ? i : -1)).filter((i) => i >= 0)) : new Set<number>();
  const sentido = ["planta viva", "fábrica"];
  return (
    <Frame
      readout={<Readout label={`Ronda ${r}`} value={`${lab.filter((l) => l >= 0).length} de ${ORACIONES.length} oraciones`} sub={`${reglas.length} pistas aprendidas`} />}
      controls={
        step >= 1 ? (
          <>
            <Btn solid onClick={() => setR((v) => Math.min(v + 1, HIST_Y.length - 1))} disabled={fin}>
              Una ronda
            </Btn>
            <Btn onClick={() => setR(0)} disabled={r === 0}>
              Reiniciar
            </Btn>
          </>
        ) : undefined
      }
    >
      <div className="absolute inset-0 overflow-hidden px-3 pb-2 pt-[84px] flex flex-col gap-2" aria-label="Oraciones con la palabra plant y su sentido">
        <ul className="grid grid-cols-1 min-[420px]:grid-cols-2 gap-1.5 text-[13px] leading-tight">
          {ORACIONES.map((o, i) => {
            const l = lab[i];
            const col = l < 0 ? GRIS : COLOR[l === 0 ? 1 : 0];
            return (
              <li
                key={i}
                className="rounded-md px-2 py-1 font-mono transition-colors"
                style={{
                  background: l < 0 ? "#f4f5f7" : `${col}22`,
                  border: `${o.semilla !== undefined ? 2 : 1}px solid ${o.semilla !== undefined ? "#0a0a0a" : l < 0 ? "#e2e4e8" : col}`,
                  boxShadow: nuevas.has(i) ? `0 0 0 2px ${col}` : undefined,
                }}
              >
                {o.t.split(" ").map((tk, k) => (
                  <span key={k}>
                    <span className={tk === "plant" ? "font-bold" : o.w.includes(tk) && l >= 0 ? "underline" : undefined}>{tk}</span>{" "}
                  </span>
                ))}
                {l >= 0 && <span className="text-[11px] font-sans font-semibold" style={{ color: col }}>· {sentido[l]}</span>}
              </li>
            );
          })}
        </ul>
        <div className="flex flex-wrap gap-1 text-[11.5px] mt-auto">
          <span className="text-[#6b7079] mr-1">Pistas:</span>
          {reglas.map(([w, c]) => (
            <span key={w} className="rounded-full px-2 py-0.5 font-mono" style={{ background: `${COLOR[c === 0 ? 1 : 0]}1f`, color: "#0a0a0a", border: `1px solid ${COLOR[c === 0 ? 1 : 0]}` }}>
              {w}
            </span>
          ))}
        </div>
      </div>
    </Frame>
  );
}

/* ═══════════════════════ 3. El ciclo ═══════════════════════ */

const TAU_CICLO = 0.9;
const R_CICLO = rondas(SEMILLAS, TAU_CICLO);

export function EscenaCiclo() {
  const fin = R_CICLO[R_CICLO.length - 1];
  return (
    <Scene
      id="auto-ciclo"
      eyebrow="La idea"
      title="Entrenar, quedarte con lo seguro, repetir"
      graphic={(step) => <CicloGraphic step={step} />}
      steps={[
        <>
          <p>
            Volvé a las 6 placas. El modelo entrenado con ellas pinta de <span className="ac-k">coral</span> y de{" "}
            <span className="ac-c">cian</span> lo que cree. Donde el color es más fuerte, está más seguro. Acierta{" "}
            {pct(R_CICLO[0].acc)} de las grises: corta mal las dos puntas, porque no sabe que cada grupo tiene forma de
            medialuna.
          </p>
        </>,
        <>
          <p>
            Para cada placa gris el modelo da una <Term k="confianza">confianza</Term>: qué tan seguro está de su respuesta.
            Las que tienen un anillo negro pasan el <Term k="umbral">umbral</Term> de {pct(TAU_CICLO, 0)}: son las que tiene
            más claras.
          </p>
          <p>
            Fijate dónde están: pegadas a las placas revisadas, y siguiendo la forma de cada medialuna.
          </p>
        </>,
        <>
          <p>
            El truco del <Term k="autoentrenamiento">autoentrenamiento</Term>: tomás esas respuestas seguras como si fueran
            etiquetas de verdad, las <Term k="pseudoetiqueta">pseudoetiquetas</Term>, y volvés a entrenar.
          </p>
          <p>
            <span className="ac-try">Probá: tocá «Una ronda» varias veces</span>
            <br />
            Con cada ronda el modelo avanza por las medialunas como una mancha. La curva de abajo es el acierto por ronda.
          </p>
        </>,
        <>
          <p>En pseudocódigo, el ciclo entero es este:</p>
          <p className="ac-eq">repetir: entrenar → predecir las grises → sumar las de confianza ≥ umbral</p>
          <p>
            Para cuando no entra ninguna placa nueva. Acá termina en {R_CICLO.length - 1} rondas con {pct(fin.acc)} de
            acierto y {fin.malas} pseudoetiquetas equivocadas. Ni un minuto más de médica. Lo que sigue explica qué es
            «estar seguro» y por qué el umbral decide casi todo.
          </p>
        </>,
      ]}
    />
  );
}

function CicloGraphic({ step }: { step: number }) {
  const [r, setR] = useState(0);
  useStepReset(step, (s) => setR(s === 3 ? R_CICLO.length - 1 : 0));
  const R = R_CICLO[r];
  const mapa = useMemo(() => mapaDe(R.lab), [R]);
  const anillo = useMemo(() => (step >= 1 ? new Set(R.nuevos) : undefined), [R, step]);
  const nLab = Array.from(R.lab).filter((v) => v >= 0).length;
  const fin = r >= R_CICLO.length - 1;
  return (
    <Frame
      readout={<Readout label={`Ronda ${r} · umbral ${pct(TAU_CICLO, 0)}`} value={`acierta ${pct(R.acc)}`} sub={`6 placas reales + ${nLab - 6} pseudoetiquetas · ${R.nuevos.length} entran en la próxima`} />}
      controls={
        step >= 2 ? (
          <>
            <Btn solid onClick={() => setR((v) => Math.min(v + 1, R_CICLO.length - 1))} disabled={fin}>
              Una ronda
            </Btn>
            <Btn onClick={() => setR(0)} disabled={r === 0}>
              Reiniciar
            </Btn>
          </>
        ) : undefined
      }
    >
      <Canvas label="Medialunas de placas: el modelo suma por ronda las placas grises de las que está seguro">
        {(w, h) => {
          const s = escalaIgual(w, h, XD, YD, MS);
          const cw = Math.min(170, w * 0.42);
          return (
            <>
              <Mapa g={mapa} s={s} />
              <Rasgos s={s} w={w} h={h} />
              <PuntosSemi pts={LUNAS} s={s} lab={R.lab} semillas={SET_SEMILLAS} anillo={anillo} />
              <Layer on={step >= 2}>
                <MiniCurva ys={R_CICLO.slice(0, r + 1).map((q) => q.acc)} x={w - s.R - cw - 4} y={h - s.B - 74} w={cw} h={70} y0={0.8} y1={1} marca={r} titulo="acierto por ronda" />
              </Layer>
              <Layer on={step === 0}>
                <Etiqueta x={s.sx(-1)} y={s.sy(-0.2)} anchor="middle" color={COLOR[1]}>
                  ¿y esta punta?
                </Etiqueta>
              </Layer>
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}
