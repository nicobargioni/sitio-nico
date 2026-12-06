"use client";

import { Axes, Btn, Canvas, Frame, Layer, MR, Range, Readout, Scene, Term, fmt, makeScale, useStepOverride } from "@/app/academy/_kit";
import { predBoost } from "../_arboles-comun/arbol";
import { Clip, linea } from "../_arboles-comun/dibujo";
import { B_DEPTOS, CALIFORNIA, CAL_CURVAS, DEPTOS, DEPTOS_T, R_DEPTOS } from "./math";

/* ═══════════════════════ 7. Dónde falla ═══════════════════════ */

const mseDe = (f: (x: number) => number) => DEPTOS_T.reduce((a, d) => a + (d.c - f(d.f[0])) ** 2, 0) / DEPTOS_T.length;

export function EscenaLimites() {
  return (
    <Scene
      id="limites"
      eyebrow="Las letras chicas"
      title="Cuándo una recta le gana"
      steps={[
        <>
          <p>
            Treinta departamentos (ilustrativos): metros cuadrados y precio. La relación de fondo es una recta con ruido. La
            línea <span className="ac-c">cian</span> es una regresión lineal; la negra, un boosting de 100 árboles.
          </p>
          <p>
            <span className="ac-try">Probá: mové la cantidad de árboles</span>
            <br />
            El boosting arma una escalera que nunca termina de ser recta, y con pocos datos persigue el ruido. En 400
            departamentos nuevos, la recta se equivoca menos.
          </p>
        </>,
        <>
          <p>
            Ahora pedile un departamento de 170 m², más grande que cualquiera de los datos. La recta sigue subiendo; el
            boosting se queda plano en el último escalón.
          </p>
          <p>
            Es la misma limitación del árbol y del bosque: todo lo que sale de una suma de árboles es una suma de escalones
            aprendidos dentro del rango de los datos. No puede <Term k="extrapolar">extrapolar</Term>.
          </p>
        </>,
        <>
          <p>
            <strong>«¿Por qué no lo uso siempre?»</strong> Porque con pocos datos o relaciones simples, un modelo lineal gana y
            se explica solo. Probalo primero como <Term k="baseline">baseline</Term>.
          </p>
          <p>
            <strong>«¿Es lento?»</strong> Los árboles van en fila, así que no se paralelizan entre sí como en el bosque.
            XGBoost y LightGBM aceleran el armado de cada árbol agrupando los valores en un{" "}
            <Term k="histograma">histograma</Term>.
          </p>
          <p>
            <strong>«¿Se sobreajusta?»</strong> Sí, si sumás árboles de más o la tasa es alta. La parada temprana es
            obligatoria, no opcional.
          </p>
        </>,
      ]}
      graphic={(step) => <LimitesGraphic step={step} />}
    />
  );
}

function LimitesGraphic({ step }: { step: number }) {
  const [m, setM] = useStepOverride(step, 100);
  const dom: [number, number] = step >= 1 ? [25, 185] : [25, 125];
  const fb = (x: number) => predBoost(B_DEPTOS, [x], m);
  const fr = (x: number) => R_DEPTOS.w * x + R_DEPTOS.b;
  const curve = (f: (x: number) => number) => {
    const pts: [number, number][] = [];
    for (let k = 0; k <= 400; k++) {
      const x = dom[0] + ((dom[1] - dom[0]) * k) / 400;
      pts.push([x, f(x)]);
    }
    return pts;
  };
  return (
    <Frame
      readout={
        step === 1 ? (
          <Readout label="Precio para 170 m²" value={`recta ${fmt(fr(170), 0)} · boosting ${fmt(fb(170), 0)}`} sub="miles de dólares" />
        ) : (
          <Readout label="Error en 400 departamentos nuevos (MSE)" value={`recta ${fmt(mseDe(fr), 0)} · boosting ${fmt(mseDe(fb), 0)}`} sub={`boosting con ${m} árboles, tasa 0,1`} />
        )
      }
      controls={<Range label="Árboles" value={m} min={1} max={100} step={1} onChange={setM} format={(v) => fmt(v, 0)} />}
    >
      <Canvas label="Precio de departamentos según metros cuadrados, con una recta y un boosting">
        {(w, h) => {
          const s = makeScale(w, h, dom, [50, 400], MR);
          return (
            <>
              <Clip id="gb-lim" s={s} />
              <Axes s={s} xt={step >= 1 ? [40, 80, 120, 160] : [30, 60, 90, 120]} yt={[100, 200, 300, 400]} xl="Metros cuadrados" yl="Precio (miles de USD)" />
              <g clipPath="url(#gb-lim)">
                <Layer on={step >= 1}>
                  <rect x={s.sx(120)} y={s.T} width={Math.max(0, s.sx(dom[1]) - s.sx(120))} height={h - s.T - s.B} fill="rgba(240,82,31,.07)" />
                  <text x={(s.sx(120) + s.sx(dom[1])) / 2} y={s.T + 16} textAnchor="middle" fontSize={11.5} fontWeight={600} fill="var(--coral)">
                    sin datos
                  </text>
                  <line x1={s.sx(170)} x2={s.sx(170)} y1={s.T + 24} y2={h - s.B} stroke="var(--coral)" strokeDasharray="5 4" />
                </Layer>
                <path d={linea(curve(fr), s)} fill="none" stroke="var(--cyan)" strokeWidth={2.6} />
                <path d={linea(curve(fb), s)} fill="none" stroke="#0a0a0a" strokeWidth={2.4} />
                {DEPTOS.map((d, i) => (
                  <circle key={i} cx={s.sx(d.f[0])} cy={s.sy(d.c)} r={4.5} fill="#0a0a0a" stroke="#fff" strokeWidth={1.3} />
                ))}
              </g>
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}

/* ═══════════════════════ 8. Caso real: casas de California ═══════════════════════ */

export function EscenaCasoReal() {
  return (
    <Scene
      id="caso-real"
      eyebrow="Un caso real"
      title="20.640 barrios de California"
      steps={[
        <>
          <p>
            El dataset <em>California Housing</em> es público y viene con scikit-learn: 20.640 zonas del censo de Estados Unidos
            de 1990, cada una con 8 columnas (ingreso medio, antigüedad de las casas, habitaciones, población, latitud,
            longitud y otras dos). Hay que predecir el valor mediano de las viviendas de cada zona.
          </p>
          <p>
            Lo entrené con cinco modelos sobre el mismo reparto (80 % entrenamiento, 20 % test), con scikit-learn y XGBoost.{" "}
            <span className="ac-try">Probá: cambiá la medida</span>
          </p>
        </>,
        <>
          <p>
            La regresión lineal explica el 58 % de la variación (<Term k="r2">R²</Term> de 0,576) y se equivoca por 53 mil
            dólares en promedio. XGBoost llega a 0,847 y baja el error a 29 mil.
          </p>
          <p>
            El bosque queda cerca, con 0,807. Es el patrón típico en <Term k="datos-tabulares">datos tabulares</Term>: los
            ensambles de árboles arriba, y el boosting un paso adelante del bosque.
          </p>
        </>,
        <>
          <p>
            La misma lección del laboratorio, con datos reales. Con tasa 1,0 el boosting sube rápido, toca su mejor R² de test
            cerca de los 150 árboles y después empeora, mientras el de entrenamiento sigue subiendo.
          </p>
          <p>
            <span className="ac-try">Probá: cambiá la tasa y mové los árboles</span>
            <br />
            Con tasa 0,1 avanza más lento, pero a los 400 árboles ya está más arriba (0,815) y todavía mejora.
          </p>
        </>,
        <>
          <p>
            Un detalle que no muestra ningún R²: en este dataset los valores están cortados en 500 mil dólares. Ningún árbol
            puede predecir más que eso, porque nunca lo vio. Si tus datos tienen un techo artificial, mirá esos casos aparte.
          </p>
          <p>
            Por resultados como estos, en competencias y en la industria, el boosting de árboles (XGBoost, LightGBM, CatBoost)
            es hoy el primer modelo serio que se prueba con una tabla.
          </p>
        </>,
      ]}
      graphic={(step) => <CasoGraphic step={step} />}
    />
  );
}

function CasoGraphic({ step }: { step: number }) {
  const [mae, setMae] = useStepOverride(step, false);
  const [rapida, setRapida] = useStepOverride(step, true);
  const [m, setM] = useStepOverride(step, 150);
  if (step === 2) {
    const c = CAL_CURVAS[rapida ? "rapida" : "lenta"];
    const at = (k: number) => {
      let i = 0;
      while (i < c.length - 1 && c[i + 1][0] <= k) i++;
      if (i === c.length - 1 || c[i][0] === k) return c[i];
      const [a, b] = [c[i], c[i + 1]];
      const t = (k - a[0]) / (b[0] - a[0]);
      return [k, a[1] + t * (b[1] - a[1]), a[2] + t * (b[2] - a[2])] as [number, number, number];
    };
    const p = at(m);
    const best = c.reduce((a, r) => (r[2] > a[2] ? r : a));
    return (
      <Frame
        readout={<Readout label={`Tasa ${rapida ? "1,0" : "0,1"} · ${m} árboles (aprox.)`} value={`R² test ${fmt(p[2], 3)}`} sub={`train ${fmt(p[1], 3)} · mejor test ${fmt(best[2], 3)} con ${best[0]}`} />}
        controls={
          <>
            <Btn active={rapida} onClick={() => setRapida(true)}>
              Tasa 1,0
            </Btn>
            <Btn active={!rapida} onClick={() => setRapida(false)}>
              Tasa 0,1
            </Btn>
            <Range label="Árboles" value={m} min={1} max={400} step={1} onChange={setM} format={(v) => fmt(v, 0)} />
          </>
        }
      >
        <Canvas label="R² de entrenamiento y test según la cantidad de árboles en California Housing">
          {(w, h) => {
            const s = makeScale(w, h, [0, 400], [0.4, 1], MR);
            return (
              <>
                <Axes s={s} xt={[0, 100, 200, 300, 400]} yt={[0.4, 0.6, 0.8, 1]} yf={(v) => fmt(v, 1)} xl="Árboles" yl="R²" />
                {(["lenta", "rapida"] as const).map((k) => {
                  const on = (k === "rapida") === rapida;
                  const cc = CAL_CURVAS[k].filter((r) => r[1] >= 0.4);
                  return (
                    <g key={k} opacity={on ? 1 : 0.25}>
                      <path d={linea(cc.map((r) => [r[0], r[1]]), s)} fill="none" stroke="#9aa0a8" strokeWidth={2} />
                      <path d={linea(CAL_CURVAS[k].filter((r) => r[2] >= 0.4).map((r) => [r[0], r[2]]), s)} fill="none" stroke="var(--cyan)" strokeWidth={2.6} />
                    </g>
                  );
                })}
                <circle cx={s.sx(best[0])} cy={s.sy(best[2])} r={6} fill="none" stroke="var(--coral)" strokeWidth={2} />
                <line x1={s.sx(m)} x2={s.sx(m)} y1={s.T} y2={h - s.B} stroke="#0a0a0a" strokeDasharray="4 3" />
                <circle cx={s.sx(m)} cy={s.sy(p[2])} r={4.5} fill="#0a0a0a" />
                <text x={s.sx(395)} y={s.sy(c[c.length - 1][1]) - 7} textAnchor="end" fontSize={11} fill="#6b7178">
                  entrenamiento
                </text>
                <text x={s.sx(395)} y={s.sy(c[c.length - 1][2]) + 16} textAnchor="end" fontSize={11} fontWeight={600} fill="var(--cyan)">
                  test
                </text>
              </>
            );
          }}
        </Canvas>
      </Frame>
    );
  }
  const vals = CALIFORNIA.map((r) => (mae ? r.mae : r.r2));
  const max = mae ? 60000 : 1;
  return (
    <Frame
      readout={
        step === 3 ? (
          <Readout label="Valor máximo en los datos" value="500 mil USD" sub="tope del dataset: ningún modelo predice más" />
        ) : (
          <Readout label={mae ? "Error absoluto medio en test" : "R² en test (1 = perfecto)"} value={mae ? "53 mil → 29 mil USD" : "0,576 → 0,847"} sub="de la regresión lineal a XGBoost · calculado con scikit-learn" />
        )
      }
      controls={
        <>
          <Btn active={!mae} onClick={() => setMae(false)}>
            R²
          </Btn>
          <Btn active={mae} onClick={() => setMae(true)}>
            Error en dólares
          </Btn>
        </>
      }
    >
      <Canvas label="Resultados de cinco modelos en California Housing">
        {(w, h) => {
          const L = 16;
          const T = 96;
          const B = 24;
          const rowH = (h - T - B) / CALIFORNIA.length;
          const sx = (v: number) => L + (v / max) * (w - L - 76);
          return (
            <>
              {CALIFORNIA.map((r, i) => {
                const y = T + i * rowH;
                const bh = Math.min(26, rowH * 0.42);
                const boostRow = i >= 3;
                return (
                  <g key={r.t}>
                    <text x={L} y={y + rowH * 0.36} fontSize={12} fill="var(--fg)" fontWeight={boostRow ? 600 : 400}>
                      {r.t}
                    </text>
                    <rect x={L} y={y + rowH * 0.36 + 6} width={Math.max(2, sx(vals[i]) - L)} height={bh} rx={4} fill={boostRow ? "var(--cyan)" : "#9aa0a8"} style={{ transition: "width .5s" }} />
                    <text x={sx(vals[i]) + 6} y={y + rowH * 0.36 + 6 + bh / 2 + 4} fontSize={12} fontWeight={600} fill="var(--fg)">
                      {mae ? `${fmt(vals[i] / 1000, 1)} mil` : fmt(vals[i], 3)}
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
