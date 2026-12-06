import { GLOSARIO_BASE } from "@/app/academy/_kit/glosario/base";
import { ALIAS, rutaProfunda } from "@/app/academy/_kit/glosario/profundas";
import type { EntradaGlosario } from "@/app/academy/_kit/glosario/tipos";
import { GLOSARIOS_LECCIONES } from "@/app/academy/_algos/glosarios";
import { paradigms } from "@/lib/academy";
import { GRUPO_DE, type GrupoId } from "./grupos";

/** Lección registrada en el catálogo: dónde vive y cómo se llama. */
export type RefLeccion = { slug: string; paradigma: string; nombre: string; href: string };

/** Una entrada del índice de conceptos (ya sin duplicados). */
export type EntradaIndice = {
  clave: string;
  termino: string;
  sigla?: string;
  def: string;
  ejemplo?: string;
  grupo: GrupoId;
  letra: string;
  /** Todas las claves que nombran este concepto (la canónica primero). */
  claves: string[];
  /** Lección que lo definió primero; undefined = glosario base. */
  origen?: RefLeccion;
  /** Ruta de la página profunda, si existe. */
  href?: string;
};

/** Lecciones abiertas del catálogo, por slug de carpeta. */
export const LECCIONES: Record<string, RefLeccion> = Object.fromEntries(
  paradigms.flatMap((p) =>
    p.algos
      .filter((a) => a.ready)
      .map((a) => [a.slug, { slug: a.slug, paradigma: p.slug, nombre: a.name, href: `/academy/${p.slug}/${a.slug}/` }]),
  ),
);

/** Minúsculas sin acentos (para buscar y comparar). */
export const plano = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();

/** Nombre comparable: sin acentos, sin lo que va entre paréntesis. */
const nombreBase = (s: string) => plano(s).replace(/\(.*?\)/g, "").replace(/[^a-z0-9ñ]+/g, " ").trim();

function letraDe(termino: string) {
  const c = plano(termino).replace(/^[^a-z0-9ñ]+/, "")[0] ?? "#";
  return /[a-z]/.test(c) ? c.toUpperCase() : c === "ñ" ? "N" : "#";
}

const GRUPO_PARADIGMA: Record<string, GrupoId> = {
  supervisado: "supervisado",
  "no-supervisado": "no-supervisado",
  "semi-supervisado": "supervisado",
  refuerzo: "refuerzo",
  "modelos-por-problema": "aplicaciones",
};

function armar() {
  const fuentes: { glosario: Record<string, EntradaGlosario>; origen?: RefLeccion; paradigma?: string }[] = [
    { glosario: GLOSARIO_BASE },
    ...Object.entries(GLOSARIOS_LECCIONES).map(([slug, glosario]) => ({
      glosario,
      origen: LECCIONES[slug],
      paradigma: LECCIONES[slug]?.paradigma ?? paradigms.find((p) => p.algos.some((a) => a.slug === slug))?.slug,
    })),
  ];
  const definidas = new Set(fuentes.flatMap((f) => Object.keys(f.glosario)));
  const porClave = new Map<string, EntradaIndice>();
  const porNombre = new Map<string, EntradaIndice>();
  /** Cualquier clave usada en <Term k> → clave canónica de su entrada. */
  const claveDe: Record<string, string> = {};

  for (const { glosario, origen, paradigma } of fuentes) {
    for (const [k, e] of Object.entries(glosario)) {
      const alias = ALIAS[k];
      const canon = alias && definidas.has(alias) ? alias : k;
      const existente = porClave.get(canon) ?? porNombre.get(nombreBase(e.termino));
      if (existente) {
        if (!existente.claves.includes(k)) existente.claves.push(k);
        claveDe[k] = existente.clave;
        continue;
      }
      // Si la clave canónica la define otra fuente más adelante, la entrada usa el texto de esa (la que manda).
      const fuenteCanon = canon !== k ? fuentes.find((f) => f.glosario[canon]) : undefined;
      const datos = fuenteCanon?.glosario[canon] ?? e;
      const entrada: EntradaIndice = {
        clave: canon,
        termino: datos.termino,
        sigla: datos.sigla,
        def: datos.def,
        ejemplo: datos.ejemplo,
        grupo: GRUPO_DE[canon] ?? GRUPO_DE[k] ?? (paradigma && GRUPO_PARADIGMA[paradigma]) ?? "fundamentos",
        letra: letraDe(datos.termino),
        claves: canon === k ? [k] : [canon, k],
        origen: fuenteCanon ? fuenteCanon.origen : origen,
        href: rutaProfunda(canon),
      };
      porClave.set(canon, entrada);
      porNombre.set(nombreBase(datos.termino), entrada);
      for (const c of entrada.claves) claveDe[c] = canon;
    }
  }
  const entradas = [...porClave.values()].sort((a, b) => a.termino.localeCompare(b.termino, "es", { sensitivity: "base" }));
  return { entradas, claveDe };
}

const { entradas, claveDe } = armar();

/** Glosario completo (base + lecciones), sin duplicados y en orden alfabético. */
export const INDICE: EntradaIndice[] = entradas;
/** Clave usada en una lección → clave canónica del índice. */
export const CLAVE_CANONICA: Record<string, string> = claveDe;

export function getEntrada(clave: string) {
  return INDICE.find((e) => e.clave === clave);
}
