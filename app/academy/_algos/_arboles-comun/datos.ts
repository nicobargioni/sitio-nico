/**
 * Datos ilustrativos con semilla fija para la trilogía de árboles. Cada generador devuelve siempre lo mismo
 * para la misma semilla, así el texto puede citar números que el lector ve en el gráfico.
 */

import { rng } from "@/app/academy/_kit";
import type { Dato } from "./arbol";

const sig = (z: number) => 1 / (1 + Math.exp(-z));

/**
 * Socios de un gimnasio. f = [visitas por mes (0–16), meses como socio (1–36)]; c = 1 si renovó la cuota.
 * Regla de fondo: renueva casi seguro quien viene 6 veces o más por mes, o quien ya lleva un año y medio;
 * los nuevos que vienen poco se van. Con ruido: nadie cumple la regla al 100 %.
 */
export function gimnasio(n: number, seed: number): Dato[] {
  const r = rng(seed);
  return Array.from({ length: n }, () => {
    const v = Math.floor(r.next() * 17);
    const m = 1 + Math.floor(r.next() * 36);
    const p = v >= 6 ? (m <= 3 ? 0.6 : 0.88) : m >= 18 ? 0.78 : v >= 4 ? 0.3 : 0.1;
    return { f: [v, m], c: r.next() < p ? 1 : 0 };
  });
}

export const GIM_NOMBRES = ["visitas", "meses"];
export const GIM_B: [number, number, number, number] = [-0.5, 16.5, 0, 37];

/**
 * Gimnasio con seis columnas: visitas, meses, edad, distancia en km, si toma clases grupales (0/1) y el
 * número de socio (un identificador sin relación con nada). Sólo las tres primeras importan de verdad.
 */
export const GIM6_NOMBRES = ["visitas", "meses", "edad", "distancia", "clases", "n.º de socio"];
export function gimnasio6(n: number, seed: number): Dato[] {
  const r = rng(seed);
  return Array.from({ length: n }, () => {
    const v = Math.floor(r.next() * 17);
    const m = 1 + Math.floor(r.next() * 36);
    const edad = 18 + Math.floor(r.next() * 50);
    const dist = Math.round((0.3 + r.next() * 12) * 10) / 10;
    const clases = r.next() < 0.4 ? 1 : 0;
    const socio = 1000 + Math.floor(r.next() * 90000);
    const z = -0.9 + 0.62 * (v - 6) + 0.09 * (m - 12) + 0.9 * clases;
    return { f: [v, m, edad, dist, clases, socio], c: r.next() < sig(z) ? 1 : 0 };
  });
}

/** Horas de estudio y de práctica de 0 a 10; aprueba si la suma pasa de 10. Frontera diagonal. */
export function examen(n: number, seed: number): Dato[] {
  const r = rng(seed);
  return Array.from({ length: n }, () => {
    const a = r.next() * 10;
    const b = r.next() * 10;
    return { f: [a, b], c: a + b + r.gauss() * 0.7 > 10 ? 1 : 0 };
  });
}

/** Kilos de helado vendidos según la temperatura de cada sábado: sube en S y se aplana arriba. */
export function helado(n: number, seed: number): Dato[] {
  const r = rng(seed);
  return Array.from({ length: n }, () => {
    const t = 14 + r.next() * 22;
    const kg = 12 + 82 * sig((t - 26) / 2.3) + r.gauss() * 6;
    return { f: [Math.round(t * 10) / 10], c: Math.max(0, kg) };
  });
}

/** Pedidos de delivery por hora del día (9 a 24 h): un pico al mediodía y otro más alto a la noche. */
export const deliveryReal = (h: number) => 18 + 48 * Math.exp(-(((h - 13) / 1.25) ** 2)) + 78 * Math.exp(-(((h - 21.2) / 1.5) ** 2));
export function delivery(n: number, seed: number, ruido = 8): Dato[] {
  const r = rng(seed);
  return Array.from({ length: n }, () => {
    const h = 9 + r.next() * 15;
    return { f: [h], c: Math.max(0, deliveryReal(h) + r.gauss() * ruido) };
  });
}

/**
 * Promo nocturna: f = [edad (18–70), hora de la compra (8–24)]. La usan los menores de 40 de noche y los de 40 o
 * más de día. Ninguna variable sola dice nada: hace falta mirar las dos juntas.
 */
export function promo(n: number, seed: number): Dato[] {
  const r = rng(seed);
  return Array.from({ length: n }, () => {
    const e = 18 + r.next() * 52;
    const h = 8 + r.next() * 16;
    const base = (e < 40 && h > 17) || (e >= 40 && h <= 17) ? 1 : 0;
    return { f: [e, h], c: r.next() < 0.08 ? 1 - base : base };
  });
}

/** Direcciones alrededor de un local (km este-oeste, km norte-sur): el pedido llega a tiempo si está cerca. */
export function cobertura(n: number, seed: number): Dato[] {
  const r = rng(seed);
  return Array.from({ length: n }, () => {
    const x = (r.next() * 2 - 1) * 4;
    const y = (r.next() * 2 - 1) * 4;
    const d = Math.sqrt(x * x + y * y);
    return { f: [x, y], c: d + r.gauss() * 0.35 < 2.6 ? 1 : 0 };
  });
}

/** Departamentos: metros cuadrados → precio en miles de dólares, con una relación recta y ruido. */
export function lineal(n: number, seed: number): Dato[] {
  const r = rng(seed);
  return Array.from({ length: n }, () => {
    const m2 = 30 + r.next() * 90;
    return { f: [Math.round(m2)], c: 25 + 1.9 * m2 + r.gauss() * 14 };
  });
}
