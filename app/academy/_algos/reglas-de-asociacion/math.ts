/**
 * Datos ilustrativos (200 tickets de un almacén, semilla fija) y la matemática real de las reglas de asociación:
 * soporte, confianza, lift, el recorrido de Apriori por niveles y el barajado que rompe las asociaciones.
 * Cada ticket guarda sus productos como una máscara de bits (bit j = producto j).
 */

import { rng } from "@/app/academy/_kit";
import { G_CONJUNTOS, G_ITEMS, G_N } from "./datos-groceries";

export const PRODUCTOS = ["pan", "manteca", "leche", "café", "cerveza", "papas", "pañales", "bolsa"] as const;
export const P = { pan: 0, manteca: 1, leche: 2, cafe: 3, cerveza: 4, papas: 5, panales: 6, bolsa: 7 } as const;
export const NP = PRODUCTOS.length;
export const bit = (j: number) => 1 << j;

export type Ticket = { hora: number; items: number };

/** Tickets ilustrativos: las asociaciones están plantadas a propósito para que se vean. */
function generar(n: number, seed: number): Ticket[] {
  const r = rng(seed);
  const out: Ticket[] = [];
  const si = (p: number) => r.next() < p;
  for (let i = 0; i < n; i++) {
    const hora = 8 + Math.floor(r.next() * 14); // de 8 a 21 h
    const tarde = hora >= 17 && hora < 19;
    let m = 0;
    const pan = si(0.4);
    if (pan) m |= bit(P.pan);
    if (si(pan ? 0.5 : 0.08)) m |= bit(P.manteca);
    const cafe = si(0.22);
    if (cafe) m |= bit(P.cafe);
    if (si(cafe ? 0.7 : 0.24)) m |= bit(P.leche);
    const panales = si(tarde ? 0.32 : 0.09);
    if (panales) m |= bit(P.panales);
    const cerveza = si(panales && tarde ? 0.6 : tarde ? 0.3 : 0.19);
    if (cerveza) m |= bit(P.cerveza);
    if (si(cerveza ? 0.55 : 0.08)) m |= bit(P.papas);
    if (si(0.7)) m |= bit(P.bolsa); // la bolsa va en casi todos los tickets, sin importar qué más lleves
    if (!m) m = bit(P.bolsa);
    out.push({ hora, items: m });
  }
  return out;
}

export const N_TICKETS = 200;
export const TICKETS = generar(N_TICKETS, 1994);

export const popcount = (m: number) => {
  let c = 0;
  while (m) {
    m &= m - 1;
    c++;
  }
  return c;
};

export const nombre = (m: number) =>
  PRODUCTOS.filter((_, j) => m & bit(j)).join(", ") || "∅";
export const conj = (m: number) => `{${nombre(m)}}`;

/** Cuántos tickets tienen todos los productos de la máscara. */
export const contar = (ts: Ticket[], m: number) => ts.reduce((s, t) => s + ((t.items & m) === m ? 1 : 0), 0);

/** Conteo de las 256 combinaciones posibles (índice = máscara). */
export function conteos(ts: Ticket[]) {
  const c = new Array<number>(1 << NP).fill(0);
  for (let m = 0; m < 1 << NP; m++) c[m] = contar(ts, m);
  return c;
}
export const CONTEO = conteos(TICKETS);

export type Metricas = { nA: number; nB: number; nAB: number; soporte: number; confianza: number; lift: number };
export function metricas(c: number[], a: number, b: number, n = N_TICKETS): Metricas {
  const nA = c[a];
  const nB = c[b];
  const nAB = c[a | b];
  const confianza = nA ? nAB / nA : 0;
  const pB = nB / n;
  return { nA, nB, nAB, soporte: nAB / n, confianza, lift: pB ? confianza / pB : 0 };
}

export type Regla = { a: number; b: number; soporte: number; confianza: number; lift: number; n: number };

/** Todas las reglas A → B con A ∪ B de 2 o 3 productos y al menos `minN` tickets. */
export function reglas(c: number[], minN: number, n = N_TICKETS): Regla[] {
  const out: Regla[] = [];
  for (let m = 1; m < 1 << NP; m++) {
    const k = popcount(m);
    if (k < 2 || k > 3 || c[m] < minN) continue;
    for (let a = (m - 1) & m; a > 0; a = (a - 1) & m) {
      const b = m & ~a;
      const conf = c[m] / c[a];
      out.push({ a, b, soporte: c[m] / n, confianza: conf, lift: conf / (c[b] / n), n: c[m] });
    }
  }
  return out;
}

/** Baraja cada producto entre los tickets: mantiene cuántas veces se vende cada uno y rompe toda asociación. */
export function barajar(ts: Ticket[], seed: number): Ticket[] {
  const r = rng(seed);
  const items = ts.map(() => 0);
  for (let j = 0; j < NP; j++) {
    const col = ts.map((t) => (t.items >> j) & 1);
    for (let i = col.length - 1; i > 0; i--) {
      const k = Math.floor(r.next() * (i + 1));
      [col[i], col[k]] = [col[k], col[i]];
    }
    col.forEach((v, i) => {
      if (v) items[i] |= bit(j);
    });
  }
  return ts.map((t, i) => ({ hora: t.hora, items: items[i] }));
}

/* ─────────────── Retículo de Apriori sobre 5 productos ─────────────── */

export const RET_PROD: number[] = [P.pan, P.manteca, P.leche, P.cerveza, P.papas];
export const RET_LETRA = ["P", "M", "L", "C", "F"];
/** Máscara local (5 bits) → máscara global. */
export const aGlobal = (loc: number) => RET_PROD.reduce((g: number, p, i) => (loc & (1 << i) ? g | bit(p) : g), 0);
export const letras = (loc: number) => RET_LETRA.filter((_, i) => loc & (1 << i)).join("");

/** Nodos por nivel (1 a 5 productos), en orden estable. */
export const NIVELES: number[][] = [1, 2, 3, 4, 5].map((k) => {
  const out: number[] = [];
  for (let m = 1; m < 32; m++) if (popcount(m) === k) out.push(m);
  return out;
});

export type Estado = "frecuente" | "raro" | "podado";
/** Recorre los niveles como Apriori: sólo cuenta un conjunto si todos sus subconjuntos de un nivel menos son frecuentes. */
export function apriori5(c: number[], minN: number) {
  const est = new Map<number, Estado>();
  let contados = 0;
  for (const nivel of NIVELES) {
    for (const m of nivel) {
      let ok = true;
      if (popcount(m) > 1) {
        for (let i = 0; i < 5; i++) {
          if (m & (1 << i) && est.get(m & ~(1 << i)) !== "frecuente") ok = false;
        }
      }
      if (!ok) {
        est.set(m, "podado");
        continue;
      }
      contados++;
      est.set(m, c[aGlobal(m)] >= minN ? "frecuente" : "raro");
    }
  }
  return { est, contados };
}

/* ─────────────── Groceries: reglas en vivo desde los conjuntos frecuentes ─────────────── */

const clave = (ix: number[]) => [...ix].sort((x, y) => x - y).join(",");
const G_MAPA = new Map(G_CONJUNTOS.map(([ix, n]) => [clave(ix), n]));
export const gConteo = (ix: number[]) => G_MAPA.get(clave(ix)) ?? 0;
export const gNombre = (i: number) => G_ITEMS[i][1];

export type ReglaG = { a: number[]; b: number[]; soporte: number; confianza: number; lift: number };

/** Todas las reglas a soporte ≥ 1 % (A y B no vacíos, A ∪ B frecuente). */
export const G_REGLAS: ReglaG[] = (() => {
  const out: ReglaG[] = [];
  for (const [ix, n] of G_CONJUNTOS) {
    if (ix.length < 2) continue;
    const k = ix.length;
    for (let s = 1; s < (1 << k) - 1; s++) {
      const a = ix.filter((_, i) => s & (1 << i));
      const b = ix.filter((_, i) => !(s & (1 << i)));
      const conf = n / gConteo(a);
      out.push({ a, b, soporte: n / G_N, confianza: conf, lift: conf / (gConteo(b) / G_N) });
    }
  }
  return out;
})();

/** Productos que tienen al menos una regla con ellos solos como antecedente. */
export const G_CON_REGLAS = Array.from(new Set(G_REGLAS.filter((r) => r.a.length === 1).map((r) => r.a[0]))).sort((x, y) => x - y);
