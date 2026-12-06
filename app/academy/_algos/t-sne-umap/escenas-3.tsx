"use client";

/** Dónde falla (trampas de lectura), UMAP y el caso real: PCA, t-SNE y UMAP sobre los dígitos. */

import { useEffect, useMemo, useState } from "react";
import {
  Btn,
  Canvas,
  CORAL,
  CYAN,
  Frame,
  MR,
  Range,
  Readout,
  RetoBadge,
  Scene,
  Term,
  fmt,
  useAnimated,
  useReto,
  useStepOverride,
} from "@/app/academy/_kit";
import { CLAVE_TSNE_DIG, MapaDigitos, N_DIG, PCA_DIG, crearTsneDigitos, distDigitos } from "./datos";
import { Puntos } from "./escenas-2";
import { TSNE, dist2, matrizP, trampaDistancias, trampaRuido, trampaTamanos, vecinosConservados, type Grupo } from "./math";
import { TIEMPOS, UMAP } from "./umap";
import { Visor, useCorrida, type Mapa } from "./vivo";

const pct = (v: number) => `${fmt(v * 100, 0)} %`;

/* ═══════════════════════ 6. Dónde falla: trampas de lectura ═══════════════════════ */

const TRAMPAS: Grupo[] = [trampaTamanos(), trampaDistancias(), trampaRuido()];
const DT = TRAMPAS.map((g) => dist2(g.X));
const NOMBRES = ["Tamaños", "Distancias", "Ruido"];
const PERP_RUIDO = [2, 5, 30];

function centro(Y: number[][], g: number[], k: number) {
  let x = 0;
  let y = 0;
  let n = 0;
  Y.forEach((p, i) => {
    if (g[i] === k) {
      x += p[0];
      y += p[1];
      n++;
    }
  });
  return [x / n, y / n];
}
function desvio(Y: number[][], g: number[], k: number) {
  const c = centro(Y, g, k);
  let s = 0;
  let n = 0;
  Y.forEach((p, i) => {
    if (g[i] === k) {
      s += (p[0] - c[0]) ** 2 + (p[1] - c[1]) ** 2;
      n++;
    }
  });
  return Math.sqrt(s / n);
}
const dc = (Y: number[][], g: number[], a: number, b: number) => {
  const ca = centro(Y, g, a);
  const cb = centro(Y, g, b);
  return Math.hypot(ca[0] - cb[0], ca[1] - cb[1]);
};

export function EscenaTrampas() {
  return (
    <Scene
      id="tsne-trampas"
      eyebrow="Dónde falla"
      title="Tres cosas que el mapa parece decir y no dice"
      graphic={(step) => <TrampasGraphic step={step} />}
      steps={[
        <>
          <p>
            Para ver las trampas hacen falta datos que puedas mirar sin t-SNE: acá son de dos dimensiones (ilustrativos).
            A la izquierda, los datos; a la derecha, su mapa.
          </p>
          <p>
            <strong>Trampa 1: el tamaño.</strong> Un grupo apretadísimo y otro siete veces más desparramado. En el
            mapa ocupan casi lo mismo: t-SNE ajusta el ancho de cada punto a su densidad y borra la diferencia.
          </p>
        </>,
        <>
          <p>
            <strong>Trampa 2: la distancia entre grupos.</strong> Dos grupos vecinos y un tercero muy lejos. En el
            mapa, los tres quedan más o menos a la misma distancia.
          </p>
          <p>
            Martin Wattenberg, Fernanda Viégas e Ian Johnson lo mostraron en 2016 en la revista <em>Distill</em>, en
            un artículo llamado <em>How to Use t-SNE Effectively</em> (cómo usar t-SNE bien).
          </p>
        </>,
        <>
          <p>
            <strong>Trampa 3: grupos que no existen.</strong> 300 puntos al azar, sin ninguna estructura.
          </p>
          <p>
            <span className="ac-try">Probá: perplejidad 2</span>
            <br />
            Aparecen grumos y filamentos que parecen grupos. Con 30 vuelve a ser una mancha.
          </p>
        </>,
        <>
          <p>
            <span className="ac-try">Probá: recorré las tres trampas</span>
          </p>
          <p>
            ¿Entonces los grupos de t-SNE son mentira? No necesariamente: suelen ser reales. Pero confirmalos en los
            datos originales, con un <Term k="clustering">clustering</Term> sobre las columnas o mirando ejemplos de
            cada grupo, antes de contárselo a alguien.
          </p>
        </>,
      ]}
    />
  );
}

function TrampasGraphic({ step }: { step: number }) {
  const [modo, setModo] = useStepOverride(step, step < 3 ? step : 0);
  const [pr, setPr] = useStepOverride(step, step === 2 ? 0 : 2);
  const perp = modo === 2 ? PERP_RUIDO[pr] : 30;
  const crear = useMemo(() => () => new TSNE(matrizP(DT[modo], TRAMPAS[modo].X.length, perp), TRAMPAS[modo].X.length, 4), [modo, perp]);
  const { ref, est } = useCorrida({ clave: `trampa-${modo}-${perp}`, crear, maxIter: 800, porCuadro: 10, auto: true });
  const G = TRAMPAS[modo];
  const listo = est.iter >= 800 && est.Y.length > 0;
  const [done, mark] = useReto("ruido");
  useEffect(() => {
    if (step === 2 && modo === 2 && perp === 2 && listo && !done) mark();
  });

  let readout;
  if (modo === 0) {
    const real = desvio(G.X, G.g, 1) / desvio(G.X, G.g, 0);
    const mapa = listo ? desvio(est.Y, G.g, 1) / desvio(est.Y, G.g, 0) : NaN;
    readout = <Readout label="Ancho del coral / ancho del cian" value={`${fmt(real, 1)} → ${listo ? fmt(mapa, 1) : "…"}`} sub="en los datos → en el mapa" />;
  } else if (modo === 1) {
    const real = dc(G.X, G.g, 0, 2) / dc(G.X, G.g, 0, 1);
    const mapa = listo ? dc(est.Y, G.g, 0, 2) / dc(est.Y, G.g, 0, 1) : NaN;
    readout = <Readout label="Distancia cian–verde / cian–coral" value={`${fmt(real, 1)} → ${listo ? fmt(mapa, 1) : "…"}`} sub="en los datos → en el mapa" />;
  } else {
    readout = <Readout label={`Ruido puro · perplejidad ${perp}`} value="sin grupos" sub="cualquier grumo del mapa es inventado" />;
  }

  return (
    <Frame
      readout={readout}
      controls={
        <>
          {NOMBRES.map((nm, i) => (
            <Btn key={nm} onClick={() => setModo(i)} active={modo === i}>
              {nm}
            </Btn>
          ))}
          {modo === 2 && <Range label="Perplejidad" value={pr} min={0} max={2} step={1} onChange={setPr} format={(i) => fmt(PERP_RUIDO[i], 0)} />}
          {step === 2 && <RetoBadge done={done}>grumos falsos con perplejidad 2</RetoBadge>}
        </>
      }
    >
      <Visor vref={ref}>
        <Canvas label="Datos de dos dimensiones a la izquierda y su mapa de t-SNE a la derecha">
          {(w, h) => {
            const lado = w > h * 1.05;
            const top = MR.T;
            const A = lado ? { x: 0, y: top, w: w / 2, h: h - top } : { x: 0, y: top, w, h: (h - top) / 2 };
            const B = lado ? { x: w / 2, y: top, w: w / 2, h: h - top } : { x: 0, y: top + (h - top) / 2, w, h: (h - top) / 2 };
            return (
              <>
                <g transform={`translate(${A.x},${A.y})`}>
                  <Puntos Y={G.X as Mapa} g={G.g} w={A.w} h={A.h} top={22} r={3.4} colores={modo === 2 ? ["#0a0a0a"] : undefined} robusto={false} />
                  <text x={10} y={14} fontSize={12.5} fontWeight={700} fill="var(--muted)">
                    Los datos
                  </text>
                </g>
                <line x1={lado ? w / 2 : 12} x2={lado ? w / 2 : w - 12} y1={lado ? top + 8 : B.y} y2={lado ? h - 8 : B.y} stroke="var(--border-strong)" strokeDasharray="4 4" />
                <g transform={`translate(${B.x},${B.y})`}>
                  {est.Y.length > 0 && <Puntos Y={est.Y} g={G.g} w={B.w} h={B.h} top={22} r={3.4} colores={modo === 2 ? ["#0a0a0a"] : undefined} />}
                  <text x={10} y={14} fontSize={12.5} fontWeight={700} fill="var(--muted)">
                    El mapa de t-SNE{listo ? "" : ` · ${est.iter}`}
                  </text>
                </g>
              </>
            );
          }}
        </Canvas>
      </Visor>
    </Frame>
  );
}

/* ═══════════════════════ 7. UMAP (2018) ═══════════════════════ */

const NNS = [5, 15, 50];
const MDS = ["0.0", "0.1", "0.5"];
const umapDe = (nn: number, md: string) => UMAP[`${nn}-${md}`];
const comoMapa = (flat: number[]): Mapa => Array.from({ length: flat.length / 2 }, (_, i) => [flat[2 * i], flat[2 * i + 1]]);

export function EscenaUmap() {
  return (
    <Scene
      id="tsne-umap"
      eyebrow="Lo que vino después · 2018"
      title="UMAP: un grafo de vecinos que se estira"
      graphic={(step) => <UmapGraphic step={step} />}
      steps={[
        <>
          <span className="ac-year">Febrero de 2018</span>
          <p>
            Leland McInnes, John Healy y James Melville publicaron <strong>UMAP</strong> (por <em>Uniform Manifold
            Approximation and Projection</em>; <em>manifold</em> es una <Term k="variedad">variedad</Term>, la forma curva donde viven los datos). Primero une a cada punto con sus vecinos más cercanos en un{" "}
            <Term k="grafo">grafo</Term>, con hilos más o menos fuertes. Después busca un dibujo 2D donde ese grafo
            quede parecido.
          </p>
          <p>Son los mismos 600 dígitos, con los valores por defecto de UMAP.</p>
        </>,
        <>
          <p>
            Su perilla principal es <code>n_neighbors</code>: a cuántos vecinos se une cada punto. Cumple un papel
            parecido al de la perplejidad.
          </p>
          <p>
            <span className="ac-try">Probá: mové los vecinos</span>
            <br />
            Con 5, el mapa se arma con detalle local y algunas islas se parten. Con 50, mira más lejos.
          </p>
        </>,
        <>
          <p>
            La segunda es <code>min_dist</code>: qué tan pegados pueden quedar los puntos en el dibujo.
          </p>
          <p>
            <span className="ac-try">Probá: mové la distancia mínima</span>
            <br />
            Con 0, cada número se aprieta en un grano; con 0,5, se esponja. Los vecinos casi no cambian: cambia la
            estética.
          </p>
        </>,
        <>
          <p>
            Lo que lo hizo popular es la velocidad. En el artículo, con los 70 000 dígitos de MNIST, UMAP tardó 87
            segundos y t-SNE, 1450 (unos 24 minutos).
          </p>
          <p>
            Lo medimos con los 1797 dígitos completos en una Mac: t-SNE, {fmt(TIEMPOS.tsne, 1)} s; UMAP,{" "}
            {fmt(TIEMPOS.umap, 1)} s. Con pocos datos la diferencia es chica; con millones, decide.
          </p>
        </>,
        <>
          <p>
            También se dijo que UMAP conserva mejor la estructura global, por ejemplo qué islas quedan cerca. En 2021,
            Dmitry Kobak y George Linderman mostraron que gran parte de esa ventaja viene de cómo se arranca, la <Term k="inicializacion">inicialización</Term>: t-SNE
            arrancando desde PCA la conserva parecido.
          </p>
          <p>
            Las trampas de lectura de t-SNE valen también para UMAP: tamaños y distancias entre islas, con pinzas.
          </p>
        </>,
      ]}
    />
  );
}

function UmapGraphic({ step }: { step: number }) {
  const [nn, setNn] = useStepOverride(step, step === 1 ? 5 : 15);
  const [md, setMd] = useStepOverride(step, step === 2 ? "0.0" : "0.1");
  const [flat, setFlat] = useAnimated(umapDe(15, "0.1"));
  useEffect(() => setFlat(umapDe(nn, md), 900), [nn, md, setFlat]);
  const barras = step === 3;

  return (
    <Frame
      readout={
        barras ? (
          <Readout label="Segundos para armar el mapa" value={`UMAP ${fmt(TIEMPOS.umap, 1)} · t-SNE ${fmt(TIEMPOS.tsne, 1)}`} sub="1797 dígitos, medido en una Mac" />
        ) : (
          <Readout label="UMAP de 600 dígitos" value={`n_neighbors ${nn} · min_dist ${md.replace(".", ",")}`} sub="precalculado con umap-learn" />
        )
      }
      controls={
        step === 1 || step === 2 ? (
          <>
            <Range label="Vecinos" value={NNS.indexOf(nn)} min={0} max={2} step={1} onChange={(i) => setNn(NNS[i])} format={(i) => fmt(NNS[i], 0)} />
            {step === 2 && <Range label="Dist. mínima" value={MDS.indexOf(md)} min={0} max={2} step={1} onChange={(i) => setMd(MDS[i])} format={(i) => MDS[i].replace(".", ",")} />}
          </>
        ) : undefined
      }
    >
      <Canvas label={barras ? "Tiempo de UMAP y t-SNE" : "Mapa UMAP de los dígitos"}>
        {(w, h) => {
          if (!barras) return <MapaDigitos Y={comoMapa(flat)} w={w} h={h} top={MR.T} />;
          const filas = [
            { t: "En el artículo · 70 000 dígitos (MNIST)", a: 87, b: 1450 },
            { t: `En una Mac · 1797 dígitos`, a: TIEMPOS.umap, b: TIEMPOS.tsne },
          ];
          const L = 16;
          const R = 16;
          const top = MR.T + 34;
          const bh = Math.max(16, Math.min(34, (h - top - 60) / 8));
          return (
            <g>
              {filas.map((f, k) => {
                const y = top + k * (bh * 3.4 + 12);
                const sc = (v: number) => ((w - L - R) * v) / f.b;
                return (
                  <g key={k}>
                    <text x={L} y={y + 12} fontSize={12.5} fontWeight={700} fill="#0a0a0a">
                      {f.t}
                    </text>
                    <rect x={L} y={y + 20} width={sc(f.a)} height={bh} rx={4} fill={CYAN} />
                    <text x={L + sc(f.a) + 6} y={y + 20 + bh * 0.68} fontSize={12} fill="#0a0a0a">
                      UMAP {fmt(f.a, f.a < 10 ? 1 : 0)} s
                    </text>
                    <rect x={L} y={y + 24 + bh} width={sc(f.b)} height={bh} rx={4} fill={CORAL} />
                    <text x={L + sc(f.b) - 8} y={y + 24 + bh + bh * 0.68} textAnchor="end" fontSize={12} fontWeight={700} fill="#fff">
                      t-SNE {fmt(f.b, f.b < 10 ? 1 : 0)} s
                    </text>
                  </g>
                );
              })}
              <text x={L} y={h - 12} fontSize={11.5} fill="var(--muted)">
                Cada par de barras tiene su propia escala.
              </text>
            </g>
          );
        }}
      </Canvas>
    </Frame>
  );
}

/* ═══════════════════════ 8. Caso real: PCA, t-SNE y UMAP sobre los dígitos ═══════════════════════ */

const UMAP_DEF = comoMapa(umapDe(15, "0.1"));
const METODOS = ["PCA", "t-SNE", "UMAP"];
const VC_CACHE = new Map<string, number>();
const vc = (clave: string, Y: Mapa) => {
  let v = VC_CACHE.get(clave);
  if (v === undefined) {
    v = vecinosConservados(distDigitos(), Y);
    VC_CACHE.set(clave, v);
  }
  return v;
};

export function EscenaCaso() {
  return (
    <Scene
      id="tsne-caso"
      eyebrow="Caso real · digits de scikit-learn"
      title="Los tres métodos, cara a cara"
      graphic={(step) => <CasoGraphic step={step} />}
      steps={[
        <>
          <p>
            Volvé a los 600 dígitos (de los 1797 del conjunto <em>digits</em> de scikit-learn, creado por E. Alpaydin
            y C. Kaynak para el repositorio UCI en 1998). Para comparar mapas con un número, medimos los{" "}
            <Term k="vecinos-conservados">vecinos conservados</Term>: de los 10 dibujos más parecidos a cada uno en los
            64 píxeles, cuántos siguen entre sus 10 más cercanos en el mapa.
          </p>
          <p>Con PCA, menos de un cuarto.</p>
        </>,
        <>
          <p>
            t-SNE con perplejidad 30, arrancando desde PCA. Si no lo corriste en la apertura, corre ahora. Los vecinos
            conservados suben a casi dos tercios.
          </p>
        </>,
        <>
          <p>UMAP con sus valores por defecto: una cifra parecida a la de t-SNE, con islas más apretadas.</p>
        </>,
        <>
          <p>
            <span className="ac-try">Probá: cambiá de método y resaltá un número</span>
            <br />
            Los 0 quedan aparte hasta con PCA. Los 1, en cambio, se reparten en dos o tres islas en t-SNE: hay más de
            una forma de escribirlos.
          </p>
          <p>
            Eso es lo que este tipo de mapa hace bien: mostrarte subgrupos y casos raros para ir a mirarlos. Para
            medir distancias o tamaños, volvé a los datos.
          </p>
        </>,
      ]}
    />
  );
}

function CasoGraphic({ step }: { step: number }) {
  const [met, setMet] = useStepOverride(step, step <= 2 ? step : 1);
  const [res, setRes] = useStepOverride(step, -1);
  const { ref, est, correr } = useCorrida({ clave: CLAVE_TSNE_DIG, crear: crearTsneDigitos, maxIter: 1000, porCuadro: 6 });
  const tsneListo = est.iter >= 1000 && est.Y.length === N_DIG;
  useEffect(() => {
    if (step >= 1 && !tsneListo && !est.corriendo) correr();
  }, [step, tsneListo, est.corriendo, correr]);
  const Y = met === 0 ? PCA_DIG : met === 2 ? UMAP_DEF : est.Y.length ? est.Y : PCA_DIG;
  const [vcVal, setVc] = useState<Record<number, number>>({});
  useEffect(() => {
    if (met === 1 && !tsneListo) return;
    if (vcVal[met] !== undefined) return;
    const id = requestAnimationFrame(() => setVc((v) => ({ ...v, [met]: vc(METODOS[met], met === 0 ? PCA_DIG : met === 2 ? UMAP_DEF : est.Y) })));
    return () => cancelAnimationFrame(id);
  }, [met, tsneListo, est.Y, vcVal]);

  return (
    <Frame
      readout={
        <Readout
          label={`${METODOS[met]} · vecinos conservados`}
          value={vcVal[met] !== undefined ? pct(vcVal[met]) : met === 1 && !tsneListo ? `corriendo… ${est.iter}` : "midiendo…"}
          sub={`PCA ${vcVal[0] !== undefined ? pct(vcVal[0]) : "—"} · t-SNE ${vcVal[1] !== undefined ? pct(vcVal[1]) : "—"} · UMAP ${vcVal[2] !== undefined ? pct(vcVal[2]) : "—"}`}
        />
      }
      controls={
        step >= 3 ? (
          <>
            {METODOS.map((m, i) => (
              <Btn key={m} onClick={() => setMet(i)} active={met === i}>
                {m}
              </Btn>
            ))}
            <Range label="Resaltar" value={res} min={-1} max={9} step={1} onChange={setRes} format={(v) => (v < 0 ? "todos" : fmt(v, 0))} />
          </>
        ) : undefined
      }
    >
      <Visor vref={ref}>
        <Canvas label={`Mapa de los 600 dígitos hecho con ${METODOS[met]}`}>
          {(w, h) => <MapaDigitos Y={Y} w={w} h={h} top={MR.T} res={res} />}
        </Canvas>
      </Visor>
    </Frame>
  );
}
