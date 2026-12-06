/**
 * Matemática compartida por la trilogía de árboles (árbol de decisión, random forest y gradient boosting).
 * Todo corre en el navegador con datos de semilla fija: los números que cita el texto son los que ve el lector.
 *
 * Un `Dato` tiene sus variables en `f` y su respuesta en `c`: 0/1 para clasificar, un número para regresión.
 */

import { rng } from "@/app/academy/_kit";

export type Dato = { f: number[]; c: number };
export type Criterio = "gini" | "entropia" | "mse";

export type Nodo = {
  id: number;
  depth: number;
  /** Casos que llegan al nodo. */
  n: number;
  /** Clasificación: proporción de clase 1. Regresión: promedio. Lo que predice si fuera hoja. */
  value: number;
  /** Impureza del nodo (Gini, entropía o MSE). */
  imp: number;
  feat?: number;
  thr?: number;
  left?: Nodo;
  right?: Nodo;
};

export type Opciones = {
  maxDepth?: number;
  minLeaf?: number;
  criterio?: Criterio;
  /** Cuántas variables sortear en cada corte (random forest). Sin valor: todas. */
  mtry?: number;
  rand?: () => number;
};

/* ─────────────── Impureza ─────────────── */

export function gini(p: number) {
  return 1 - p * p - (1 - p) * (1 - p);
}
export function entropia(p: number) {
  const h = (q: number) => (q <= 0 ? 0 : -q * Math.log2(q));
  return h(p) + h(1 - p);
}
function impClase(pos: number, n: number, crit: Criterio) {
  if (!n) return 0;
  const p = pos / n;
  return crit === "entropia" ? entropia(p) : gini(p);
}

/** Impureza de un grupo de datos. */
export function impureza(ds: Dato[], crit: Criterio) {
  const n = ds.length;
  if (!n) return 0;
  if (crit === "mse") {
    const m = ds.reduce((a, d) => a + d.c, 0) / n;
    return ds.reduce((a, d) => a + (d.c - m) ** 2, 0) / n;
  }
  return impClase(
    ds.reduce((a, d) => a + d.c, 0),
    n,
    crit,
  );
}

/** Resultado de cortar `ds` en `f[j] <= thr`: tamaños, proporciones e impureza ponderada. */
export function corte(ds: Dato[], j: number, thr: number, crit: Criterio) {
  const L = ds.filter((d) => d.f[j] <= thr);
  const R = ds.filter((d) => d.f[j] > thr);
  const iL = impureza(L, crit);
  const iR = impureza(R, crit);
  const n = ds.length || 1;
  return {
    nL: L.length,
    nR: R.length,
    posL: L.reduce((a, d) => a + d.c, 0),
    posR: R.reduce((a, d) => a + d.c, 0),
    iL,
    iR,
    imp: (L.length * iL + R.length * iR) / n,
  };
}

type Cand = { thr: number; imp: number; nL: number };

/** Todos los cortes posibles en la variable j (umbral = punto medio entre valores distintos), en orden. */
export function barrido(ds: Dato[], j: number, crit: Criterio, idx?: number[]): Cand[] {
  const ids = idx ?? ds.map((_, i) => i);
  const o = [...ids].sort((a, b) => ds[a].f[j] - ds[b].f[j]);
  const n = o.length;
  const out: Cand[] = [];
  if (n < 2) return out;
  let totS = 0;
  let totQ = 0;
  for (const i of o) {
    totS += ds[i].c;
    totQ += ds[i].c * ds[i].c;
  }
  let s = 0;
  let q = 0;
  for (let k = 0; k < n - 1; k++) {
    const c = ds[o[k]].c;
    s += c;
    q += c * c;
    const a = ds[o[k]].f[j];
    const b = ds[o[k + 1]].f[j];
    if (b <= a) continue;
    const nL = k + 1;
    const nR = n - nL;
    let imp: number;
    if (crit === "mse") {
      const vL = q / nL - (s / nL) ** 2;
      const sR = totS - s;
      const vR = (totQ - q) / nR - (sR / nR) ** 2;
      imp = (nL * vL + nR * vR) / n;
    } else {
      imp = (nL * impClase(s, nL, crit) + nR * impClase(totS - s, nR, crit)) / n;
    }
    out.push({ thr: (a + b) / 2, imp, nL });
  }
  return out;
}

/* ─────────────── Crecer un árbol (CART) ─────────────── */

export function crecer(ds: Dato[], o: Opciones = {}, idx?: number[]): Nodo {
  const crit = o.criterio ?? "gini";
  const maxDepth = o.maxDepth ?? 99;
  const minLeaf = Math.max(1, o.minLeaf ?? 1);
  const d = ds[0]?.f.length ?? 0;
  let next = 0;
  const rand = o.rand ?? Math.random;

  const build = (ids: number[], depth: number): Nodo => {
    const n = ids.length;
    let sum = 0;
    for (const i of ids) sum += ds[i].c;
    const value = n ? sum / n : 0;
    const imp = impureza(
      ids.map((i) => ds[i]),
      crit,
    );
    const node: Nodo = { id: next++, depth, n, value, imp };
    if (depth >= maxDepth || n < 2 * minLeaf || imp <= 1e-12) return node;

    let feats = Array.from({ length: d }, (_, j) => j);
    if (o.mtry && o.mtry < d) {
      for (let k = feats.length - 1; k > 0; k--) {
        const r = Math.floor(rand() * (k + 1));
        [feats[k], feats[r]] = [feats[r], feats[k]];
      }
      feats = feats.slice(0, o.mtry);
    }
    let best: { j: number; thr: number; imp: number } | null = null;
    for (const j of feats) {
      for (const c of barrido(ds, j, crit, ids)) {
        if (c.nL < minLeaf || n - c.nL < minLeaf) continue;
        if (!best || c.imp < best.imp - 1e-12) best = { j, thr: c.thr, imp: c.imp };
      }
    }
    if (!best || best.imp >= imp - 1e-12) return node;
    const L = ids.filter((i) => ds[i].f[best.j] <= best.thr);
    const R = ids.filter((i) => ds[i].f[best.j] > best.thr);
    node.feat = best.j;
    node.thr = best.thr;
    node.left = build(L, depth + 1);
    node.right = build(R, depth + 1);
    return node;
  };
  return build(idx ?? ds.map((_, i) => i), 0);
}

export function hoja(t: Nodo, f: number[]): Nodo {
  let n = t;
  while (n.left && n.right && n.feat !== undefined && n.thr !== undefined) n = f[n.feat] <= n.thr ? n.left : n.right;
  return n;
}
export const predecir = (t: Nodo, f: number[]) => hoja(t, f).value;

/** Camino de nodos desde la raíz hasta la hoja de `f`. */
export function camino(t: Nodo, f: number[]): Nodo[] {
  const out = [t];
  let n = t;
  while (n.left && n.right && n.feat !== undefined && n.thr !== undefined) {
    n = f[n.feat] <= n.thr ? n.left : n.right;
    out.push(n);
  }
  return out;
}

export function nodos(t: Nodo): Nodo[] {
  const out: Nodo[] = [];
  const walk = (n: Nodo) => {
    out.push(n);
    if (n.left) walk(n.left);
    if (n.right) walk(n.right);
  };
  walk(t);
  return out;
}
export const hojas = (t: Nodo) => nodos(t).filter((n) => !n.left);
export const profundidad = (t: Nodo): number => (t.left && t.right ? 1 + Math.max(profundidad(t.left), profundidad(t.right)) : 0);

/** Exactitud (clasificación, corte en 0,5) de un predictor sobre datos. */
export function exactitud(ds: Dato[], pred: (f: number[]) => number) {
  if (!ds.length) return 0;
  let ok = 0;
  for (const d of ds) if ((pred(d.f) >= 0.5 ? 1 : 0) === d.c) ok++;
  return ok / ds.length;
}
export function mse(ds: Dato[], pred: (f: number[]) => number) {
  if (!ds.length) return 0;
  return ds.reduce((a, d) => a + (d.c - pred(d.f)) ** 2, 0) / ds.length;
}

/** Importancia por caída de impureza (MDI): cuánto bajó la impureza cada variable, ponderado por casos. */
export function importanciaMDI(arboles: Nodo[], d: number) {
  const imp = new Array(d).fill(0);
  for (const t of arboles) {
    for (const n of nodos(t)) {
      if (n.left && n.right && n.feat !== undefined) imp[n.feat] += n.n * n.imp - n.left.n * n.left.imp - n.right.n * n.right.imp;
    }
  }
  const tot = imp.reduce((a, b) => a + b, 0) || 1;
  return imp.map((v) => v / tot);
}

/* ─────────────── Regiones y dibujo del árbol ─────────────── */

export type Region = { x0: number; x1: number; y0: number; y1: number; value: number; id: number };

/** Rectángulos de las hojas (sólo árboles que cortan en las variables 0 y 1). */
export function regiones(t: Nodo, b: [number, number, number, number]): Region[] {
  const out: Region[] = [];
  const walk = (n: Nodo, x0: number, x1: number, y0: number, y1: number) => {
    if (!n.left || !n.right || n.feat === undefined || n.thr === undefined) {
      out.push({ x0, x1, y0, y1, value: n.value, id: n.id });
      return;
    }
    if (n.feat === 0) {
      walk(n.left, x0, Math.min(x1, n.thr), y0, y1);
      walk(n.right, Math.max(x0, n.thr), x1, y0, y1);
    } else {
      walk(n.left, x0, x1, y0, Math.min(y1, n.thr));
      walk(n.right, x0, x1, Math.max(y0, n.thr), y1);
    }
  };
  walk(t, ...b);
  return out;
}

/** Copia del árbol cortada a profundidad `d` (los nodos de más abajo se vuelven hojas). */
export function podar(t: Nodo, d: number): Nodo {
  if (t.depth >= d || !t.left || !t.right) return { id: t.id, depth: t.depth, n: t.n, value: t.value, imp: t.imp };
  return { ...t, left: podar(t.left, d), right: podar(t.right, d) };
}

export type NodoXY = { nodo: Nodo; x: number; y: number; padre?: NodoXY };

/** Posiciones normalizadas (x en [0,1] por orden de hojas, y = profundidad) para dibujar el árbol. */
export function layoutArbol(t: Nodo): { items: NodoXY[]; prof: number } {
  const items: NodoXY[] = [];
  const nh = Math.max(1, hojas(t).length);
  let leaf = 0;
  const walk = (n: Nodo, padre?: NodoXY): NodoXY => {
    const it: NodoXY = { nodo: n, x: 0, y: n.depth, padre };
    items.push(it);
    if (n.left && n.right) {
      const a = walk(n.left, it);
      const b = walk(n.right, it);
      it.x = (a.x + b.x) / 2;
    } else {
      it.x = (leaf + 0.5) / nh;
      leaf++;
    }
    return it;
  };
  walk(t);
  return { items, prof: profundidad(t) };
}

/* ─────────────── Bosque ─────────────── */

/** Índices de una muestra bootstrap: n sorteos con reposición. */
export function bootstrap(n: number, rand: () => number) {
  return Array.from({ length: n }, () => Math.floor(rand() * n));
}

export type Bosque = { arboles: Nodo[]; bolsas: number[][] };

export function bosque(ds: Dato[], { B, mtry, maxDepth, minLeaf, seed = 7, criterio = "gini" }: { B: number; mtry?: number; maxDepth?: number; minLeaf?: number; seed?: number; criterio?: Criterio }): Bosque {
  const r = rng(seed);
  const arboles: Nodo[] = [];
  const bolsas: number[][] = [];
  for (let b = 0; b < B; b++) {
    const idx = bootstrap(ds.length, r.next);
    bolsas.push(idx);
    arboles.push(crecer(ds, { mtry, maxDepth, minLeaf, criterio, rand: r.next }, idx));
  }
  return { arboles, bolsas };
}

export function predBosque(arboles: Nodo[], f: number[], k = arboles.length) {
  const m = Math.max(1, Math.min(k, arboles.length));
  let s = 0;
  for (let i = 0; i < m; i++) s += predecir(arboles[i], f);
  return s / m;
}

/* ─────────────── Boosting ─────────────── */

export type Perdida = "cuadratica" | "absoluta" | "logistica";

export type Boost = {
  f0: number;
  arboles: Nodo[];
  nu: number;
  perdida: Perdida;
};

const sig = (z: number) => 1 / (1 + Math.exp(-z));

function mediana(v: number[]) {
  if (!v.length) return 0;
  const s = [...v].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

/**
 * Gradient boosting de Friedman con árboles de regresión.
 * - cuadrática: cada árbol ajusta el residuo y − F.
 * - absoluta: ajusta el signo del residuo y cada hoja toma la mediana de los residuos que le tocan.
 * - logística (clasificación 0/1): F es el logit; ajusta y − p y cada hoja da un paso de Newton.
 */
export function boost(ds: Dato[], { M, nu, maxDepth, perdida = "cuadratica", minLeaf = 1 }: { M: number; nu: number; maxDepth: number; perdida?: Perdida; minLeaf?: number }): Boost {
  const n = ds.length;
  let f0: number;
  if (perdida === "logistica") {
    const p = Math.min(0.99, Math.max(0.01, ds.reduce((a, d) => a + d.c, 0) / n));
    f0 = Math.log(p / (1 - p));
  } else if (perdida === "absoluta") f0 = mediana(ds.map((d) => d.c));
  else f0 = ds.reduce((a, d) => a + d.c, 0) / n;
  const F = new Array(n).fill(f0);
  const arboles: Nodo[] = [];
  for (let m = 0; m < M; m++) {
    const res = ds.map((d, i) => d.c - (perdida === "logistica" ? sig(F[i]) : F[i]));
    const pseudo = perdida === "absoluta" ? res.map((r) => Math.sign(r)) : res;
    const dr: Dato[] = ds.map((d, i) => ({ f: d.f, c: pseudo[i] }));
    const t = crecer(dr, { maxDepth, minLeaf, criterio: "mse" });
    if (perdida !== "cuadratica") {
      const grupos = new Map<Nodo, number[]>();
      ds.forEach((d, i) => {
        const h = hoja(t, d.f);
        const g = grupos.get(h);
        if (g) g.push(i);
        else grupos.set(h, [i]);
      });
      grupos.forEach((ids, h) => {
        if (perdida === "absoluta") h.value = mediana(ids.map((i) => res[i]));
        else {
          let num = 0;
          let den = 0;
          for (const i of ids) {
            const p = sig(F[i]);
            num += res[i];
            den += p * (1 - p);
          }
          h.value = den > 1e-9 ? num / den : 0;
        }
      });
    }
    arboles.push(t);
    ds.forEach((d, i) => (F[i] += nu * predecir(t, d.f)));
  }
  return { f0, arboles, nu, perdida };
}

/** Predicción cruda del boosting con los primeros `m` árboles (logit si la pérdida es logística). */
export function predBoostCrudo(b: Boost, f: number[], m = b.arboles.length) {
  let s = b.f0;
  const k = Math.min(m, b.arboles.length);
  for (let i = 0; i < k; i++) s += b.nu * predecir(b.arboles[i], f);
  return s;
}
export function predBoost(b: Boost, f: number[], m = b.arboles.length) {
  const s = predBoostCrudo(b, f, m);
  return b.perdida === "logistica" ? sig(s) : s;
}

/**
 * Predicciones acumuladas: `out[m][i]` es la predicción para el caso i usando los primeros m árboles (m = 0…M).
 * Sirve para dibujar curvas de error contra cantidad de árboles sin recalcular.
 */
export function etapas(b: Boost, fs: number[][]): number[][] {
  const out: number[][] = [fs.map(() => b.f0)];
  let cur = fs.map(() => b.f0);
  for (const t of b.arboles) {
    cur = cur.map((v, i) => v + b.nu * predecir(t, fs[i]));
    out.push(cur);
  }
  if (b.perdida === "logistica") return out.map((row) => row.map(sig));
  return out;
}
