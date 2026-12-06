import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FiArrowLeft, FiArrowRight } from "react-icons/fi";
import JsonLd from "@/app/components/JsonLd";
import Reveal from "@/app/components/Reveal";
import { breadcrumbLd } from "@/lib/jsonld";
import { paradigms, getParadigm, colorVar } from "@/lib/academy";

export function generateStaticParams() {
  // "conceptos" es una ruta estática propia (app/academy/conceptos): ningún paradigma puede llamarse así.
  return paradigms.filter((p) => p.slug !== "conceptos").map((p) => ({ paradigma: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ paradigma: string }> }): Promise<Metadata> {
  const { paradigma } = await params;
  const p = getParadigm(paradigma);
  if (!p) return {};
  return {
    title: `${p.name} — Academy`,
    description: `${p.tagline} ${p.intro}`.slice(0, 158),
    alternates: { canonical: `/academy/${p.slug}` },
  };
}

export default async function ParadigmPage({ params }: { params: Promise<{ paradigma: string }> }) {
  const { paradigma } = await params;
  const p = getParadigm(paradigma);
  if (!p) notFound();
  const color = colorVar[p.color];

  return (
    <div className="pb-24">
      <JsonLd
        data={breadcrumbLd([
          { name: "Inicio", path: "/" },
          { name: "Academy", path: "/academy" },
          { name: p.name, path: `/academy/${p.slug}` },
        ])}
      />
      <section className="px-6 pt-32 pb-12 border-b border-border">
        <div className="max-w-6xl mx-auto flex flex-col gap-5">
          <Link href="/academy" className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-fg w-fit">
            <FiArrowLeft /> Academy
          </Link>
          <span className="eyebrow" style={{ color }}>{p.kind === "problema" ? "Modelos por problema" : "Paradigma"}</span>
          <h1 className="font-display text-4xl md:text-6xl font-bold tracking-tight text-balance">{p.name}</h1>
          <p className="text-xl text-fg/80 max-w-3xl">{p.tagline}</p>
          <p className="text-muted max-w-3xl leading-relaxed">{p.intro}</p>
          <p className="text-sm text-muted italic max-w-3xl border-l-[3px] pl-4" style={{ borderColor: color }}>
            {p.analogy}
          </p>
        </div>
      </section>

      <section className="px-6 pt-12">
        <div className="max-w-6xl mx-auto grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {p.algos.map((a, i) => {
            const inner = (
              <>
                <span className="font-mono text-xs uppercase tracking-[0.16em]" style={{ color: a.ready ? color : "var(--muted-2)" }}>
                  {a.ready ? "Laboratorio abierto" : "En preparación"}
                </span>
                <h2 className="font-display text-xl font-bold">{a.name}</h2>
                <p className="text-[15px] text-fg/80">{a.short}</p>
                <p className="text-sm text-muted mt-auto pt-2">“{a.question}”</p>
                {a.ready && (
                  <span className="inline-flex items-center gap-1.5 text-sm font-medium" style={{ color }}>
                    Abrir <FiArrowRight />
                  </span>
                )}
              </>
            );
            const cls = "h-full rounded-2xl border border-border p-5 flex flex-col gap-2";
            return (
              <Reveal key={a.slug} delay={i * 50}>
                {a.ready ? (
                  <Link href={`/academy/${p.slug}/${a.slug}`} className={`${cls} bg-white/90 hover:shadow-[0_16px_50px_-28px_rgba(10,10,15,0.35)] transition-shadow`}>
                    {inner}
                  </Link>
                ) : (
                  <div className={`${cls} bg-surface/50`}>{inner}</div>
                )}
              </Reveal>
            );
          })}
        </div>
      </section>
    </div>
  );
}
