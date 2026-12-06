"use client";

import { useMemo, useState } from "react";
import {
  Axes,
  Btn,
  Canvas,
  CORAL,
  CYAN,
  Frame,
  Handle,
  INK,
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
import { BOX, Calor, EjesCompras, LeyendaCalor } from "./comun";
import { HTTP, HTTP_COMPLETO } from "./datos-http";
import { ANILLO, COMPRAS, DIAGONAL, auc, bosque, mapa, puntaje, type Box, type P } from "./math";

/* ═══════════════════════ 6. Dónde falla ═══════════════════════ */

const BOX_D: Box = [0, 24, 0, 130];
const BOS_D = bosque(DIAGONAL, 100, 256, 42, BOX_D);
const GRID_D = mapa(BOS_D, BOX_D, 48, 30);
const SC_D = DIAGONAL.map((p) => puntaje(BOS_D, p.x, p.y));
const I_RARO_D = DIAGONAL.length - 1;
const MAX_NORMAL_D = Math.max(...SC_D.slice(0, I_RARO_D));
const ESQUINA_D = puntaje(BOS_D, 4, 100);

const BASE_A: P[] = COMPRAS.map((p) => ({ x: p.x, y: p.y }));
const CON_ANILLO = [...BASE_A, ...ANILLO];
const CON_UNA = [...BASE_A, ANILLO[0]];
const BOS_ANILLO = bosque(CON_ANILLO, 100, 256, 42, BOX);
const BOS_UNA = bosque(CON_UNA, 100, 256, 42, BOX);
const GRID_ANILLO = mapa(BOS_ANILLO, BOX, 48, 30);
const GRID_UNA = mapa(BOS_UNA, BOX, 48, 30);
const S_ANILLO = ANILLO.reduce((a, p) => a + puntaje(BOS_ANILLO, p.x, p.y), 0) / ANILLO.length;
const S_UNA = puntaje(BOS_UNA, ANILLO[0].x, ANILLO[0].y);

export function EscenaFalla() {
  return (
    <Scene
      id="falla"
      eyebrow="Dónde falla"
      title="Cortes rectos y raros en manada"
      steps={[
        <>
          <p>
            Otros datos: compras con su cantidad de productos y su monto. Suben juntos y forman una diagonal. La compra con
            aro <span className="ac-k">coral</span> es rara: 6 productos por $ 95.000.
          </p>
          <p>
            Los <Term k="cortes-paralelos">cortes son paralelos a los ejes</Term>: miran una columna por vez. Por eso el
            mapa dibuja una cruz de bandas y no una diagonal. La esquina vacía de arriba a la izquierda puntúa{" "}
            {fmt(ESQUINA_D, 2)}, y la compra normal más extrema de la diagonal, {fmt(MAX_NORMAL_D, 2)}: casi lo mismo que la
            rara ({fmt(SC_D[I_RARO_D], 2)}).
          </p>
          <p>
            <span className="ac-try">Probá: recorré la diagonal con la manija</span>
          </p>
        </>,
        <>
          <p>
            La rara igual queda primera, pero con poco margen. Hay dos arreglos conocidos: rotar los datos antes (por
            ejemplo con un análisis de componentes principales, PCA, que alinea los ejes con la diagonal) o usar{" "}
            <Term k="extended-isolation-forest">Extended Isolation Forest</Term>, de Hariri, Carrasco Kind y Brunner
            (preprint de 2018, publicado en 2021), que corta con rectas inclinadas.
          </p>
        </>,
        <>
          <p>
            Segundo problema. Volvemos a las compras de la noche y aparece un ataque: 24 compras casi idénticas de
            madrugada, por unos $ 70.000. Con <span className="ac-try">el botón «Anillo de fraude»</span> lo prendés y lo
            apagás.
          </p>
          <p>
            Una sola compra ahí puntúa {fmt(S_UNA, 2)}. Las 24 juntas puntúan {fmt(S_ANILLO, 2)} en promedio: se protegen
            entre sí, porque forman un grupito que cuesta aislar. El artículo lo llama{" "}
            <Term k="enmascaramiento">enmascaramiento</Term>; su primo, la <Term k="inundacion">inundación</Term>, es
            cuando hay normales pegados a la anomalía.
          </p>
        </>,
        <>
          <p>Y tres objeciones que seguramente ya tenés:</p>
          <p>
            <strong>Raro no es lo mismo que malo.</strong> El día del aguinaldo o un Black Friday todo se ve raro. El
            bosque encuentra lo distinto; decidir si es fraude sigue siendo trabajo de una persona o de un modelo
            supervisado.
          </p>
          <p>
            <strong>El puntaje no explica.</strong> Te dice cuánto, no por qué ni en qué columna.
          </p>
          <p>
            <strong>Lo normal cambia.</strong> Si entrenaste en enero, en diciembre todo parece anomalía. Reentrená seguido.
          </p>
        </>,
      ]}
      graphic={(st) => <FallaGraphic step={st} />}
    />
  );
}

function FallaGraphic({ step }: { step: number }) {
  const diag = step <= 1;
  const [anillo, setAnillo] = useStepOverride(step, step >= 2);
  const [pr, setPr] = useState<[number, number]>([12, 62]);
  const box = diag ? BOX_D : BOX;
  const grid = diag ? GRID_D : anillo ? GRID_ANILLO : GRID_UNA;
  const sProbe = puntaje(BOS_D, pr[0], pr[1]);

  return (
    <Frame
      readout={
        diag ? (
          <Readout label="Puntaje en la manija" value={`s = ${fmt(sProbe, 3)}`} sub={`la rara: ${fmt(SC_D[I_RARO_D], 2)} · normal más alta: ${fmt(MAX_NORMAL_D, 2)}`} />
        ) : (
          <Readout
            label={anillo ? "24 compras casi iguales" : "Una sola compra en ese lugar"}
            value={`s = ${fmt(anillo ? S_ANILLO : S_UNA, 2)}`}
            sub={anillo ? "se esconden entre ellas" : "se aísla en pocos cortes"}
          />
        )
      }
      controls={
        diag ? (
          <span className="ac-note">Arrastrá la manija negra</span>
        ) : (
          <Btn active={anillo} onClick={() => setAnillo(!anillo)}>
            Anillo de fraude
          </Btn>
        )
      }
    >
      <Canvas label={diag ? "Mapa de calor sobre datos en diagonal" : "Mapa de calor de las compras con y sin un anillo de fraude"}>
        {(w, h) => {
          const s = makeScale(w, h, [box[0], box[1]], [box[2], box[3]], MR);
          const pts = diag ? DIAGONAL : anillo ? CON_ANILLO : CON_UNA;
          return (
            <>
              <Calor s={s} grid={grid} nx={48} ny={30} box={box} />
              {diag ? (
                <Axes s={s} xt={[0, 6, 12, 18, 24]} yt={[0, 40, 80, 120]} xl="Productos en el carrito" yl="Monto (miles de $)" />
              ) : (
                <EjesCompras s={s} />
              )}
              {pts.map((p, i) => {
                const ring = !diag && i >= BASE_A.length;
                return <circle key={i} cx={s.sx(p.x)} cy={s.sy(p.y)} r={ring ? 3.6 : 3} fill={ring ? CORAL : CYAN} opacity={0.8} stroke="#fff" strokeWidth={0.6} />;
              })}
              {diag && (
                <circle cx={s.sx(DIAGONAL[I_RARO_D].x)} cy={s.sy(DIAGONAL[I_RARO_D].y)} r={10} fill="none" stroke={CORAL} strokeWidth={2.5} />
              )}
              <LeyendaCalor s={s} />
              <Layer on={diag} interactive>
                <Handle
                  cx={s.sx(pr[0])}
                  cy={s.sy(pr[1])}
                  color={INK}
                  label={`Manija de medición: puntaje ${fmt(sProbe, 2)}`}
                  onDrag={(x, y) => setPr([clamp(s.ix(x), BOX_D[0], BOX_D[1]), clamp(s.iy(y), BOX_D[2], BOX_D[3])])}
                />
              </Layer>
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}

/* ═══════════════════════ 7. Caso real: KDD Cup 1999, http ═══════════════════════ */

const BOX_H: Box = [4.5, 11.5, 3, 11.5];
const PSIS = [8, 16, 32, 64, 128, 256, 600];
const ES_ATAQUE = HTTP.map((p) => p.ataque);
const I_COPIA = HTTP.findIndex((p) => p.ataque && p.x === 10.91 && p.y === 9.03);
const COPIAS = HTTP.filter((p) => p.x === 10.91 && p.y === 9.03).length;

function statsHttp(psi: number) {
  const b = bosque(HTTP, 100, psi, 42, BOX_H);
  const sc = HTTP.map((p) => puntaje(b, p.x, p.y));
  const puesto = sc.filter((v) => v > sc[I_COPIA]).length + 1;
  return { b, sc, auc: auc(sc, ES_ATAQUE), puesto };
}
const H256 = statsHttp(256);
const H32 = statsHttp(32);

export function EscenaHttp() {
  const [done, mark] = useReto("auc-1");
  return (
    <Scene
      id="http"
      eyebrow="Caso real"
      title="Ataques a un servidor web"
      steps={[
        <>
          <p>
            El artículo de 2008 probó su método en la parte «http» de la <Term k="kdd-cup-99">KDD Cup 1999</Term>: 567.498
            conexiones a un servidor web, de las cuales {fmt(HTTP_COMPLETO.ataques, 0)} son ataques (0,39 %). Lo cargás con{" "}
            <code>fetch_kddcup99(subset=&quot;http&quot;)</code> de scikit-learn.
          </p>
          <p>
            Cada punto es una conexión real: cuántos bytes mandó y cuántos recibió, en{" "}
            <Term k="escala-logaritmica">escala logarítmica</Term>. Son 600 elegidas con semilla fija; los ataques están
            sobrerrepresentados a propósito (40, un 6,7 %) para que se vean.
          </p>
        </>,
        <>
          <p>
            <span className="ac-try">Probá: tocá «Mostrar ataques»</span>
            <br />
            Casi todos caen en el mismo lugar: {COPIAS} de los 40 son conexiones idénticas, byte por byte. Es un ataque que
            repite la misma petición enorme.
          </p>
          <p>
            Con la <Term k="submuestra">submuestra</Term> de 256 del artículo, el bosque las ubica en el puesto{" "}
            {H256.puesto} del ranking: hay normales que puntúan más alto. El <Term k="auc">AUC</Term> (área bajo la curva ROC: la chance de que un ataque puntúe más alto que una conexión normal) da {fmt(H256.auc, 3)}.
          </p>
        </>,
        <>
          <p>
            Es el <Term k="enmascaramiento">enmascaramiento</Term> del capítulo anterior, con datos reales: cada árbol de
            256 ve unas 16 copias juntas y las trata como un grupo.
          </p>
          <p>
            <span className="ac-try">Probá: bajá ψ</span>
            <br />
            Con ψ = 32, cada árbol ve un par de copias, las aísla rápido y el AUC sube a {fmt(H32.auc, 3)}. Por eso el
            artículo insiste con submuestras chicas.
          </p>
          <p>
            <span className="ac-try">Desafío: llevá el AUC a 1,000</span>
          </p>
        </>,
        <>
          <p>
            Con los datos completos el problema desaparece solo: los ataques son el 0,39 %, así que cada árbol de 256 ve uno
            o ninguno. En scikit-learn, con ψ = 256 y 100 árboles, el AUC da {fmt(HTTP_COMPLETO.auc, 3)}; el artículo
            reportó 1,00. Con contaminación de 0,5 % marca {fmt(HTTP_COMPLETO.marcadas05, 0)} conexiones y atrapa{" "}
            {fmt(HTTP_COMPLETO.atrapados05, 0)} de los {fmt(HTTP_COMPLETO.ataques, 0)} ataques.
          </p>
          <p>
            Una advertencia: es un dataset de 1999 y muy repetido (en estas dos columnas hay apenas 204.502 filas
            distintas). Sirve para aprender; para tu caso, probá con tus datos.
          </p>
        </>,
      ]}
      graphic={(st) => <HttpGraphic step={st} done={done} mark={mark} />}
    />
  );
}

function HttpGraphic({ step, done, mark }: { step: number; done: boolean; mark: () => void }) {
  const [ver, setVer] = useStepOverride(step, step >= 1);
  const [pi, setPi] = useStepOverride(step, 5);
  const psi = PSIS[pi];
  const st = useMemo(() => (psi === 256 ? H256 : psi === 32 ? H32 : statsHttp(psi)), [psi]);
  const grid = useMemo(() => mapa(st.b, BOX_H, 40, 40), [st]);
  const set = (v: number) => {
    setPi(v);
    const q = PSIS[v] === 256 ? H256 : PSIS[v] === 32 ? H32 : statsHttp(PSIS[v]);
    if (step >= 2 && q.auc >= 0.9995) mark();
  };

  return (
    <Frame
      readout={
        <Readout
          label={`Submuestra ψ = ${psi}`}
          value={`AUC ${fmt(st.auc, 3)}`}
          sub={ver ? `las ${COPIAS} copias quedan en el puesto ${st.puesto} de 600` : "600 conexiones reales"}
        />
      }
      controls={
        step >= 1 ? (
          <>
            <Btn active={ver} onClick={() => setVer(!ver)}>
              Mostrar ataques
            </Btn>
            {step >= 2 && <Range label="ψ" value={pi} min={0} max={PSIS.length - 1} step={1} onChange={set} format={(v) => String(PSIS[v])} />}
            {step === 2 && <RetoBadge done={done}>AUC 1,000</RetoBadge>}
          </>
        ) : undefined
      }
    >
      <Canvas label="Conexiones http: bytes enviados contra bytes recibidos, con el mapa de calor del bosque">
        {(w, h) => {
          const s = makeScale(w, h, [BOX_H[0], BOX_H[1]], [BOX_H[2], BOX_H[3]], MR);
          return (
            <>
              <Calor s={s} grid={grid} nx={40} ny={40} box={BOX_H} />
              <Axes
                s={s}
                xt={[5, 7, 9, 11]}
                yt={[4, 6, 8, 10]}
                xf={(v) => fmt(v, 0)}
                yf={(v) => fmt(v, 0)}
                xl="log(bytes enviados)"
                yl="log(bytes recibidos)"
              />
              {HTTP.map((p, i) => (
                <circle
                  key={i}
                  cx={s.sx(p.x)}
                  cy={s.sy(p.y)}
                  r={ver && p.ataque ? 5 : 2.8}
                  fill={ver && p.ataque ? CORAL : CYAN}
                  opacity={ver && p.ataque ? 1 : 0.6}
                  stroke={ver && p.ataque ? INK : "#fff"}
                  strokeWidth={ver && p.ataque ? 1.4 : 0.6}
                />
              ))}
              <Layer on={ver}>
                <circle cx={s.sx(10.91)} cy={s.sy(9.03)} r={13} fill="none" stroke={INK} strokeWidth={2} />
                <text x={s.sx(10.91) - 16} y={s.sy(9.03) - 18} fontSize={11} textAnchor="end" fill={INK}>
                  {COPIAS} copias
                </text>
              </Layer>
              <LeyendaCalor s={s} />
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}

