"use client";

import { useMemo, useState } from "react";
import { Axes, Btn, Canvas, Frame, Handle, Layer, MR, Range, Readout, RetoBadge, Scene, Term, clamp, fmt, makeScale, useReto, useStepOverride } from "@/app/academy/_kit";
import { predecir } from "../_arboles-comun/arbol";
import { Clip, FronteraGrilla, MapaGrilla, Puntos, linea, pct } from "../_arboles-comun/dibujo";
import { GIM6_NOMBRES } from "../_arboles-comun/datos";
import { COB, COB_B, COB_BOSQUE, NG, curvaArboles, grillaPromedio, importancias, tablaMtry } from "./math";
import { EjesCob, Local, cobScale } from "./escenas-1";

/* ═══════════════════════ 4. Variables al azar ═══════════════════════ */

export function EscenaVariables() {
  return (
    <Scene
      id="variables"
      eyebrow="Ingrediente 2"
      title="Que cada árbol mire otras columnas"
      steps={[
        <>
          <p>
            El bootstrap solo no alcanza cuando una variable manda. Volvé al gimnasio, ahora con seis columnas: visitas, meses,
            edad, distancia, si toma clases grupales y el número de socio (datos ilustrativos).
          </p>
          <p>
            Las visitas son, de lejos, lo que más separa. Con todas las columnas disponibles, los 40 árboles arrancan con la
            misma pregunta: las barras muestran con qué variable pregunta la{" "}
            <Term k="raiz">raíz</Term> de cada uno. Es la multitud que escuchó el mismo rumor.
          </p>
        </>,
        <>
          <p>
            La segunda idea de Breiman: en cada corte, el árbol sólo puede elegir entre unas pocas columnas sorteadas. Es el{" "}
            <Term k="hiperparametro">hiperparámetro</Term> <Term k="max-features">max_features</Term>.
          </p>
          <p>
            <span className="ac-try">Probá: bajá max_features</span>
            <br />
            Mirá cómo las raíces se reparten entre todas las variables.
          </p>
        </>,
        <>
          <p>
            Abajo, el precio de cada opción. Con una sola columna por corte, cada árbol es flojo (línea gris) pero se parece
            poco a los demás (coral). Con las seis, cada árbol es mejor pero todos son casi iguales.
          </p>
          <p>
            El bosque (negro) rinde más en el medio. Por eso scikit-learn usa por defecto, para clasificar, la raíz cuadrada
            de la cantidad de columnas: con 6, unas 2.
          </p>
        </>,
        <>
          <p>Es la fórmula de la multitud, con árboles en lugar de personas:</p>
          <div className="ac-eq">error² del bosque ≈ ρ·σ² + (1 − ρ)·σ²/B</div>
          <p>
            Sortear filas (bootstrap) y sortear columnas (max_features) baja ρ, el parecido entre árboles. Sumar árboles baja
            el segundo término. Lo que queda es el piso.
          </p>
        </>,
      ]}
      graphic={(step) => <VariablesGraphic step={step} />}
    />
  );
}

function VariablesGraphic({ step }: { step: number }) {
  const [mtry, setMtry] = useStepOverride(step, step === 0 ? 6 : step === 1 ? 6 : 2);
  const tabla = useMemo(() => tablaMtry(), []);
  const fila = tabla[mtry - 1];
  const curveOn = step >= 2;
  return (
    <Frame
      readout={
        <Readout
          label={`max_features = ${mtry} de 6`}
          value={`parecido ${fmt(fila.corr, 2)}`}
          sub={`bosque ${pct(fila.acc)} · un árbol ${pct(fila.uno)} (en 600 socios nuevos)`}
        />
      }
      controls={step >= 1 ? <Range label="max_features" value={mtry} min={1} max={6} step={1} onChange={setMtry} format={(v) => fmt(v, 0)} /> : undefined}
    >
      <Canvas label="Variable con la que arranca cada árbol y rendimiento según max_features">
        {(w, h) => {
          const compact = h < 520;
          const barsOn = !(compact && curveOn);
          const split = curveOn ? (compact ? 0.22 : 0.55) : 1;
          const top = { T: 116, B: h * (1 - split) + (curveOn ? 18 : 30) };
          const rowH = (h - top.T - top.B) / 6;
          const L = 96;
          const bs = makeScale(w, h, [0, 40], [0, 1], { L, R: 40, T: top.T, B: top.B });
          const cs = makeScale(w, h, [0.7, 6.3], [0.2, 0.9], { L: 52, R: 16, T: h * split + 22, B: 36 });
          return (
            <>
              {barsOn && (
                <text x={L} y={top.T - 12} fontSize={11.5} fill="var(--muted)">
                  Árboles que arrancan con cada variable (de 40)
                </text>
              )}
              {barsOn && GIM6_NOMBRES.map((nm, j) => {
                const y = top.T + j * rowH;
                const v = fila.raices[j];
                const bh = Math.min(22, rowH * 0.62);
                return (
                  <g key={nm}>
                    <text x={L - 8} y={y + rowH / 2 + 4} textAnchor="end" fontSize={12} fill="var(--fg)">
                      {nm}
                    </text>
                    <rect x={L} y={y + (rowH - bh) / 2} width={Math.max(0, bs.sx(v) - L)} height={bh} rx={3} fill={j === 0 ? "var(--cyan)" : "#9aa0a8"} style={{ transition: "width .4s" }} />
                    <text x={bs.sx(v) + 5} y={y + rowH / 2 + 4} fontSize={11.5} fontWeight={600} fill="var(--fg)">
                      {v}
                    </text>
                  </g>
                );
              })}
              <Layer on={curveOn}>
                <Axes s={cs} xt={[1, 2, 3, 4, 5, 6]} yt={[0.2, 0.5, 0.8]} yf={(v) => fmt(v, 1)} xl="max_features" />
                <path d={linea(tabla.map((r) => [r.mtry, r.acc]), cs)} fill="none" stroke="#0a0a0a" strokeWidth={2.6} />
                <path d={linea(tabla.map((r) => [r.mtry, r.uno]), cs)} fill="none" stroke="#9aa0a8" strokeWidth={2.2} />
                <path d={linea(tabla.map((r) => [r.mtry, r.corr]), cs)} fill="none" stroke="var(--coral)" strokeWidth={2.2} />
                <line x1={cs.sx(mtry)} x2={cs.sx(mtry)} y1={cs.T} y2={h - cs.B} stroke="#0a0a0a" strokeDasharray="4 3" />
                <text x={cs.sx(6.25)} y={cs.sy(tabla[5].acc) - 7} textAnchor="end" fontSize={11} fontWeight={600} fill="#0a0a0a">
                  bosque
                </text>
                <text x={cs.sx(6.25)} y={cs.sy(tabla[5].uno) + 15} textAnchor="end" fontSize={11} fill="#6b7178">
                  un árbol
                </text>
                <text x={cs.sx(6.25)} y={cs.sy(tabla[5].corr) + 15} textAnchor="end" fontSize={11} fontWeight={600} fill="var(--coral)">
                  parecido entre árboles
                </text>
              </Layer>
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}

/* ═══════════════════════ 5. El bosque vota ═══════════════════════ */

export function EscenaVotacion() {
  return (
    <Scene
      id="votacion"
      eyebrow="El laboratorio"
      title="Cien árboles votan cada dirección"
      steps={[
        <>
          <p>De vuelta en el local. Con un solo árbol del bosque, la zona es un rompecabezas de rectángulos.</p>
          <p>
            <span className="ac-try">Probá: sumá árboles</span>
            <br />
            Cada árbol nuevo es uno de los 100 que ya entrenaste con su bolsa y sus columnas sorteadas.
          </p>
        </>,
        <>
          <p>
            Con 10 árboles las esquinas se redondean. Cada celda del mapa muestra el promedio de lo que dicen los árboles: más
            intenso el color, más acuerdo.
          </p>
          <p>
            scikit-learn promedia las probabilidades de cada árbol en lugar de contar votos. En la práctica dan casi lo mismo.
          </p>
        </>,
        <>
          <p>
            Abajo, el acierto en 1.000 pedidos nuevos (el{" "}
            <Term k="train-test">conjunto de test</Term>) según cuántos árboles votan. Sube rápido y después se aplana.
          </p>
          <p>
            Fijate que no vuelve a bajar: sumar árboles no produce <Term k="sobreajuste">sobreajuste</Term>, sólo cuesta más
            tiempo. Por eso <code className="font-mono text-[0.9em]">n_estimators</code> se elige «suficientemente grande», no
            con lupa.
          </p>
        </>,
        <>
          <p>
            <span className="ac-try">Probá: arrastrá la dirección nueva</span>
            <br />
            Arriba ves cuántos de los 100 árboles dicen «llega a tiempo». Cerca del borde de la zona el bosque duda: esa duda
            es información útil, por ejemplo para prometer 40 minutos en lugar de 30.
          </p>
          <p>
            <span className="ac-try">Desafío: encontrá una dirección donde el bosque quede empatado (entre 45 y 55 votos)</span>
          </p>
        </>,
      ]}
      graphic={(step) => <VotacionGraphic step={step} />}
    />
  );
}

function VotacionGraphic({ step }: { step: number }) {
  const [k, setK] = useStepOverride(step, [1, 10, 100, 100][step] ?? 100);
  const [pt, setPt] = useState<[number, number]>([2.2, 1.2]);
  const g = useMemo(() => grillaPromedio(k), [k]);
  const curva = useMemo(() => (step >= 2 ? curvaArboles() : []), [step]);
  const votos = COB_BOSQUE.arboles.filter((t) => predecir(t, pt) >= 0.5).length;
  const [done, mark] = useReto("empate");
  const vote = step === 3;
  const readout = vote ? (
    <Readout label="Dirección nueva" value={`${votos} de 100 votan «a tiempo»`} sub={votos >= 45 && votos <= 55 ? "el bosque está dividido" : votos > 55 ? "el bosque confía en que llega" : "el bosque cree que llega tarde"} />
  ) : (
    <Readout label={`${k} árbol${k > 1 ? "es" : ""} votando`} value={curva.length ? `${pct(curva[k - 1].acc)} de aciertos` : "zona promedio"} sub={curva.length ? "en 1.000 pedidos nuevos" : "color: promedio de lo que dicen"} />
  );
  return (
    <Frame
      readout={readout}
      controls={
        <>
          <Range label="Árboles" value={k} min={1} max={100} step={1} onChange={setK} format={(v) => fmt(v, 0)} />
          {vote && <RetoBadge done={done || (votos >= 45 && votos <= 55)}>empate</RetoBadge>}
        </>
      }
    >
      <Canvas label="Zona de entrega que vota el bosque según cuántos árboles participan">
        {(w, h) => {
          const curveOn = step === 2;
          const s = cobScale(w, h, { ...MR, B: curveOn ? h * 0.36 + 26 : MR.B });
          const cs = makeScale(w, h, [1, 100], [0.8, 0.92], { L: 52, R: 16, T: h * 0.64 + 12, B: 34 });
          return (
            <>
              <Clip id="rf-vot" s={s} />
              <EjesCob s={s} labels={!curveOn} />
              <g clipPath="url(#rf-vot)">
                <MapaGrilla v={g} nx={NG} ny={NG} s={s} b={COB_B} />
                <FronteraGrilla v={g} nx={NG} ny={NG} s={s} b={COB_B} color="#0a0a0a" ancho={2.2} />
                <Puntos ds={COB} s={s} r={3.6} opacidad={vote ? 0.45 : 0.9} />
              </g>
              <Local s={s} />
              <Layer on={curveOn}>
                <Axes s={cs} xt={[1, 25, 50, 75, 100]} yt={[0.8, 0.86, 0.92]} yf={(v) => pct(v)} xl="Árboles en el bosque" yl="Aciertos" />
                {curva.length > 0 && (
                  <>
                    <path d={linea(curva.map((c) => [c.k, clamp(c.acc, 0.8, 0.92)]), cs)} fill="none" stroke="var(--cyan)" strokeWidth={2.4} />
                    <circle cx={cs.sx(k)} cy={cs.sy(clamp(curva[k - 1].acc, 0.8, 0.92))} r={5} fill="#0a0a0a" />
                  </>
                )}
              </Layer>
              <Layer on={vote} interactive>
                <Handle
                  cx={s.sx(pt[0])}
                  cy={s.sy(pt[1])}
                  pulse
                  color="#0a0a0a"
                  fill="#facc15"
                  r={9}
                  label={`Dirección nueva: ${votos} votos a favor`}
                  onDrag={(px, py) => {
                    const np: [number, number] = [clamp(s.ix(px), -3.9, 3.9), clamp(s.iy(py), -3.9, 3.9)];
                    setPt(np);
                    const v = COB_BOSQUE.arboles.filter((t) => predecir(t, np) >= 0.5).length;
                    if (v >= 45 && v <= 55) mark();
                  }}
                />
              </Layer>
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}

/* ═══════════════════════ 6. Qué variables importan ═══════════════════════ */

export function EscenaImportancia() {
  return (
    <Scene
      id="importancia"
      eyebrow="Abrir la caja"
      title="Qué columnas usó el bosque"
      steps={[
        <>
          <p>
            Cien árboles no se leen como reglas. Lo que sí se puede preguntar es qué columnas usaron más. La forma clásica es
            la <Term k="importancia-mdi">importancia por caída de impureza</Term>: cuánto bajó el <Term k="gini">Gini</Term> con cada variable, sumado en
            todos los cortes de todos los árboles.
          </p>
          <p>Las visitas ganan por lejos, como esperabas. Es el gimnasio de seis columnas, con max_features = 2.</p>
        </>,
        <>
          <p>
            Ahora mirá el <strong>número de socio</strong>. Es un identificador: no tiene nada que ver con renovar. Y sin
            embargo aparece con más importancia que los meses o la edad.
          </p>
          <p>
            La trampa: una columna con muchos valores distintos ofrece muchísimos cortes posibles, y alguno siempre separa un
            poco de ruido por casualidad. Esta medida se calcula con los datos de entrenamiento y premia eso.
          </p>
        </>,
        <>
          <p>
            La alternativa es la <Term k="importancia-permutacion">importancia por permutación</Term>: en los datos de test,
            mezclás al azar una columna y medís cuánto empeora el bosque. Si no empeora, la columna no servía.
          </p>
          <p>
            <span className="ac-try">Probá: cambiá entre las dos medidas</span>
            <br />
            Con permutación, el número de socio cae casi a cero, junto con la edad y la distancia.
          </p>
        </>,
        <>
          <p>
            <strong>«Entonces las visitas causan la renovación.»</strong> No necesariamente: la importancia dice qué usa el
            modelo para predecir, no qué pasaría si cambiaras esa variable.
          </p>
          <p>
            <strong>«¿Y si dos columnas dicen lo mismo?»</strong> Se reparten la importancia entre las dos, y cada una parece
            menos importante de lo que es. Antes de concluir algo, mirá si tus columnas están correlacionadas.
          </p>
        </>,
      ]}
      graphic={(step) => <ImportanciaGraphic step={step} />}
    />
  );
}

function ImportanciaGraphic({ step }: { step: number }) {
  const [perm, setPerm] = useStepOverride(step, step >= 2);
  const imp = useMemo(() => importancias(), []);
  const vals = perm ? imp.perm : imp.mdi;
  const max = Math.max(...vals, 1e-9);
  return (
    <Frame
      readout={
        <Readout
          label={perm ? "Importancia por permutación (en test)" : "Importancia por caída de impureza (MDI)"}
          value={perm ? `n.º de socio: ${fmt(100 * imp.perm[5], 1)} pts` : `n.º de socio: ${pct(imp.mdi[5])}`}
          sub={perm ? `cuántos puntos de acierto se pierden al mezclar · base ${pct(imp.base)}` : "proporción del total de impureza que bajó"}
        />
      }
      controls={
        step >= 2 ? (
          <>
            <Btn active={!perm} onClick={() => setPerm(false)}>
              Caída de impureza
            </Btn>
            <Btn active={perm} onClick={() => setPerm(true)}>
              Permutación
            </Btn>
          </>
        ) : undefined
      }
    >
      <Canvas label="Importancia de cada variable según el bosque">
        {(w, h) => {
          const L = 104;
          const T = 96;
          const B = 30;
          const rowH = (h - T - B) / 6;
          const sx = (v: number) => L + (v / max) * (w - L - 70);
          return (
            <>
              {GIM6_NOMBRES.map((nm, j) => {
                const y = T + j * rowH;
                const bh = Math.min(26, rowH * 0.6);
                const trap = j === 5 && step >= 1;
                return (
                  <g key={nm}>
                    <text x={L - 8} y={y + rowH / 2 + 4} textAnchor="end" fontSize={12.5} fontWeight={trap ? 700 : 400} fill={trap ? "var(--coral)" : "var(--fg)"}>
                      {nm}
                    </text>
                    <rect x={L} y={y + (rowH - bh) / 2} width={Math.max(1, sx(vals[j]) - L)} height={bh} rx={3} fill={trap ? "var(--coral)" : j === 0 ? "var(--cyan)" : "#9aa0a8"} style={{ transition: "width .5s" }} />
                    <text x={sx(vals[j]) + 6} y={y + rowH / 2 + 4} fontSize={11.5} fontWeight={600} fill="var(--fg)">
                      {perm ? fmt(100 * vals[j], 1) : pct(vals[j])}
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
