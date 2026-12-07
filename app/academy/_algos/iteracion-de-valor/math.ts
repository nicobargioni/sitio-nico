/**
 * Matemática real de la lección de iteración de valor: mapas en grilla, un proceso de decisión de Markov
 * (con probabilidad de resbalar), barridos de Bellman, política codiciosa y simulación de episodios.
 */

import { rng } from "@/app/academy/_kit";

/** "." libre · "#" pared · "G" premio grande · "g" premio chico · "P" pozo · "H" agujero de FrozenLake (vale 0). */
export type Celda = "." | "#" | "G" | "g" | "P" | "H";
export type Mapa = { w: number; h: number; c: Celda[]; inicio: number };

export const RECOMPENSA: Record<Celda, number> = { ".": 0, "#": 0, G: 1, g: 0.4, P: -1, H: 0 };
export const esTerminal = (c: Celda) => c === "G" || c === "g" || c === "P" || c === "H";

/** Arriba, derecha, abajo, izquierda. */
export const ACCIONES = [
  [0, -1],
  [1, 0],
  [0, 1],
  [-1, 0],
] as const;
export const FLECHA = ["↑", "→", "↓", "←"];
export const NOMBRE_ACCION = ["arriba", "derecha", "abajo", "izquierda"];

export function parse(filas: string[]): Mapa {
  const h = filas.length;
  const w = filas[0].length;
  const c: Celda[] = [];
  let inicio = 0;
  filas.forEach((f, y) =>
    [...f].forEach((ch, x) => {
      if (ch === "S") {
        inicio = y * w + x;
        c.push(".");
      } else if (ch === "F") c.push(".");
      else c.push(ch as Celda);
    }),
  );
  return { w, h, c, inicio };
}

/** La ciudad de la lección: el cadete arranca abajo a la izquierda y la entrega (G) está arriba a la derecha. */
export const CIUDAD = parse([
  "...#..G", //
  ".#.#.P.",
  ".#.....",
  "...#P#.",
  "S..#...",
]);

/** Dos premios: uno chico cerca y uno grande lejos (para ver el efecto de γ). */
export const DOS_PREMIOS = parse([
  "...........", //
  "g..S......G",
  "...........",
]);

/** Un borde con pozos: el camino corto bordea el precipicio (para ver el efecto de resbalar). */
export const PRECIPICIO = parse([
  ".......",
  ".......",
  ".......",
  "SPPPPPG",
]);

/** FrozenLake 4×4 de gymnasium (mapa por defecto). */
export const FROZEN = parse(["SFFF", "FHFH", "FFFH", "HFFG"]);

/** Transiciones de (s, a): lista de [s', probabilidad]. Con `slip`, se va a cada costado con slip/2. */
export function transiciones(m: Mapa, s: number, a: number, slip: number): [number, number][] {
  const out: [number, number][] = [];
  const add = (dir: number, p: number) => {
    if (p <= 0) return;
    const x = (s % m.w) + ACCIONES[dir][0];
    const y = Math.floor(s / m.w) + ACCIONES[dir][1];
    const dest = x < 0 || y < 0 || x >= m.w || y >= m.h || m.c[y * m.w + x] === "#" ? s : y * m.w + x;
    const prev = out.find((o) => o[0] === dest);
    if (prev) prev[1] += p;
    else out.push([dest, p]);
  };
  add(a, 1 - slip);
  add((a + 1) % 4, slip / 2);
  add((a + 3) % 4, slip / 2);
  return out;
}

/** Q(s, a) = Σ P(s'|s,a) · [ R(s') + γ · V(s') ], con V = 0 en los terminales (el premio se cobra al entrar). */
export function qValor(m: Mapa, V: ArrayLike<number>, s: number, a: number, gamma: number, slip: number, costo = 0) {
  let q = 0;
  for (const [d, p] of transiciones(m, s, a, slip)) {
    const c = m.c[d];
    q += p * (RECOMPENSA[c] + costo + (esTerminal(c) ? 0 : gamma * V[d]));
  }
  return q;
}

export const activa = (m: Mapa, s: number) => m.c[s] !== "#" && !esTerminal(m.c[s]);

/** Un barrido de Bellman sobre todos los estados (usa los valores del barrido anterior). */
export function barrido(m: Mapa, V: Float64Array, gamma: number, slip: number, costo = 0) {
  const N = new Float64Array(V.length);
  let delta = 0;
  for (let s = 0; s < V.length; s++) {
    if (!activa(m, s)) continue;
    let best = -Infinity;
    for (let a = 0; a < 4; a++) best = Math.max(best, qValor(m, V, s, a, gamma, slip, costo));
    N[s] = best;
    delta = Math.max(delta, Math.abs(best - V[s]));
  }
  return { V: N, delta };
}

/** Itera hasta que el cambio máximo baje de `tol`. Devuelve todos los barridos (para animar). */
export function resolver(m: Mapa, gamma: number, slip: number, tol = 1e-4, max = 400, costo = 0) {
  let V = new Float64Array(m.c.length);
  const hist: Float64Array[] = [V];
  const deltas: number[] = [];
  for (let k = 0; k < max; k++) {
    const r = barrido(m, V, gamma, slip, costo);
    V = r.V;
    hist.push(V);
    deltas.push(r.delta);
    if (r.delta < tol) break;
  }
  return { V, hist, deltas };
}

/** La acción con mayor Q en cada estado (−1 en paredes y terminales). Empates: la primera. */
export function politica(m: Mapa, V: ArrayLike<number>, gamma: number, slip: number, costo = 0) {
  return m.c.map((_, s) => {
    if (!activa(m, s)) return -1;
    let best = -Infinity;
    let arg = 0;
    for (let a = 0; a < 4; a++) {
      const q = qValor(m, V, s, a, gamma, slip, costo);
      if (q > best + 1e-9) {
        best = q;
        arg = a;
      }
    }
    return arg;
  });
}

/** Evalúa una política fija: con γ = 1 y premio 1 en la meta, V(s) es la probabilidad de llegar. */
export function evaluar(m: Mapa, pol: number[], gamma: number, slip: number, sweeps = 2000) {
  let V = new Float64Array(m.c.length);
  for (let k = 0; k < sweeps; k++) {
    const N = new Float64Array(V.length);
    let delta = 0;
    for (let s = 0; s < V.length; s++) {
      if (!activa(m, s)) continue;
      N[s] = qValor(m, V, s, pol[s], gamma, slip);
      delta = Math.max(delta, Math.abs(N[s] - V[s]));
    }
    V = N;
    if (delta < 1e-10) break;
  }
  return V;
}

/** Simula un episodio siguiendo la política, con resbalones sorteados con la semilla. */
export function episodio(m: Mapa, pol: number[], slip: number, seed: number, desde = m.inicio, maxPasos = 100) {
  const r = rng(seed);
  const camino = [desde];
  let s = desde;
  for (let t = 0; t < maxPasos; t++) {
    if (!activa(m, s) || pol[s] < 0) break;
    const tr = transiciones(m, s, pol[s], slip);
    let u = r.next();
    let d = tr[tr.length - 1][0];
    for (const [dest, p] of tr) {
      if (u < p) {
        d = dest;
        break;
      }
      u -= p;
    }
    s = d;
    camino.push(s);
  }
  return camino;
}

/** Fracción de episodios que terminan en la meta grande. */
export function tasaExito(m: Mapa, pol: number[], slip: number, n: number, seed: number) {
  let ok = 0;
  for (let i = 0; i < n; i++) {
    const c = episodio(m, pol, slip, seed + i * 7919);
    if (m.c[c[c.length - 1]] === "G") ok++;
  }
  return ok / n;
}

/** Distancia en pasos (sin resbalar) desde cada casilla a la meta grande, evitando pozos. */
export function distancias(m: Mapa) {
  const D = m.c.map(() => Infinity);
  const q: number[] = [];
  m.c.forEach((c, s) => {
    if (c === "G") {
      D[s] = 0;
      q.push(s);
    }
  });
  while (q.length) {
    const s = q.shift()!;
    for (const [dx, dy] of ACCIONES) {
      const x = (s % m.w) + dx;
      const y = Math.floor(s / m.w) + dy;
      if (x < 0 || y < 0 || x >= m.w || y >= m.h) continue;
      const n = y * m.w + x;
      if (m.c[n] === "#" || esTerminal(m.c[n]) || D[n] <= D[s] + 1) continue;
      D[n] = D[s] + 1;
      q.push(n);
    }
  }
  return D;
}
