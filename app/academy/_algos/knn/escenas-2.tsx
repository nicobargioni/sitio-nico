"use client";

import { useEffect, useMemo, useState } from "react";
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
} from "@/app/academy/_kit";
import { COLOR, Etiqueta, MapaRects, Puntos, escalaIgual, pct, ticksEn } from "./comun";
import {
  ACC_SEG,
  CURSE,
  CURVA_K,
  DIMS,
  GYM_TRAIN,
  GYM_X,
  GYM_Y,
  KS,
  MAYORIA_TEST,
  MEJOR_K,
  SEG_SD,
  SEG_TRAIN,
  SEG_X,
  SEG_Y,
  clasesMapa,
  mapaVecinos,
  ordenar,
  votar,
} from "./math";

/* ═══════════════════════ 4. Cuántos vecinos escuchar ═══════════════════════ */

const MAPA_TRAIN = mapaVecinos(GYM_TRAIN, GYM_X, GYM_Y, 56, 56);
const accDe = (k: number) => CURVA_K.find((c) => c.k === k) ?? CURVA_K[0];
const K1 = accDe(1);
const K61 = accDe(61);

export function EscenaK() {
  return (
    <Scene
      id="knn-k"
      eyebrow="Laboratorio"
      title="Cuántos vecinos escuchar"
      graphic={(step) => <KGraphic step={step} />}
      steps={[
        <>
          <p>
            Ahora son 120 socios para <Term k="entrenamiento">entrenar</Term> y otros 400 que el modelo nunca vio, para
            medir. El color de fondo es lo que KNN predice en cada rincón.
          </p>
          <p>
            Con <strong>k = 1</strong> cada socio manda en su zona: la frontera se retuerce para abrazar hasta al punto
            coral perdido entre los cian. Sobre los 120 de entrenamiento acierta el {pct(K1.train)}; sobre los 400 nuevos,
            el {pct(K1.test)}. Memorizó el ruido: eso es <Term k="sobreajuste">sobreajuste</Term>.
          </p>
        </>,
        <>
          <p>
            Con <strong>k = {MEJOR_K.k}</strong> la frontera se alisa. Un caso raro aislado queda en minoría frente a sus
            vecinos y deja de pintar una isla propia.
          </p>
          <p>
            La <Term k="accuracy">accuracy</Term> de los 400 nuevos sube a {pct(MEJOR_K.test)}, aunque en entrenamiento baja a{" "}
            {pct(MEJOR_K.train)}. Acertar menos en lo conocido para acertar más en lo nuevo es el trato que buscás.
          </p>
          <span className="ac-try">Probá: mové k con el deslizador</span>
        </>,
        <>
          <p>
            Con <strong>k = 61</strong>, la mitad de los socios vota en cada predicción. La frontera es tan lisa que se come
            zonas enteras y la accuracy nueva cae a {pct(K61.test)}: <Term k="subajuste">subajuste</Term>.
          </p>
          <p>
            Si llevás k hasta 120, todos votan siempre y gana la clase más común: decir «renueva» a todo el mundo acierta
            el {pct(MAYORIA_TEST)}. Ese es el <Term k="baseline">baseline</Term> que KNN tiene que superar, y también un
            aviso: si una clase es mucho más común, gana votaciones por cantidad.
          </p>
        </>,
        <>
          <p>
            La curva junta todo: <span className="ac-c">cian</span> la accuracy en entrenamiento, negra la de los 400
            nuevos, para cada k impar. Impar para que dos clases no empaten.
          </p>
          <p>
            <span className="ac-try">Probá: buscá el k que más acierta con los nuevos</span>
          </p>
          <p>
            Una aclaración honesta: acá miramos los 400 nuevos para enseñarte la forma de la curva. En un proyecto real el{" "}
            <Term k="hiperparametro">hiperparámetro</Term> k se elige con <Term k="validacion-cruzada">validación cruzada</Term>{" "}
            dentro de entrenamiento, y el test se mira una sola vez, al final.
          </p>
        </>,
      ]}
    />
  );
}

function KGraphic({ step }: { step: number }) {
  const porDefecto = [1, MEJOR_K.k, 61, 1][step] ?? 1;
  const [kIdx, setKIdx] = useStepOverride(step, KS.indexOf(porDefecto));
  const k = KS[kIdx];
  const [done, mark] = useReto("k-mejor");
  const a = accDe(k);
  const mapa = useMemo(() => clasesMapa(GYM_TRAIN, MAPA_TRAIN, k), [k]);
  const curva = step >= 3;
  const [toco, setToco] = useState(false);
  useEffect(() => {
    if (curva && toco && k === MEJOR_K.k && !done) mark();
  }, [curva, toco, k, done, mark]);

  return (
    <Frame
      readout={<Readout label={`k = ${k} vecinos`} value={`test ${pct(a.test)}`} sub={`entrenamiento ${pct(a.train)}`} />}
      controls={
        <>
          <Range
            label="k"
            value={kIdx}
            min={0}
            max={KS.length - 1}
            step={1}
            onChange={(v) => {
              setKIdx(v);
              setToco(true);
            }}
            format={(v) => `${KS[v]}`}
          />
          {curva && <RetoBadge done={done}>el mejor k en test</RetoBadge>}
        </>
      }
    >
      {curva ? (
        <Canvas label="Accuracy en entrenamiento y en test según la cantidad de vecinos k">
          {(w, h) => {
            const s = makeScale(w, h, [0, 62], [0.6, 1.02], MR);
            const linea = (f: (c: (typeof CURVA_K)[number]) => number) => CURVA_K.map((c, i) => `${i ? "L" : "M"}${s.sx(c.k)},${s.sy(f(c))}`).join("");
            return (
              <>
                <Axes s={s} xt={[1, 11, 21, 31, 41, 51, 61]} yt={[0.6, 0.7, 0.8, 0.9, 1]} yf={(v) => `${fmt(v * 100, 0)} %`} xl="k (vecinos que votan)" yl="Accuracy" />
                <line x1={s.L} x2={w - s.R} y1={s.sy(MAYORIA_TEST)} y2={s.sy(MAYORIA_TEST)} stroke="#9aa0a8" strokeDasharray="5 5" />
                <Etiqueta x={w - s.R - 4} y={s.sy(MAYORIA_TEST) + 16} anchor="end" color="var(--muted)">
                  decir siempre «renueva»
                </Etiqueta>
                <path d={linea((c) => c.train)} fill="none" stroke="var(--cyan)" strokeWidth={2.4} />
                <path d={linea((c) => c.test)} fill="none" stroke="#0a0a0a" strokeWidth={2.4} />
                <line x1={s.sx(k)} x2={s.sx(k)} y1={s.T} y2={h - s.B} stroke="var(--coral)" strokeWidth={1.6} />
                <circle cx={s.sx(k)} cy={s.sy(a.train)} r={5} fill="var(--cyan)" stroke="#fff" strokeWidth={1.5} />
                <circle cx={s.sx(k)} cy={s.sy(a.test)} r={5.5} fill="#0a0a0a" stroke="#fff" strokeWidth={1.5} />
                <Etiqueta x={s.sx(45)} y={s.sy(accDe(45).train) - 10} color="var(--cyan)">
                  entrenamiento
                </Etiqueta>
                <Etiqueta x={s.sx(k) + 8} y={s.sy(a.test) + 20}>
                  test
                </Etiqueta>
              </>
            );
          }}
        </Canvas>
      ) : (
        <Canvas label="Mapa de decisión de KNN sobre los socios del gimnasio para el k elegido">
          {(w, h) => {
            const s = escalaIgual(w, h, GYM_X, GYM_Y, MR);
            return (
              <>
                <MapaRects m={MAPA_TRAIN} clases={mapa} s={s} opacidad={0.26} />
                <Axes s={s} xt={ticksEn(0, 12, s.x0, s.x1, 4)} yt={ticksEn(0, 12, s.y0, s.y1, 4)} xl="Visitas en el último mes" yl="Meses como socio" />
                <Puntos pts={GYM_TRAIN} s={s} r={4} />
              </>
            );
          }}
        </Canvas>
      )}
    </Frame>
  );
}

/* ═══════════════════════ 5. Las unidades mandan ═══════════════════════ */

const K_SEG = 7;
const usd = (v: number) => `${fmt(v / 1000, 0)} mil`;

export function EscenaEscalar() {
  return (
    <Scene
      id="knn-escalar"
      eyebrow="Dónde falla · 1"
      title="Una columna en miles aplasta a las demás"
      graphic={(step) => <EscalarGraphic step={step} />}
      steps={[
        <>
          <p>
            Otro problema: una aseguradora quiere saber quién va a contratar un seguro de vida. Tiene dos columnas, el
            ingreso anual en dólares y la edad. Los <span className="ac-c">cian</span> lo contrataron. (Ilustrativo.)
          </p>
          <p>Mirá la forma: los de más edad contratan y los jóvenes no. El ingreso casi no importa.</p>
        </>,
        <>
          <p>
            Ahora calculá la distancia entre dos personas con 30 años de diferencia y 1000 dólares de diferencia:
          </p>
          <div className="ac-eq">√(1000² + 30²) ≈ 1000,4</div>
          <p>
            La edad casi no suma. Los {K_SEG} vecinos del cliente nuevo salen de la franja gris: gente con ingreso parecido
            y cualquier edad. Con los datos crudos KNN acierta el {pct(ACC_SEG.sin)} de 400 clientes nuevos, lo mismo que
            tirar una moneda.
          </p>
        </>,
        <>
          <p>
            El arreglo es <Term k="estandarizar">estandarizar</Term>: a cada columna le restás su media y la dividís por su{" "}
            <Term k="desvio-estandar">desvío estándar</Term>.
          </p>
          <div className="ac-eq">z = (x − media) / desvío</div>
          <p>
            Ahora un desvío de edad ({fmt(SEG_SD.y, 1)} años) pesa lo mismo que un desvío de ingreso (unos{" "}
            {fmt(Math.round(SEG_SD.x / 100) * 100, 0)} dólares). El vecindario es una ronda y la accuracy sube a{" "}
            {pct(ACC_SEG.con)}.
          </p>
          <span className="ac-try">Probá: alterná los botones y arrastrá al cliente</span>
        </>,
        <>
          <p>
            Un detalle que arruina proyectos: calculá la media y el desvío sólo con los datos de entrenamiento. Si los
            sacás de toda la tabla, el test filtra información al modelo, una{" "}
            <Term k="data-leakage">fuga de datos</Term>.
          </p>
          <p>
            En sklearn lo resuelve un <code>Pipeline</code> con <code>StandardScaler</code> adelante de{" "}
            <code>KNeighborsClassifier</code>. KNN sin escalar es el error más común con este algoritmo.
          </p>
        </>,
      ]}
    />
  );
}

function EscalarGraphic({ step }: { step: number }) {
  const [esc, setEsc] = useStepOverride(step, step >= 2);
  const [q, setQ] = useState<[number, number]>([52000, 40]);
  const sx = esc ? SEG_SD.x : 1;
  const sy = esc ? SEG_SD.y : 1;
  const orden = ordenar(SEG_TRAIN, q[0], q[1], "euclidea", sx, sy);
  const { clase, votos } = votar(SEG_TRAIN, orden, K_SEG);
  const vec = new Set(orden.slice(0, K_SEG).map((d) => d[1]));
  const r = orden[K_SEG - 1][0];
  const ver = step >= 1;

  return (
    <Frame
      readout={
        ver ? (
          <Readout
            label={esc ? "Datos estandarizados" : "Datos crudos"}
            value={`acierta ${pct(esc ? ACC_SEG.con : ACC_SEG.sin)}`}
            sub={`vecinos: ${votos[1]} contrató · ${votos[0]} no → ${clase ? "contrata" : "no contrata"}`}
          />
        ) : (
          <Readout label="Clientes de la aseguradora" value={`${SEG_TRAIN.length}`} sub="ingreso anual y edad" />
        )
      }
      controls={
        step >= 1 ? (
          <>
            <Btn active={!esc} onClick={() => setEsc(false)}>
              Datos crudos
            </Btn>
            <Btn active={esc} onClick={() => setEsc(true)}>
              Estandarizados
            </Btn>
          </>
        ) : undefined
      }
    >
      <Canvas label="Clientes según ingreso anual y edad, con los vecinos de un cliente nuevo con y sin estandarizar">
        {(w, h) => {
          const s = makeScale(w, h, SEG_X, SEG_Y, MR);
          const rx = Math.abs(s.sx(q[0] + r * sx) - s.sx(q[0]));
          const ry = Math.abs(s.sy(q[1] + r * sy) - s.sy(q[1]));
          return (
            <>
              <defs>
                <clipPath id="knn-seg-clip">
                  <rect x={s.L} y={s.T} width={w - s.L - s.R} height={h - s.T - s.B} />
                </clipPath>
              </defs>
              <Axes s={s} xt={[20000, 40000, 60000, 80000]} yt={[20, 30, 40, 50, 60, 70]} xf={usd} xl="Ingreso anual (dólares)" yl="Edad" />
              <Layer on={ver}>
                <g clipPath="url(#knn-seg-clip)">
                  <ellipse cx={s.sx(q[0])} cy={s.sy(q[1])} rx={rx} ry={ry} fill="rgba(10,10,15,.07)" stroke="#9aa0a8" strokeDasharray="4 4" />
                </g>
                {orden.slice(0, K_SEG).map(([, i]) => (
                  <line key={i} x1={s.sx(q[0])} y1={s.sy(q[1])} x2={s.sx(SEG_TRAIN[i].x)} y2={s.sy(SEG_TRAIN[i].y)} stroke={COLOR[SEG_TRAIN[i].c]} strokeWidth={2} />
                ))}
              </Layer>
              <Puntos pts={SEG_TRAIN} s={s} r={4.5} resalta={ver ? vec : undefined} apaga={ver} />
              <Layer on={ver} interactive={ver}>
                <Handle
                  cx={s.sx(q[0])}
                  cy={s.sy(q[1])}
                  color="#0a0a0a"
                  pulse={step === 2}
                  label="Cliente nuevo"
                  onDrag={(x, y) => setQ([clamp(s.ix(x), SEG_X[0], SEG_X[1]), clamp(s.iy(y), SEG_Y[0], SEG_Y[1])])}
                />
              </Layer>
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}

/* ═══════════════════════ 6. La maldición de la dimensión ═══════════════════════ */

const curseDe = (d: number) => CURSE.find((c) => c.d === d) ?? CURSE[0];
const C2 = curseDe(2);
const C10 = curseDe(10);
const C100 = curseDe(100);
const BINS = 32;

export function EscenaDimension() {
  return (
    <Scene
      id="knn-dimension"
      eyebrow="Dónde falla · 2"
      title="Con muchas columnas, todos quedan igual de lejos"
      graphic={(step) => <DimensionGraphic step={step} />}
      steps={[
        <>
          <p>
            Hasta ahora usamos dos columnas. Las tablas reales tienen 20, 100 o 1000. ¿Sigue funcionando la idea de
            «vecino»?
          </p>
          <p>
            El experimento: un punto al azar y otros 400 al azar en un cubo de d dimensiones. Las barras muestran cómo se
            reparten sus distancias. La raya <span className="ac-c">cian</span> es el más cercano y la{" "}
            <span className="ac-k">coral</span>, el más lejano.
          </p>
          <p>
            Con d = 2 el más lejano está {fmt(C2.ratio, 0)} veces más lejos que el más cercano. Cerca y lejos significan
            algo.
          </p>
        </>,
        <>
          <p>
            Con d = 10 ese cociente baja a {fmt(C10.ratio, 1)}. Las barras se amontonan hacia la derecha: casi todos los
            puntos quedan a una distancia parecida.
          </p>
        </>,
        <>
          <p>
            Con d = 100 el más lejano está apenas {fmt(C100.ratio, 2)} veces más lejos que el más cercano. Si todos están
            igual de lejos, «los 5 más cercanos» es casi un sorteo.
          </p>
          <p>
            Es la <strong><Term k="maldicion-de-la-dimension">maldición de la dimensión</Term></strong>. Por eso cada columna
            que no aporta empeora a KNN: suma ruido a la distancia sin sumar información.
          </p>
          <span className="ac-try">Probá: mové d, de 1 a 500 columnas</span>
        </>,
        <>
          <p>
            Otra forma de verlo. Para juntar al 1 % de los datos alrededor de un punto, el cubito tiene que medir de lado,
            en proporción al rango de cada columna, lo que muestra la barra negra.
          </p>
          <p>
            Con 2 columnas alcanza el 10 % del rango. Con 10 columnas, el 63 %. Con 100, el 95 %. El «vecindario» ya es casi
            todo el espacio.
          </p>
        </>,
        <>
          <p>
            Y hay un costo que no se ve en el gráfico: para cada predicción KNN compara contra todas las filas guardadas.
            Con un millón de filas y 100 columnas son 100 millones de restas por pregunta.
          </p>
          <p>
            Para eso existen los índices como el <Term k="kd-tree">árbol KD</Term> y las{" "}
            <Term k="busqueda-aproximada">búsquedas aproximadas</Term>, que son lo que usan por dentro las{" "}
            <Term k="base-vectorial">bases de datos vectoriales</Term>. Antes de KNN en serio, reducí columnas (con PCA,
            por ejemplo) y quedate con las que aportan.
          </p>
        </>,
      ]}
    />
  );
}

function DimensionGraphic({ step }: { step: number }) {
  const porDefecto = [2, 10, 100, 100, 100][step] ?? 2;
  const [dIdx, setDIdx] = useStepOverride(step, DIMS.indexOf(porDefecto));
  const c = CURSE[dIdx];
  const hist = useMemo(() => {
    const b = new Array(BINS).fill(0);
    for (const v of c.dists) b[Math.min(BINS - 1, Math.floor((v / c.max) * BINS))]++;
    return b;
  }, [c]);
  const hMax = Math.max(...hist);
  const costo = step >= 4;

  return (
    <Frame
      readout={
        costo ? (
          <Readout label="Restas por predicción" value={fmt(1e6 * c.d, 0)} sub={`1 millón de filas × ${c.d} columnas`} />
        ) : (
          <Readout label={`d = ${c.d} dimensiones`} value={`el más lejano: ×${fmt(c.ratio, c.ratio >= 10 ? 0 : 2)}`} sub="veces la distancia del más cercano" />
        )
      }
      controls={<Range label="Columnas d" value={dIdx} min={0} max={DIMS.length - 1} step={1} onChange={setDIdx} format={(v) => `${DIMS[v]}`} />}
    >
      <Canvas label="Histograma de distancias de un punto a otros 400 puntos al azar en d dimensiones">
        {(w, h) => {
          const s = makeScale(w, h, [0, 1], [0, 1.15], step >= 3 ? { ...MR, T: MR.T + 60 } : MR);
          const bw = (s.sx(1) - s.sx(0)) / BINS;
          return (
            <>
              <Axes s={s} xt={[0, 0.25, 0.5, 0.75, 1]} yt={[]} xf={(v) => fmt(v, 2)} xl="Distancia, como fracción de la del más lejano" yl="Cuántos puntos" />
              {hist.map((n, i) => (
                <rect key={i} x={s.sx(i / BINS) + 1} y={s.sy((n / hMax) * 1.0)} width={Math.max(1, bw - 2)} height={s.sy(0) - s.sy((n / hMax) * 1.0)} fill="#0a0a0a" fillOpacity={0.72} />
              ))}
              <line x1={s.sx(c.min / c.max)} x2={s.sx(c.min / c.max)} y1={s.T} y2={s.sy(0)} stroke="var(--cyan)" strokeWidth={3} />
              <line x1={s.sx(1)} x2={s.sx(1)} y1={s.T} y2={s.sy(0)} stroke="var(--coral)" strokeWidth={3} />
              <Etiqueta x={s.sx(c.min / c.max) + 6} y={s.T + 14} color="var(--cyan)">
                más cercano
              </Etiqueta>
              <Etiqueta x={s.sx(1) - 6} y={s.T + 32} color="var(--coral)" anchor="end">
                más lejano
              </Etiqueta>
              <Layer on={step >= 3}>
                <rect x={s.L} y={MR.T + 30} width={w - s.L - s.R} height={14} rx={7} fill="rgba(10,10,15,.08)" />
                <rect x={s.L} y={MR.T + 30} width={(w - s.L - s.R) * c.lado1} height={14} rx={7} fill="#0a0a0a" />
                <Etiqueta x={s.L} y={MR.T + 22}>
                  {`lado para juntar el 1 %: ${fmt(c.lado1 * 100, 0)} % del rango`}
                </Etiqueta>
              </Layer>
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}
