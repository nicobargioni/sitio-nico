# Academy: formato de lección

Guía para construir una lección de algoritmo en `/academy/<paradigma>/<algoritmo>`. El ejemplo canónico es
**regresión lineal**: `app/academy/_algos/regresion-lineal/`. Ante cualquier duda, copiá cómo lo resuelve esa lección.

Stack: Next.js 16 con export estático, Tailwind v4, three 0.170. Este Next tiene cambios: ante dudas, leé
`node_modules/next/dist/docs/`.

## 1. Qué entregás y qué NO tocás

Tu lección vive entera en `app/academy/_algos/<slug>/`:

```
_algos/<slug>/
  index.ts       export default { meta: { paradigma, slug }, Leccion }   ← obligatorio
  Leccion.tsx    "use client"; arma la página con <LeccionRaiz> y las escenas
  escenas-*.tsx  una función EscenaX por capítulo (partí en 2-3 archivos si pasa de ~800 líneas)
  glosario.ts    términos propios de la lección (los transversales ya están en la base)
  math.ts        datos con semilla fija y la matemática real
```

`index.ts`:

```ts
import type { LeccionModulo } from "../tipos";
import Leccion from "./Leccion";
const leccion: LeccionModulo = { meta: { paradigma: "supervisado", slug: "knn" }, Leccion };
export default leccion;
```

**No toques archivos compartidos**: `_kit/**`, `_algos/lecciones.ts`, `_algos/registry.ts`, `lib/academy.ts`,
`_kit/glosario/base.ts`, páginas. La integración la hace **el integrador**, no el agente de la lección:

1. una línea en `app/academy/_algos/lecciones.ts`: `export { default as knn } from "./knn";`
2. `ready: true` en el algoritmo dentro de `lib/academy.ts`.
3. si la lección tiene `glosario.ts`: un import y una línea en `app/academy/_algos/glosarios.ts`
   (`knn,` o `"arboles-de-decision": arbolesDeDecision,`). Con eso sus términos entran al índice de
   `/academy/conceptos`. Si te olvidás, el build avisa por consola.

Para probar tu lección en local antes de la integración, hacé esos dos cambios en tu copia y no los commitees
(o avisá al integrador). Si al kit le falta algo, proponelo en tu reporte; no lo edites.

## 2. Arco narrativo (estructura SUPERB)

Cada lección cuenta una historia en este orden. Una idea central por lección.

1. **El lector y su pregunta** (escena de apertura): una situación cotidiana con un número o decisión que quiere
   resolver. Ya interactúa en esta escena (ej. arrastrar su propia recta).
2. **Lo que va a poder hacer**: `<Objetivos>` con 4-6 verbos concretos, justo después de la apertura.
3. **Historia real con fecha**, si existe (Gauss y Ceres en 1801, Galton en 1886). Fecha exacta en `.ac-year`.
   No inventes historia: si no hay una documentada, saltealo.
4. **Teoría**: la fórmula aparece DESPUÉS de la pregunta que resuelve. Primero el lector siente el problema
   (sumar errores da cero), después llega la ecuación que lo arregla.
5. **Laboratorios**: escenas donde el lector mueve parámetros y ve la consecuencia (entrenar, medir, comparar).
6. **Dónde falla y objeciones**: los casos donde el algoritmo engaña (Anscombe, causalidad, sobreajuste). Nombrá
   vos las dudas que el lector ya tiene.
7. **Caso real**: un dataset público concreto, con nombre, fuente y resultados. Si los puntos son ilustrativos,
   decilo en el texto.
8. **Cierre**: `<CierreCodigo>` (checklist "antes de creerle" + código sklearn real y ejecutable), `<Retos>` y
   `<Puente>` hacia la siguiente lección.

## 3. Reglas

**Pasos y gráfico**
- Un cambio visible por paso, y el texto del paso nombra lo que se ve ("las barras coral", "la bola").
- Al menos una interacción por capítulo **dentro del gráfico** (manija, deslizador, botón). Señalala con
  `<span className="ac-try">Probá: …</span>`.
- 3D sólo si la tercera dimensión aporta información (paisaje del error, plano con dos variables). Si se puede
  leer igual en 2D, va en 2D.
- Matemática real calculada en el navegador, con datos generados por `rng(semilla)` fijo: el texto puede citar
  números que el lector va a ver. Datos ilustrativos, marcados como tales en el texto.

**Lenguaje**
- Español rioplatense ("vos", "tenés"). Lenguaje como se habla.
- Prohibido: "No es X, es Y", "no solo… sino", "simplemente", "un viaje", impersonales ("se recomienda": decí
  quién), frases cortas con coma efectista.
- Siglas explicadas la primera vez: nombre completo + sigla + qué es ("error absoluto medio (MAE, por *mean
  absolute error*)").
- Glosario: marcá con `<Term>` la **primera aparición de cada concepto por capítulo** (no todas). Unos 25-40
  términos por lección.

**Layout** (lo resuelve el kit; no lo pises)
- Header del sitio fixed de 65px (`--hdr`): nada sticky puede quedar detrás.
- Desktop y tablet horizontal (≥1024px): dos columnas, texto izquierda, gráfico sticky derecha.
- Tablet vertical (640–1023px): gráfico sticky arriba (54% del alto), texto en una columna de ~60ch centrada.
- Celular (<640px): gráfico sticky arriba, **≥45% del alto** (el kit usa 48%, mínimo 300px).
  `tall` en la escena lo sube a 58-60% (escenas 3D con controles).
- Letras ≥11px en todo, incluido el texto del SVG y los rótulos 3D.
- Táctil (celular y tablet): el dedo scrollea la página; los gráficos 3D se giran con un deslizador, nunca
  capturando el gesto. Las manijas SVG sí capturan (son chicas y explícitas).
- `prefers-reduced-motion`: `useAnimated` salta sin animar y el CSS apaga transiciones. No agregues animaciones
  por fuera de esas vías.

## 4. El kit (`@/app/academy/_kit`)

| Pieza | Para qué |
|---|---|
| `LeccionRaiz slug glosario` | Envoltorio obligatorio: estilos, glosario y slug de los desafíos |
| `Scene id eyebrow title steps graphic tall?` | Capítulo con scroll; `graphic(step)` recibe el paso activo |
| `Frame readout controls` | Marco del gráfico: escenario + barra de controles |
| `Readout label value sub show?` | Lectura flotante arriba a la izquierda (usá margen `MR` si la hay) |
| `Btn`, `Range` | Botón (con `active`/`solid`) y deslizador con valor |
| `Canvas label` | SVG que mide su tamaño real: `{(w, h) => …}` |
| `makeScale`, `Axes`, `ticks`, `M`, `MR` | Escalas dato↔píxel, ejes con rótulos, ticks lindos, márgenes |
| `Handle`, `Layer` | Manija arrastrable (mouse, dedo y flechas) y capa con fundido |
| `useAnimated` | Valor/vector animable: `[val, set(to, ms), jump(to)]` |
| `useStepOverride`, `useStepReset`, `useStepEffect` | Reaccionar al paso (ver abajo) |
| `useReto`, `RetoBadge`, `Retos` | Desafíos guardados en localStorage por lección |
| `Objetivos`, `CierreCodigo`, `Puente` | Bloques fijos de apertura y cierre |
| `fmt`, `clamp`, `lerp`, `mix`, `rng`, `CYAN`, `CORAL`, `INK` | Utilidades (número con coma, color, azar con semilla) |
| `Term`, `GlosarioProvider` | Glosario |

3D: `import { ThreeView, type Label3D } from "@/app/academy/_kit/ThreeView"` (fuera del índice para que las
lecciones sin 3D no carguen three). `setup({ scene, camera })` arma una vez y puede devolver `tick(t)`; los
cambios de React le llegan por refs. Pasale `azimuth` + `onAzimuth` y un `Range` para girar.

**Reaccionar al paso: una sola forma.** El gráfico es un componente que recibe `step`; adentro, según el caso:
- depende sólo del paso → calculalo en el render (`const zoom = step >= 2`);
- valor por defecto del paso que el lector puede cambiar → `useStepOverride(step, porDefecto)`;
- reiniciar varios estados al entrar a cada paso → `useStepReset(step, (s) => { setA(…); setB(…) })`;
- efecto lateral (animación, timer) → `useStepEffect(step, (s) => anim(s === 2 ? A : B, 900))`.

Clases útiles en el texto: `ac-eq` (ecuación), `ac-try` (invitación a tocar), `ac-c` / `ac-k` (palabra en cian /
coral, igual que en el gráfico), `ac-year` (fecha).

### Escena mínima

```tsx
"use client";
import { Axes, Canvas, Frame, Layer, MR, Range, Readout, Scene, Term, fmt, makeScale, useStepOverride } from "@/app/academy/_kit";
import { DATOS } from "./math"; // generados con rng(semilla)

export function EscenaK() {
  return (
    <Scene
      id="k"
      eyebrow="La idea"
      title="Cuántos vecinos escuchar"
      graphic={(step) => <KGraphic step={step} />}
      steps={[
        <><p>Cada punto es un cliente. El círculo marca a sus <Term k="vecino">vecinos</Term> más cercanos.</p></>,
        <><p><span className="ac-try">Probá: mové k</span><br />Con k chico, el círculo se achica y la frontera tiembla.</p></>,
      ]}
    />
  );
}

function KGraphic({ step }: { step: number }) {
  const [k, setK] = useStepOverride(step, step === 0 ? 5 : 1);
  return (
    <Frame
      readout={<Readout label="Vecinos que votan" value={fmt(k, 0)} />}
      controls={step >= 1 ? <Range label="k" value={k} min={1} max={25} step={1} onChange={setK} format={(v) => fmt(v, 0)} /> : undefined}
    >
      <Canvas label="Clientes y sus vecinos más cercanos">
        {(w, h) => {
          const s = makeScale(w, h, [0, 10], [0, 10], MR);
          return (
            <>
              <Axes s={s} xt={[0, 5, 10]} yt={[0, 5, 10]} xl="Edad" yl="Gasto" />
              <Layer on={step >= 1}>{/* frontera */}</Layer>
              {DATOS.map((p, i) => <circle key={i} cx={s.sx(p.x)} cy={s.sy(p.y)} r={5} />)}
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}
```

## 5. Glosario

- `<Term k="residuo">residuo</Term>` inline en el texto. Sin hijos muestra el nombre del término.
- Desktop: hover. Celular y tablet: tap (tocar afuera cierra). Teclado: Tab enfoca y abre, Escape cierra.
- La base (`_kit/glosario/base.ts`, 44 términos) cubre lo transversal: modelo, variable, target, residuo, MSE,
  MAE, RMSE, R², gradiente, sobreajuste, regularización, validación cruzada, precision, recall, F1, fuga de datos,
  baseline y más. Mirala antes de crear uno.
- Lo propio de tu lección va en `glosario.ts` y entra por `<LeccionRaiz glosario={GLOSARIO}>`:

```ts
import type { Glosario } from "@/app/academy/_kit";
export const GLOSARIO: Glosario = {
  "distancia-manhattan": {
    termino: "Distancia Manhattan",
    def: "Medir la distancia como un taxi en una ciudad cuadriculada: sumando lo que te movés en cada dirección.",
    ejemplo: "De la esquina (1, 1) a la (4, 5) hay 3 + 4 = 7 cuadras.",
  },
};
```

- Definiciones: 1-2 frases, sin jerga adentro, ejemplo cotidiano opcional. Clave en minúsculas con guiones.
- Una clave inexistente se ve sin subrayado y avisa por consola en desarrollo: revisá la consola.

### Conceptos (`/academy/conceptos`)

- **Índice**: base + glosarios de `_algos/glosarios.ts`, sin duplicados. Si dos lecciones usan la misma clave, queda la
  primera (base primero); si usan claves distintas para lo mismo, sumá el par en `ALIAS` de `_kit/glosario/profundas.ts`
  (también se unen solas las entradas con el mismo nombre). El grupo temático sale de `conceptos/_datos/grupos.ts`; si
  la clave no está ahí, toma el del paradigma de la lección.
- **Dónde aparece**: se calcula en el build leyendo los `<Term k="…">` de `_algos/<lección>/**/*.tsx` (sólo lecciones con
  `ready: true`; las carpetas `_…` no cuentan). Cada uso se asigna al `<Scene id title>` que lo contiene, así el link va
  al capítulo. No hay que mantener nada a mano.
- **Páginas profundas**: la clave va en `CLAVES_PROFUNDAS` (`_kit/glosario/profundas.ts`) y el contenido en
  `conceptos/_datos/profundos-*.ts` (tipo `Profundo`); TypeScript falla si falta uno de los dos. El globo de `<Term>` muestra
  "Ver más en Conceptos" sólo para esas claves (y sus alias).

## 6. Checklist de verificación (antes de reportar)

1. `npx tsc --noEmit` sin errores.
2. `npx eslint app/academy` sin errores.
3. `npm run build` verde (si cuelga, mirá la carga con `uptime`).
4. Servidor estático de `out/` (ej. `python3 -m http.server 4173 -d <ruta absoluta>/out`) y Playwright Python con
   `p.chromium.launch(channel="chrome", args=["--enable-webgl", "--ignore-gpu-blocklist"])`:
   - recorrer todas las escenas paso a paso (scroll con `behavior: 'instant'`) en **1280×800**, **390×844**,
     **768×1024** y **1024×768**; para celular y tablet `has_touch=True, is_mobile=True`;
   - cada escena llega a su último paso (`section.ac-block[data-step]`);
   - el gráfico sticky nunca queda detrás del header (top ≥ 65px) ni tapa la tarjeta activa (en una columna,
     la tarjeta activa empieza debajo del gráfico; en dos, no se superponen);
   - `document.documentElement.scrollWidth === clientWidth` en todos los anchos;
   - letras visibles ≥ 11px;
   - 3 términos del glosario con hover en desktop y 2 con tap en celular y tablet: el globo `.ac-tip` queda
     entero dentro de la pantalla y debajo del header;
   - 0 errores de consola (el aviso preexistente del preload de `nico-hero.avif` no cuenta);
   - capturas de desktop, celular y tablet de al menos una escena con interacción y un globo abierto.
5. Releé el texto buscando las muletillas prohibidas y siglas sin explicar.
