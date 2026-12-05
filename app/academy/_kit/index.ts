/**
 * Kit compartido de Academy. Importá desde "@/app/academy/_kit".
 * El lienzo 3D NO está acá: importalo de "@/app/academy/_kit/ThreeView" sólo si la lección lo usa.
 * Guía del formato: ACADEMY-FORMATO.md en la raíz del repo.
 */
export { LeccionRaiz, useLeccionSlug } from "./LeccionRaiz";
export { Scene, MOBILE_MAX } from "./Scene";
export { Frame, Readout, Btn, Range } from "./marco";
export { Canvas, Axes, Handle, Layer, makeScale, ticks, useSize, M, MR, type Sc } from "./svg";
export { useReto, RetoBadge, Retos, type RetoDef } from "./retos";
export { Objetivos, CierreCodigo, Puente } from "./bloques";
export { useAnimated, useReducedMotion } from "./movimiento";
export { useStepOverride, useStepReset, useStepEffect } from "./pasos";
export { fmt, clamp, lerp, mix, rng, CYAN, CORAL, INK } from "./util";
export { Term } from "./glosario/Term";
export { GlosarioProvider, useGlosario } from "./glosario/GlosarioProvider";
export type { Glosario, EntradaGlosario } from "./glosario/tipos";
