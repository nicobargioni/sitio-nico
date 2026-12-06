"""Precálculo reproducible de los datos de las lecciones de PCA y t-SNE/UMAP.

Corre con:
    uv run --with scikit-learn --with umap-learn python app/academy/_algos/t-sne-umap/precalc.py

Genera:
- pca/digitos.ts y t-sne-umap/digitos.ts: 600 dígitos (60 por clase) de sklearn.datasets.load_digits,
  elegidos con semilla 7. Cada dígito son 64 píxeles de 0 a 16, codificados con una letra (a = 0 … q = 16).
- t-sne-umap/umap.ts: mapas UMAP de esos 600 dígitos para una grilla de n_neighbors × min_dist (semilla 42),
  y los tiempos medidos de t-SNE (sklearn) y UMAP sobre los 1797 dígitos completos en esta máquina.

t-SNE NO se precalcula: la lección lo corre en el navegador.
"""
import json
import pathlib
import platform
import time

import numpy as np
import sklearn
from sklearn.datasets import load_digits
from sklearn.manifold import TSNE
import umap

AQUI = pathlib.Path(__file__).resolve().parent
X, y = load_digits(return_X_y=True)

rng = np.random.default_rng(7)
idx = np.concatenate([rng.choice(np.where(y == d)[0], 60, replace=False) for d in range(10)])
rng.shuffle(idx)
Xs, ys = X[idx].astype(int), y[idx].astype(int)

pix = "".join("".join(chr(97 + v) for v in fila) for fila in Xs)
lab = "".join(str(v) for v in ys)
cab = (
    "/** 600 dígitos escritos a mano (60 por clase) de sklearn.datasets.load_digits (UCI Optical Recognition of\n"
    " * Handwritten Digits). Generado por t-sne-umap/precalc.py con semilla 7: no editar a mano.\n"
    " * PIX: 600 × 64 letras, una por píxel (a = 0 … q = 16), fila por fila. LAB: el dígito de cada uno. */\n"
)
ts = cab + f'export const PIX = "{pix}";\nexport const LAB = "{lab}";\n'
for carpeta in ["pca", "t-sne-umap"]:
    (AQUI.parent / carpeta / "digitos.ts").write_text(ts)

NN = [5, 15, 50]
MD = [0.0, 0.1, 0.5]
mapas = {}
for nn in NN:
    for md in MD:
        emb = umap.UMAP(n_neighbors=nn, min_dist=md, random_state=42).fit_transform(Xs)
        emb = emb - emb.mean(0)
        emb = emb / np.abs(emb).max()
        mapas[f"{nn}-{md}"] = [int(round(v * 1000)) for v in emb.flatten()]

# Tiempos sobre los 1797 dígitos completos. UMAP corre una vez antes para compilar (numba) y no contar eso.
umap.UMAP(random_state=0).fit_transform(X[:300])
t0 = time.perf_counter()
umap.UMAP().fit_transform(X)
t_umap = time.perf_counter() - t0
t0 = time.perf_counter()
TSNE(random_state=0).fit_transform(X)
t_tsne = time.perf_counter() - t0

out = (
    "/** Mapas UMAP precalculados de los 600 dígitos (umap-learn, random_state=42), normalizados a [-1000, 1000].\n"
    " * Clave \"n_neighbors-min_dist\". Generado por precalc.py: no editar a mano. */\n"
    f"export const UMAP: Record<string, number[]> = {json.dumps(mapas, separators=(',', ':'))};\n"
    f"/** Segundos medidos sobre los 1797 dígitos completos ({platform.machine()}, sklearn {sklearn.__version__}, umap-learn {umap.__version__}). */\n"
    f"export const TIEMPOS = {{ tsne: {t_tsne:.1f}, umap: {t_umap:.1f}, maquina: \"{platform.system()} {platform.machine()}\" }};\n"
)
(AQUI / "umap.ts").write_text(out)
print("t-SNE", round(t_tsne, 1), "s · UMAP", round(t_umap, 1), "s")
