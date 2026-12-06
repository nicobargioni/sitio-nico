"use client";

import { useEffect, useMemo, useState } from "react";
import { Btn, Canvas, Frame, Handle, Layer, Range, Readout, RetoBadge, Scene, Term, clamp, fmt, makeScale, useReto, useStepOverride, useStepReset } from "@/app/academy/_kit";
import { Dendrograma, GRIS, Mancha, Rotulo, altPx, colorDe, escalaCaja, partir, pxAlt } from "./dibujo";
import { HX, HY, NombresHojas, OR_PROM, U_PROM, cajaDendroHelados } from "./escenas-1";
import {
  ENLACE_PTS,
  ENLACES,
  HELADOS,
  HN,
  HP,
  NOMBRE_ENLACE,
  PUENTE_MOVIL_INI,
  aglomerar,
  ari,
  etiquetas,
  memoriaBytes,
  ordenHojas,
  unionesBajo,
  uniformes,
  type Enlace,
  type P,
} from "./math";

/* ═══════════════════════ 4. Cortar el árbol ═══════════════════════ */

const HMAX = U_PROM[HN - 2].h * 1.05;
/** El salto más grande entre dos uniones seguidas. */
const SALTO = (() => {
  let best = 0;
  let i0 = 0;
  for (let i = 1; i < U_PROM.length; i++) {
    const d = U_PROM[i].h - U_PROM[i - 1].h;
    if (d > best) {
      best = d;
      i0 = i;
    }
  }
  return { lo: U_PROM[i0 - 1].h, hi: U_PROM[i0].h, k: HN - i0 };
})();
const CORTE_4 = (U_PROM[HN - 5].h + U_PROM[HN - 4].h) / 2;

export function EscenaCortar() {
  return (
    <Scene
      id="jer-cortar"
      tall
      eyebrow="Decidir cuántos grupos"
      title="Una línea que corta el árbol"
      graphic={(step) => <CortarGraphic step={step} />}
      steps={[
        <>
          <p>
            Para sacar grupos del árbol, lo cortás con una línea. Todas las uniones que quedan antes de la línea se
            respetan; las que quedan después, se deshacen. Cada rama que la línea corta es un grupo.
          </p>
          <p>Con la línea en {fmt(CORTE_4, 1)}, la carta queda en 4 secciones, las mismas de la apertura.</p>
        </>,
        <>
          <p>
            <span className="ac-try">Probá: arrastrá la manija de la línea</span>
            <br />
            Hacia la izquierda, cortás más ramas y salen más grupos chicos. Hacia la derecha, menos grupos y más grandes. El
            árbol es el mismo: sólo cambia dónde lo cortás.
          </p>
        </>,
        <>
          <p>
            ¿Dónde conviene cortar? Una regla práctica: en el <Term k="salto">salto</Term> más grande entre dos uniones
            seguidas, la franja sombreada. Ahí el algoritmo tuvo que estirarse mucho para seguir uniendo, señal de que
            estaba juntando cosas distintas.
          </p>
          <p>
            <span className="ac-try">Probá: dejá la línea dentro de la franja sombreada</span>
            <br />
            En estos helados el salto más grande deja {SALTO.k} grupos: al agua y cremosos. Es una pista, no una ley: si la
            carta necesita 4 secciones, cortás en 4.
          </p>
        </>,
        <>
          <p>
            En scikit-learn tenés las dos formas: pedir la cantidad de grupos con <code>n_clusters=4</code> o pedir la
            altura del corte con <code>distance_threshold</code>, el <Term k="umbral-de-distancia">umbral de distancia</Term>.
          </p>
          <p>
            Esa es la ventaja frente a la lección de K-Means, donde tenés que elegir k antes de empezar: acá calculás una
            vez y probás todos los cortes que quieras.
          </p>
        </>,
      ]}
    />
  );
}

function CortarGraphic({ step }: { step: number }) {
  const [c, setC] = useState(CORTE_4);
  const [done, mark] = useReto("corte-salto");
  const [toco, setToco] = useState(false);
  useStepReset(step, (s) => {
    if (s === 0) setC(CORTE_4);
  });
  const enSalto = c > SALTO.lo && c < SALTO.hi;
  useEffect(() => {
    if (toco && step === 2 && enSalto && !done) mark();
  }, [toco, step, enSalto, done, mark]);
  const k = HN - unionesBajo(U_PROM, c);
  const labs = etiquetas(U_PROM, HN, HN - k, OR_PROM.orden);

  return (
    <Frame
      readout={<Readout label={`Corte en ${fmt(c, 2)}`} value={`${k} ${k === 1 ? "grupo" : "grupos"}`} sub={enSalto && step >= 2 ? "dentro del salto más grande" : "cada color es un grupo"} />}
      controls={step === 2 ? <RetoBadge done={done}>cortar en el salto más grande</RetoBadge> : undefined}
    >
      <Canvas label="Dendrograma de los helados con una línea de corte arrastrable y los grupos que resultan">
        {(w, h) => {
          const { a, b, lado } = partir(w, h, 0.56, 70);
          const caja = cajaDendroHelados(a, true);
          const s = escalaCaja(w, h, b, HX, HY, 16);
          const xc = altPx(caja, c, HMAX, "h");
          const yb = caja.y + caja.h + 14;
          return (
            <>
              {!lado && <line x1={10} x2={w - 10} y1={b.y} y2={b.y} stroke="var(--border)" />}
              <Layer on={step >= 2}>
                <rect x={altPx(caja, SALTO.lo, HMAX, "h")} y={caja.y - 10} width={altPx(caja, SALTO.hi, HMAX, "h") - altPx(caja, SALTO.lo, HMAX, "h")} height={caja.h + 20} fill="rgba(240,82,31,.1)" />
              </Layer>
              <NombresHojas caja={caja} orden={OR_PROM.orden} n={HN} nombre={(i) => HELADOS[i].nombre} color={(i) => colorDe(labs[i])} />
              <Dendrograma u={U_PROM} n={HN} x={OR_PROM.x} labs={labs} color={HN - k} caja={caja} hmax={HMAX} orient="h" grosor={2.2} />
              <line x1={xc} x2={xc} y1={caja.y - 12} y2={yb} stroke="#0a0a0a" strokeWidth={2} strokeDasharray="6 4" />
              <Handle
                cx={xc}
                cy={yb}
                label="Línea de corte"
                pulse={step === 1}
                color="#0a0a0a"
                onDrag={(x) => {
                  setToco(true);
                  setC(clamp(pxAlt(caja, x, HMAX, "h"), 0.02, HMAX * 0.995));
                }}
              />
              {Array.from({ length: k }, (_, g) => (
                <Mancha key={g} pts={HP.filter((_, i) => labs[i] === g).map((p) => [s.sx(p[0]), s.sy(p[1])] as P)} color={colorDe(g)} r={11} />
              ))}
              {HP.map((p, i) => (
                <circle key={i} cx={s.sx(p[0])} cy={s.sy(p[1])} r={5} fill={colorDe(labs[i])} stroke="#fff" strokeWidth={1.2} />
              ))}
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}

/* ═══════════════════════ 5. Cuatro formas de medir entre grupos ═══════════════════════ */

/** Familia real de cada punto: 0 mancha izquierda, 1 mancha derecha, 2 franja. Los puntos del puente no cuentan. */
const VERDAD = ENLACE_PTS.slice(0, 29).map((_, i) => (i < 9 ? 0 : i < 18 ? 1 : 2));

function diagnostico(labs: number[]) {
  const sub = labs.slice(0, 29);
  if (ari(sub, VERDAD) > 0.999) return "encontró las tres familias";
  const out: string[] = [];
  if (sub[0] === sub[9] || new Set(sub.slice(0, 18)).size < 2) out.push("fundió las dos manchas");
  if (new Set(sub.slice(18, 29)).size > 1) out.push("partió la franja");
  const tam = new Map<number, number>();
  labs.forEach((g) => tam.set(g, (tam.get(g) ?? 0) + 1));
  if ([...tam.values()].some((v) => v === 1)) out.push("dejó un punto solo");
  return out.join(" y ") || "mezcló familias";
}

const FORMULA: Record<Enlace, string> = {
  simple: "d(A, B) = mín d(a, b)",
  completo: "d(A, B) = máx d(a, b)",
  promedio: "d(A, B) = promedio de todas las d(a, b)",
  ward: "Δ(A, B) = |A|·|B| / (|A| + |B|) · ‖cA − cB‖²",
};

export function EscenaEnlace() {
  return (
    <Scene
      id="jer-enlace"
      tall
      eyebrow="Distancia entre grupos"
      title="Cuatro reglas, cuatro árboles distintos"
      graphic={(step) => <EnlaceGraphic step={step} />}
      steps={[
        <>
          <p>
            Entre dos puntos la distancia es clara. Entre dos grupos, hay que elegir una regla: el{" "}
            <Term k="enlace">enlace</Term>. Acá hay tres familias de puntos: dos manchas arriba y una franja larga abajo,
            más unos puntos sueltos entre las manchas. Pedimos 3 grupos con cada enlace.
          </p>
          <p className="ac-eq">{FORMULA.simple}</p>
          <p>
            El <Term k="enlace-simple">enlace simple</Term> mira el par de puntos más cercano entre los dos grupos. Basta un
            camino de puntos sueltos para unir dos manchas: es el <Term k="efecto-cadena">efecto cadena</Term>. Y el punto
            más aislado se queda con un grupo para él solo.
          </p>
        </>,
        <>
          <p className="ac-eq">{FORMULA.completo}</p>
          <p>
            El <Term k="enlace-completo">enlace completo</Term> mira el par más lejano. Odia los grupos estirados: para él,
            la franja es enorme porque sus puntas están lejos, y la parte en dos. Para completar 3 grupos, junta las dos
            manchas.
          </p>
        </>,
        <>
          <p className="ac-eq">{FORMULA.promedio}</p>
          <p>
            El <Term k="enlace-promedio">enlace promedio</Term> promedia todas las distancias entre los puntos de un grupo y
            los del otro. Queda en el medio de los dos anteriores, y con estos datos encuentra las tres familias. Es el que
            usamos con los helados.
          </p>
        </>,
        <>
          <p className="ac-eq">{FORMULA.ward}</p>
          <p>
            El <Term k="ward">método de Ward</Term>, el de 1963, une el par que menos agranda la{" "}
            <Term k="suma-de-cuadrados">suma de cuadrados</Term> dentro de los grupos: cuánto se alejan los puntos del{" "}
            <Term k="centroide">centro</Term> de su grupo. Arma grupos compactos y de tamaño parecido, y acá también
            acierta. Es el enlace que usa scikit-learn si no le decís nada.
          </p>
        </>,
        <>
          <p>
            <span className="ac-try">Probá: con enlace simple, arrastrá el punto suelto</span>
            <br />
            Desafío: llevalo a un lugar donde el enlace simple encuentre las tres familias. Un solo punto cambia el árbol
            entero.
          </p>
          <p>
            No hay un enlace ganador. Simple sirve para formas raras y alargadas si no hay puentes; completo y Ward, para
            grupos redondos; promedio es el término medio. Probá varios y mirá los grupos.
          </p>
        </>,
      ]}
    />
  );
}

function EnlaceGraphic({ step }: { step: number }) {
  const porDefecto: Enlace = (["simple", "completo", "promedio", "ward", "simple"] as Enlace[])[step] ?? "simple";
  const [enl, setEnl] = useStepOverride<Enlace>(step, porDefecto);
  const [mov, setMov] = useState<P>(PUENTE_MOVIL_INI);
  const [done, mark] = useReto("puente-simple");
  const [toco, setToco] = useState(false);
  const pts = useMemo(() => [...ENLACE_PTS, mov], [mov]);
  const n = pts.length;
  const u = useMemo(() => aglomerar(pts, enl), [pts, enl]);
  const { orden, x } = useMemo(() => ordenHojas(u, n), [u, n]);
  const labs = etiquetas(u, n, n - 3, orden);
  const diag = diagnostico(labs);
  const ok = diag === "encontró las tres familias";
  useEffect(() => {
    if (toco && enl === "simple" && ok && !done) mark();
  }, [toco, enl, ok, done, mark]);

  return (
    <Frame
      readout={<Readout label={`Enlace ${NOMBRE_ENLACE[enl].toLowerCase()} · 3 grupos`} value={ok ? "✓ acierta" : "✗ se equivoca"} sub={diag} />}
      controls={
        <>
          {ENLACES.map((e) => (
            <Btn key={e} active={enl === e} onClick={() => setEnl(e)}>
              {NOMBRE_ENLACE[e]}
            </Btn>
          ))}
          {step === 4 && <RetoBadge done={done}>simple con las tres familias</RetoBadge>}
        </>
      }
    >
      <Canvas label="Dos manchas, una franja y puntos sueltos, agrupados en tres con el enlace elegido">
        {(w, h) => {
          const { a, b, lado } = partir(w, h, 0.62, 70);
          const s = escalaCaja(w, h, a, [0.5, 9.5], [0.8, 8.2], 14);
          const hmax = u[n - 2].h * 1.05;
          const caja = { x: b.x + 14, y: b.y + 12, w: b.w - 28, h: b.h - 34 };
          return (
            <>
              {!lado && <line x1={10} x2={w - 10} y1={b.y} y2={b.y} stroke="var(--border)" />}
              {[0, 1, 2].map((g) => (
                <Mancha key={g} pts={pts.filter((_, i) => labs[i] === g).map((p) => [s.sx(p[0]), s.sy(p[1])] as P)} color={colorDe(g)} r={12} />
              ))}
              {pts.map((p, i) => (i === n - 1 ? null : <circle key={i} cx={s.sx(p[0])} cy={s.sy(p[1])} r={5} fill={colorDe(labs[i])} stroke="#fff" strokeWidth={1.2} />))}
              <Handle
                cx={s.sx(mov[0])}
                cy={s.sy(mov[1])}
                r={7}
                color={colorDe(labs[n - 1])}
                pulse={step === 4}
                label="Punto suelto"
                onDrag={(px, py) => {
                  setToco(true);
                  setMov([clamp(s.ix(px), 0.6, 9.4), clamp(s.iy(py), 0.9, 8.1)]);
                }}
              />
              <Dendrograma u={u} n={n} x={x} labs={labs} color={n - 3} caja={caja} hmax={hmax} orient="v" grosor={1.6} />
              <Rotulo x={caja.x} y={caja.y + caja.h + 16} size={11} weight={500} color="#6b7280">
                dendrograma
              </Rotulo>
              <Layer on={step === 0}>
                <Rotulo x={s.sx(5)} y={s.sy(7.4)} anchor="middle" size={11.5}>
                  puente
                </Rotulo>
              </Layer>
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}


/* ═══════════════════════ 6. Dónde falla ═══════════════════════ */

const NS = [100, 300, 1000, 3000, 10000, 30000, 100000, 300000, 1000000];
const HELADOS_X10: number[][] = HP.map((p) => [p[0], p[1] * 10]);

function bytes(b: number) {
  if (b < 1e6) return `${fmt(b / 1e3, 0)} kB`;
  if (b < 1e9) return `${fmt(b / 1e6, b < 1e7 ? 1 : 0)} MB`;
  if (b < 1e12) return `${fmt(b / 1e9, b < 1e10 ? 1 : 0)} GB`;
  return `${fmt(b / 1e12, 0)} TB`;
}

export function EscenaFalla() {
  return (
    <Scene
      id="jer-falla"
      tall
      eyebrow="Dónde falla"
      title="Siempre te da un árbol, aunque no haya nada"
      graphic={(step) => <FallaGraphic step={step} />}
      steps={[
        <>
          <p>
            Estos 22 puntos salieron al azar, parejos en todo el cuadrado: no hay grupos. Igual el algoritmo arma un árbol
            prolijo y, si cortás en 3, te devuelve 3 grupos con colores lindos.
          </p>
          <p>
            <span className="ac-try">Probá: pedí otra muestra al azar</span>
            <br />
            Cada vez sale un árbol distinto y convincente. Que haya árbol no prueba que haya grupos: buscá saltos claros en
            el dendrograma antes de creerle.
          </p>
        </>,
        <>
          <p>
            Otro error común: las unidades. Si la cremosidad se mide de 0 a 100 y el dulzor de 0 a 10, la cremosidad
            domina la distancia y los grupos pasan a ser franjas horizontales.
          </p>
          <p>
            <span className="ac-try">Probá: alterná la escala de la cremosidad</span>
            <br />
            Los mismos 12 sabores, 4 grupos, otra carta. Antes de agrupar, llevá todas las columnas a una escala común: es
            el <Term k="escalado">escalado</Term>.
          </p>
        </>,
        <>
          <p>
            El tercer problema es el tamaño. El algoritmo guarda la distancia entre cada par de filas, la{" "}
            <Term k="matriz-de-distancias">matriz de distancias</Term>: n·(n − 1)/2 números.
          </p>
          <p className="ac-eq">memoria ≈ n² / 2 × 8 bytes</p>
          <p>
            <span className="ac-try">Probá: mové la cantidad de filas</span>
            <br />
            Con mil filas son unos 4 MB. Con cien mil, 40 GB, más que la memoria de una notebook común. La memoria crece
            con el cuadrado de las filas: <Term k="complejidad-cuadratica">complejidad cuadrática</Term>.
          </p>
        </>,
        <>
          <p>Las dudas que seguro ya tenés:</p>
          <p>
            <strong>«¿Y si una unión del principio estuvo mal?»</strong> Queda así. El algoritmo es{" "}
            <Term k="voraz">voraz</Term>: nunca deshace una unión, aunque más adelante convenga.
          </p>
          <p>
            <strong>«¿Y con millones de filas?»</strong> Una salida común es resumir primero (por ejemplo, con K-Means en
            unos cientos de centros) y armar el árbol sobre esos resúmenes.
          </p>
          <p>
            <strong>«¿Y si mis grupos tienen formas raras y hay ruido?»</strong> Para eso está DBSCAN, la lección siguiente.
          </p>
        </>,
      ]}
    />
  );
}

function FallaGraphic({ step }: { step: number }) {
  const [semilla, setSemilla] = useState(7);
  const [x10, setX10] = useStepOverride(step, step === 1);
  const [ni, setNi] = useStepOverride(step, 2);
  const memoria = step >= 2;

  const azar = useMemo(() => uniformes(semilla), [semilla]);
  const vista = step === 0 ? "azar" : "escala";
  const datos: number[][] = vista === "azar" ? azar : x10 ? HELADOS_X10 : HP;
  const k = vista === "azar" ? 3 : 4;
  const u = useMemo(() => aglomerar(datos, vista === "azar" ? "ward" : "promedio"), [datos, vista]);
  const n = datos.length;
  const { orden, x } = useMemo(() => ordenHojas(u, n), [u, n]);
  const labs = etiquetas(u, n, n - k, orden);
  const nFilas = NS[ni];

  if (memoria) {
    return (
      <Frame
        readout={<Readout label={`${fmt(nFilas, 0)} filas`} value={bytes(memoriaBytes(nFilas))} sub={`${fmt((nFilas * (nFilas - 1)) / 2, 0)} distancias guardadas`} />}
        controls={<Range label="Filas" value={ni} min={0} max={NS.length - 1} step={1} onChange={setNi} format={(v) => fmt(NS[v], 0)} />}
      >
        <Canvas label="Memoria que ocupa la matriz de distancias según la cantidad de filas">
          {(w, h) => {
            const s = makeScale(w, h, [2, 6], [4, 13.4], { L: 64, R: 30, T: 84, B: 44 });
            const curva = Array.from({ length: 41 }, (_, i) => 2 + i * 0.1).map((lx) => [s.sx(lx), s.sy(Math.log10(memoriaBytes(10 ** lx)))]);
            const lx = Math.log10(nFilas);
            const ly = Math.log10(memoriaBytes(nFilas));
            const ref: [number, string][] = [
              [Math.log10(16e9), "16 GB · una notebook"],
              [Math.log10(1e12), "1 TB"],
            ];
            return (
              <>
                {[2, 3, 4, 5, 6].map((t) => (
                  <g key={t}>
                    <line x1={s.sx(t)} x2={s.sx(t)} y1={s.T} y2={h - s.B} stroke="rgba(10,10,15,.06)" />
                    <text x={s.sx(t)} y={h - s.B + 17} textAnchor={t === 6 ? "end" : t === 2 ? "start" : "middle"} fontSize={11.5} fill="var(--muted)">
                      {["100", "1 mil", "10 mil", "100 mil", "1 millón"][t - 2]}
                    </text>
                  </g>
                ))}
                {[5, 7, 9, 11, 13].map((t, i) => (
                  <text key={t} x={s.L - 7} y={s.sy(t) + 4} textAnchor="end" fontSize={11.5} fill="var(--muted)">
                    {["100 kB", "10 MB", "1 GB", "100 GB", "10 TB"][i]}
                  </text>
                ))}
                {ref.map(([y, t]) => (
                  <g key={t}>
                    <line x1={s.L} x2={w - s.R} y1={s.sy(y)} y2={s.sy(y)} stroke={GRIS} strokeDasharray="4 4" />
                    <Rotulo x={s.L + 6} y={s.sy(y) - 6} size={11} weight={500} color="#6b7280">
                      {t}
                    </Rotulo>
                  </g>
                ))}
                <path d={`M${curva.map((p) => p.join(",")).join("L")}`} fill="none" stroke="var(--coral)" strokeWidth={3} />
                <circle cx={s.sx(lx)} cy={s.sy(ly)} r={7} fill="#fff" stroke="var(--coral)" strokeWidth={3} />
                <text x={s.L + (w - s.L - s.R) / 2} y={h - 6} textAnchor="middle" fontSize={12} fill="var(--muted)">
                  filas (escala logarítmica)
                </text>
              </>
            );
          }}
        </Canvas>
      </Frame>
    );
  }

  return (
    <Frame
      readout={
        vista === "azar" ? (
          <Readout label={`22 puntos al azar · muestra ${semilla - 6}`} value="3 grupos" sub="el árbol se arma igual" />
        ) : (
          <Readout label={x10 ? "Cremosidad de 0 a 100" : "Las dos de 0 a 10"} value="4 grupos" sub={x10 ? "manda la cremosidad" : "las dos columnas pesan igual"} />
        )
      }
      controls={
        vista === "azar" ? (
          <Btn solid onClick={() => setSemilla(semilla + 1)}>
            Otra muestra
          </Btn>
        ) : (
          <>
            <Btn active={!x10} onClick={() => setX10(false)}>
              Misma escala
            </Btn>
            <Btn active={x10} onClick={() => setX10(true)}>
              Cremosidad × 10
            </Btn>
          </>
        )
      }
    >
      <Canvas label="Puntos agrupados y su dendrograma">
        {(w, h) => {
          const { a, b, lado } = partir(w, h, 0.5, 70);
          const s = vista === "azar" ? escalaCaja(w, h, a, [0, 10], [0, 10], 16) : escalaCaja(w, h, a, HX, HY, 16);
          const pts = vista === "azar" ? azar : HP;
          const hmax = u[n - 2].h * 1.05;
          const caja = vista === "azar" ? { x: b.x + 14, y: b.y + 12, w: b.w - 28, h: b.h - 34 } : cajaDendroHelados(b, true);
          return (
            <>
              {!lado && <line x1={10} x2={w - 10} y1={b.y} y2={b.y} stroke="var(--border)" />}
              <rect x={s.sx(vista === "azar" ? 0 : 2)} y={s.sy(vista === "azar" ? 10 : 9.5)} width={s.sx(vista === "azar" ? 10 : 9.5) - s.sx(vista === "azar" ? 0 : 2)} height={s.sy(vista === "azar" ? 0 : 0.5) - s.sy(vista === "azar" ? 10 : 9.5)} fill="none" stroke="rgba(10,10,15,.12)" />
              {Array.from({ length: k }, (_, g) => (
                <Mancha key={g} pts={pts.filter((_, i) => labs[i] === g).map((p) => [s.sx(p[0]), s.sy(p[1])] as P)} color={colorDe(g)} r={11} />
              ))}
              {pts.map((p, i) => (
                <circle key={i} cx={s.sx(p[0])} cy={s.sy(p[1])} r={5} fill={colorDe(labs[i])} stroke="#fff" strokeWidth={1.2} />
              ))}
              {vista === "escala" && <NombresHojas caja={caja} orden={orden} n={n} nombre={(i) => HELADOS[i].nombre} color={(i) => colorDe(labs[i])} />}
              <Dendrograma u={u} n={n} x={x} labs={labs} color={n - k} caja={caja} hmax={hmax} orient={vista === "azar" ? "v" : "h"} grosor={1.8} />
              {vista === "escala" && (
                <Rotulo x={a.x + 18} y={a.y + a.h - 6} size={11} weight={500} color="#6b7280">
                  {x10 ? "↕ cremosidad ×10 en la distancia" : "dulzor → · cremosidad ↑"}
                </Rotulo>
              )}
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}

