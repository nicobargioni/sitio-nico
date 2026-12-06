import type { Metadata } from "next";
import Link from "next/link";
import { FiArrowRight } from "react-icons/fi";
import JsonLd from "@/app/components/JsonLd";
import Reveal from "@/app/components/Reveal";
import { breadcrumbLd } from "@/lib/jsonld";
import { site } from "@/lib/site";
import { paradigms, colorVar } from "@/lib/academy";
import HubScene from "./_ui/HubScene";
import { CLAVES_PROFUNDAS } from "./_kit/glosario/profundas";
import { INDICE } from "./conceptos/_datos/indice";

export const metadata: Metadata = {
  title: "Academy — Machine learning clásico, interactivo",
  description:
    "Aprendé machine learning clásico tocándolo: supervisado, no supervisado, semi-supervisado y por refuerzo, con laboratorios interactivos y gráficos 3D.",
  alternates: { canonical: `${site.url}/academy` },
};

export default function AcademyPage() {
  const core = paradigms.filter((p) => p.kind !== "problema");
  const problemas = paradigms.filter((p) => p.kind === "problema");
  const total = paradigms.reduce((s, p) => s + p.algos.length, 0);
  const ready = paradigms.reduce((s, p) => s + p.algos.filter((a) => a.ready).length, 0);
  return (
    <div className="pb-24">
      <JsonLd data={breadcrumbLd([{ name: "Inicio", path: "/" }, { name: "Academy", path: "/academy" }])} />

      <section className="relative px-6 pt-32 pb-10 border-b border-border overflow-hidden">
        <div className="max-w-6xl mx-auto grid lg:grid-cols-[1fr_1.1fr] gap-8 items-center">
          <div className="flex flex-col gap-5 relative z-10">
            <span className="eyebrow">Academy</span>
            <h1 className="font-display text-4xl md:text-6xl font-bold leading-[1.02] tracking-tight text-balance">
              Machine learning clásico, para tocarlo con las manos
            </h1>
            <p className="text-lg text-muted max-w-xl">
              Cuatro formas de aprender a partir de datos y los algoritmos que las hacen funcionar. Cada página tiene
              laboratorios donde movés los parámetros y ves al modelo aprender en vivo.
            </p>
            <div className="flex flex-wrap gap-6 font-mono text-sm text-muted">
              <span><b className="text-fg text-2xl font-display">{core.length}</b> paradigmas</span>
              <span><b className="text-fg text-2xl font-display">{total}</b> algoritmos</span>
              <span><b className="text-fg text-2xl font-display">{ready}</b> laboratorios abiertos</span>
            </div>
            <Link href="/academy/conceptos" className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--cyan)] w-fit hover:underline">
              ¿Te trabaste con una palabra? Glosario de {INDICE.length} conceptos <FiArrowRight />
            </Link>
          </div>
          <div className="relative">
            <HubScene />
            <p className="absolute bottom-2 right-3 text-[11px] font-mono text-muted-2">arrastrá para rotar</p>
          </div>
        </div>
      </section>

      <section className="px-6 pt-16">
        <div className="max-w-6xl mx-auto flex flex-col gap-6">
          <div className="max-w-2xl flex flex-col gap-3">
            <h2 className="font-display text-3xl md:text-4xl font-bold">¿Qué tipo de problema tenés?</h2>
            <p className="text-muted text-lg">
              La diferencia entre los cuatro paradigmas es qué información tenés para aprender: respuestas correctas,
              nada, unas pocas, o premios y castigos.
            </p>
          </div>
          <div className="grid md:grid-cols-2 gap-5">
            {core.map((p, i) => (
              <Reveal key={p.slug} delay={i * 80}>
                <Link
                  href={`/academy/${p.slug}`}
                  className="group h-full rounded-2xl border border-border bg-white/80 p-6 md:p-7 flex flex-col gap-4 hover:border-[var(--border-strong)] hover:shadow-[0_16px_50px_-28px_rgba(10,10,15,0.35)] transition-all"
                >
                  <div className="flex items-center gap-3">
                    <span className="size-3 rounded-full" style={{ background: colorVar[p.color] }} />
                    <span className="font-mono text-xs uppercase tracking-[0.18em] text-muted">
                      {p.algos.length} algoritmos
                    </span>
                  </div>
                  <h3 className="font-display text-2xl font-bold">{p.name}</h3>
                  <p className="text-fg/80">{p.tagline}</p>
                  <p className="text-sm text-muted italic">{p.analogy}</p>
                  <ul className="flex flex-wrap gap-1.5 mt-auto pt-2">
                    {p.algos.map((a) => (
                      <li
                        key={a.slug}
                        className={`text-xs rounded-full px-2.5 py-1 border ${a.ready ? "border-transparent text-white" : "border-border text-muted"}`}
                        style={a.ready ? { background: colorVar[p.color] } : undefined}
                      >
                        {a.name}
                      </li>
                    ))}
                  </ul>
                  <span className="inline-flex items-center gap-1.5 text-sm font-medium" style={{ color: colorVar[p.color] }}>
                    Entrar <FiArrowRight className="group-hover:translate-x-1 transition-transform" />
                  </span>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {problemas.map((p) => (
        <section key={p.slug} className="px-6 pt-16">
          <div className="max-w-6xl mx-auto flex flex-col gap-6">
            <div className="max-w-2xl flex flex-col gap-3">
              <span className="eyebrow" style={{ color: colorVar[p.color] }}>Más allá de los paradigmas</span>
              <h2 className="font-display text-3xl md:text-4xl font-bold">{p.name}</h2>
              <p className="text-muted text-lg">{p.intro}</p>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {p.algos.map((a, i) => {
                const inner = (
                  <>
                    <span className="font-mono text-xs uppercase tracking-[0.16em]" style={{ color: a.ready ? colorVar[p.color] : "var(--muted-2)" }}>
                      {a.ready ? "Lección abierta" : "En preparación"}
                    </span>
                    <h3 className="font-display text-xl font-bold">{a.name}</h3>
                    <p className="text-[15px] text-fg/80">{a.short}</p>
                    <p className="text-sm text-muted mt-auto pt-2">“{a.question}”</p>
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
          </div>
        </section>
      ))}

      <section className="px-6 pt-16">
        <div className="max-w-6xl mx-auto">
          <Reveal>
            <Link
              href="/academy/conceptos"
              className="group rounded-2xl border border-[rgba(8,145,178,.3)] bg-[linear-gradient(135deg,rgba(8,145,178,.07),rgba(255,255,255,.9)_60%)] p-6 md:p-8 grid md:grid-cols-[1fr_auto] gap-6 items-center hover:shadow-[0_16px_50px_-28px_rgba(10,10,15,0.35)] transition-shadow"
            >
              <div className="flex flex-col gap-3">
                <span className="eyebrow" style={{ color: "var(--cyan)" }}>Conceptos</span>
                <h2 className="font-display text-3xl md:text-4xl font-bold">Las palabras del machine learning, explicadas</h2>
                <p className="text-muted text-lg max-w-2xl">
                  Sobreajuste, gradiente, matriz de confusión, F1: cada término de las lecciones con su definición corta, y los{" "}
                  {CLAVES_PROFUNDAS.length} más importantes con un ejemplo con números, el error común y las lecciones donde aparecen.
                </p>
              </div>
              <div className="flex md:flex-col items-center md:items-end gap-4">
                <span className="font-mono text-sm text-muted">
                  <b className="text-fg text-3xl font-display">{INDICE.length}</b> términos
                </span>
                <span className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--cyan)]">
                  Abrir el glosario <FiArrowRight className="group-hover:translate-x-1 transition-transform" />
                </span>
              </div>
            </Link>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
