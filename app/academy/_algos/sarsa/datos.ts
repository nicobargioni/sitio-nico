/**
 * Datos de la lección de SARSA, calculados en el navegador con semillas fijas. El texto cita estos números.
 * Mundo: el acantilado de 4 × 12 (recompensa −1 por paso, −100 y vuelta al inicio si caés).
 */

import { rng } from "@/app/academy/_kit";
import { Agente, acantilado, caminoCodicioso, mover, pasoMundo, type Opciones } from "../_rl-comun/mundos";

export const CLIFF = acantilado();

/* ── Escena 1: tres rutas fijas, caminadas con distracciones ── */

/** Ruta que va por la fila `fila` (0 arriba, 2 pegada al borde): subir, cruzar, bajar. */
export function rutaPolitica(fila: number) {
  return (s: number) => {
    const r = Math.floor(s / 12);
    const c = s % 12;
    if (c === 11) return 1; // abajo, a la meta
    if (r > fila) return 3; // arriba
    if (r < fila) return 1; // abajo
    return 2; // derecha
  };
}

export function caminoRuta(fila: number) {
  const pol = rutaPolitica(fila);
  const out = [CLIFF.inicio];
  let s = CLIFF.inicio;
  for (let i = 0; i < 40 && CLIFF.celdas[s] !== "G"; i++) {
    s = mover(CLIFF, s, pol(s));
    out.push(s);
  }
  return out;
}

/** Camina la ruta n veces; con probabilidad eps da un paso al azar. */
export function caminarRuta(fila: number, eps: number, n: number, semilla: number) {
  const pol = rutaPolitica(fila);
  const u = rng(semilla).next;
  let total = 0;
  let caidas = 0;
  for (let e = 0; e < n; e++) {
    let s = CLIFF.inicio;
    for (let p = 0; p < 200; p++) {
      const a = u() < eps ? Math.floor(u() * 4) : pol(s);
      const r = pasoMundo(CLIFF, s, a, 0);
      total += r.r;
      if (r.cayo) caidas++;
      s = r.s2;
      if (r.fin) break;
    }
  }
  return { media: total / n, caidas };
}

export const RUTAS = [
  { fila: 2, n: "Pegada al borde" },
  { fila: 1, n: "Por el medio" },
  { fila: 0, n: "Lejos del borde" },
];
export const RUTA_RES = RUTAS.map((r) => ({ ...r, d: caminarRuta(r.fila, 0.1, 200, 4), d0: caminarRuta(r.fila, 0, 1, 4) }));

/* ── Carrera: Q-Learning y SARSA lado a lado ── */

export const CARRERA: Omit<Opciones, "algo"> = { alpha: 0.5, gamma: 1, eps: 0.1 };
export const CARRERA_EP = 500;
export const SEMILLA_CARRERA = 12;

export function entrenarPar(eps: number, semilla: number, n = CARRERA_EP, decae = false) {
  const o = { ...CARRERA, eps, epsDecay: decae ? 0.99 : 1, epsMin: 0 };
  const q = new Agente(CLIFF, { ...o, algo: "q" }, semilla);
  const s = new Agente(CLIFF, { ...o, algo: "sarsa" }, semilla);
  q.episodiosN(n);
  s.episodiosN(n);
  return { q, s };
}

const media = (v: number[]) => v.reduce((a, b) => a + b, 0) / Math.max(1, v.length);

const par = entrenarPar(0.1, SEMILLA_CARRERA);
export const CARRERA_RES = {
  q: { media: media(par.q.hist.slice(-100)), caidas: par.q.caidas, camino: caminoCodicioso(CLIFF, par.q.Q).length - 1 },
  s: { media: media(par.s.hist.slice(-100)), caidas: par.s.caidas, camino: caminoCodicioso(CLIFF, par.s.Q).length - 1 },
};
/** Tabla de Q-Learning ya entrenada, para la escena de la diferencia. */
export const TABLA_Q = par.q.Q.slice();

/* ── Barrido de ε (escena de dónde falla) ── */

export const EPS_BARRIDO = [0, 0.05, 0.1, 0.15, 0.2, 0.25, 0.3];
export const BARRIDO = EPS_BARRIDO.map((eps) => {
  const r = [1, 2, 3].map((sd) => {
    const p = entrenarPar(eps, 100 + sd);
    const cs = caminoCodicioso(CLIFF, p.s.Q);
    return {
      q: media(p.q.hist.slice(-100)),
      s: media(p.s.hist.slice(-100)),
      largoS: CLIFF.celdas[cs[cs.length - 1]] === "G" ? cs.length - 1 : NaN,
    };
  });
  const ok = r.filter((x) => Number.isFinite(x.largoS));
  return { eps, q: media(r.map((x) => x.q)), s: media(r.map((x) => x.s)), largoS: ok.length ? media(ok.map((x) => x.largoS)) : NaN };
});

/* ── Caso real: CliffWalking-v1 de Gymnasium, corrido en Python (10 semillas, 500 episodios, ε = 0,1, α = 0,5, γ = 1) ── */
export const PY = {
  q: { media: -49.5, caidas: 174.6, camino: 13 },
  s: { media: -26.2, caidas: 53.0, camino: 17 },
};
