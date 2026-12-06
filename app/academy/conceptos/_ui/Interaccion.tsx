"use client";

/**
 * Mini laboratorios de las páginas de conceptos. Reutilizan el kit de lecciones (Frame, Canvas, Handle, Range…)
 * y sus estilos vía <LeccionRaiz>. Datos con semilla fija: el lector ve siempre los mismos números.
 */

import { useMemo, useState, type ReactNode } from "react";
import {
  Axes,
  Btn,
  CORAL,
  CYAN,
  Canvas,
  Frame,
  Handle,
  LeccionRaiz,
  M,
  MR,
  Range,
  Readout,
  clamp,
  fmt,
  makeScale,
  rng,
} from "@/app/academy/_kit";

export type TipoInteraccion = "complejidad" | "regularizacion" | "descenso" | "distancia" | "vecino" | "umbral";

export default function Interaccion({ tipo }: { tipo: TipoInteraccion }) {
  return (
    <LeccionRaiz slug="conceptos">
      <div>
        {tipo === "complejidad" && <Complejidad modo="grado" />}
        {tipo === "regularizacion" && <Complejidad modo="lambda" />}
        {tipo === "descenso" && <Descenso />}
        {tipo === "distancia" && <Distancia />}
        {tipo === "vecino" && <Vecino />}
        {tipo === "umbral" && <Umbral />}
      </div>
    </LeccionRaiz>
  );
}

function Caja({ children, nota }: { children: ReactNode; nota: ReactNode }) {
  return (
    <div className="flex flex-col gap-3">
      <p className="ac-try" style={{ alignSelf: "flex-start" }}>{nota}</p>
      <div className="h-[340px] sm:h-[400px]">{children}</div>
    </div>
  );
}

/* ───────────── Sobreajuste / subajuste / regularización: ajustar un polinomio ───────────── */

const PUNTOS = (() => {
  const r = rng(7);
  const f = (x: number) => Math.sin(2 * Math.PI * x * 0.85) + 0.4 * x;
  const train: [number, number][] = [];
  const test: [number, number][] = [];
  for (let i = 0; i < 10; i++) {
    const x = (i + 0.2 + 0.6 * r.next()) / 10;
    train.push([x, f(x) + 0.28 * r.gauss()]);
  }
  for (let i = 0; i < 12; i++) {
    const x = (i + 0.5) / 12;
    test.push([x, f(x) + 0.28 * r.gauss()]);
  }
  return { train, test };
})();

/** Mínimos cuadrados con penalización ridge (λ) sobre x llevado a [-1, 1]. */
function ajustar(datos: [number, number][], grado: number, lambda: number) {
  const n = grado + 1;
  const A = Array.from({ length: n }, () => new Array(n + 1).fill(0));
  for (const [x, y] of datos) {
    const u = 2 * x - 1;
    const p = Array.from({ length: n }, (_, k) => u ** k);
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) A[i][j] += p[i] * p[j];
      A[i][n] += p[i] * y;
    }
  }
  for (let i = 1; i < n; i++) A[i][i] += lambda;
  A[0][0] += 1e-9;
  for (let c = 0; c < n; c++) {
    let piv = c;
    for (let r = c + 1; r < n; r++) if (Math.abs(A[r][c]) > Math.abs(A[piv][c])) piv = r;
    [A[c], A[piv]] = [A[piv], A[c]];
    for (let r = 0; r < n; r++) {
      if (r === c) continue;
      const k = A[r][c] / A[c][c];
      for (let j = c; j <= n; j++) A[r][j] -= k * A[c][j];
    }
  }
  const w = A.map((row, i) => row[n] / row[i]);
  return (x: number) => w.reduce((s, wk, k) => s + wk * (2 * x - 1) ** k, 0);
}

const mse = (f: (x: number) => number, d: [number, number][]) => d.reduce((s, [x, y]) => s + (f(x) - y) ** 2, 0) / d.length;

function Complejidad({ modo }: { modo: "grado" | "lambda" }) {
  const [grado, setGrado] = useState(modo === "grado" ? 1 : 9);
  const [logL, setLogL] = useState(-6);
  const lambda = modo === "lambda" ? 10 ** logL : 0;
  const f = useMemo(() => ajustar(PUNTOS.train, grado, lambda), [grado, lambda]);
  const eTr = mse(f, PUNTOS.train);
  const eTe = mse(f, PUNTOS.test);
  const nota =
    modo === "grado"
      ? "Probá: subí el grado de la curva y mirá los dos errores"
      : "Probá: subí la penalización y mirá cómo se calma la curva";
  return (
    <Caja nota={nota}>
      <Frame
        readout={
          <Readout
            label="Error en train · en test"
            value={
              <>
                <span style={{ color: CYAN }}>{fmt(eTr, 3)}</span> · <span style={{ color: CORAL }}>{fmt(eTe, 3)}</span>
              </>
            }
            sub={eTe > 2.5 * eTr && eTr < 0.05 ? "Memorizó: train casi perfecto, test malo" : grado <= 2 && modo === "grado" ? "Demasiado simple: falla en los dos" : "Error cuadrático medio"}
          />
        }
        controls={
          modo === "grado" ? (
            <Range label="Grado de la curva" value={grado} min={1} max={9} step={1} onChange={setGrado} format={(v) => fmt(v, 0)} />
          ) : (
            <Range label="Penalización λ" value={logL} min={-6} max={1} step={0.25} onChange={setLogL} format={(v) => (10 ** v < 0.01 ? "≈ 0" : fmt(10 ** v, 2))} />
          )
        }
      >
        <Canvas label="Curva ajustada a puntos de entrenamiento y de prueba">
          {(w, h) => {
            const s = makeScale(w, h, [0, 1], [-2, 2.5], MR);
            const N = 160;
            let d = "";
            for (let i = 0; i <= N; i++) {
              const x = i / N;
              const y = clamp(f(x), -2.4, 2.9);
              d += `${i ? "L" : "M"}${s.sx(x).toFixed(1)},${s.sy(y).toFixed(1)}`;
            }
            return (
              <>
                <Axes s={s} xt={[0, 0.5, 1]} yt={[-2, -1, 0, 1, 2]} xf={(v) => fmt(v, 1)} xl="x" yl="y" />
                <clipPath id="cl-comp">
                  <rect x={s.L} y={s.T} width={w - s.L - s.R} height={h - s.T - s.B} />
                </clipPath>
                <path d={d} fill="none" stroke={"#0a0a0a"} strokeWidth={2.5} clipPath="url(#cl-comp)" />
                {PUNTOS.test.map(([x, y], i) => (
                  <rect key={`t${i}`} x={s.sx(x) - 5} y={s.sy(y) - 5} width={10} height={10} fill="#fff" stroke={CORAL} strokeWidth={2.2} />
                ))}
                {PUNTOS.train.map(([x, y], i) => (
                  <circle key={`e${i}`} cx={s.sx(x)} cy={s.sy(y)} r={5.5} fill={CYAN} />
                ))}
                <g className="ac-ax" aria-hidden>
                  <circle cx={w - 150} cy={s.T - 14} r={5} fill={CYAN} />
                  <text x={w - 140} y={s.T - 10}>train</text>
                  <rect x={w - 89} y={s.T - 19} width={10} height={10} fill="#fff" stroke={CORAL} strokeWidth={2} />
                  <text x={w - 74} y={s.T - 10}>test</text>
                </g>
              </>
            );
          }}
        </Canvas>
      </Frame>
    </Caja>
  );
}

/* ───────────── Gradiente y descenso: una bola bajando una parábola ───────────── */

const W0 = -0.5;
const perdida = (w: number) => 0.5 * (w - 3) ** 2 + 1;
const grad = (w: number) => w - 3;

function Descenso() {
  const [eta, setEta] = useState(0.3);
  const [camino, setCamino] = useState<number[]>([W0]);
  const w = camino[camino.length - 1];
  const fuera = !Number.isFinite(w) || Math.abs(w) > 1e6;
  const pasos = (n: number) =>
    setCamino((c) => {
      const out = [...c];
      for (let i = 0; i < n; i++) {
        const u = out[out.length - 1];
        if (Math.abs(u) > 1e6) break;
        out.push(u - eta * grad(u));
      }
      return out;
    });
  const sub = fuera
    ? "Se fue: la tasa es tan grande que cada paso empeora"
    : eta > 1 && camino.length > 2
      ? "Rebota de un lado al otro del valle"
      : Math.abs(grad(w)) < 0.01
        ? "Llegó al fondo: la pendiente es casi cero"
        : `Pendiente acá: ${fmt(grad(w), 2)}`;
  return (
    <Caja nota="Probá: dá pasos, después cambiá la tasa de aprendizaje y reiniciá">
      <Frame
        readout={<Readout label={`Paso ${camino.length - 1} · pérdida`} value={fuera ? "∞" : fmt(perdida(w), 3)} sub={sub} />}
        controls={
          <>
            <Range
              label="Tasa η"
              value={eta}
              min={0.05}
              max={2.2}
              step={0.05}
              onChange={(v) => {
                setEta(v);
                setCamino([W0]);
              }}
              format={(v) => fmt(v, 2)}
            />
            <Btn solid onClick={() => pasos(1)} disabled={fuera}>Un paso</Btn>
            <Btn onClick={() => pasos(10)} disabled={fuera}>10 pasos</Btn>
            <Btn onClick={() => setCamino([W0])}>Reiniciar</Btn>
          </>
        }
      >
        <Canvas label="Curva de pérdida y la posición actual del parámetro">
          {(cw, ch) => {
            const s = makeScale(cw, ch, [-1.5, 7.5], [0, 13], MR);
            let d = "";
            for (let i = 0; i <= 120; i++) {
              const x = -1.5 + (9 * i) / 120;
              d += `${i ? "L" : "M"}${s.sx(x).toFixed(1)},${s.sy(Math.min(perdida(x), 14)).toFixed(1)}`;
            }
            const vis = camino.filter((u) => u >= -1.5 && u <= 7.5);
            const g = grad(w);
            const enPantalla = !fuera && w >= -1.5 && w <= 7.5;
            return (
              <>
                <Axes s={s} xt={[-1, 1, 3, 5, 7]} yt={[0, 4, 8, 12]} xl="Parámetro w" yl="Pérdida" />
                <path d={d} fill="none" stroke="#0a0a0a" strokeWidth={2.5} />
                {vis.length > 1 &&
                  vis.slice(1).map((u, i) => (
                    <line key={i} x1={s.sx(vis[i])} y1={s.sy(perdida(vis[i]))} x2={s.sx(u)} y2={s.sy(perdida(u))} stroke={CORAL} strokeWidth={1.5} strokeDasharray="4 3" />
                  ))}
                {vis.map((u, i) => (
                  <circle key={`p${i}`} cx={s.sx(u)} cy={s.sy(perdida(u))} r={3.5} fill={CORAL} opacity={0.5} />
                ))}
                {enPantalla && (
                  <>
                    <line
                      x1={s.sx(w - 1.2)}
                      y1={s.sy(perdida(w) - 1.2 * g)}
                      x2={s.sx(w + 1.2)}
                      y2={s.sy(perdida(w) + 1.2 * g)}
                      stroke={CYAN}
                      strokeWidth={2.5}
                    />
                    <circle cx={s.sx(w)} cy={s.sy(perdida(w))} r={9} fill={CORAL} stroke="#fff" strokeWidth={2.5} />
                  </>
                )}
                <g className="ac-ax" aria-hidden>
                  <text x={s.sx(3)} y={s.sy(0) - 8} textAnchor="middle">mínimo</text>
                </g>
              </>
            );
          }}
        </Canvas>
      </Frame>
    </Caja>
  );
}

/* ───────────── Distancia euclídea y Manhattan ───────────── */

function Distancia() {
  const [a, setA] = useState<[number, number]>([2, 2]);
  const [b, setB] = useState<[number, number]>([7, 6]);
  const dx = Math.abs(b[0] - a[0]);
  const dy = Math.abs(b[1] - a[1]);
  return (
    <Caja nota="Probá: arrastrá los dos puntos">
      <Frame
        readout={
          <Readout
            label="Euclídea · Manhattan"
            value={
              <>
                <span style={{ color: CYAN }}>{fmt(Math.hypot(dx, dy), 2)}</span> · <span style={{ color: CORAL }}>{fmt(dx + dy, 2)}</span>
              </>
            }
            sub={`√(${fmt(dx, 1)}² + ${fmt(dy, 1)}²) contra ${fmt(dx, 1)} + ${fmt(dy, 1)}`}
          />
        }
      >
        <Canvas label="Dos puntos con su distancia en línea recta y por cuadras">
          {(w, h) => {
            const s = makeScale(w, h, [0, 10], [0, 10], MR);
            const mv = (set: (p: [number, number]) => void) => (x: number, y: number) => set([clamp(s.ix(x), 0, 10), clamp(s.iy(y), 0, 10)]);
            return (
              <>
                <Axes s={s} xt={[0, 2, 4, 6, 8, 10]} yt={[0, 5, 10]} xl="Variable 1" yl="Variable 2" />
                <path d={`M${s.sx(a[0])},${s.sy(a[1])} H${s.sx(b[0])} V${s.sy(b[1])}`} fill="none" stroke={CORAL} strokeWidth={2.5} strokeDasharray="6 4" />
                <line x1={s.sx(a[0])} y1={s.sy(a[1])} x2={s.sx(b[0])} y2={s.sy(b[1])} stroke={CYAN} strokeWidth={3} />
                <Handle cx={s.sx(a[0])} cy={s.sy(a[1])} onDrag={mv(setA)} label="Punto A" color="#0a0a0a" />
                <Handle cx={s.sx(b[0])} cy={s.sy(b[1])} onDrag={mv(setB)} label="Punto B" color="#0a0a0a" />
              </>
            );
          }}
        </Canvas>
      </Frame>
    </Caja>
  );
}

/* ───────────── Vecinos más cercanos ───────────── */

const CASOS = (() => {
  const r = rng(11);
  const out: { x: number; y: number; c: 0 | 1 }[] = [];
  for (let i = 0; i < 14; i++) out.push({ x: clamp(3 + 1.5 * r.gauss(), 0.5, 9.5), y: clamp(6.5 + 1.5 * r.gauss(), 0.5, 9.5), c: 0 });
  for (let i = 0; i < 14; i++) out.push({ x: clamp(6.8 + 1.5 * r.gauss(), 0.5, 9.5), y: clamp(3.5 + 1.5 * r.gauss(), 0.5, 9.5), c: 1 });
  return out;
})();

function Vecino() {
  const [q, setQ] = useState<[number, number]>([5, 5]);
  const [k, setK] = useState(1);
  const [manhattan, setManhattan] = useState(false);
  const dist = (p: { x: number; y: number }) => (manhattan ? Math.abs(p.x - q[0]) + Math.abs(p.y - q[1]) : Math.hypot(p.x - q[0], p.y - q[1]));
  const orden = CASOS.map((p, i) => ({ i, d: dist(p) })).sort((a, b) => a.d - b.d);
  const cerca = orden.slice(0, k);
  const votosCian = cerca.filter((v) => CASOS[v.i].c === 0).length;
  const gana = votosCian > k - votosCian ? 0 : 1;
  return (
    <Caja nota="Probá: arrastrá el punto nuevo y cambiá k">
      <Frame
        readout={
          <Readout
            label={`${k} ${k === 1 ? "vecino" : "vecinos"}: ${votosCian} cian, ${k - votosCian} coral`}
            value={<span style={{ color: gana ? CORAL : CYAN }}>{gana ? "Coral" : "Cian"}</span>}
            sub={`El más cercano está a ${fmt(orden[0].d, 2)}`}
          />
        }
        controls={
          <>
            <Range label="k" value={k} min={1} max={9} step={2} onChange={setK} format={(v) => fmt(v, 0)} />
            <Btn active={!manhattan} onClick={() => setManhattan(false)}>Euclídea</Btn>
            <Btn active={manhattan} onClick={() => setManhattan(true)}>Manhattan</Btn>
          </>
        }
      >
        <Canvas label="Casos de dos clases y un punto nuevo que se clasifica por sus vecinos">
          {(w, h) => {
            const s = makeScale(w, h, [0, 10], [0, 10], MR);
            return (
              <>
                <Axes s={s} xt={[0, 5, 10]} yt={[0, 5, 10]} xl="Variable 1" yl="Variable 2" />
                {cerca.map((v) => (
                  <line key={`l${v.i}`} x1={s.sx(q[0])} y1={s.sy(q[1])} x2={s.sx(CASOS[v.i].x)} y2={s.sy(CASOS[v.i].y)} stroke="#0a0a0a" strokeOpacity={0.35} strokeWidth={1.5} />
                ))}
                {CASOS.map((p, i) => {
                  const on = cerca.some((v) => v.i === i);
                  return <circle key={i} cx={s.sx(p.x)} cy={s.sy(p.y)} r={on ? 7.5 : 5.5} fill={p.c ? CORAL : CYAN} stroke={on ? "#0a0a0a" : "#fff"} strokeWidth={on ? 2 : 1.5} />;
                })}
                <Handle cx={s.sx(q[0])} cy={s.sy(q[1])} onDrag={(x, y) => setQ([clamp(s.ix(x), 0, 10), clamp(s.iy(y), 0, 10)])} label="Punto nuevo" color={gana ? CORAL : CYAN} pulse />
              </>
            );
          }}
        </Canvas>
      </Frame>
    </Caja>
  );
}

/* ───────────── Umbral, matriz de confusión y métricas ───────────── */

const MAILS = (() => {
  const r = rng(23);
  const out: { p: number; spam: boolean }[] = [];
  for (let i = 0; i < 16; i++) out.push({ p: clamp(0.72 + 0.17 * r.gauss(), 0.03, 0.98), spam: true });
  for (let i = 0; i < 24; i++) out.push({ p: clamp(0.3 + 0.17 * r.gauss(), 0.02, 0.97), spam: false });
  return out;
})();

function Umbral() {
  const [t, setT] = useState(0.5);
  const vp = MAILS.filter((m) => m.spam && m.p >= t).length;
  const fn = MAILS.filter((m) => m.spam && m.p < t).length;
  const fp = MAILS.filter((m) => !m.spam && m.p >= t).length;
  const vn = MAILS.filter((m) => !m.spam && m.p < t).length;
  const prec = vp + fp ? vp / (vp + fp) : NaN;
  const rec = vp / (vp + fn);
  const f1 = prec + rec ? (2 * prec * rec) / (prec + rec) : NaN;
  const exa = (vp + vn) / MAILS.length;
  const celda = (n: number, rot: string, bien: boolean) => (
    <div className={`rounded-lg border p-2.5 ${bien ? "border-[rgba(8,145,178,.35)] bg-[rgba(8,145,178,.06)]" : "border-[rgba(240,82,31,.35)] bg-[rgba(240,82,31,.06)]"}`}>
      <div className="font-mono text-2xl font-semibold tabular-nums">{n}</div>
      <div className="text-[12px] text-muted leading-tight">{rot}</div>
    </div>
  );
  return (
    <div className="flex flex-col gap-4">
      <Caja nota="Probá: mové el umbral y mirá cómo cambia la tabla">
        <Frame
          readout={<Readout label="Umbral: marco spam si la probabilidad es ≥" value={fmt(t, 2)} sub={`${vp + fp} mails marcados como spam`} />}
          controls={<Range label="Umbral" value={t} min={0.05} max={0.95} step={0.01} onChange={setT} format={(v) => fmt(v, 2)} />}
        >
          <Canvas label="Cuarenta mails ordenados por la probabilidad de spam que les da el modelo">
            {(w, h) => {
              const s = makeScale(w, h, [0, 1], [0, 2], { ...M, T: 86, L: 24, R: 18 });
              const fila = (spam: boolean) => s.sy(spam ? 1.45 : 0.55);
              return (
                <>
                  <Axes s={s} xt={[0, 0.25, 0.5, 0.75, 1]} yt={[]} xf={(v) => fmt(v, 2)} xl="Probabilidad de spam según el modelo" />
                  <rect x={s.sx(t)} y={s.T} width={Math.max(0, s.sx(1) - s.sx(t))} height={h - s.T - s.B} fill="rgba(10,10,15,.05)" />
                  <g className="ac-ax" aria-hidden>
                    <text x={s.L + 2} y={fila(true) - 18}>Spam de verdad</text>
                    <text x={s.L + 2} y={fila(false) - 18}>Mail normal</text>
                  </g>
                  {MAILS.map((m, i) => {
                    const marcado = m.p >= t;
                    const c = m.spam ? CORAL : CYAN;
                    const jit = ((i * 37) % 7) - 3;
                    return <circle key={i} cx={s.sx(m.p)} cy={fila(m.spam) + jit * 2.4} r={6} fill={marcado ? c : "#fff"} stroke={c} strokeWidth={2} />;
                  })}
                  <line x1={s.sx(t)} x2={s.sx(t)} y1={s.T - 6} y2={h - s.B} stroke="#0a0a0a" strokeWidth={2.5} />
                </>
              );
            }}
          </Canvas>
        </Frame>
      </Caja>
      <div className="grid sm:grid-cols-[1.1fr_1fr] gap-4 items-start">
        <div>
          <p className="text-[13px] text-muted mb-2">Matriz de confusión (filas: la verdad · columnas: lo que dijo el filtro)</p>
          <div className="grid grid-cols-2 gap-2">
            {celda(vp, "Spam marcado como spam (verdadero positivo)", true)}
            {celda(fn, "Spam que se escapó (falso negativo)", false)}
            {celda(fp, "Mail normal marcado como spam (falso positivo)", false)}
            {celda(vn, "Mail normal que pasó (verdadero negativo)", true)}
          </div>
        </div>
        <dl className="grid grid-cols-2 gap-2">
          {[
            ["Exactitud", exa, "aciertos sobre el total"],
            ["Precision", prec, "de lo marcado, cuánto era spam"],
            ["Recall", rec, "del spam, cuánto atrapó"],
            ["F1", f1, "equilibrio entre las dos"],
          ].map(([n, v, d]) => (
            <div key={n as string} className="rounded-lg border border-border bg-white p-2.5">
              <dt className="text-[12px] text-muted">{n as string}</dt>
              <dd className="font-mono text-xl font-semibold tabular-nums">{fmt(v as number, 2)}</dd>
              <dd className="text-[12px] text-muted leading-tight">{d as string}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
