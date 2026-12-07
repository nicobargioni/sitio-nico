/**
 * Mundos en grilla y agentes tabulares (Q-Learning y SARSA) que corren de verdad en el navegador.
 * Compartido por las lecciones de Q-Learning y SARSA.
 *
 * Acciones, en el mismo orden que FrozenLake de gymnasium: 0 izquierda, 1 abajo, 2 derecha, 3 arriba.
 * (CliffWalking de gymnasium usa otro orden; acá usamos uno solo para los dos mundos.)
 */

import { rng } from "@/app/academy/_kit";

export type Celda = "S" | "F" | "H" | "G" | "C";
export const ACCIONES = ["izquierda", "abajo", "derecha", "arriba"] as const;
export const FLECHA = ["←", "↓", "→", "↑"] as const;
/** Para frases: «ir a la izquierda», «ir hacia abajo». */
export const HACIA = ["a la izquierda", "hacia abajo", "a la derecha", "hacia arriba"] as const;
const DR = [0, 1, 0, -1];
const DC = [-1, 0, 1, 0];

export type Mundo = {
  id: "lago" | "lago-resbaloso" | "acantilado";
  filas: number;
  cols: number;
  celdas: Celda[];
  inicio: number;
  /** Con hielo: la acción sale como querías 1 de cada 3 veces; las otras 2, de costado. */
  resbaloso: boolean;
  /** Corte por tiempo (no es un final del juego: el episodio se trunca). */
  maxPasos: number;
};

export type Resultado = { s2: number; r: number; fin: boolean; cayo: boolean; real: number };

/** El lago de 4 × 4 de FrozenLake: S inicio, F hielo, H agujero, G meta. */
export const MAPA_LAGO = ["SFFF", "FHFH", "FFFH", "HFFG"];

export function lago(resbaloso: boolean): Mundo {
  return {
    id: resbaloso ? "lago-resbaloso" : "lago",
    filas: 4,
    cols: 4,
    celdas: MAPA_LAGO.join("").split("") as Celda[],
    inicio: 0,
    resbaloso,
    maxPasos: 100,
  };
}

/** El acantilado de Sutton y Barto: 4 × 12, inicio abajo a la izquierda, meta abajo a la derecha, borde en el medio. */
export function acantilado(): Mundo {
  const celdas: Celda[] = Array(48).fill("F");
  celdas[36] = "S";
  celdas[47] = "G";
  for (let c = 1; c <= 10; c++) celdas[36 + c] = "C";
  return { id: "acantilado", filas: 4, cols: 12, celdas, inicio: 36, resbaloso: false, maxPasos: 400 };
}

/** Mover desde s hacia la dirección d sin salirse de la grilla. */
export function mover(m: Mundo, s: number, d: number) {
  const r = Math.floor(s / m.cols);
  const c = s % m.cols;
  const r2 = Math.min(m.filas - 1, Math.max(0, r + DR[d]));
  const c2 = Math.min(m.cols - 1, Math.max(0, c + DC[d]));
  return r2 * m.cols + c2;
}

/** Un paso del entorno. `u` es un número al azar en [0, 1) (para el resbalón). */
export function pasoMundo(m: Mundo, s: number, a: number, u: number): Resultado {
  let real = a;
  if (m.resbaloso) real = (a + [3, 0, 1][Math.min(2, Math.floor(u * 3))]) % 4;
  const s2 = mover(m, s, real);
  const c = m.celdas[s2];
  if (m.id === "acantilado") {
    if (c === "C") return { s2: m.inicio, r: -100, fin: false, cayo: true, real };
    return { s2, r: -1, fin: c === "G", cayo: false, real };
  }
  return { s2, r: c === "G" ? 1 : 0, fin: c === "G" || c === "H", cayo: c === "H", real };
}

export type Algoritmo = "q" | "sarsa";

export type Opciones = {
  algo: Algoritmo;
  alpha: number;
  gamma: number;
  eps: number;
  /** Multiplica ε al final de cada episodio (1 = fijo). */
  epsDecay?: number;
  epsMin?: number;
};

/** Lo que pasó en una transición y cómo se actualizó la tabla (para mostrar la regla con números). */
export type Transicion = {
  s: number;
  a: number;
  real: number;
  r: number;
  s2: number;
  a2: number;
  fin: boolean;
  explora: boolean;
  viejo: number;
  /** max_a' Q(s', a') — lo que usa Q-Learning. */
  maxSig: number;
  /** Q(s', a') con la a' que de verdad va a hacer — lo que usa SARSA. */
  qSig: number;
  objetivo: number;
  nuevo: number;
  truncado: boolean;
};

/** Agente tabular con ε-greedy y empates al azar. Mutable a propósito: corre miles de episodios por cuadro. */
export class Agente {
  readonly m: Mundo;
  readonly Q: Float64Array;
  o: Opciones;
  eps: number;
  private rnd: () => number;
  s: number;
  private a: number;
  private aExplora: boolean;
  pasos = 0;
  retorno = 0;
  caidasEp = 0;
  episodios = 0;
  /** Recompensa total de cada episodio terminado. */
  hist: number[] = [];
  /** 1 si el episodio llegó a la meta. */
  exitos: number[] = [];
  /** Caídas (agujero o acantilado) acumuladas. */
  caidas = 0;
  /** Celdas del episodio en curso. */
  rastro: number[];

  constructor(m: Mundo, o: Opciones, semilla: number) {
    this.m = m;
    this.o = o;
    this.eps = o.eps;
    this.Q = new Float64Array(m.filas * m.cols * 4);
    this.rnd = rng(semilla).next;
    this.s = m.inicio;
    this.rastro = [m.inicio];
    const e = this.elegir(this.s);
    this.a = e.a;
    this.aExplora = e.explora;
  }

  /** La mejor acción según la tabla (empates al azar si `rnd`). */
  mejor(s: number, azar = true) {
    const b = s * 4;
    let mx = -Infinity;
    for (let i = 0; i < 4; i++) mx = Math.max(mx, this.Q[b + i]);
    if (!azar) {
      for (let i = 0; i < 4; i++) if (this.Q[b + i] === mx) return i;
    }
    let n = 0;
    let pick = 0;
    for (let i = 0; i < 4; i++)
      if (this.Q[b + i] === mx) {
        n++;
        if (this.rnd() * n < 1) pick = i;
      }
    return pick;
  }

  elegir(s: number) {
    if (this.rnd() < this.eps) return { a: Math.floor(this.rnd() * 4), explora: true };
    return { a: this.mejor(s), explora: false };
  }

  maxQ(s: number) {
    const b = s * 4;
    return Math.max(this.Q[b], this.Q[b + 1], this.Q[b + 2], this.Q[b + 3]);
  }

  /** Un paso: actuar, mirar, actualizar la tabla. */
  paso(): Transicion {
    const { s, a } = this;
    const explora = this.aExplora;
    const res = pasoMundo(this.m, s, a, this.rnd());
    const sig = this.elegir(res.s2);
    const viejo = this.Q[s * 4 + a];
    const maxSig = res.fin ? 0 : this.maxQ(res.s2);
    const qSig = res.fin ? 0 : this.Q[res.s2 * 4 + sig.a];
    const futuro = this.o.algo === "q" ? maxSig : qSig;
    const objetivo = res.r + this.o.gamma * futuro;
    const nuevo = viejo + this.o.alpha * (objetivo - viejo);
    this.Q[s * 4 + a] = nuevo;
    this.pasos++;
    this.retorno += res.r;
    if (res.cayo) {
      this.caidas++;
      this.caidasEp++;
    }
    const truncado = !res.fin && this.pasos >= this.m.maxPasos;
    const t: Transicion = { s, a, real: res.real, r: res.r, s2: res.s2, a2: sig.a, fin: res.fin, explora, viejo, maxSig, qSig, objetivo, nuevo, truncado };
    if (res.fin || truncado) {
      this.hist.push(this.retorno);
      this.exitos.push(this.m.celdas[res.s2] === "G" ? 1 : 0);
      this.episodios++;
      if (this.o.epsDecay && this.o.epsDecay < 1 && this.eps > (this.o.epsMin ?? 0)) this.eps *= this.o.epsDecay;
      this.reiniciarEpisodio();
    } else {
      this.s = res.s2;
      this.a = sig.a;
      this.aExplora = sig.explora;
      this.rastro.push(res.s2);
    }
    return t;
  }

  private reiniciarEpisodio() {
    this.s = this.m.inicio;
    this.pasos = 0;
    this.retorno = 0;
    this.caidasEp = 0;
    this.rastro = [this.m.inicio];
    const e = this.elegir(this.s);
    this.a = e.a;
    this.aExplora = e.explora;
  }

  /** Corre hasta terminar el episodio en curso. Devuelve la última transición. */
  episodio(): Transicion {
    const n0 = this.episodios;
    let t = this.paso();
    while (this.episodios === n0) t = this.paso();
    return t;
  }

  /** Corre n episodios completos. */
  episodiosN(n: number) {
    const fin = this.episodios + n;
    while (this.episodios < fin) this.paso();
  }

  /** Cambia α, γ o ε sin borrar lo aprendido. */
  ajustar(p: Partial<Opciones>) {
    this.o = { ...this.o, ...p };
    if (p.eps !== undefined) this.eps = p.eps;
  }

  /** Política codiciosa: la mejor acción en cada casilla (empates: la primera). */
  politica() {
    const n = this.m.filas * this.m.cols;
    return Array.from({ length: n }, (_, s) => this.mejor(s, false));
  }
}

/** Camino que sigue la política codiciosa sin resbalones (para dibujar la ruta aprendida). */
export function caminoCodicioso(m: Mundo, Q: Float64Array, max = 60) {
  const out = [m.inicio];
  let s = m.inicio;
  for (let i = 0; i < max; i++) {
    const b = s * 4;
    let a = 0;
    for (let k = 1; k < 4; k++) if (Q[b + k] > Q[b + a]) a = k;
    const r = pasoMundo({ ...m, resbaloso: false }, s, a, 0.5);
    s = r.s2;
    out.push(s);
    if (r.fin || r.cayo) break;
  }
  return out;
}

/** Evalúa la política codiciosa de una tabla Q: fracción de episodios que llegan a la meta. */
export function evaluar(m: Mundo, Q: Float64Array, n: number, semilla: number) {
  const u = rng(semilla).next;
  let ok = 0;
  let total = 0;
  for (let e = 0; e < n; e++) {
    let s = m.inicio;
    for (let p = 0; p < m.maxPasos; p++) {
      const b = s * 4;
      let a = 0;
      for (let k = 1; k < 4; k++) if (Q[b + k] > Q[b + a]) a = k;
      const r = pasoMundo(m, s, a, u());
      total += r.r;
      s = r.s2;
      if (r.fin) {
        if (m.celdas[s] === "G") ok++;
        break;
      }
    }
  }
  return { exito: ok / n, retorno: total / n };
}

/** Promedio móvil (ventana w) para suavizar curvas de recompensa. */
export function suavizar(v: number[], w: number) {
  const out: number[] = [];
  let acc = 0;
  for (let i = 0; i < v.length; i++) {
    acc += v[i];
    if (i >= w) acc -= v[i - w];
    out.push(acc / Math.min(i + 1, w));
  }
  return out;
}

/**
 * Iteración de valor con el modelo completo (las reglas del juego) — sólo para comparar:
 * es el techo que Q-Learning intenta alcanzar sin conocer las reglas.
 */
export function valorOptimo(m: Mundo, gamma: number, iter = 500) {
  const n = m.filas * m.cols;
  const Q = new Float64Array(n * 4);
  const V = new Float64Array(n);
  const outs = m.resbaloso ? [3, 0, 1] : [0];
  for (let it = 0; it < iter; it++) {
    for (let s = 0; s < n; s++) {
      const c = m.celdas[s];
      if (c === "H" || c === "G" || c === "C") continue;
      for (let a = 0; a < 4; a++) {
        let q = 0;
        for (const k of outs) {
          const r = pasoMundo({ ...m, resbaloso: false }, s, (a + k) % 4, 0);
          q += (r.r + (r.fin ? 0 : gamma * V[r.s2])) / outs.length;
        }
        Q[s * 4 + a] = q;
      }
      V[s] = Math.max(Q[s * 4], Q[s * 4 + 1], Q[s * 4 + 2], Q[s * 4 + 3]);
    }
  }
  return Q;
}
