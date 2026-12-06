"use client";

import { useEffect, useMemo, useState } from "react";
import { Btn, Canvas, Frame, Handle, Layer, Readout, RetoBadge, Scene, Term, clamp, fmt, useReto, useStepOverride, useStepReset } from "@/app/academy/_kit";
import { Dendrograma, altPx, pxAlt, type Caja } from "./dibujo";
import { ENLACES, NOMBRE_ENLACE, aglomerar, ari, etiquetas, ordenHojas, unionesBajo, type Enlace } from "./math";
import { CLASES, ZOO, ZOO_NOMBRES, ZOO_X, ZOO_Y } from "./zoo";

/* ═══════════════════════ 7. Caso real: el zoológico ═══════════════════════ */

const N = ZOO.length;
/** Un color por clase real. */
const COLOR_CLASE = ["#0891b2", "#f0521f", "#7c3aed", "#059669", "#d97706", "#db2777", "#475569"];
const ARBOLES = Object.fromEntries(
  ENLACES.map((e) => {
    const u = aglomerar(ZOO_X, e);
    return [e, { u, ...ordenHojas(u, N) }];
  }),
) as Record<Enlace, { u: ReturnType<typeof aglomerar>; orden: number[]; x: number[] }>;

/** Altura de corte que deja k grupos (a mitad de camino entre dos uniones). */
function corteParaK(e: Enlace, k: number) {
  const u = ARBOLES[e].u;
  const lo = u[N - k - 1]?.h ?? 0;
  const hi = u[N - k]?.h ?? lo + 0.5;
  return (lo + hi) / 2;
}

/**
 * Resultados con los 101 animales, calculados con scikit-learn 1.8 (AgglomerativeClustering, patas / 8,
 * distancia euclídea) y el índice de Rand ajustado contra las 7 clases.
 */
const SK = { promedio7: 0.95, ward7: 0.683, simple4: 0.237, simple7: 0.935 };

function Leyenda() {
  return (
    <>
      {CLASES.map((c, i) => (
        <span key={c}>
          <span style={{ color: COLOR_CLASE[i], fontWeight: 600 }}>{c}</span>
          {i < CLASES.length - 1 ? ", " : ""}
        </span>
      ))}
    </>
  );
}

export function EscenaZoo() {
  return (
    <Scene
      id="jer-zoo"
      eyebrow="Caso real"
      title="¿Redescubre las clases del zoológico?"
      tall
      graphic={(step) => <ZooGraphic step={step} />}
      steps={[
        <>
          <p>
            El dataset Zoo de la UCI: 101 animales descritos con 16 rasgos (pelo, plumas, pone huevos, da leche, vuela,
            cantidad de patas…), donado por Richard Forsyth en 1990. Cada animal trae su clase: <Leyenda />.
          </p>
          <p>
            Acá van 22 de esos animales con sus valores reales. Las clases no entran al algoritmo: sólo las usamos después
            para ver si el árbol las redescubre. Los rasgos son de sí o no, así que la{" "}
            <Term k="variable-binaria">variable binaria</Term> pesa 1 y las patas se dividen por 8.
          </p>
        </>,
        <>
          <p>
            Este es el árbol con Ward. El nombre de cada animal tiene el color de su clase real y cada franja gris es un
            grupo del corte.
          </p>
          <p>
            <span className="ac-try">Probá: arrastrá la línea de corte</span>
            <br />
            Si el árbol acertara del todo, cada franja tendría nombres de un solo color.
          </p>
        </>,
        <>
          <p>
            Para medir el parecido entre los grupos del árbol y las clases reales usamos el{" "}
            <Term k="ari">índice de Rand ajustado</Term> (ARI, por <em>adjusted Rand index</em>): 1 si coinciden
            perfecto, cerca de 0 si es lo que darías al azar.
          </p>
          <p>
            <span className="ac-try">Probá: cambiá el enlace y mové el corte</span>
            <br />
            Desafío: llegá a un ARI de 0,8 o más.
          </p>
        </>,
        <>
          <p>
            Con los 101 animales y 7 grupos, scikit-learn da un ARI de {fmt(SK.promedio7, 2)} con enlace promedio y de{" "}
            {fmt(SK.ward7, 2)} con Ward. El enlace simple con 4 grupos se hunde a {fmt(SK.simple4, 2)}: deja 82 de los 101
            animales en un mismo grupo por efecto cadena, pero con 7 grupos sube a {fmt(SK.simple7, 2)}.
          </p>
          <p>
            Ningún enlace gana siempre, y el corte importa tanto como el enlace. Si tenés aunque sea unas pocas etiquetas,
            usalas para elegir; si no, mostrale los grupos a alguien que conozca el tema.
          </p>
        </>,
      ]}
    />
  );
}

function ZooGraphic({ step }: { step: number }) {
  const [enl, setEnl] = useStepOverride<Enlace>(step, "ward");
  const [c, setC] = useState(() => corteParaK("ward", 7));
  const [done, mark] = useReto("zoo-ari");
  const [toco, setToco] = useState(false);
  useStepReset(step, () => setC(corteParaK(enl, 7)));
  const { u, orden, x } = ARBOLES[enl];
  const hmax = u[N - 2].h * 1.04;
  const k = N - unionesBajo(u, c);
  const labs = useMemo(() => etiquetas(u, N, N - k, orden), [u, k, orden]);
  const valor = ari(labs, ZOO_Y);
  useEffect(() => {
    if (toco && valor >= 0.8 && !done) mark();
  }, [toco, valor, done, mark]);
  const cambiar = (e: Enlace) => {
    setToco(true);
    setEnl(e);
    setC(corteParaK(e, k));
  };

  return (
    <Frame
      readout={
        step === 0 ? (
          <Readout label="Dataset Zoo (UCI)" value="22 de 101 animales" sub="16 rasgos · 7 clases" />
        ) : (
          <Readout label={`${NOMBRE_ENLACE[enl]} · ${k} grupos`} value={`ARI ${fmt(valor, 2)}`} sub="1 = las clases reales" />
        )
      }
      controls={
        step >= 2 ? (
          <>
            {ENLACES.map((e) => (
              <Btn key={e} active={enl === e} onClick={() => cambiar(e)}>
                {NOMBRE_ENLACE[e]}
              </Btn>
            ))}
            <RetoBadge done={done}>ARI ≥ 0,8</RetoBadge>
          </>
        ) : undefined
      }
    >
      <Canvas label="Dendrograma de 22 animales del dataset Zoo, con el nombre de cada uno en el color de su clase real">
        {(w, h) => {
          const lw = 118;
          const caja: Caja = { x: lw + 10, y: 82, w: Math.max(60, w - lw - 34), h: Math.max(80, h - 82 - 36) };
          const paso = caja.h / (N - 1);
          const xc = altPx(caja, c, hmax, "h");
          const yb = caja.y + caja.h + 16;
          // franjas de grupo
          const franjas: { g: number; a: number; b: number }[] = [];
          orden.forEach((leaf, pos) => {
            const g = labs[leaf];
            const f = franjas[franjas.length - 1];
            if (f && f.g === g) f.b = pos;
            else franjas.push({ g, a: pos, b: pos });
          });
          return (
            <>
              <Layer on={step >= 1}>
                {franjas.map((f, i) => (
                  <rect key={i} x={4} y={caja.y + (f.a - 0.5) * paso} width={xc - 4} height={(f.b - f.a + 1) * paso} fill={i % 2 ? "rgba(10,10,15,.07)" : "rgba(10,10,15,.025)"} />
                ))}
              </Layer>
              {orden.map((leaf, pos) => (
                <g key={leaf}>
                  <circle cx={caja.x - 2} cy={caja.y + pos * paso} r={3.5} fill={COLOR_CLASE[ZOO_Y[leaf]]} />
                  <text x={caja.x - 10} y={caja.y + pos * paso + 4} textAnchor="end" fontSize={11.5} fontWeight={600} fill={COLOR_CLASE[ZOO_Y[leaf]]}>
                    {ZOO_NOMBRES[leaf]}
                  </text>
                </g>
              ))}
              <Dendrograma u={u} n={N} x={x} labs={new Array(N).fill(6)} color={step >= 1 ? N - k : 0} caja={caja} hmax={hmax} orient="h" grosor={1.8} />
              <Layer on={step >= 1} interactive={step >= 1}>
                <line x1={xc} x2={xc} y1={caja.y - 10} y2={yb} stroke="#0a0a0a" strokeWidth={2} strokeDasharray="6 4" />
                <Handle
                  cx={xc}
                  cy={yb}
                  color="#0a0a0a"
                  pulse={step === 1}
                  label="Línea de corte"
                  onDrag={(px) => {
                    setToco(true);
                    setC(clamp(pxAlt(caja, px, hmax, "h"), 0.05, hmax * 0.995));
                  }}
                />
              </Layer>
              <text x={w - 10} y={h - 8} textAnchor="end" fontSize={11} fill="var(--muted)">
                fuente: UCI Zoo · 22 animales
              </text>
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}
