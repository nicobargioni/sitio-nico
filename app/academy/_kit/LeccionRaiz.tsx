"use client";

import { createContext, useContext, type ReactNode } from "react";
import { CSS } from "./estilos";
import { GlosarioProvider } from "./glosario/GlosarioProvider";
import type { Glosario } from "./glosario/tipos";

const SlugCtx = createContext("academy");

/** Slug de la lección actual (lo usan los desafíos para guardar el progreso por lección). */
export function useLeccionSlug() {
  return useContext(SlugCtx);
}

/**
 * Envoltorio obligatorio de cada lección: inyecta los estilos del formato, el glosario (base + `glosario` propio)
 * y el slug para los desafíos.
 *
 *   <LeccionRaiz slug="regresion-lineal" glosario={GLOSARIO}> …escenas… </LeccionRaiz>
 */
export function LeccionRaiz({ slug, glosario, children }: { slug: string; glosario?: Glosario; children: ReactNode }) {
  return (
    <SlugCtx.Provider value={slug}>
      <GlosarioProvider extra={glosario}>
        <div className="ac flex flex-col gap-16">
          <style>{CSS}</style>
          {children}
        </div>
      </GlosarioProvider>
    </SlugCtx.Provider>
  );
}
