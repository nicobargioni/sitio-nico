/**
 * Dataset Zoo de la UCI (Forsyth, 1990): 101 animales, 15 rasgos de sí/no + cantidad de patas, y su clase.
 * Acá van 22 de esos animales, con los valores reales. Columnas: pelo, plumas, huevos, leche, vuela, acuático,
 * depredador, dientes, columna, respira, venenoso, aletas, patas, cola, doméstico, tamaño de gato; y la clase 1-7.
 */
export const RASGOS = ["pelo", "plumas", "huevos", "leche", "vuela", "acuático", "depredador", "dientes", "columna", "respira", "venenoso", "aletas", "patas", "cola", "doméstico", "tamaño gato"];
export const CLASES = ["mamífero", "ave", "reptil", "pez", "anfibio", "insecto", "invertebrado"];

export const ZOO: [string, ...number[]][] = [["león", 1, 0, 0, 1, 0, 0, 1, 1, 1, 1, 0, 0, 4, 1, 0, 1, 1], ["gorila", 1, 0, 0, 1, 0, 0, 0, 1, 1, 1, 0, 0, 2, 0, 0, 1, 1], ["delfín", 0, 0, 0, 1, 0, 1, 1, 1, 1, 1, 0, 1, 0, 1, 0, 1, 1], ["murciélago", 1, 0, 0, 1, 1, 0, 0, 1, 1, 1, 0, 0, 2, 1, 0, 0, 1], ["ornitorrinco", 1, 0, 1, 1, 0, 1, 1, 0, 1, 1, 0, 0, 4, 1, 0, 1, 1], ["pato", 0, 1, 1, 0, 1, 1, 0, 0, 1, 1, 0, 0, 2, 1, 0, 0, 2], ["pingüino", 0, 1, 1, 0, 0, 1, 1, 0, 1, 1, 0, 0, 2, 1, 0, 1, 2], ["avestruz", 0, 1, 1, 0, 0, 0, 0, 0, 1, 1, 0, 0, 2, 1, 0, 1, 2], ["halcón", 0, 1, 1, 0, 1, 0, 1, 0, 1, 1, 0, 0, 2, 1, 0, 0, 2], ["tortuga", 0, 0, 1, 0, 0, 0, 0, 0, 1, 1, 0, 0, 4, 1, 0, 1, 3], ["víbora", 0, 0, 1, 0, 0, 0, 1, 1, 1, 1, 1, 0, 0, 1, 0, 0, 3], ["serpiente marina", 0, 0, 0, 0, 0, 1, 1, 1, 1, 0, 1, 0, 0, 1, 0, 0, 3], ["atún", 0, 0, 1, 0, 0, 1, 1, 1, 1, 0, 0, 1, 0, 1, 0, 1, 4], ["raya", 0, 0, 1, 0, 0, 1, 1, 1, 1, 0, 1, 1, 0, 1, 0, 1, 4], ["caballito de mar", 0, 0, 1, 0, 0, 1, 0, 1, 1, 0, 0, 1, 0, 1, 0, 0, 4], ["rana", 0, 0, 1, 0, 0, 1, 1, 1, 1, 1, 0, 0, 4, 0, 0, 0, 5], ["tritón", 0, 0, 1, 0, 0, 1, 1, 1, 1, 1, 0, 0, 4, 1, 0, 0, 5], ["abeja", 1, 0, 1, 0, 1, 0, 0, 0, 0, 1, 1, 0, 6, 0, 1, 0, 6], ["mosca", 1, 0, 1, 0, 1, 0, 0, 0, 0, 1, 0, 0, 6, 0, 0, 0, 6], ["pulpo", 0, 0, 1, 0, 0, 1, 1, 0, 0, 0, 0, 0, 8, 0, 0, 1, 7], ["cangrejo", 0, 0, 1, 0, 0, 1, 1, 0, 0, 0, 0, 0, 4, 0, 0, 0, 7], ["almeja", 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 7]];

export const ZOO_NOMBRES = ZOO.map((r) => r[0]);
/** Rasgos como vector; las patas se dividen por 8 para que pesen como un rasgo de sí/no. */
export const ZOO_X: number[][] = ZOO.map((r) => (r.slice(1, 17) as number[]).map((v, i) => (i === 12 ? v / 8 : v)));
/** Clase real, 0-6. */
export const ZOO_Y: number[] = ZOO.map((r) => (r[17] as number) - 1);
