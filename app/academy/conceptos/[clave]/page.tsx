import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FiArrowLeft, FiArrowRight } from "react-icons/fi";
import JsonLd from "@/app/components/JsonLd";
import { abs, breadcrumbLd } from "@/lib/jsonld";
import { colorVar, getParadigm } from "@/lib/academy";
import { CLAVES_PROFUNDAS, type ClaveProfunda } from "@/app/academy/_kit/glosario/profundas";
import { GRUPOS } from "../_datos/grupos";
import { CLAVE_CANONICA, getEntrada } from "../_datos/indice";
import { terminoLd } from "../_datos/ld";
import { PROFUNDOS } from "../_datos/profundos";
import { dondeAparece } from "../_datos/uso";
import Interaccion, { type TipoInteraccion } from "../_ui/Interaccion";

/** Mini laboratorio de cada página, sólo donde aporta. */
const INTERACCION: Partial<Record<ClaveProfunda, TipoInteraccion>> = {
  sobreajuste: "complejidad",
  subajuste: "complejidad",
  regularizacion: "regularizacion",
  gradiente: "descenso",
  "descenso-de-gradiente": "descenso",
  "tasa-de-aprendizaje": "descenso",
  distancia: "distancia",
  vecino: "vecino",
  "matriz-de-confusion": "umbral",
  precision: "umbral",
  recall: "umbral",
  f1: "umbral",
  exactitud: "umbral",
  umbral: "umbral",
};

export function generateStaticParams() {
  return CLAVES_PROFUNDAS.map((clave) => ({ clave }));
}
export const dynamicParams = false;

const H2 = ({ id, children }: { id: string; children: ReactNode }) => (
    <h2 id={id} className="font-display text-2xl md:text-[1.7rem] font-bold tracking-tight scroll-mt-24 mb-3">
      {children}
    </h2>
  );
const P = ({ children }: { children: ReactNode }) => <p className="text-[17px] leading-[1.7] text-fg/85">{children}</p>;

type Params = Promise<{ clave: string }>;

const esClave = (k: string): k is ClaveProfunda => (CLAVES_PROFUNDAS as readonly string[]).includes(k);

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { clave } = await params;
  const e = getEntrada(clave);
  if (!esClave(clave) || !e) return {};
  return {
    title: `${e.termino}: qué es y cómo se usa — Academy`,
    description: PROFUNDOS[clave].descripcion,
    alternates: { canonical: abs(`/academy/conceptos/${clave}`) },
  };
}

export default async function ConceptoPage({ params }: { params: Params }) {
  const { clave } = await params;
  const e = getEntrada(clave);
  if (!esClave(clave) || !e) notFound();
  const c = PROFUNDOS[clave];
  const usos = dondeAparece(clave);
  const grupo = GRUPOS.find((g) => g.id === e.grupo)?.nombre;
  const interaccion = INTERACCION[clave];
  const relacionados = c.relacionados
    .map((k) => getEntrada(CLAVE_CANONICA[k] ?? k))
    .filter((x, i, a): x is NonNullable<typeof x> => !!x && x.clave !== clave && a.findIndex((y) => y?.clave === x.clave) === i);
  const orden = [...CLAVES_PROFUNDAS].sort((a, b) => (getEntrada(a)?.termino ?? a).localeCompare(getEntrada(b)?.termino ?? b, "es"));
  const i = orden.indexOf(clave);
  const prev = getEntrada(orden[(i - 1 + orden.length) % orden.length]);
  const next = getEntrada(orden[(i + 1) % orden.length]);
  const path = `/academy/conceptos/${clave}`;

  const secciones = [
    { id: "que-es", t: "Qué es" },
    ...(interaccion ? [{ id: "probalo", t: "Probalo" }] : []),
    { id: "por-que", t: "Por qué importa" },
    { id: "ejemplo", t: "Un ejemplo con números" },
    ...(c.formula ? [{ id: "formula", t: "La fórmula" }] : []),
    { id: "error", t: "El error común" },
    { id: "donde", t: "Dónde aparece" },
    ...(relacionados.length ? [{ id: "relacionados", t: "Relacionados" }] : []),
  ];

  return (
    <div className="pb-24">
      <JsonLd
        data={breadcrumbLd([
          { name: "Inicio", path: "/" },
          { name: "Academy", path: "/academy" },
          { name: "Conceptos", path: "/academy/conceptos" },
          { name: e.termino, path },
        ])}
      />
      <JsonLd data={terminoLd({ termino: e.termino, def: e.def, path })} />

      <section className="px-6 pt-32 pb-10 border-b border-border">
        <div className="max-w-6xl mx-auto flex flex-col gap-4">
          <nav className="flex flex-wrap items-center gap-2 text-sm text-muted" aria-label="Ruta">
            <Link href="/academy" className="hover:text-fg">Academy</Link>
            <span aria-hidden>/</span>
            <Link href="/academy/conceptos" className="hover:text-fg inline-flex items-center gap-1">
              <FiArrowLeft className="size-3.5" /> Conceptos
            </Link>
          </nav>
          {grupo && <span className="eyebrow">{grupo}</span>}
          <h1 className="font-display text-4xl md:text-6xl font-bold tracking-tight text-balance">{e.termino}</h1>
          {e.sigla && <p className="font-mono text-sm text-[var(--cyan)]">{e.sigla}</p>}
          <p className="text-xl text-fg/80 max-w-3xl leading-relaxed">{e.def}</p>
          {e.ejemplo && <p className="text-muted max-w-3xl border-l-[3px] border-[var(--cyan)] pl-4">Ejemplo: {e.ejemplo}</p>}
        </div>
      </section>

      <div className="px-6 pt-12">
        <div className="max-w-6xl mx-auto grid lg:grid-cols-[minmax(0,1fr)_240px] gap-12">
          <article className="min-w-0 max-w-3xl flex flex-col gap-12">
            <section>
              <H2 id="que-es">Qué es</H2>
              <div className="flex flex-col gap-4">{c.queEs.map((t, k) => <P key={k}>{t}</P>)}</div>
            </section>

            {interaccion && (
              <section>
                <H2 id="probalo">Probalo</H2>
                <Interaccion tipo={interaccion} />
              </section>
            )}

            <section>
              <H2 id="por-que">Por qué importa</H2>
              <div className="flex flex-col gap-4">{c.porQue.map((t, k) => <P key={k}>{t}</P>)}</div>
            </section>

            <section>
              <H2 id="ejemplo">Un ejemplo con números</H2>
              <div className="rounded-2xl border border-border bg-surface/60 p-5 md:p-6 flex flex-col gap-3">
                <h3 className="font-display text-lg font-bold">{c.ejemplo.titulo}</h3>
                {c.ejemplo.parrafos.map((t, k) => <P key={k}>{t}</P>)}
              </div>
            </section>

            {c.formula && (
              <section>
                <H2 id="formula">La fórmula</H2>
                <div className="rounded-xl border border-border bg-white px-4 py-4 font-mono text-[16px] md:text-lg overflow-x-auto whitespace-nowrap">
                  {c.formula.expresion}
                </div>
                <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-[15px]">
                  {c.formula.simbolos.map(([s, d]) => (
                    <div key={s} className="contents">
                      <dt className="font-mono font-semibold text-[var(--cyan)]">{s}</dt>
                      <dd className="text-fg/80">{d}</dd>
                    </div>
                  ))}
                </dl>
                <p className="mt-4 text-muted italic">{c.formula.lectura}</p>
              </section>
            )}

            <section>
              <H2 id="error">El error común</H2>
              <div className="rounded-2xl border-l-4 border-[var(--coral)] bg-[rgba(240,82,31,.05)] p-5 flex flex-col gap-3">
                {c.errorComun.map((t, k) => <P key={k}>{t}</P>)}
              </div>
            </section>

            <section>
              <H2 id="donde">Dónde aparece</H2>
              {usos.length === 0 ? (
                <P>Todavía no hay una lección abierta que use este término. Va a aparecer acá apenas se publique una.</P>
              ) : (
                <>
                  <p className="text-muted mb-4">
                    {usos.length === 1 ? "Una lección lo usa" : `${usos.length} lecciones lo usan`}. Tocá un capítulo para ir directo al
                    lugar donde aparece.
                  </p>
                  <ul className="grid sm:grid-cols-2 gap-3">
                    {usos.map((u) => {
                      const p = getParadigm(u.paradigma);
                      const color = p ? colorVar[p.color] : "var(--cyan)";
                      return (
                        <li key={u.slug} className="rounded-2xl border border-border bg-white p-4 flex flex-col gap-2">
                          <span className="font-mono text-[11px] uppercase tracking-[0.14em]" style={{ color }}>
                            {p?.name}
                          </span>
                          <Link href={u.href} className="font-display text-lg font-bold hover:underline">
                            {u.nombre}
                          </Link>
                          <ul className="flex flex-col gap-1">
                            {u.capitulos.map((cap) => (
                              <li key={cap.id}>
                                <Link href={`${u.href}#${cap.id}`} className="text-[14px] text-fg/75 hover:text-fg inline-flex items-start gap-1.5">
                                  <FiArrowRight className="mt-1 shrink-0 size-3.5" style={{ color }} aria-hidden /> {cap.titulo}
                                </Link>
                              </li>
                            ))}
                          </ul>
                        </li>
                      );
                    })}
                  </ul>
                </>
              )}
            </section>

            {relacionados.length > 0 && (
              <section>
                <H2 id="relacionados">Relacionados</H2>
                <ul className="flex flex-wrap gap-2">
                  {relacionados.map((r) => (
                    <li key={r.clave}>
                      <Link
                        href={r.href ?? `/academy/conceptos/#c-${r.clave}`}
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-sm ${r.href ? "border-[rgba(8,145,178,.35)] bg-white text-fg hover:bg-[rgba(8,145,178,.06)]" : "border-border text-fg/75 hover:text-fg"}`}
                      >
                        {r.termino}
                        {r.href && <FiArrowRight className="size-3.5 text-[var(--cyan)]" aria-hidden />}
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <nav className="pt-8 border-t border-border flex flex-wrap justify-between gap-4 text-sm" aria-label="Otros conceptos">
              {prev && (
                <Link href={prev.href ?? "/academy/conceptos"} className="inline-flex items-center gap-2 text-muted hover:text-fg">
                  <FiArrowLeft /> {prev.termino}
                </Link>
              )}
              <Link href="/academy/conceptos" className="text-muted hover:text-fg">Todos los conceptos</Link>
              {next && (
                <Link href={next.href ?? "/academy/conceptos"} className="inline-flex items-center gap-2 font-medium text-[var(--cyan)]">
                  {next.termino} <FiArrowRight />
                </Link>
              )}
            </nav>
          </article>

          <aside className="hidden lg:block">
            <div className="sticky top-[97px] flex flex-col gap-3">
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted">En esta página</p>
              <ul className="flex flex-col gap-1.5 text-sm border-l border-border">
                {secciones.map((s) => (
                  <li key={s.id}>
                    <a href={`#${s.id}`} className="block pl-3 -ml-px border-l border-transparent text-muted hover:text-fg hover:border-fg">
                      {s.t}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
