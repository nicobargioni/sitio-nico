/**
 * SMS Spam Collection v.1 (UCI Machine Learning Repository; Almeida, Gómez Hidalgo y Yamakami, 2011).
 * 5.574 SMS en inglés: 747 spam y 4.827 legítimos. Datos reales calculados con scikit-learn.
 */

export const N_SPAM = 747;
export const N_HAM = 4827;

/** Cuántos mensajes contienen cada palabra al menos una vez: [spam, legítimos]. */
export const CONTEOS: Record<string, [number, number]> = {
  free: [170, 59],
  win: [62, 8],
  prize: [84, 0],
  claim: [108, 0],
  call: [328, 223],
  txt: [152, 13],
  now: [190, 291],
  urgent: [62, 7],
  cash: [66, 12],
  mobile: [113, 15],
  stop: [102, 36],
  you: [242, 1347],
  ok: [5, 275],
  home: [2, 163],
  love: [8, 170],
  lol: [0, 74],
  sorry: [3, 148],
  later: [0, 132],
  meeting: [0, 43],
  tomorrow: [10, 80],
};

/** Matriz de confusión en test (20 % estratificado, random_state=42, 1.115 SMS): [[TN, FP], [FN, TP]]. */
export const MATRIZ = {
  nb: { m: [[963, 3], [14, 135]] as const, acc: 0.985, prec: 0.978, rec: 0.906 },
  log: { m: [[966, 0], [18, 131]] as const, acc: 0.984, prec: 1, rec: 0.879 },
};

/** Curva de aprendizaje: F1 en test según cuántos SMS de train vio cada modelo (media de 20 submuestras). */
export const CURVA: { n: number; nb: number; log: number }[] = [
  { n: 20, nb: 0.355, log: 0.025 },
  { n: 50, nb: 0.532, log: 0.096 },
  { n: 100, nb: 0.66, log: 0.269 },
  { n: 200, nb: 0.819, log: 0.564 },
  { n: 500, nb: 0.882, log: 0.782 },
  { n: 1000, nb: 0.909, log: 0.868 },
  { n: 2000, nb: 0.926, log: 0.907 },
  { n: 4459, nb: 0.941, log: 0.936 },
];
