"use client";

import { CierreCodigo, LeccionRaiz, Objetivos, Puente, Retos } from "@/app/academy/_kit";
import { GLOSARIO } from "./glosario";
import { EscenaApertura, EscenaHistoria, EscenaTeoria } from "./escenas-1";
import { EscenaAplastar, EscenaReconstruir, EscenaVarianza } from "./escenas-2";
import { EscenaCaso, EscenaRollo, EscenaUnidades } from "./escenas-3";

const OBJETIVOS = [
  "Explicar PCA como la búsqueda de la sombra que más información conserva.",
  "Calcular las componentes: centrar, armar la matriz de covarianza y sacar sus autovectores.",
  "Decidir cuántas componentes guardar mirando la varianza explicada acumulada.",
  "Reconstruir un dato desde sus puntajes y medir cuánto se perdió.",
  "Darte cuenta cuándo las unidades o una forma curva hacen que PCA te engañe.",
  "Usar PCA en scikit-learn como paso previo a un modelo, sin fuga de datos.",
];

const RETOS = [
  { id: "sombra-95", t: "Encontrar girando una vista que conserve más del 95 %", href: "#pca-sombra" },
  { id: "pearson", t: "Dejar la recta de Pearson a menos de 1 % del mínimo", href: "#pca-historia" },
  { id: "autovector", t: "Alinear w con Σw y encontrar un autovector a mano", href: "#pca-teoria" },
  { id: "k90", t: "Encontrar el k mínimo que conserva el 90 % de los dígitos", href: "#pca-varianza" },
  { id: "unidades", t: "Arreglar la componente rota por las unidades estandarizando", href: "#pca-unidades" },
];

const CHECKLIST = [
  "¿Las columnas están en unidades comparables? Si no, ¿estandarizaste antes?",
  "¿Ajustaste PCA sólo con los datos de entrenamiento (adentro de un Pipeline)?",
  "¿Elegiste cuántas componentes mirando la varianza acumulada, o mejor, el resultado del modelo con validación cruzada?",
  "Si le pusiste nombre a una componente, ¿miraste sus cargas para confirmar lo que te dice la intuición?",
  "¿Sabés que el mapa 2D es una sombra lineal? Si los grupos se pisan, puede ser la sombra y no los datos.",
  "¿Revisaste que un outlier no se esté llevando una componente entera?",
];

const CODIGO = `from sklearn.datasets import load_digits
from sklearn.decomposition import PCA
from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.neighbors import KNeighborsClassifier
from sklearn.pipeline import make_pipeline

X, y = load_digits(return_X_y=True)        # 1797 imágenes de 8x8

pca = PCA().fit(X)
acum = pca.explained_variance_ratio_.cumsum()
print("componentes para 90 %:", (acum < 0.90).sum() + 1)

# PCA como paso previo: se ajusta adentro del pipeline, sólo con train
X_tr, X_te, y_tr, y_te = train_test_split(X, y, stratify=y,
                                          random_state=42)
for k in [2, 10, 20, 64]:
    modelo = make_pipeline(PCA(n_components=k),
                           KNeighborsClassifier(n_neighbors=1))
    print(k, cross_val_score(modelo, X_tr, y_tr, cv=5).mean())

# Si las columnas tienen unidades distintas:
# make_pipeline(StandardScaler(), PCA(n_components=k), ...)`;

export default function PcaLeccion() {
  return (
    <LeccionRaiz slug="pca" glosario={GLOSARIO}>
      <EscenaApertura />

      <Objetivos
        items={OBJETIVOS}
        nota="Bajá despacio: cada párrafo cambia el gráfico. Donde veas un recuadro punteado, tocá el gráfico. Los gráficos 3D se giran con el deslizador."
      />

      <EscenaHistoria />
      <EscenaTeoria />
      <EscenaAplastar />
      <EscenaVarianza />
      <EscenaReconstruir />
      <EscenaUnidades />
      <EscenaRollo />
      <EscenaCaso />

      <CierreCodigo titulo="Antes de creerle a un PCA" checklist={CHECKLIST} codigo={CODIGO} />

      <Retos items={RETOS} />

      <Puente>
        PCA encuentra la mejor sombra recta. Cuando los datos viven sobre una forma curva, como el rollo, la sombra
        mezcla lo que estaba lejos. t-SNE y UMAP resignan las distancias para cuidar otra cosa: quién es vecino de
        quién. Es la próxima lección.
      </Puente>
    </LeccionRaiz>
  );
}
