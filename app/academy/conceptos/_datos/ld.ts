import { abs } from "@/lib/jsonld";

const SET_ID = `${abs("/academy/conceptos")}#glosario`;

/** DefinedTermSet: el glosario de Academy como conjunto de términos (schema.org). */
export function terminosLd(items: { termino: string; def: string; path?: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "DefinedTermSet",
    "@id": SET_ID,
    name: "Conceptos de machine learning clásico — Academy",
    url: abs("/academy/conceptos"),
    inLanguage: "es",
    hasDefinedTerm: items.map((t) => ({
      "@type": "DefinedTerm",
      name: t.termino,
      description: t.def,
      ...(t.path ? { url: abs(t.path) } : {}),
    })),
  };
}

/** DefinedTerm de una página profunda. */
export function terminoLd(t: { termino: string; def: string; path: string }) {
  return {
    "@context": "https://schema.org",
    "@type": "DefinedTerm",
    name: t.termino,
    description: t.def,
    url: abs(t.path),
    inDefinedTermSet: SET_ID,
  };
}
