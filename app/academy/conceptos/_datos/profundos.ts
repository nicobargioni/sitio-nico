import type { ClaveProfunda } from "@/app/academy/_kit/glosario/profundas";
import type { Profundo } from "./tipos";
import { PROFUNDOS_A } from "./profundos-a";
import { PROFUNDOS_B } from "./profundos-b";
import { PROFUNDOS_C } from "./profundos-c";
import { PROFUNDOS_D } from "./profundos-d";

/** Contenido de todas las páginas profundas. TypeScript falla si falta o sobra una clave de CLAVES_PROFUNDAS. */
export const PROFUNDOS: Record<ClaveProfunda, Profundo> = { ...PROFUNDOS_A, ...PROFUNDOS_B, ...PROFUNDOS_C, ...PROFUNDOS_D };
