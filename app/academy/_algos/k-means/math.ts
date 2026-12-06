/**
 * Datos y matemática de la lección de K-Means.
 * Todo sale de rng(semilla) fijo: el texto puede citar números que el lector ve en el gráfico.
 */
import { rng } from "@/app/academy/_kit";
import { IRIS } from "./iris";

export type Pt = { x: number; y: number; g: number };
export type C = [number, number];

/* ───────────── Núcleo de K-Means ───────────── */

const d2 = (p: { x: number; y: number }, c: C) => (p.x - c[0]) ** 2 + (p.y - c[1]) ** 2;

/** Índice del centro más cercano a cada punto (empate: el de índice más bajo). */
export function asignar(pts: Pt[], cs: C[]) {
  return pts.map((p) => {
    let best = 0;
    let bd = Infinity;
    cs.forEach((c, k) => {
      const d = d2(p, c);
      if (d < bd) {
        bd = d;
        best = k;
      }
    });
    return best;
  });
}

/** Cada centro va al promedio de sus puntos. Un centro sin puntos se queda donde está. */
export function mover(pts: Pt[], lab: number[], cs: C[]): C[] {
  return cs.map((c, k) => {
    let sx = 0;
    let sy = 0;
    let n = 0;
    pts.forEach((p, i) => {
      if (lab[i] === k) {
        sx += p.x;
        sy += p.y;
        n++;
      }
    });
    return n ? [sx / n, sy / n] : c;
  });
}

/** Inercia: suma de las distancias al cuadrado de cada punto a su centro. */
export function inercia(pts: Pt[], lab: number[], cs: C[]) {
  let s = 0;
  pts.forEach((p, i) => (s += d2(p, cs[lab[i]])));
  return s;
}

export type Corrida = { cs: C[]; lab: number[]; J: number; iters: number; hist: C[][] };

/** K-Means de Lloyd desde unos centros iniciales hasta que nada cambia. */
export function correr(pts: Pt[], init: C[], max = 100): Corrida {
  let cs = init.map((c) => [...c] as C);
  const hist: C[][] = [cs];
  let lab = asignar(pts, cs);
  let iters = 0;
  for (; iters < max; iters++) {
    const nc = mover(pts, lab, cs);
    const nl = asignar(pts, nc);
    const quieto = nc.every((c, k) => Math.abs(c[0] - cs[k][0]) < 1e-9 && Math.abs(c[1] - cs[k][1]) < 1e-9);
    cs = nc;
    lab = nl;
    hist.push(cs);
    if (quieto) break;
  }
  return { cs, lab, J: inercia(pts, lab, cs), iters, hist };
}

/** k puntos distintos al azar como centros (lo que hacía la versión original). */
export function inicioAzar(pts: Pt[], k: number, seed: number): C[] {
  const r = rng(seed);
  const idx = new Set<number>();
  while (idx.size < k) idx.add(Math.floor(r.next() * pts.length));
  return [...idx].map((i) => [pts[i].x, pts[i].y]);
}

/** k-means++: el primero al azar; cada siguiente, con probabilidad proporcional a la distancia² al centro más cercano. */
export function inicioPP(pts: Pt[], k: number, seed: number): C[] {
  const r = rng(seed);
  const cs: C[] = [];
  const p0 = pts[Math.floor(r.next() * pts.length)];
  cs.push([p0.x, p0.y]);
  while (cs.length < k) {
    const w = pesosPP(pts, cs);
    const tot = w.reduce((a, b) => a + b, 0);
    let u = r.next() * tot;
    let pick = pts.length - 1;
    for (let i = 0; i < w.length; i++) {
      u -= w[i];
      if (u <= 0) {
        pick = i;
        break;
      }
    }
    cs.push([pts[pick].x, pts[pick].y]);
  }
  return cs;
}

/** Distancia² de cada punto al centro más cercano (el "peso" de k-means++). */
export function pesosPP(pts: Pt[], cs: C[]) {
  return pts.map((p) => Math.min(...cs.map((c) => d2(p, c))));
}

/** La mejor de n corridas con k-means++ (lo que hace sklearn con n_init). */
export function mejorDe(pts: Pt[], k: number, n = 10, seed = 1): Corrida {
  let best: Corrida | null = null;
  for (let i = 0; i < n; i++) {
    const c = correr(pts, inicioPP(pts, k, seed + i * 7919));
    if (!best || c.J < best.J - 1e-9) best = c;
  }
  return best as Corrida;
}

/** Silueta media: para cada punto, (b − a) / max(a, b). a = distancia media a su grupo, b = al grupo vecino más cercano. */
export function silueta(pts: Pt[], lab: number[], k: number) {
  const s = siluetas(pts, lab, k);
  return s.reduce((a, b) => a + b, 0) / s.length;
}

export function siluetas(pts: Pt[], lab: number[], k: number) {
  return pts.map((_, i) => siluetaDe(pts, lab, k, i).s);
}

export function siluetaDe(pts: Pt[], lab: number[], k: number, i: number) {
  const sum = new Array(k).fill(0);
  const n = new Array(k).fill(0);
  const p = pts[i];
  pts.forEach((q, j) => {
    if (j === i) return;
    sum[lab[j]] += Math.hypot(p.x - q.x, p.y - q.y);
    n[lab[j]]++;
  });
  const own = lab[i];
  if (n[own] === 0) return { a: 0, b: 0, s: 0, vecino: own };
  const a = sum[own] / n[own];
  let b = Infinity;
  let vecino = own;
  for (let c = 0; c < k; c++)
    if (c !== own && n[c] > 0 && sum[c] / n[c] < b) {
      b = sum[c] / n[c];
      vecino = c;
    }
  if (!Number.isFinite(b)) return { a, b: 0, s: 0, vecino };
  return { a, b, s: (b - a) / Math.max(a, b), vecino };
}

/**
 * Acuerdo entre grupos encontrados y grupos verdaderos: la proporción de puntos bien puestos con la mejor forma
 * de emparejar los nombres (los números de grupo de K-Means son arbitrarios).
 */
export function acuerdo(lab: number[], verdad: number[], k: number) {
  const perms = permutaciones(k);
  let best = 0;
  for (const pm of perms) {
    let ok = 0;
    lab.forEach((l, i) => {
      if (pm[l] === verdad[i]) ok++;
    });
    best = Math.max(best, ok);
  }
  return best / lab.length;
}

function permutaciones(k: number): number[][] {
  if (k === 1) return [[0]];
  const out: number[][] = [];
  for (const p of permutaciones(k - 1))
    for (let i = 0; i <= p.length; i++) {
      const q = [...p];
      q.splice(i, 0, k - 1);
      out.push(q);
    }
  return out;
}

/* ───────────── Datos ───────────── */

function nube(r: ReturnType<typeof rng>, n: number, cx: number, cy: number, sx: number, sy: number, g: number, rot = 0): Pt[] {
  const out: Pt[] = [];
  const co = Math.cos(rot);
  const si = Math.sin(rot);
  for (let i = 0; i < n; i++) {
    const a = r.gauss() * sx;
    const b = r.gauss() * sy;
    out.push({ x: cx + a * co - b * si, y: cy + a * si + b * co, g });
  }
  return out;
}

/** Clientes de una tienda (ilustrativo): compras en el año y gasto promedio por compra, en decenas de dólares. */
export const TIENDA_X: C = [0, 12];
export const TIENDA_Y: C = [0, 12];
export const TIENDA: Pt[] = (() => {
  const r = rng(7);
  return [...nube(r, 34, 2.6, 8.4, 0.9, 1.1, 0), ...nube(r, 40, 3.4, 3.0, 1.0, 0.9, 1), ...nube(r, 36, 8.6, 5.2, 1.1, 1.2, 2)].map((p) => ({
    x: Math.min(11.7, Math.max(0.3, p.x)),
    y: Math.min(11.7, Math.max(0.3, p.y)),
    g: p.g,
  }));
})();
export const TIENDA_MEJOR = mejorDe(TIENDA, 3, 10, 3);

/** Cuatro grupos para el algoritmo, la inicialización y el codo. */
export const CUATRO_X: C = [0, 12];
export const CUATRO_Y: C = [0, 10];
export const CUATRO: Pt[] = (() => {
  const r = rng(21);
  return [...nube(r, 30, 2.1, 7.5, 0.65, 0.6, 0), ...nube(r, 30, 6.1, 8.1, 0.65, 0.6, 1), ...nube(r, 34, 3.0, 2.4, 0.75, 0.7, 2), ...nube(r, 32, 9.4, 4.3, 0.8, 0.85, 3)];
})();
/** Inicio que cae en un mínimo malo: dos centros en el mismo grupo de abajo a la derecha, uno entre los dos de arriba. */
export const INICIO_MALO: C[] = [
  [4.1, 7.8],
  [3.0, 2.4],
  [8.9, 3.7],
  [9.9, 4.9],
];
export const CORRIDA_MALA = correr(CUATRO, INICIO_MALO);
export const CUATRO_MEJOR = mejorDe(CUATRO, 4, 10, 5);

/** Codo y silueta: la mejor de 10 corridas para cada k. */
export const KS = [1, 2, 3, 4, 5, 6, 7, 8];
export const CODO = KS.map((k) => {
  const c = mejorDe(CUATRO, k, 10, 11 + k);
  return { k, J: c.J, sil: k > 1 ? silueta(CUATRO, c.lab, k) : NaN, c };
});

/** 60 inicios al azar contra 60 con k-means++: inercia final de cada corrida. */
export const EXPERIMENTO = (() => {
  const azar: number[] = [];
  const pp: number[] = [];
  for (let i = 0; i < 60; i++) {
    azar.push(correr(CUATRO, inicioAzar(CUATRO, 4, 100 + i)).J);
    pp.push(correr(CUATRO, inicioPP(CUATRO, 4, 100 + i)).J);
  }
  return { azar, pp };
})();

/* ───────────── Lloyd, 1957: cuantizar una señal ───────────── */

/** Muestras de una señal de voz simplificada: valores en voltios entre −1 y 1 (ilustrativa). */
export const SENAL: number[] = (() => {
  const r = rng(57);
  const out: number[] = [];
  for (let i = 0; i < 90; i++) {
    const t = i / 90;
    const v = 0.55 * Math.sin(2 * Math.PI * 2 * t) + 0.3 * Math.sin(2 * Math.PI * 5.3 * t + 1) + 0.08 * r.gauss();
    out.push(Math.max(-0.98, Math.min(0.98, v)));
  }
  return out;
})();

/** Niveles iniciales parejos entre −0,9 y 0,9. */
export const nivelesParejos = (k: number) => Array.from({ length: k }, (_, i) => (k === 1 ? 0 : -0.9 + (1.8 * i) / (k - 1)));

export function nivelDe(v: number, lv: number[]) {
  let best = 0;
  lv.forEach((l, i) => {
    if (Math.abs(v - l) < Math.abs(v - lv[best])) best = i;
  });
  return best;
}

/** Un paso de Lloyd en una dimensión: cada nivel al promedio de las muestras que le tocan. */
export function pasoLloyd(lv: number[]) {
  return lv.map((l, i) => {
    const mine = SENAL.filter((v) => nivelDe(v, lv) === i);
    return mine.length ? mine.reduce((a, b) => a + b, 0) / mine.length : l;
  });
}

export const errorCuant = (lv: number[]) => SENAL.reduce((s, v) => s + (v - lv[nivelDe(v, lv)]) ** 2, 0) / SENAL.length;

/* ───────────── Dónde falla ───────────── */

export type Caso = "lunas" | "tamanos" | "alargados" | "escala" | "ruido";
export type Falla = { pts: Pt[]; k: number; x: C; y: C; xl: string; yl: string };

function lunas(): Pt[] {
  const r = rng(91);
  const out: Pt[] = [];
  for (let i = 0; i < 70; i++) {
    const t = Math.PI * r.next();
    out.push({ x: 3.2 + 2.6 * Math.cos(t) + 0.22 * r.gauss(), y: 4.4 + 2.6 * Math.sin(t) + 0.22 * r.gauss(), g: 0 });
    const u = Math.PI * r.next();
    out.push({ x: 5.8 - 2.6 * Math.cos(u) + 0.22 * r.gauss(), y: 5.6 - 2.6 * Math.sin(u) + 0.22 * r.gauss(), g: 1 });
  }
  return out;
}

export const FALLAS: Record<Caso, Falla> = {
  lunas: { pts: lunas(), k: 2, x: [0, 9], y: [1, 9], xl: "x₁", yl: "x₂" },
  tamanos: (() => {
    const r = rng(33);
    return { pts: [...nube(r, 110, 3.6, 5, 1.5, 1.5, 0), ...nube(r, 18, 7.6, 5, 0.35, 0.35, 1)], k: 2, x: [0, 9], y: [1, 9], xl: "x₁", yl: "x₂" };
  })(),
  alargados: (() => {
    const r = rng(44);
    return { pts: [...nube(r, 60, 4.5, 6.3, 2.6, 0.32, 0, 0.12), ...nube(r, 60, 4.5, 3.9, 2.6, 0.32, 1, 0.12)], k: 2, x: [0, 9], y: [1, 9], xl: "x₁", yl: "x₂" };
  })(),
  escala: (() => {
    // Ingreso mensual en miles de pesos (columna grande) y edad en años: los grupos se separan por edad.
    const r = rng(55);
    const a = nube(r, 50, 900, 27, 260, 3, 0);
    const b = nube(r, 50, 900, 58, 260, 3, 1);
    return { pts: [...a, ...b], k: 2, x: [0, 1800], y: [10, 75], xl: "Ingreso mensual (miles de $)", yl: "Edad (años)" };
  })(),
  ruido: (() => {
    const r = rng(66);
    const pts: Pt[] = [];
    for (let i = 0; i < 120; i++) pts.push({ x: 0.5 + 8 * r.next(), y: 1.5 + 7 * r.next(), g: 0 });
    return { pts, k: 3, x: [0, 9], y: [1, 9], xl: "x₁", yl: "x₂" };
  })(),
};

/** Estandariza cada columna (media 0, desvío 1). */
export function estandarizar(pts: Pt[]): Pt[] {
  const n = pts.length;
  const mx = pts.reduce((s, p) => s + p.x, 0) / n;
  const my = pts.reduce((s, p) => s + p.y, 0) / n;
  const sx = Math.sqrt(pts.reduce((s, p) => s + (p.x - mx) ** 2, 0) / n);
  const sy = Math.sqrt(pts.reduce((s, p) => s + (p.y - my) ** 2, 0) / n);
  return pts.map((p) => ({ x: (p.x - mx) / sx, y: (p.y - my) / sy, g: p.g }));
}

/** K-Means sobre un caso de falla, con o sin estandarizar; devuelve etiquetas y centros en unidades originales. */
export function kmFalla(caso: Caso, std = false, kOtro?: number) {
  const f = kOtro ? { ...FALLAS[caso], k: kOtro } : FALLAS[caso];
  const base = std ? estandarizar(f.pts) : f.pts;
  const c = mejorDe(base, f.k, 10, 9);
  const cs = std
    ? (() => {
        // centros de vuelta a unidades originales: promedio de los puntos de cada grupo
        return mover(f.pts, c.lab, c.cs.map(() => [0, 0] as C));
      })()
    : c.cs;
  const ac = acuerdo(
    c.lab,
    f.pts.map((p) => p.g),
    f.k,
  );
  return { lab: c.lab, cs, acuerdo: ac };
}

/* ───────────── Iris ───────────── */

export const IRIS_PTS: Pt[] = IRIS.map(([x, y, g]) => ({ x, y, g }));
export const IRIS_X: C = [0.5, 7.5];
export const IRIS_Y: C = [-0.2, 2.8];
export const IRIS_KS = [2, 3, 4, 5, 6];
export const IRIS_FITS = IRIS_KS.map((k) => {
  const c = mejorDe(IRIS_PTS, k, 10, 31 + k);
  return { k, c, sil: silueta(IRIS_PTS, c.lab, k) };
});
export const ESPECIES = ["setosa", "versicolor", "virginica"];
