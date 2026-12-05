"use client";

import { CierreCodigo, LeccionRaiz, Objetivos, Puente, Retos } from "@/app/academy/_kit";
import { GLOSARIO } from "./glosario";
import { EscenaBayes, EscenaIntro, EscenaMesa } from "./escenas-1";
import { EscenaFalla, EscenaFrecuencias, EscenaIngenuo } from "./escenas-2";
import { EscenaGaussiano, EscenaPocosDatos, EscenaSMS } from "./escenas-3";

const OBJETIVOS = [
  "Dar vuelta una probabilidad condicional con el teorema de Bayes, contando casos.",
  "Explicar por qué la tasa base cambia todo, aunque la pista sea buena.",
  "Entrenar un filtro de spam a mano: contar palabras y suavizar los ceros.",
  "Combinar muchas pistas sumando logaritmos, y decir qué supone eso.",
  "Reconocer cuándo el supuesto ingenuo infla las probabilidades.",
  "Elegir entre Naive Bayes y regresión logística según cuántos datos tenés.",
];

const RETOS = [
  { id: "base-1", t: "Pasar el 90 % de spam con una tasa base de 1 %", href: "#bayes" },
  { id: "free-legitimo", t: "Armar un mensaje con «free» que quede como legítimo", href: "#ingenuo" },
  { id: "rho-10", t: "Hacer que la logística le saque 10 puntos al Naive Bayes gaussiano", href: "#gaussiano" },
];

const CHECKLIST = [
  "¿Separaste train y test antes de armar el vocabulario?",
  "¿Le gana al baseline de decir siempre la clase más común? Mirá precision y recall, no sólo la exactitud.",
  "¿Usaste suavizado (α > 0) para que una palabra nueva no ponga una probabilidad en cero?",
  "¿Vas a usar la probabilidad en sí? Entonces calibrala: Naive Bayes exagera la confianza.",
  "¿Tus variables numéricas están muy correlacionadas? Probá también una regresión logística.",
];

const CODIGO = `import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.feature_extraction.text import CountVectorizer
from sklearn.naive_bayes import MultinomialNB
from sklearn.metrics import classification_report

# SMS Spam Collection (UCI): una fila por SMS, "ham" o "spam" + texto
df = pd.read_csv("SMSSpamCollection", sep="\\t", names=["label", "text"],
                 quoting=3)          # 3 = sin comillas: el texto trae "
X_tr, X_te, y_tr, y_te = train_test_split(
    df.text, df.label, test_size=0.2, stratify=df.label, random_state=42)

vec = CountVectorizer()                 # bolsa de palabras, sólo con train
A_tr = vec.fit_transform(X_tr)
modelo = MultinomialNB(alpha=1.0).fit(A_tr, y_tr)   # alpha = suavizado

pred = modelo.predict(vec.transform(X_te))
print(classification_report(y_te, pred, digits=3))`;

export default function NaiveBayesLeccion() {
  return (
    <LeccionRaiz slug="naive-bayes" glosario={GLOSARIO}>
      <EscenaIntro />

      <Objetivos
        items={OBJETIVOS}
        nota="Bajá despacio: cada párrafo cambia el gráfico. Donde veas un recuadro punteado, tocá el gráfico."
      />

      <EscenaMesa />
      <EscenaBayes />
      <EscenaFrecuencias />
      <EscenaIngenuo />
      <EscenaFalla />
      <EscenaGaussiano />
      <EscenaPocosDatos />
      <EscenaSMS />

      <CierreCodigo titulo="Antes de creerle a un Naive Bayes" checklist={CHECKLIST} codigo={CODIGO} />

      <Retos items={RETOS} />

      <Puente>
        Naive Bayes describe cómo es cada clase y deja que las pistas voten por separado. La regresión logística hace
        lo contrario: aprende cuánto pesa cada pista mirando todas juntas. Y los árboles de decisión prueban otra vía,
        preguntando de a una variable por vez.
      </Puente>
    </LeccionRaiz>
  );
}
