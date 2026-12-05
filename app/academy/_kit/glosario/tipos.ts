/** Una entrada del glosario de Academy. */
export type EntradaGlosario = {
  /** Cómo se llama el concepto, tal como aparece arriba del globo (ej. "Residuo"). */
  termino: string;
  /** Sigla o nombre en inglés expandido, si aplica (ej. "MSE · mean squared error"). */
  sigla?: string;
  /** Definición en lenguaje común: 1 o 2 frases, sin jerga adentro. */
  def: string;
  /** Mini ejemplo concreto, opcional (una frase). */
  ejemplo?: string;
};

/** Diccionario: clave en minúsculas y con guiones (ej. "descenso-de-gradiente") → entrada. */
export type Glosario = Record<string, EntradaGlosario>;
