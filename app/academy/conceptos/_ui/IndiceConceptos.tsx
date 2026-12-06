"use client";

/**
 * Índice navegable del glosario: buscador en vivo (indiferente a acentos), filtro por grupo temático,
 * "sólo con página completa" y letras para saltar. La barra queda fija debajo del header de 65px.
 */

import Link from "next/link";
import { useDeferredValue, useMemo, useRef, useState } from "react";
import { FiArrowRight, FiSearch, FiX } from "react-icons/fi";

export type ItemIndice = {
  clave: string;
  termino: string;
  sigla?: string;
  def: string;
  grupo: string;
  letra: string;
  claves: string[];
  href?: string;
  origen?: { nombre: string; href: string };
  lecciones: number;
};

type Grupo = { id: string; nombre: string; n: number };

const HDR = 65;

const plano = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();

export default function IndiceConceptos({ items, grupos }: { items: ItemIndice[]; grupos: Grupo[] }) {
  const [q, setQ] = useState("");
  const [grupo, setGrupo] = useState<string | null>(null);
  const [soloProfundas, setSoloProfundas] = useState(false);
  const dq = useDeferredValue(q);
  const barra = useRef<HTMLDivElement>(null);

  const textos = useMemo(
    () => items.map((it) => ({ t: plano(it.termino), s: plano(it.sigla ?? ""), resto: plano(`${it.def} ${it.claves.join(" ")}`) })),
    [items],
  );

  const visibles = useMemo(() => {
    const term = plano(dq.trim());
    const palabras = term.split(/\s+/).filter(Boolean);
    const out: { it: ItemIndice; rank: number }[] = [];
    items.forEach((it, i) => {
      if (grupo && it.grupo !== grupo) return;
      if (soloProfundas && !it.href) return;
      if (!palabras.length) return out.push({ it, rank: 0 });
      const { t, s, resto } = textos[i];
      const todo = `${t} ${s} ${resto}`;
      if (!palabras.every((p) => todo.includes(p))) return;
      const rank = t.startsWith(term) ? 0 : t.includes(term) ? 1 : s.includes(term) ? 2 : palabras.every((p) => t.includes(p) || s.includes(p)) ? 3 : 4;
      out.push({ it, rank });
    });
    if (palabras.length) out.sort((a, b) => a.rank - b.rank || Number(!!b.it.href) - Number(!!a.it.href));
    return out.map((x) => x.it);
  }, [items, textos, dq, grupo, soloProfundas]);

  const buscando = dq.trim().length > 0;
  const letras = useMemo(() => {
    const m = new Map<string, ItemIndice[]>();
    for (const it of visibles) m.set(it.letra, [...(m.get(it.letra) ?? []), it]);
    return m;
  }, [visibles]);
  const abecedario = useMemo(() => [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ", ...(letras.has("#") ? ["#"] : [])], [letras]);

  const irA = (l: string) => {
    const el = document.getElementById(`letra-${l === "#" ? "num" : l}`);
    if (!el) return;
    const alto = barra.current?.offsetHeight ?? 0;
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - HDR - alto - 8, behavior: "instant" as ScrollBehavior });
  };

  const chip = (activo: boolean) =>
    `shrink-0 rounded-full border px-3.5 py-2 text-[13px] font-medium whitespace-nowrap transition-colors ${
      activo ? "bg-fg text-white border-fg" : "bg-white border-border text-fg/80 hover:border-[var(--border-strong)]"
    }`;

  return (
    <div>
      <div ref={barra} className="sticky z-30 -mx-6 px-6 bg-bg/95 backdrop-blur border-b border-border" style={{ top: HDR }}>
        <div className="max-w-6xl mx-auto py-3 flex flex-col gap-2.5">
          <div className="flex items-center gap-3">
            <label className="relative flex-1 min-w-0">
              <span className="sr-only">Buscar un concepto</span>
              <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted pointer-events-none" aria-hidden />
              <input
                type="search"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Buscá un concepto: gradiente, regresión, F1…"
                className="w-full h-11 rounded-xl border border-border bg-white pl-10 pr-10 text-[16px] outline-none focus:border-[var(--cyan)] focus:ring-2 focus:ring-[rgba(8,145,178,.15)] [&::-webkit-search-cancel-button]:hidden"
                autoComplete="off"
                spellCheck={false}
              />
              {q && (
                <button
                  type="button"
                  onClick={() => setQ("")}
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 size-8 grid place-items-center rounded-lg text-muted hover:text-fg"
                  aria-label="Borrar búsqueda"
                >
                  <FiX />
                </button>
              )}
            </label>
            <p className="hidden sm:block shrink-0 font-mono text-xs text-muted" aria-live="polite">
              {visibles.length} {visibles.length === 1 ? "concepto" : "conceptos"}
            </p>
          </div>
          <div className="flex gap-2 overflow-x-auto -mx-6 px-6 pb-0.5 [scrollbar-width:none]" role="group" aria-label="Filtrar por tema">
            <button type="button" className={chip(grupo === null && !soloProfundas)} aria-pressed={grupo === null && !soloProfundas} onClick={() => { setGrupo(null); setSoloProfundas(false); }}>
              Todos
            </button>
            <button type="button" className={chip(soloProfundas)} aria-pressed={soloProfundas} onClick={() => setSoloProfundas((v) => !v)}>
              Con explicación completa
            </button>
            {grupos.map((g) => (
              <button key={g.id} type="button" className={chip(grupo === g.id)} aria-pressed={grupo === g.id} onClick={() => setGrupo(grupo === g.id ? null : g.id)}>
                {g.nombre} <span className="opacity-60 font-mono text-[11px]">{g.n}</span>
              </button>
            ))}
          </div>
          {!buscando && (
            <nav className="flex gap-0.5 overflow-x-auto -mx-6 px-5 [scrollbar-width:none] lg:justify-between" aria-label="Saltar a una letra">
              {abecedario.map((l) => {
                const hay = letras.has(l);
                return (
                  <button
                    key={l}
                    type="button"
                    disabled={!hay}
                    onClick={() => irA(l)}
                    className={`shrink-0 min-w-8 h-8 rounded-md font-mono text-[13px] font-semibold ${hay ? "text-fg hover:bg-surface-2" : "text-muted-2/60 cursor-default"}`}
                    aria-label={hay ? `Letra ${l}` : `Letra ${l}, sin conceptos`}
                  >
                    {l}
                  </button>
                );
              })}
            </nav>
          )}
        </div>
      </div>

      <div className="max-w-6xl mx-auto">
      <p className="sm:hidden mt-4 font-mono text-xs text-muted" aria-live="polite">
        {visibles.length} {visibles.length === 1 ? "concepto" : "conceptos"}
      </p>

      {visibles.length === 0 && (
        <div className="mt-10 rounded-2xl border border-dashed border-border p-8 text-center text-muted">
          No encontré nada con «{dq}». Probá con otra palabra o sacá el filtro de tema.
        </div>
      )}

      {buscando ? (
        <ul className="mt-6 grid md:grid-cols-2 xl:grid-cols-3 gap-3">
          {visibles.map((it) => (
            <Tarjeta key={it.clave} it={it} />
          ))}
        </ul>
      ) : (
        [...letras.entries()].map(([l, lista]) => (
          <section key={l} id={`letra-${l === "#" ? "num" : l}`} className="mt-10" aria-labelledby={`letra-${l}-t`}>
            <h2 id={`letra-${l}-t`} className="font-display text-3xl font-bold text-fg/90 border-b border-border pb-2 mb-4">
              {l}
            </h2>
            <ul className="grid md:grid-cols-2 xl:grid-cols-3 gap-3">
              {lista.map((it) => (
                <Tarjeta key={it.clave} it={it} />
              ))}
            </ul>
          </section>
        ))
      )}
      </div>
    </div>
  );
}

function Tarjeta({ it }: { it: ItemIndice }) {
  return (
    <li
      id={`c-${it.clave}`}
      className={`relative rounded-2xl border p-4 md:p-5 flex flex-col gap-1.5 ${it.href ? "bg-white border-[rgba(8,145,178,.28)] hover:shadow-[0_14px_40px_-26px_rgba(10,10,15,0.4)] transition-shadow" : "bg-surface/40 border-border"}`}
    >
      <h3 className="font-display text-[17px] font-bold leading-snug">
        {it.href ? (
          <Link href={it.href} className="after:absolute after:inset-0 after:rounded-2xl hover:text-[var(--cyan)]">
            {it.termino}
          </Link>
        ) : (
          it.termino
        )}
      </h3>
      {it.sigla && <p className="font-mono text-[12px] text-[var(--cyan)] leading-snug">{it.sigla}</p>}
      <p className="text-[15px] leading-relaxed text-fg/80">{it.def}</p>
      <div className="mt-auto pt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px]">
        {it.href && (
          <span className="inline-flex items-center gap-1 font-medium text-[var(--cyan)]">
            Explicación completa <FiArrowRight aria-hidden />
          </span>
        )}
        {!it.href && it.origen && (
          <Link href={it.origen.href} className="relative text-muted hover:text-fg underline decoration-dotted underline-offset-2">
            De la lección {it.origen.nombre}
          </Link>
        )}
        {it.lecciones > 1 && <span className="font-mono text-[12px] text-muted">en {it.lecciones} lecciones</span>}
      </div>
    </li>
  );
}
