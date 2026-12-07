/**
 * Matemática real de PageRank: iteración de potencias, surfista aleatorio con semilla fija y los grafos
 * de la lección. Todo se calcula en el navegador; el texto cita números que salen de acá.
 */

import { rng } from "@/app/academy/_kit";

export type Arista = [number, number];
export type Nodo = { label: string; x: number; y: number };
export type Grafo = { nodos: Nodo[]; aristas: Arista[] };

/** Qué hacer con la masa de las páginas sin enlaces de salida. */
export type Colgantes = "reparte" | "pierde";

export type ResultadoPR = {
  pr: number[];
  iter: number;
  /** Error (suma de diferencias absolutas) entre una vuelta y la anterior, una entrada por vuelta. */
  errores: number[];
  convergio: boolean;
  /** Suma de todos los PageRank (1 si no se pierde masa). */
  total: number;
};

export function salidas(n: number, aristas: Arista[]) {
  const out: number[][] = Array.from({ length: n }, () => []);
  for (const [a, b] of aristas) if (a !== b && !out[a].includes(b)) out[a].push(b);
  return out;
}

export function entrantes(n: number, aristas: Arista[]) {
  const c = new Array(n).fill(0);
  for (const [a, b] of aristas) if (a !== b) c[b]++;
  return c;
}

/** Una vuelta de PR(i) = (1−d)/N + d·(Σ PR(j)/L(j) + masa colgante/N). */
export function paso(pr: number[], out: number[][], d: number, colg: Colgantes, salto?: number[]) {
  const n = pr.length;
  const v = salto ?? new Array(n).fill(1 / n);
  const nuevo = new Array(n).fill(0);
  let colgante = 0;
  for (let j = 0; j < n; j++) {
    if (out[j].length === 0) colgante += pr[j];
    else for (const i of out[j]) nuevo[i] += pr[j] / out[j].length;
  }
  for (let i = 0; i < n; i++) {
    // El salto aleatorio aporta (1 − d)/N fijo; la masa colgante se reparte o se pierde.
    nuevo[i] = d * nuevo[i] + (1 - d) * v[i] + (colg === "reparte" ? d * colgante * v[i] : 0);
  }
  return nuevo;
}

export function pagerank(
  n: number,
  aristas: Arista[],
  d = 0.85,
  opts: { colg?: Colgantes; tol?: number; max?: number; salto?: number[]; inicio?: number[] } = {},
): ResultadoPR {
  const { colg = "reparte", tol = 1e-9, max = 500, salto } = opts;
  const out = salidas(n, aristas);
  let pr = opts.inicio ?? new Array(n).fill(1 / n);
  const errores: number[] = [];
  let convergio = false;
  let iter = 0;
  while (iter < max) {
    const nx = paso(pr, out, d, colg, salto);
    const e = nx.reduce((a, v, i) => a + Math.abs(v - pr[i]), 0);
    pr = nx;
    iter++;
    errores.push(e);
    if (e < tol) {
      convergio = true;
      break;
    }
  }
  return { pr, iter, errores, convergio, total: pr.reduce((a, b) => a + b, 0) };
}

/** Las primeras `k` vueltas de la iteración de potencias (vuelta 0 = todas iguales). */
export function historia(n: number, aristas: Arista[], d: number, k: number) {
  const out = salidas(n, aristas);
  const h: number[][] = [new Array(n).fill(1 / n)];
  for (let t = 0; t < k; t++) h.push(paso(h[h.length - 1], out, d, "reparte"));
  return h;
}

/** Vueltas hasta que el error baja de `tol`. */
export function vueltasHasta(n: number, aristas: Arista[], d: number, tol: number) {
  return pagerank(n, aristas, d, { tol, max: 5000 }).iter;
}

/** Orden de mayor a menor PageRank (índices). */
export function ranking(pr: number[]) {
  return pr.map((v, i) => [v, i] as const).sort((a, b) => b[0] - a[0] || a[1] - b[1]).map((x) => x[1]);
}

/** Surfista aleatorio: un caminante con semilla fija. `d` = probabilidad de seguir un enlace. */
export function crearSurfista(n: number, aristas: Arista[], seed: number) {
  const out = salidas(n, aristas);
  const r = rng(seed);
  let en = Math.floor(r.next() * n);
  return {
    get pos() {
      return en;
    },
    /** Da un salto y devuelve [desde, hasta, fueTeletransporte]. */
    saltar(d: number): [number, number, boolean] {
      const desde = en;
      const aburrido = r.next() >= d || out[en].length === 0;
      en = aburrido ? Math.floor(r.next() * n) : out[en][Math.floor(r.next() * out[en].length)];
      return [desde, en, aburrido];
    },
  };
}

/* ═══════════════════════ Grafos de la lección ═══════════════════════ */

/** El sitio de un diario chico (ilustrativo): 7 páginas. */
export const SITIO: Grafo = {
  nodos: [
    { label: "Inicio", x: 0.5, y: 0.12 },
    { label: "Deportes", x: 0.16, y: 0.42 },
    { label: "Política", x: 0.84, y: 0.42 },
    { label: "Nota Mundial", x: 0.12, y: 0.86 },
    { label: "Nota Debate", x: 0.62, y: 0.88 },
    { label: "Nota Encuesta", x: 0.92, y: 0.8 },
    { label: "Contacto", x: 0.38, y: 0.52 },
  ],
  aristas: [
    [0, 1],
    [0, 2],
    [0, 6],
    [1, 0],
    [1, 3],
    [2, 0],
    [2, 4],
    [2, 5],
    [3, 1],
    [3, 4],
    [4, 2],
    [4, 5],
    [5, 4],
    [6, 0],
  ],
};

/** Grafo con una página sin salida (Archivo PDF) y una trampa (dos páginas que sólo se enlazan entre sí). */
export const TRAMPAS: Grafo = {
  nodos: [
    { label: "Inicio", x: 0.5, y: 0.12 },
    { label: "Guía", x: 0.15, y: 0.45 },
    { label: "Precios", x: 0.85, y: 0.45 },
    { label: "PDF", x: 0.15, y: 0.88 },
    { label: "Foro A", x: 0.58, y: 0.88 },
    { label: "Foro B", x: 0.9, y: 0.86 },
  ],
  aristas: [
    [0, 1],
    [0, 2],
    [1, 0],
    [1, 3],
    [1, 2],
    [2, 0],
    [2, 4],
    [4, 5],
    [5, 4],
  ],
};

/** Una tienda con su página "víctima" de la granja: la granja suma páginas falsas que la enlazan. */
export const TIENDA: Grafo = {
  nodos: [
    { label: "Inicio", x: 0.42, y: 0.14 },
    { label: "Zapatillas", x: 0.12, y: 0.44 },
    { label: "Remeras", x: 0.42, y: 0.5 },
    { label: "Ofertas", x: 0.12, y: 0.84 },
    { label: "Blog", x: 0.42, y: 0.86 },
    { label: "Spam.shop", x: 0.8, y: 0.5 },
  ],
  aristas: [
    [0, 1],
    [0, 2],
    [0, 4],
    [1, 0],
    [1, 3],
    [2, 0],
    [2, 1],
    [3, 0],
    [3, 1],
    [4, 0],
    [4, 2],
    [4, 3],
    [5, 0],
  ],
};
export const SPAM = 5;

/** Agrega `k` páginas falsas: cada una enlaza a Spam.shop y a la siguiente falsa (para que no queden colgantes). */
export function conGranja(g: Grafo, k: number, nofollow: boolean): Grafo {
  const nodos = [...g.nodos];
  const aristas = [...g.aristas];
  const base = g.nodos.length;
  for (let i = 0; i < k; i++) {
    const ang = -Math.PI / 2 + (i / Math.max(1, k)) * Math.PI * 2;
    nodos.push({ label: "", x: 0.8 + 0.15 * Math.cos(ang), y: 0.5 + 0.34 * Math.sin(ang) });
    if (!nofollow) aristas.push([base + i, SPAM]);
    if (k > 1) aristas.push([base + i, base + ((i + 1) % k)]);
  }
  // Spam.shop devuelve el favor a la granja (así la masa vuelve y se acumula).
  if (!nofollow) for (let i = 0; i < k; i++) aristas.push([SPAM, base + i]);
  return { nodos, aristas };
}

/** Sitio para el capítulo de enlazado interno (ilustrativo): inicio, 3 secciones, 6 notas y la página que vende. */
export function sitioSeo(menuGlobal: boolean, contextuales: boolean): Grafo {
  const nodos: Nodo[] = [
    { label: "Inicio", x: 0.5, y: 0.1 },
    { label: "Running", x: 0.16, y: 0.36 },
    { label: "Nutrición", x: 0.5, y: 0.36 },
    { label: "Equipo", x: 0.84, y: 0.36 },
    { label: "N1", x: 0.06, y: 0.66 },
    { label: "N2", x: 0.26, y: 0.66 },
    { label: "N3", x: 0.42, y: 0.66 },
    { label: "N4", x: 0.58, y: 0.66 },
    { label: "N5", x: 0.74, y: 0.66 },
    { label: "N6", x: 0.94, y: 0.66 },
    { label: "Guía pilar", x: 0.5, y: 0.92 },
  ],
  aristas: Arista[] = [
    [0, 1],
    [0, 2],
    [0, 3],
    [1, 4],
    [1, 5],
    [2, 6],
    [2, 7],
    [3, 8],
    [3, 9],
    [3, 10],
  ];
  for (let i = 4; i <= 10; i++) aristas.push([i, 0]);
  [1, 2, 3].forEach((s) => aristas.push([s, 0]));
  if (menuGlobal) {
    for (let i = 1; i <= 10; i++) for (const s of [1, 2, 3]) if (i !== s) aristas.push([i, s]);
  }
  if (contextuales) for (let i = 4; i <= 9; i++) aristas.push([i, 10]);
  return { nodos, aristas };
}
export const PILAR = 10;
