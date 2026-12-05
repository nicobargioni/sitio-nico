import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FiArrowLeft, FiArrowRight } from "react-icons/fi";
import JsonLd from "@/app/components/JsonLd";
import { breadcrumbLd } from "@/lib/jsonld";
import { paradigms, getAlgo, colorVar } from "@/lib/academy";
import { getLeccion, lecciones } from "../../_algos/registry";

export function generateStaticParams() {
  return paradigms.flatMap((p) =>
    p.algos.filter((a) => a.ready && getLeccion(p.slug, a.slug)).map((a) => ({ paradigma: p.slug, algoritmo: a.slug })),
  );
}

type Params = Promise<{ paradigma: string; algoritmo: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { paradigma, algoritmo } = await params;
  const found = getAlgo(paradigma, algoritmo);
  if (!found) return {};
  const { paradigm, algo } = found;
  return {
    title: `${algo.name} — Academy`,
    description: `${algo.short} Laboratorio interactivo de ${algo.name.toLowerCase()} (${paradigm.name.toLowerCase()}).`,
    alternates: { canonical: `/academy/${paradigm.slug}/${algo.slug}` },
  };
}

export default async function AlgoPage({ params }: { params: Params }) {
  const { paradigma, algoritmo } = await params;
  const found = getAlgo(paradigma, algoritmo);
  const Comp = lecciones[`${paradigma}/${algoritmo}`];
  if (!found || !Comp) notFound();
  const { paradigm, algo } = found;
  const color = colorVar[paradigm.color];
  const readyAlgos = paradigm.algos.filter((a) => a.ready);
  const idx = readyAlgos.findIndex((a) => a.slug === algo.slug);
  const next = readyAlgos[idx + 1];
  return (
    <div className="pb-24">
      <JsonLd
        data={breadcrumbLd([
          { name: "Inicio", path: "/" },
          { name: "Academy", path: "/academy" },
          { name: paradigm.name, path: `/academy/${paradigm.slug}` },
          { name: algo.name, path: `/academy/${paradigm.slug}/${algo.slug}` },
        ])}
      />
      <section className="px-6 pt-32 pb-10">
        <div className="max-w-6xl mx-auto flex flex-col gap-4">
          <nav className="flex flex-wrap items-center gap-2 text-sm text-muted" aria-label="Ruta">
            <Link href="/academy" className="hover:text-fg">Academy</Link>
            <span>/</span>
            <Link href={`/academy/${paradigm.slug}`} className="hover:text-fg inline-flex items-center gap-1">
              <FiArrowLeft className="size-3.5" /> {paradigm.name}
            </Link>
          </nav>
          <span className="eyebrow" style={{ color }}>“{algo.question}”</span>
          <h1 className="font-display text-4xl md:text-6xl font-bold tracking-tight">{algo.name}</h1>
          <p className="text-xl text-fg/80 max-w-3xl">{algo.short}</p>
        </div>
      </section>
      <div className="px-6">
        <div className="max-w-6xl mx-auto">
          <Comp />
          <div className="mt-16 pt-8 border-t border-border flex flex-wrap justify-between gap-4">
            <Link href={`/academy/${paradigm.slug}`} className="inline-flex items-center gap-2 text-sm text-muted hover:text-fg">
              <FiArrowLeft /> Todos los algoritmos de {paradigm.name.toLowerCase()}
            </Link>
            {next && (
              <Link href={`/academy/${paradigm.slug}/${next.slug}`} className="inline-flex items-center gap-2 text-sm font-medium" style={{ color }}>
                Siguiente: {next.name} <FiArrowRight />
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
