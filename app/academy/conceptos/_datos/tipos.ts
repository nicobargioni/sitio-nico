import type { ClaveProfunda } from "@/app/academy/_kit/glosario/profundas";

/** Contenido de la página profunda de un concepto. Todo en texto plano (sin markdown). */
export type Profundo = {
  /** Meta description para buscadores: 120-155 caracteres, sin comillas dobles. */
  descripcion: string;
  /** "Qué es": 2-3 párrafos, de la intuición a la precisión. */
  queEs: string[];
  /** "Por qué importa": 1-2 párrafos. */
  porQue: string[];
  /** Ejemplo concreto con números que cierran (verificados). */
  ejemplo: { titulo: string; parrafos: string[] };
  /** El error común: 1-2 párrafos. */
  errorComun: string[];
  /** Fórmula, si aplica. Va DESPUÉS de la intuición. Texto unicode (Σ, ŷ, ², √, ·), sin LaTeX. */
  formula?: {
    expresion: string;
    /** Qué es cada símbolo: [símbolo, significado]. */
    simbolos: [string, string][];
    /** Una frase que la lea en voz alta. */
    lectura: string;
  };
  /** 3-6 claves del glosario relacionadas (base o lecciones). Preferí claves con página profunda. */
  relacionados: string[];
};

export type Profundos<K extends ClaveProfunda> = Record<K, Profundo>;
