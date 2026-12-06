"use client";

/**
 * Término del glosario inline: <Term k="residuo">residuo</Term>.
 * Subrayado punteado cian; abre un globo con la definición al pasar el mouse (desktop), al tocar (celular y tablet)
 * o con Tab (foco) / Enter / espacio (teclado). Cierra con Escape, tocando afuera o al salir el mouse.
 * El globo va en un portal con position fixed: se ubica abajo o arriba según el lugar y se recorta al ancho de la pantalla.
 * Si el término tiene página en /academy/conceptos, el globo suma un link "Ver más" (ver profundas.ts).
 * Si la clave no existe, muestra el texto sin subrayado (y avisa por consola en desarrollo).
 */

import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { useGlosario } from "./GlosarioProvider";
import { rutaProfunda } from "./profundas";

const OPEN_EVT = "ac-term-open";
const GAP = 10;
const EDGE = 12;
/** Alto del header fijo del sitio: el globo nunca queda detrás. */
const HDR = 65;

export function Term({ k, children }: { k: string; children?: ReactNode }) {
  const entry = useGlosario()[k];
  const mas = rutaProfunda(k);
  const uid = useId();
  const tipId = `ac-tip${uid.replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const [open, setOpen] = useState(false);
  const trig = useRef<HTMLSpanElement>(null);
  const tip = useRef<HTMLDivElement>(null);
  const ptr = useRef("");
  const closeT = useRef<number | undefined>(undefined);

  useEffect(() => {
    if (!entry && process.env.NODE_ENV !== "production") console.warn(`[Academy] Término de glosario inexistente: "${k}"`);
  }, [entry, k]);

  const show = useCallback(() => {
    window.clearTimeout(closeT.current);
    setOpen(true);
  }, []);
  const hide = useCallback(() => {
    window.clearTimeout(closeT.current);
    setOpen(false);
  }, []);
  const hideSoon = useCallback(() => {
    window.clearTimeout(closeT.current);
    closeT.current = window.setTimeout(() => setOpen(false), 140);
  }, []);
  useEffect(() => () => window.clearTimeout(closeT.current), []);

  const place = useCallback(() => {
    const t = trig.current;
    const el = tip.current;
    if (!t || !el) return;
    const r = t.getBoundingClientRect();
    const vw = document.documentElement.clientWidth;
    const vh = window.innerHeight;
    if (r.bottom < HDR || r.top > vh) {
      setOpen(false);
      return;
    }
    const tw = el.offsetWidth;
    const th = el.offsetHeight;
    const cx = r.left + r.width / 2;
    const left = Math.max(EDGE, Math.min(vw - EDGE - tw, cx - tw / 2));
    const below = vh - r.bottom - GAP - EDGE;
    const above = r.top - GAP - HDR - 4;
    const side = below >= th || below >= above ? "bottom" : "top";
    let top = side === "bottom" ? r.bottom + GAP : r.top - GAP - th;
    top = Math.max(HDR + 4, Math.min(vh - EDGE - th, top));
    el.style.transform = `translate(${Math.round(left)}px, ${Math.round(top)}px)`;
    el.dataset.side = side;
    const ar = el.querySelector<HTMLElement>(".ar");
    if (ar) ar.style.left = `${Math.max(10, Math.min(tw - 22, cx - left - 6))}px`;
  }, []);

  useLayoutEffect(() => {
    if (open) place();
  }, [open, place]);

  useEffect(() => {
    if (!open) return;
    window.dispatchEvent(new CustomEvent(OPEN_EVT, { detail: tipId }));
    let raf = 0;
    const onMove = () => {
      if (!raf)
        raf = requestAnimationFrame(() => {
          raf = 0;
          place();
        });
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") hide();
    };
    const onDown = (e: PointerEvent) => {
      const n = e.target as Node;
      if (!trig.current?.contains(n) && !tip.current?.contains(n)) hide();
    };
    const onOther = (e: Event) => {
      if ((e as CustomEvent<string>).detail !== tipId) hide();
    };
    window.addEventListener("scroll", onMove, { passive: true });
    window.addEventListener("resize", onMove);
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    window.addEventListener(OPEN_EVT, onOther);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onMove);
      window.removeEventListener("resize", onMove);
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
      window.removeEventListener(OPEN_EVT, onOther);
    };
  }, [open, place, hide, tipId]);

  if (!entry) return <>{children}</>;

  return (
    <>
      <span
        ref={trig}
        role="button"
        tabIndex={0}
        className="ac-term"
        data-term={k}
        aria-expanded={open}
        aria-describedby={open ? tipId : undefined}
        onPointerDown={(e) => {
          ptr.current = e.pointerType;
        }}
        onPointerEnter={(e) => {
          if (e.pointerType === "mouse") show();
        }}
        onPointerLeave={(e) => {
          if (e.pointerType === "mouse") hideSoon();
        }}
        onClick={() => {
          // Mouse: el hover ya lo abrió; el click lo deja abierto. Toque o teclado: alterna.
          if (ptr.current === "mouse") show();
          else setOpen((o) => !o);
          ptr.current = "";
        }}
        onKeyDown={(e) => {
          // Enter / espacio abren (el foco con teclado ya pudo haberlo abierto); Escape cierra.
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            show();
          }
        }}
        onFocus={(e) => {
          if (!ptr.current && e.currentTarget.matches(":focus-visible")) show();
        }}
        onBlur={hideSoon}
      >
        {children ?? entry.termino}
      </span>
      {open &&
        createPortal(
          <div
            ref={tip}
            id={tipId}
            role="tooltip"
            className="ac-tip"
            onPointerEnter={(e) => {
              if (e.pointerType === "mouse") window.clearTimeout(closeT.current);
            }}
            onPointerLeave={(e) => {
              if (e.pointerType === "mouse") hideSoon();
            }}
          >
            <span className="ar" aria-hidden />
            <span className="t">{entry.termino}</span>
            {entry.sigla && <span className="sg">{entry.sigla}</span>}
            <span className="d">{entry.def}</span>
            {entry.ejemplo && <span className="ej">Ejemplo: {entry.ejemplo}</span>}
            {mas && (
              <Link className="mas" href={mas}>
                Ver más en Conceptos →
              </Link>
            )}
          </div>,
          document.body,
        )}
    </>
  );
}
