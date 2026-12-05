"use client";

/** Desafíos de la lección, guardados en localStorage por lección (clave `academy-retos:<slug>`). */

import { useCallback, useSyncExternalStore, type ReactNode } from "react";
import { useLeccionSlug } from "./LeccionRaiz";

const EVT = "ac-retos";
const keyOf = (slug: string) => `academy-retos:${slug}`;

function readRetos(slug: string): string[] {
  try {
    const raw = window.localStorage.getItem(keyOf(slug));
    const v = raw ? JSON.parse(raw) : [];
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}
function subscribeRetos(cb: () => void) {
  window.addEventListener(EVT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVT, cb);
    window.removeEventListener("storage", cb);
  };
}

/** `[superado, marcar]` para el desafío `id` de la lección actual. */
export function useReto(id: string) {
  const slug = useLeccionSlug();
  const done = useSyncExternalStore(
    subscribeRetos,
    () => readRetos(slug).includes(id),
    () => false,
  );
  const mark = useCallback(() => {
    const cur = readRetos(slug);
    if (!cur.includes(id)) {
      try {
        window.localStorage.setItem(keyOf(slug), JSON.stringify([...cur, id]));
      } catch {
        /* sin almacenamiento: el desafío se marca sólo en esta visita */
      }
    }
    window.dispatchEvent(new Event(EVT));
  }, [id, slug]);
  return [done, mark] as const;
}

/** Pastilla para la barra de controles: "Desafío: …" o "✓ Superado". */
export function RetoBadge({ done, children }: { done: boolean; children: ReactNode }) {
  return done ? <span className="ac-ok">✓ Superado</span> : <span className="ac-goal">Desafío: {children}</span>;
}

export type RetoDef = { id: string; t: string; href: string };

function RetoItem({ id, t, href }: RetoDef) {
  const [done] = useReto(id);
  return (
    <li className="flex gap-3 items-start">
      <span
        aria-hidden
        className={`mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-full text-xs font-bold ${done ? "bg-emerald-600 text-white" : "border border-border text-muted"}`}
      >
        {done ? "✓" : ""}
      </span>
      <a href={href} className="hover:text-cyan">
        {t}
        <span className="sr-only">{done ? " (superado)" : " (pendiente)"}</span>
      </a>
    </li>
  );
}

/** Lista final "Tus desafíos" con el estado de cada uno. */
export function Retos({ items }: { items: RetoDef[] }) {
  return (
    <section className="rounded-2xl border border-border bg-white/80 p-6 md:p-7 flex flex-col gap-4">
      <span className="eyebrow">Tus desafíos</span>
      <ul className="flex flex-col gap-2 text-[15px] text-fg/85">
        {items.map((r) => (
          <RetoItem key={r.id} {...r} />
        ))}
      </ul>
      <p className="text-sm text-muted">Se guardan en este navegador.</p>
    </section>
  );
}
