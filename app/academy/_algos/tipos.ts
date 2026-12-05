import type { ComponentType } from "react";

/** Lo que exporta por default el `index.ts` de cada lección. */
export type LeccionModulo = {
  /** paradigma y slug tienen que coincidir con lib/academy.ts. */
  meta: { paradigma: string; slug: string };
  Leccion: ComponentType;
};
