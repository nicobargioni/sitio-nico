import type { Metadata } from "next";
import Link from "next/link";
import { FiArrowLeft } from "react-icons/fi";
import JsonLd from "@/app/components/JsonLd";
import { abs, breadcrumbLd } from "@/lib/jsonld";
import { CLAVES_PROFUNDAS } from "@/app/academy/_kit/glosario/profundas";
import { GRUPOS } from "./_datos/grupos";
import { INDICE, LECCIONES } from "./_datos/indice";
import { terminosLd } from "./_datos/ld";
import { conteoLecciones } from "./_datos/uso";
import IndiceConceptos, { type ItemIndice } from "./_ui/IndiceConceptos";

const DESCRIPCION =
  "Glosario de machine learning clásico en español: sobreajuste, gradiente, matriz de confusión, F1 y más, con explicaciones completas y links a cada laboratorio.";

export const metadata: Metadata = {
  title: "Conceptos de machine learning — Academy",
  description: DESCRIPCION,
  alternates: { canonical: abs("/academy/conceptos") },
};

export default function ConceptosPage() {
  const conteo = conteoLecciones();
  const items: ItemIndice[] = INDICE.map((e) => ({
    clave: e.clave,
    termino: e.termino,
    sigla: e.sigla,
    def: e.def,
    grupo: e.grupo,
    letra: e.letra,
    claves: e.claves,
    href: e.href,
    origen: e.origen ? { nombre: e.origen.nombre, href: e.origen.href } : undefined,
    lecciones: conteo[e.clave] ?? 0,
  }));
  const grupos = GRUPOS.map((g) => ({ id: g.id, nombre: g.nombre, n: items.filter((i) => i.grupo === g.id).length })).filter((g) => g.n > 0);
  const nLecciones = Object.keys(LECCIONES).length;

  return (
    <div className="pb-24">
      <JsonLd
        data={breadcrumbLd([
          { name: "Inicio", path: "/" },
          { name: "Academy", path: "/academy" },
          { name: "Conceptos", path: "/academy/conceptos" },
        ])}
      />
      <JsonLd data={terminosLd(INDICE.filter((e) => e.href).map((e) => ({ termino: e.termino, def: e.def, path: e.href })))} />

      <section className="px-6 pt-32 pb-8">
        <div className="max-w-6xl mx-auto flex flex-col gap-4">
          <nav className="flex flex-wrap items-center gap-2 text-sm text-muted" aria-label="Ruta">
            <Link href="/academy" className="hover:text-fg inline-flex items-center gap-1">
              <FiArrowLeft className="size-3.5" /> Academy
            </Link>
          </nav>
          <span className="eyebrow">Conceptos</span>
          <h1 className="font-display text-4xl md:text-6xl font-bold tracking-tight text-balance">
            Las palabras del machine learning, explicadas
          </h1>
          <p className="text-lg text-muted max-w-3xl">
            Todos los términos que aparecen en las lecciones, en un solo lugar. Cada uno tiene una definición corta y los más
            importantes tienen una explicación completa con un ejemplo con números, el error más común y las lecciones donde lo
            vas a ver en acción.
          </p>
          <div className="flex flex-wrap gap-6 font-mono text-sm text-muted">
            <span><b className="text-fg text-2xl font-display">{items.length}</b> términos</span>
            <span><b className="text-fg text-2xl font-display">{CLAVES_PROFUNDAS.length}</b> explicaciones completas</span>
            <span><b className="text-fg text-2xl font-display">{nLecciones}</b> lecciones conectadas</span>
          </div>
        </div>
      </section>

      <div className="px-6">
        <IndiceConceptos items={items} grupos={grupos} />
      </div>
    </div>
  );
}
