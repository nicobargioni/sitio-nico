import fs from "node:fs";
import path from "node:path";
import { GLOSARIOS_LECCIONES } from "@/app/academy/_algos/glosarios";
import { CLAVE_CANONICA, LECCIONES, type RefLeccion } from "./indice";

/**
 * "Dónde aparece": se calcula en el build leyendo el código de las lecciones.
 * Escanea app/academy/_algos/<lección>/**\/*.tsx buscando <Term k="…"> y le asigna cada aparición al capítulo
 * (<Scene id title>) que la contiene. Las carpetas que empiezan con "_" son compartidas y no cuentan como lección.
 * Sólo cuentan las lecciones abiertas (ready: true en lib/academy.ts).
 */
export type Uso = RefLeccion & { veces: number; capitulos: { id: string; titulo: string }[] };

const RAIZ = path.join(process.cwd(), "app", "academy", "_algos");

function archivos(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) => {
    const p = path.join(dir, d.name);
    return d.isDirectory() ? archivos(p) : d.name.endsWith(".tsx") ? [p] : [];
  });
}

function escanear(): Record<string, Uso[]> {
  const mapa: Record<string, Map<string, Uso>> = {};
  const carpetas = fs.readdirSync(RAIZ, { withFileTypes: true }).filter((d) => d.isDirectory() && !d.name.startsWith("_"));
  for (const c of carpetas) {
    const dir = path.join(RAIZ, c.name);
    if (fs.existsSync(path.join(dir, "glosario.ts")) && !GLOSARIOS_LECCIONES[c.name] && LECCIONES[c.name])
      console.warn(`[Academy] La lección "${c.name}" tiene glosario.ts pero no está en app/academy/_algos/glosarios.ts`);
    const leccion = LECCIONES[c.name];
    if (!leccion) continue;
    for (const f of archivos(dir)) {
      const src = fs.readFileSync(f, "utf8");
      const escenas = [...src.matchAll(/<Scene\b[\s\S]{0,400}?\bid="([^"]+)"[\s\S]{0,300}?\btitle="([^"]+)"/g)].map((m) => ({
        pos: m.index ?? 0,
        id: m[1],
        titulo: m[2],
      }));
      for (const m of src.matchAll(/<Term\s+k="([^"]+)"/g)) {
        const clave = CLAVE_CANONICA[m[1]] ?? m[1];
        const pos = m.index ?? 0;
        const escena = [...escenas].reverse().find((e) => e.pos < pos) ?? escenas.find((e) => e.pos > pos);
        const porLeccion = (mapa[clave] ??= new Map());
        const uso = porLeccion.get(leccion.slug) ?? { ...leccion, veces: 0, capitulos: [] };
        uso.veces++;
        if (escena && !uso.capitulos.some((x) => x.id === escena.id)) uso.capitulos.push({ id: escena.id, titulo: escena.titulo });
        porLeccion.set(leccion.slug, uso);
      }
    }
  }
  return Object.fromEntries(Object.entries(mapa).map(([k, m]) => [k, [...m.values()].sort((a, b) => b.veces - a.veces)]));
}

let cache: Record<string, Uso[]> | undefined;

/** Lecciones que usan un concepto (por clave canónica), de la que más lo usa a la que menos. */
export function dondeAparece(clave: string): Uso[] {
  cache ??= escanear();
  return cache[clave] ?? [];
}

/** Cantidad de lecciones por concepto, para todo el índice. */
export function conteoLecciones(): Record<string, number> {
  cache ??= escanear();
  return Object.fromEntries(Object.entries(cache).map(([k, v]) => [k, v.length]));
}
