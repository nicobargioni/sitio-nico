import type { ComponentType } from "react";
import * as modulos from "./lecciones";
import type { LeccionModulo } from "./tipos";

/**
 * Registro de lecciones interactivas: clave = "<paradigma>/<algoritmo>".
 * Se arma solo a partir de `lecciones.ts`; este archivo no se toca para sumar una lección.
 */
export const lecciones: Record<string, ComponentType> = Object.fromEntries(
  (Object.values(modulos) as LeccionModulo[]).map((m) => [`${m.meta.paradigma}/${m.meta.slug}`, m.Leccion]),
);

export function getLeccion(paradigma: string, algoritmo: string): ComponentType | undefined {
  return lecciones[`${paradigma}/${algoritmo}`];
}
