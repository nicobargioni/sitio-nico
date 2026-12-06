"use client";

import { useMemo, useState } from "react";
import {
  Btn,
  Canvas,
  CORAL,
  CYAN,
  Frame,
  Handle,
  INK,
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
} from "@/app/academy/_kit";
import { BOX, Calor, EjesCompras, LeyendaCalor, pct } from "./comun";
import { COMPRAS, N_RARAS, XR, YR, bosque, cN, caminoMedio, mapa, puntaje, umbral } from "./math";

/** El bosque de la lección: 100 árboles, ψ = 256, semilla fija. */
const BOSQUE = bosque(COMPRAS, 100, 256, 42, BOX);
const C256 = cN(256);
const NX = 48;
const NY = 30;

/* ═══════════════════════ 4. Muchos árboles y el puntaje ═══════════════════════ */

export function EscenaBosque() {
  const [done, mark] = useReto("puntaje-078");
  return (
    <Scene
      id="bosque"
      eyebrow="La fórmula"
      title="Cien árboles votan"
      steps={[
        <>
          <p>
            Un árbol solo depende de sus cortes al azar. La solución es la de siempre con árboles: armar muchos y
            promediar. Ese <Term k="ensamble">ensamble</Term> es el <Term k="isolation-forest">Isolation Forest</Term>.
          </p>
          <p>
            El <Term k="mapa-de-calor">mapa de calor</Term> pinta cada lugar del plano según qué tan rápido se aislaría
            una compra ahí: blanco es normal y <span className="ac-k">coral</span>, raro. Con un árbol se ve a
            bloques.
          </p>
          <p>
            <span className="ac-try">Probá: subí «Árboles» de 1 a 100</span>
          </p>
        </>,
        <>
          <p>
            Para cada compra tenés su <Term k="camino-promedio">camino promedio</Term> E[h(x)]. Falta una vara: ¿3 cortes
            es mucho o poco? Con 256 compras por árbol es poquísimo; en un árbol de 8 compras sería lo normal.
          </p>
          <p>
            La vara es <Term k="c-de-n">c(n)</Term>, el camino típico en un árbol de n puntos, que sale de la teoría de
            árboles de búsqueda binaria:
          </p>
          <div className="ac-eq">c(n) = 2·H(n−1) − 2·(n−1)/n</div>
          <p>
            H es el <Term k="numero-armonico">número armónico</Term>, H(i) ≈ ln(i) + 0,5772. Con n = 256 da c ≈ {fmt(C256, 1)}.
          </p>
        </>,
        <>
          <p>
            Con eso, el <Term k="puntaje-de-anomalia">puntaje de anomalía</Term> del artículo:
          </p>
          <div className="ac-eq">s(x) = 2^( −E[h(x)] / c(ψ) )</div>
          <p>
            Si el camino promedio es igual a c, s = 0,5. Si es mucho más corto, s se acerca a 1. Según el artículo: cerca
            de 1 es anomalía; bastante por debajo de 0,5, normal; y si todo da 0,5, no hay nada claramente raro.
          </p>
          <p>
            <span className="ac-try">Probá: arrastrá la manija por el plano</span>
          </p>
        </>,
        <>
          <p>
            El mapa tiene una ventaja: te da un puntaje para compras que todavía no pasaron. Una compra nueva a las 2 de
            la mañana cae en zona coral aunque el modelo nunca haya visto una ahí.
          </p>
          <p>
            <span className="ac-try">Desafío: encontrá un lugar con puntaje mayor a 0,78</span>
          </p>
        </>,
      ]}
      graphic={(st) => <BosqueGraphic step={st} done={done} mark={mark} />}
    />
  );
}

function BosqueGraphic({ step, done, mark }: { step: number; done: boolean; mark: () => void }) {
  const [t, setT] = useStepOverride(step, step === 0 ? 1 : 100);
  const [pr, setPr] = useState<[number, number]>([13, 14]);
  const grid = useMemo(() => mapa(BOSQUE, BOX, NX, NY, t), [t]);
  const sc = puntaje(BOSQUE, pr[0], pr[1], t);
  const eh = caminoMedio(BOSQUE, pr[0], pr[1], t);

  return (
    <Frame
      readout={
        <Readout
          label={step >= 2 ? "Puntaje en la manija" : `Promedio de ${t} ${t === 1 ? "árbol" : "árboles"}`}
          value={step >= 2 ? `s = ${fmt(sc, 3)}` : `E[h] = ${fmt(eh, 1)}`}
          sub={`E[h] = ${fmt(eh, 1)} cortes · c(256) = ${fmt(C256, 1)}`}
        />
      }
      controls={
        <>
          <Range label="Árboles" value={t} min={1} max={100} step={1} onChange={setT} format={(v) => fmt(v, 0)} />
          {step === 3 && <RetoBadge done={done}>puntaje &gt; 0,78</RetoBadge>}
        </>
      }
    >
      <Canvas label="Mapa de calor del puntaje de anomalía sobre el plano de compras, con una manija para medir">
        {(w, h) => {
          const s = makeScale(w, h, XR, YR, MR);
          return (
            <>
              <Calor s={s} grid={grid} nx={NX} ny={NY} box={BOX} />
              <EjesCompras s={s} />
              {COMPRAS.map((p, i) => (
                <circle key={i} cx={s.sx(p.x)} cy={s.sy(p.y)} r={3} fill={CYAN} opacity={0.75} stroke="#fff" strokeWidth={0.6} />
              ))}
              <LeyendaCalor s={s} />
              <Handle
                cx={s.sx(pr[0])}
                cy={s.sy(pr[1])}
                label={`Manija de medición: puntaje ${fmt(sc, 2)}`}
                color={INK}
                pulse={step >= 2}
                onDrag={(x, y) => {
                  const nx = clamp(s.ix(x), XR[0], XR[1]);
                  const ny = clamp(s.iy(y), YR[0], YR[1]);
                  setPr([nx, ny]);
                  if (step === 3 && puntaje(BOSQUE, nx, ny, t) > 0.78) mark();
                }}
              />
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}

/* ═══════════════════════ 5. Cuántas marcar: la contaminación ═══════════════════════ */

const SCORES = COMPRAS.map((p) => puntaje(BOSQUE, p.x, p.y));

function marcar(cont: number) {
  const u = cont < 0 ? 0.5 : umbral(SCORES, cont);
  const m = SCORES.map((s) => s >= u);
  const n = m.filter(Boolean).length;
  const tp = COMPRAS.filter((p, i) => m[i] && p.raro).length;
  return { u, m, n, tp, fa: n - tp };
}
const AUTO = marcar(-1);
const C2 = marcar(0.02);
const C3 = marcar(0.03);

export function EscenaContaminacion() {
  const [done, mark] = useReto("ocho-de-ocho");
  return (
    <Scene
      id="contaminacion"
      eyebrow="Laboratorio"
      title="¿Cuántas marcás?"
      steps={[
        <>
          <p>
            El bosque te devuelve un ranking, no un sí o no. Abajo ves cuántas compras sacaron cada puntaje; las{" "}
            <span className="ac-k">coral</span> superan el <Term k="umbral">umbral</Term> y quedan marcadas.
          </p>
          <p>
            El umbral del artículo es 0,5, y es lo que hace scikit-learn por defecto. Acá marca {AUTO.n} compras: atrapa
            las {AUTO.tp} raras, pero con {AUTO.fa} <Term k="falsa-alarma">falsas alarmas</Term>. Para revisar ocho por
            día, demasiadas.
          </p>
        </>,
        <>
          <p>
            La otra forma es decir qué fracción esperás que sea rara: la <Term k="contaminacion">contaminación</Term>. Con
            3 %, el umbral cae justo donde quedan marcadas 3 de cada 100.
          </p>
          <p>
            <span className="ac-try">Probá: mové «Contaminación»</span>
            <br />
            Con 2 % marca {C2.n} y {C2.tp === C2.n ? "todas son raras" : `${C2.tp} son raras`}. Seguí subiendo y mirá cuándo
            empiezan a colarse las comunes: en el plano aparecen con borde negro.
          </p>
        </>,
        <>
          <p>
            Es el mismo tironeo de siempre entre <Term k="precision">precision</Term> (de lo que marcás, cuánto era raro) y{" "}
            <Term k="recall">recall</Term> (de lo raro, cuánto marcaste).
          </p>
          <p>
            <span className="ac-try">Desafío: atrapá las 8 con 2 falsas alarmas o menos</span>
          </p>
        </>,
        <>
          <p>
            En la vida real no sabés cuáles son las raras, así que no podés afinar mirando el resultado como acá. La
            contaminación termina siendo una decisión de negocio: cuántos casos puede revisar tu equipo por día.
          </p>
          <p>
            Y con <Term k="desbalance">clases desbalanceadas</Term> no midas exactitud: marcar todo como normal acierta{" "}
            {pct(1 - N_RARAS / COMPRAS.length, 1)} y no atrapa ninguna. Con 3 % acá quedan {C3.tp} de {N_RARAS} y {C3.fa} falsas
            alarmas.
          </p>
        </>,
      ]}
      graphic={(st) => <ContGraphic step={st} done={done} mark={mark} />}
    />
  );
}

function ContGraphic({ step, done, mark }: { step: number; done: boolean; mark: () => void }) {
  const [cont, setCont] = useStepOverride(step, step === 0 ? -1 : step === 3 ? 0.03 : 0.02);
  const r = marcar(cont);
  const set = (v: number) => {
    setCont(v);
    const q = marcar(v);
    if (step === 2 && q.tp === N_RARAS && q.fa <= 2) mark();
  };

  return (
    <Frame
      readout={
        <Readout
          label={cont < 0 ? "Umbral 0,5 (como el artículo)" : `Contaminación ${pct(cont, 1)}`}
          value={`${r.tp} de ${N_RARAS} raras`}
          sub={`${r.n} marcadas · ${r.fa} ${r.fa === 1 ? "falsa alarma" : "falsas alarmas"}`}
        />
      }
      controls={
        <>
          <Range label="Contaminación" value={Math.max(0, cont)} min={0} max={0.15} step={0.005} onChange={set} format={(v) => pct(v, 1)} />
          <Btn active={cont < 0} onClick={() => setCont(-1)}>
            Umbral 0,5
          </Btn>
          {step === 2 && <RetoBadge done={done}>8 de 8 con ≤ 2 falsas</RetoBadge>}
        </>
      }
    >
      <Canvas label="Compras marcadas como raras según el umbral, y abajo cuántas compras sacaron cada puntaje">
        {(w, h) => {
          const hH = Math.max(80, Math.min(150, h * 0.3));
          const s = makeScale(w, h - hH, XR, YR, { ...MR, B: 34 });
          const lo = 0.34;
          const hi = 0.84;
          const nb = 25;
          const bins = Array.from({ length: nb }, () => ({ n: 0, raras: 0 }));
          SCORES.forEach((v, i) => {
            const b = clamp(Math.floor(((v - lo) / (hi - lo)) * nb), 0, nb - 1);
            bins[b].n++;
            if (COMPRAS[i].raro) bins[b].raras++;
          });
          const maxN = Math.max(...bins.map((b) => b.n));
          const hx = (v: number) => 52 + ((v - lo) / (hi - lo)) * (w - 66);
          const base = h - 26;
          const top = h - hH + 18;
          const hy = (n: number) => base - Math.sqrt(n / maxN) * (base - top);
          const bw = (w - 66) / nb;
          const ux = hx(clamp(r.u, lo, hi));
          return (
            <>
              <EjesCompras s={s} />
              {COMPRAS.map((p, i) => (
                <circle
                  key={i}
                  cx={s.sx(p.x)}
                  cy={s.sy(p.y)}
                  r={r.m[i] ? 4.6 : 3.2}
                  fill={r.m[i] ? CORAL : CYAN}
                  opacity={r.m[i] ? 1 : 0.55}
                  stroke={r.m[i] && !p.raro ? INK : "none"}
                  strokeWidth={1.4}
                />
              ))}
              {/* histograma */}
              <line x1={8} x2={w - 8} y1={h - hH} y2={h - hH} stroke="var(--border)" />
              {bins.map((b, i) => {
                const x0 = 52 + i * bw;
                const mid = lo + ((i + 0.5) / nb) * (hi - lo);
                const on = mid >= r.u;
                return (
                  <g key={i}>
                    <rect x={x0 + 1} y={hy(b.n)} width={bw - 2} height={base - hy(b.n)} fill={on ? CORAL : CYAN} opacity={on ? 0.9 : 0.45} />
                    {b.raras > 0 && <rect x={x0 + 1} y={hy(b.raras) - 0} width={bw - 2} height={base - hy(b.raras)} fill="none" stroke={INK} strokeWidth={1.2} />}
                  </g>
                );
              })}
              {Number.isFinite(r.u) && <line x1={ux} x2={ux} y1={top - 6} y2={base} stroke={INK} strokeWidth={2} strokeDasharray="4 3" />}
              <text x={52} y={base + 16} fontSize={11} fill="var(--muted)">
                {fmt(lo, 2)}
              </text>
              <text x={w - 14} y={base + 16} fontSize={11} fill="var(--muted)" textAnchor="end">
                {fmt(hi, 2)}
              </text>
              <text x={(52 + w - 14) / 2} y={base + 16} fontSize={11} fill="var(--muted)" textAnchor="middle">
                puntaje s
              </text>
              <text x={10} y={h - hH + 14} fontSize={11} fill="var(--muted)">
                cuántas compras sacan cada puntaje · contorno: raras
              </text>
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}
