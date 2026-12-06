"use client";

import { useEffect, useState } from "react";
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
  useAnimated,
  useReto,
  useStepEffect,
  useStepReset,
} from "@/app/academy/_kit";
import { Centro, Etiqueta, GRUPO, MiniCurva, Puntos, SIN, Zonas, escalaIgual, ticksEn } from "./comun";
import {
  CUATRO,
  CUATRO_MEJOR,
  CUATRO_X,
  CUATRO_Y,
  SENAL,
  TIENDA,
  TIENDA_MEJOR,
  TIENDA_X,
  TIENDA_Y,
  asignar,
  correr,
  errorCuant,
  inercia,
  inicioAzar,
  mover,
  nivelDe,
  nivelesParejos,
  pasoLloyd,
  type C,
} from "./math";

const flat = (cs: C[]) => cs.flat();
const unflat = (v: number[]): C[] => Array.from({ length: v.length / 2 }, (_, i) => [v[2 * i], v[2 * i + 1]]);

/* ═══════════════════════ 1. Tus clientes, sin etiquetas ═══════════════════════ */

const XL_T = "Compras en el año";
const YL_T = "Gasto por compra (decenas de USD)";
const INICIO_VOS: C[] = [
  [5.6, 9.6],
  [6.4, 4.2],
  [10.6, 1.6],
];
const J_MEJOR = TIENDA_MEJOR.J;

export function EscenaVos() {
  return (
    <Scene
      id="km-vos"
      eyebrow="Empecemos por vos"
      title="Nadie te dice qué grupos hay"
      graphic={(step) => <VosGraphic step={step} />}
      steps={[
        <>
          <p>
            Tenés una tienda online y querés mandar tres campañas distintas: una para cada tipo de cliente. Eso se llama
            <Term k="segmentacion">segmentar</Term>. El problema es
            que nadie te dijo qué tipos de cliente hay.
          </p>
          <p>
            Cada punto es un cliente: más a la derecha, más compras en el año; más arriba, más gasta en cada compra. (Son
            datos ilustrativos.) Fijate en algo nuevo: los puntos son todos <strong>grises</strong>. En las lecciones de{" "}
            <Term k="aprendizaje-supervisado">aprendizaje supervisado</Term> cada punto traía su color, su <Term k="etiqueta">etiqueta</Term>. Acá no hay ninguna.
          </p>
        </>,
        <>
          <p>
            Armá vos los tres grupos. Cada cruz es el <Term k="centroide">centro</Term> de un grupo, y cada cliente se
            pinta del color del centro que tiene más cerca. Las zonas de fondo muestran hasta dónde llega cada centro: un{" "}
            <Term k="voronoi">diagrama de Voronoi</Term>.
          </p>
          <p>
            <span className="ac-try">Probá: arrastrá las tres cruces</span>
            <br />
            Arriba ves un número que baja cuando cada cliente queda cerca de su centro.
          </p>
        </>,
        <>
          <p>
            Ese número es la <Term k="inercia">inercia</Term>: la suma, cliente por cliente, de la distancia a su centro
            elevada al cuadrado. Grupos apretados dan inercia chica.
          </p>
          <p>
            Acá aparece la pregunta que atraviesa todo el <Term k="aprendizaje-no-supervisado">aprendizaje no supervisado</Term>:
            sin una respuesta correcta para comparar, <strong>¿cómo sabés si tus grupos están bien?</strong> Nadie te puede
            decir «le erraste en este cliente». Lo único que tenés es una medida que vos elegiste, como la inercia.
          </p>
          <p>Desafío: dejá la inercia a menos de 5 % de la mejor que existe con tres grupos.</p>
        </>,
        <>
          <p>
            Lo que hiciste a mano tiene nombre: <strong><Term k="k-means">K-Means</Term></strong>. Le pedís k grupos (acá
            k = 3) y busca los k centros que dejan la inercia más chica. Es el algoritmo de{" "}
            <Term k="clustering">clustering</Term> más usado del mundo.
          </p>
          <p>
            <span className="ac-try">Probá: tocá «Que lo haga K-Means»</span>
            <br />
            Arranca desde tus cruces y las lleva solo hasta el fondo. En esta lección vas a ver cómo, por qué a veces se
            queda a mitad de camino, cómo elegir k y cuándo te devuelve grupos que no existen.
          </p>
        </>,
      ]}
    />
  );
}

function VosGraphic({ step }: { step: number }) {
  const [v, setV, jump] = useAnimated(flat(INICIO_VOS));
  const [done, mark] = useReto("inercia-cerca");
  const cs = unflat(v);
  const lab = asignar(TIENDA, cs);
  const J = inercia(TIENDA, lab, cs);
  const exceso = J / J_MEJOR - 1;
  useEffect(() => {
    if (step === 2 && exceso < 0.05 && !done) mark();
  }, [step, exceso, done, mark]);

  const pintado = step >= 1;
  const runKM = () => {
    const r = correr(TIENDA, cs);
    setV(flat(r.cs), 1100);
  };

  return (
    <Frame
      readout={
        step === 0 ? (
          <Readout label="Clientes" value={`${TIENDA.length}`} sub="sin ninguna etiqueta" />
        ) : (
          <Readout
            label={step === 1 ? "Qué tan apretados están tus grupos" : "Inercia de tus grupos"}
            value={fmt(J, 1)}
            sub={step >= 2 ? `la mejor posible: ${fmt(J_MEJOR, 1)} (${exceso < 0.0005 ? "llegaste" : `+${fmt(exceso * 100, 0)} %`})` : "más chico, más apretados"}
          />
        )
      }
      controls={
        step >= 2 ? (
          <>
            {step === 2 && <RetoBadge done={done}>inercia a menos de 5 % de la mejor</RetoBadge>}
            {step === 3 && (
              <Btn solid onClick={runKM}>
                Que lo haga K-Means
              </Btn>
            )}
            <Btn onClick={() => setV(flat(INICIO_VOS), 600)}>Volver al inicio</Btn>
          </>
        ) : undefined
      }
    >
      <Canvas label="Clientes de una tienda según compras en el año y gasto por compra, agrupados por el centro más cercano">
        {(w, h) => {
          const s = escalaIgual(w, h, TIENDA_X, TIENDA_Y, MR);
          return (
            <>
              <Layer on={pintado}>
                <Zonas cs={cs} s={s} />
              </Layer>
              <Axes s={s} xt={ticksEn(0, 12, s.x0, s.x1, 4)} yt={ticksEn(0, 12, s.y0, s.y1, 4)} xl={XL_T} yl={YL_T} />
              <Puntos pts={TIENDA} s={s} lab={pintado ? lab : undefined} />
              <Layer on={step === 2 || step === 3}>
                {TIENDA_MEJOR.cs.map((c, k) => (
                  <Centro key={k} c={c} s={s} k={k} ghost size={6} />
                ))}
              </Layer>
              <Layer on={pintado} interactive={pintado}>
                {cs.map((c, k) => (
                  <g key={k}>
                    <Centro c={c} s={s} k={k} />
                    {pintado && (
                      <Handle
                        cx={s.sx(c[0])}
                        cy={s.sy(c[1])}
                        r={6}
                        color={GRUPO[k]}
                        fill="transparent"
                        pulse={step === 1}
                        label={`Centro del grupo ${k + 1}`}
                        onDrag={(px, py) => {
                          const n = [...v];
                          n[2 * k] = clamp(s.ix(px), TIENDA_X[0], TIENDA_X[1]);
                          n[2 * k + 1] = clamp(s.iy(py), TIENDA_Y[0], TIENDA_Y[1]);
                          jump(n);
                        }}
                      />
                    )}
                  </g>
                ))}
              </Layer>
              <Layer on={step === 2}>
                <Etiqueta x={s.w - s.R - 6} y={s.h - s.B - 8} anchor="end" color="#565f6b" size={11.5}>
                  cruces negras finas: la mejor solución
                </Etiqueta>
              </Layer>
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}

/* ═══════════════════════ 2. Lloyd, 1957 ═══════════════════════ */

const N_S = SENAL.length;
const ERR_5 = errorCuant([1, 2, 3, 4, 5].reduce((lv) => pasoLloyd(lv), nivelesParejos(4)));

export function EscenaLloyd() {
  return (
    <Scene
      id="km-historia"
      eyebrow="De dónde sale · 1957"
      title="Mandar una voz por teléfono con pocos números"
      graphic={(step) => <LloydGraphic step={step} />}
      steps={[
        <>
          <span className="ac-year">1957</span>
          <p>
            Stuart Lloyd trabajaba en los Laboratorios Bell, en Estados Unidos, en la <Term k="pcm">modulación por
            impulsos codificados</Term> (PCM, por <em>pulse-code modulation</em>): convertir una voz en una lista de números
            para mandarla por cable.
          </p>
          <p>
            Cada punto es una muestra de la señal. Para mandarla barata, cada muestra se redondea a uno de pocos{" "}
            <strong>niveles</strong>, y eso se llama <Term k="cuantizacion">cuantizar</Term>: las líneas de colores. La escalera negra es lo que llega del otro lado. (La señal es
            ilustrativa.)
          </p>
        </>,
        <>
          <p>
            Su pregunta: ¿dónde pongo los niveles para que el <Term k="mse">error cuadrático medio</Term> entre la señal y la
            escalera sea el más chico posible? Con niveles parejos, el error es {fmt(errorCuant(nivelesParejos(4)), 4)}.
          </p>
          <p>
            <span className="ac-try">Probá: tocá «Paso de Lloyd» varias veces</span>
            <br />
            Cada nivel se muda al promedio de las muestras que le tocan. Después cada muestra vuelve a elegir su nivel más
            cercano. Y otra vez. A los cinco pasos el error baja a {fmt(ERR_5, 4)} y
            los niveles dejan de moverse.
          </p>
        </>,
        <>
          <p>
            Eso es K-Means en una sola dimensión: los niveles son los centros y cada muestra pertenece al nivel más cercano.
          </p>
          <p>
            <span className="ac-try">Probá: cambiá la cantidad de niveles</span>
            <br />
            Más niveles, menos error, pero cada muestra cuesta más bits de mandar. Elegir k siempre es negociar entre
            simplicidad y fidelidad.
          </p>
        </>,
        <>
          <p>
            Lloyd lo dejó en un informe interno de Bell en 1957 y recién lo publicó en una revista en{" "}
            <span className="ac-k">1982</span>, en <em>IEEE Transactions on Information Theory</em>. Mientras tanto, en{" "}
            <span className="ac-k">1967</span>, el estadístico James MacQueen le puso el nombre que quedó: «k-means», k
            promedios.
          </p>
          <p>
            Por eso en sklearn el algoritmo clásico se llama <code>algorithm=&quot;lloyd&quot;</code>. La misma idea sigue
            comprimiendo cosas: reducir una foto a 16 colores es K-Means sobre los colores de sus píxeles.
          </p>
        </>,
      ]}
    />
  );
}

function LloydGraphic({ step }: { step: number }) {
  const [k, setK] = useState(4);
  const [lv, setLv] = useState(() => nivelesParejos(4));
  const [pasos, setPasos] = useState(0);
  useStepReset(step, (s) => {
    if (s <= 1) {
      setK(4);
      setLv(nivelesParejos(4));
      setPasos(0);
    }
  });
  const err = errorCuant(lv);
  const quieto = pasoLloyd(lv).every((l, i) => Math.abs(l - lv[i]) < 1e-6);
  const cambiarK = (n: number) => {
    setK(n);
    setLv(nivelesParejos(n));
    setPasos(0);
  };

  return (
    <Frame
      readout={<Readout label="Error cuadrático medio" value={fmt(err, 4)} sub={`${k} niveles · ${pasos} ${pasos === 1 ? "paso" : "pasos"} de Lloyd${quieto && pasos > 0 ? " · quieto" : ""}`} />}
      controls={
        step >= 1 ? (
          <>
            <Btn
              solid
              disabled={quieto}
              onClick={() => {
                setLv(pasoLloyd(lv));
                setPasos(pasos + 1);
              }}
            >
              Paso de Lloyd
            </Btn>
            <Btn onClick={() => cambiarK(k)}>Reiniciar</Btn>
            {step >= 2 && <Range label="Niveles" value={k} min={2} max={7} step={1} onChange={cambiarK} format={(v) => fmt(v, 0)} />}
          </>
        ) : undefined
      }
    >
      <Canvas label="Muestras de una señal y los niveles a los que se redondea cada una">
        {(w, h) => {
          const s = makeScale(w, h, [-1, N_S], [-1.05, 1.05], { ...MR, R: 34 });
          const q = SENAL.map((v) => lv[nivelDe(v, lv)]);
          const esc = q.map((y, i) => `${s.sx(i - 0.5)},${s.sy(y)} ${s.sx(i + 0.5)},${s.sy(y)}`).join(" ");
          return (
            <>
              <Axes s={s} xt={[0, 30, 60, 90]} yt={[-1, -0.5, 0, 0.5, 1]} yf={(t) => fmt(t, 1)} xl="Muestra (tiempo)" yl="Amplitud" />
              {lv.map((l, i) => (
                <g key={i} style={{ transition: "transform .4s ease" }}>
                  <line x1={s.L} x2={s.w - s.R} y1={s.sy(l)} y2={s.sy(l)} stroke={GRUPO[i]} strokeWidth={1.6} strokeDasharray="6 4" />
                  <text x={s.w - s.R + 4} y={s.sy(l) + 4} fontSize={11} fill={GRUPO[i]} fontWeight={600}>
                    {fmt(l, 2)}
                  </text>
                </g>
              ))}
              <polyline points={esc} fill="none" stroke="#0a0a0a" strokeWidth={1.8} />
              {SENAL.map((v, i) => (
                <circle key={i} cx={s.sx(i)} cy={s.sy(v)} r={3.4} fill={GRUPO[nivelDe(v, lv)]} stroke="#fff" strokeWidth={1} />
              ))}
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}

/* ═══════════════════════ 3. Asignar y mover ═══════════════════════ */

const XL_4 = "x₁";
const YL_4 = "x₂";
const INICIO_ALG = inicioAzar(CUATRO, 4, 3);

export function EscenaAlgoritmo() {
  return (
    <Scene
      id="km-algoritmo"
      eyebrow="La teoría"
      title="Dos pasos que se repiten hasta que nada cambia"
      graphic={(step) => <AlgGraphic step={step} />}
      steps={[
        <>
          <p>
            Primero, la pregunta: ¿qué quiere decir «buenos grupos»? K-Means responde con una cuenta. Cada raya une un punto
            con su centro; la cuenta suma esas rayas elevadas al cuadrado:
          </p>
          <div className="ac-eq">J = Σᵢ ‖xᵢ − μ₍ᵢ₎‖²</div>
          <p>
            xᵢ es cada punto, μ₍ᵢ₎ el centro de su grupo y ‖·‖ la <Term k="distancia-euclidea">distancia en línea recta</Term>.
            J es la <Term k="inercia">inercia</Term>. Probar todas las formas de repartir 126 puntos en 4 grupos es imposible: son más de 10⁷⁴. Hace falta
            un atajo.
          </p>
        </>,
        <>
          <h3>Paso 1: asignar</h3>
          <p>
            Arrancamos con cuatro centros tirados al azar. Con los centros quietos, lo mejor que puede hacer cada punto es
            irse con el más cercano: así su raya es la más corta posible.
          </p>
          <p>
            <span className="ac-try">Probá: tocá «1 · Asignar»</span>
            <br />
            Los puntos se pintan. También podés arrastrar las cruces antes de empezar.
          </p>
        </>,
        <>
          <h3>Paso 2: mover</h3>
          <p>Ahora, con los grupos quietos, ¿dónde conviene poner cada centro? En el promedio de sus puntos:</p>
          <div className="ac-eq">μₖ = (1 / nₖ) · Σ xᵢ  (los xᵢ del grupo k)</div>
          <p>
            El promedio es justo el lugar que hace más chica la suma de distancias al cuadrado. Por eso se llama{" "}
            <Term k="centroide">centroide</Term>. <span className="ac-try">Probá: tocá «2 · Mover»</span>
          </p>
        </>,
        <>
          <p>
            Ninguno de los dos pasos puede subir la inercia: cada uno la baja o la deja igual. Por eso el algoritmo siempre
            termina: cuando asignar ya no cambia a nadie de grupo, llegó a la <Term k="convergencia">convergencia</Term>.
          </p>
          <p>
            <span className="ac-try">Probá: alterná Asignar y Mover hasta que se quede quieto</span>
            <br />
            La curva de abajo muestra la inercia en cada vuelta. Ojo con la palabra «termina»: termina en un fondo, que no
            siempre es el más hondo. Eso es lo que sigue.
          </p>
        </>,
      ]}
    />
  );
}

function AlgGraphic({ step }: { step: number }) {
  const [v, setV, jump] = useAnimated(flat(INICIO_ALG));
  const [lab, setLab] = useState<number[] | null>(null);
  const [hist, setHist] = useState<number[]>([]);
  const [vueltas, setVueltas] = useState(0);
  useStepReset(step, (s, prev) => {
    if (s === 1 || (s === 0 && prev > 0)) {
      setLab(null);
      setHist([]);
      setVueltas(0);
    }
  });
  useStepEffect(step, (s) => {
    if (s === 1) jump(flat(INICIO_ALG));
  });

  const cs = unflat(v);
  const verFinal = step === 0;
  const csVis = verFinal ? CUATRO_MEJOR.cs : cs;
  const labVis = verFinal ? CUATRO_MEJOR.lab : lab;
  const J = labVis ? inercia(CUATRO, labVis, csVis) : NaN;
  const nuevaAsig = asignar(CUATRO, cs);
  const sinCambios = lab !== null && nuevaAsig.every((l, i) => l === lab[i]);
  const movido = lab !== null && mover(CUATRO, lab, cs).every((c, k) => Math.abs(c[0] - cs[k][0]) < 1e-9 && Math.abs(c[1] - cs[k][1]) < 1e-9);
  const fin = sinCambios && movido;

  const doAsignar = () => {
    setLab(nuevaAsig);
    setHist((hh) => [...hh, inercia(CUATRO, nuevaAsig, cs)]);
  };
  const doMover = () => {
    if (!lab) return;
    const nc = mover(CUATRO, lab, cs);
    setV(flat(nc), 650);
    setHist((hh) => [...hh, inercia(CUATRO, lab, nc)]);
    setVueltas((n) => n + 1);
  };

  return (
    <Frame
      readout={
        verFinal ? (
          <Readout label="Inercia J (suma de rayas²)" value={fmt(J, 1)} sub="la mejor solución con 4 grupos" />
        ) : (
          <Readout
            label="Inercia J"
            value={labVis ? fmt(J, 1) : "—"}
            sub={labVis ? `${vueltas} ${vueltas === 1 ? "vuelta" : "vueltas"}${fin ? " · convergió" : ""}` : "todavía nadie tiene grupo"}
          />
        )
      }
      controls={
        step >= 1 ? (
          <>
            <Btn solid={!lab || (movido && !sinCambios)} onClick={doAsignar} disabled={sinCambios}>
              1 · Asignar
            </Btn>
            {step >= 2 && (
              <Btn solid={!!lab && !movido} onClick={doMover} disabled={!lab || movido}>
                2 · Mover
              </Btn>
            )}
            <Btn
              onClick={() => {
                jump(flat(INICIO_ALG));
                setLab(null);
                setHist([]);
                setVueltas(0);
              }}
            >
              Reiniciar
            </Btn>
          </>
        ) : undefined
      }
    >
      <Canvas label="Puntos en cuatro grupos, con los centros y las rayas que unen cada punto con su centro">
        {(w, h) => {
          const s = escalaIgual(w, h, CUATRO_X, CUATRO_Y, MR);
          const mw = Math.min(190, w * 0.42);
          return (
            <>
              <Axes s={s} xt={ticksEn(0, 12, s.x0, s.x1, 4)} yt={ticksEn(0, 10, s.y0, s.y1, 4)} xl={XL_4} yl={YL_4} />
              {labVis && (
                <g aria-hidden>
                  {CUATRO.map((p, i) => (
                    <line key={i} x1={s.sx(p.x)} y1={s.sy(p.y)} x2={s.sx(csVis[labVis[i]][0])} y2={s.sy(csVis[labVis[i]][1])} stroke={GRUPO[labVis[i]]} strokeOpacity={0.35} />
                  ))}
                </g>
              )}
              <Puntos pts={CUATRO} s={s} lab={labVis ?? undefined} />
              {csVis.map((c, k) => (
                <Centro key={k} c={c} s={s} k={k} />
              ))}
              {step === 1 &&
                !lab &&
                cs.map((c, k) => (
                  <Handle
                    key={k}
                    cx={s.sx(c[0])}
                    cy={s.sy(c[1])}
                    r={6}
                    color={GRUPO[k]}
                    fill="transparent"
                    label={`Centro inicial ${k + 1}`}
                    onDrag={(px, py) => {
                      const n = [...v];
                      n[2 * k] = clamp(s.ix(px), CUATRO_X[0], CUATRO_X[1]);
                      n[2 * k + 1] = clamp(s.iy(py), CUATRO_Y[0], CUATRO_Y[1]);
                      jump(n);
                    }}
                  />
                ))}
              <Layer on={step >= 3 && hist.length > 0}>
                <MiniCurva x={s.w - s.R - mw - 4} y={s.T - 62} w={mw} h={70} data={hist.length ? hist : [0]} titulo="inercia en cada paso" color={SIN} />
              </Layer>
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}
