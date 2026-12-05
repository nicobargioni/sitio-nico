"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import { GLOSARIO_BASE } from "./base";
import type { Glosario } from "./tipos";

const Ctx = createContext<Glosario>(GLOSARIO_BASE);

/**
 * Mezcla el glosario base con los términos propios de una lección (`extra` gana si repite clave).
 * Cada lección define su `glosario.ts` y lo pasa acá (normalmente vía <LeccionRaiz glosario={…}>),
 * así nadie toca el archivo compartido.
 */
export function GlosarioProvider({ extra, children }: { extra?: Glosario; children: ReactNode }) {
  const value = useMemo(() => (extra ? { ...GLOSARIO_BASE, ...extra } : GLOSARIO_BASE), [extra]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

/** Glosario vigente (base + lección). Sin provider devuelve la base. */
export function useGlosario() {
  return useContext(Ctx);
}
