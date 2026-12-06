"use client";

/** Laboratorios: la optimización en vivo (de 3D a 2D) y cómo la perplejidad cambia el dibujo. */

import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import {
  Btn,
  Canvas,
  Frame,
  MR,
  Range,
  Readout,
  RetoBadge,
  Scene,
  Term,
  fmt,
  useReto,
} from "@/app/academy/_kit";
import { ThreeView } from "@/app/academy/_kit/ThreeView";
import { FIN_EXAGERACION, TSNE, cuatroGrupos3D, dist2, matrizP, paresDeGrupos } from "./math";
import { Visor, encuadre, useCorrida, type Mapa } from "./vivo";

export const COLORES_GRUPO = ["#0891b2", "#f0521f", "#16a34a", "#7c3aed", "#b45309", "#db2777"];

export function Puntos({ Y, g, w, h, top, r = 4.2, colores = COLORES_GRUPO, robusto = true }: { Y: Mapa; g: number[]; w: number; h: number; top: number; r?: number; colores?: string[]; robusto?: boolean }) {
  const s = encuadre(Y, w, h, { L: 16, R: 16, T: top, B: 16 }, robusto);
  return (
    <g>
      {Y.map((p, i) => (
        <circle key={i} cx={s.x(p[0])} cy={s.y(p[1])} r={r} fill={colores[g[i] % colores.length]} stroke="#fff" strokeWidth={0.8} />
      ))}
    </g>
  );
}

/* ═══════════════════════ 4. La optimización en vivo ═══════════════════════ */

const G4 = cuatroGrupos3D();
let p4: Float64Array | null = null;
const crear4 = () => new TSNE((p4 ??= matrizP(dist2(G4.X), G4.X.length, 30)), G4.X.length, 11);

export function EscenaOptimizacion() {
  return (
    <Scene
      tall
      id="tsne-optimizacion"
      eyebrow="Laboratorio"
      title="Mirá cómo se arma el mapa"
      graphic={(step) => <OptimizacionGraphic step={step} />}
      steps={[
        <>
          <p>
            Un caso que sí podés ver entero: 240 puntos en 3D, en cuatro grupos de colores (datos ilustrativos). Los
            centros forman una pirámide de cuatro caras, así que los cuatro están a la misma distancia entre sí.
          </p>
          <p>
            <span className="ac-try">Probá: girá la nube</span> y fijate que ninguna sombra muestra los cuatro grupos
            igual de separados.
          </p>
        </>,
        <>
          <p>
            t-SNE arranca con todos los puntos amontonados al azar en un lugar diminuto del mapa. En cada{" "}
            <Term k="iteracion">iteración</Term>, cada punto recibe tirones de sus vecinos verdaderos y empujones del
            resto.
          </p>
          <p>
            <span className="ac-try">Probá: tocá «Correr»</span>
            <br />
            Podés pausar en cualquier momento y reiniciar.
          </p>
        </>,
        <>
          <p>
            Las primeras {FIN_EXAGERACION} iteraciones usan la <Term k="exageracion-temprana">exageración temprana</Term>:
            las p se multiplican por 12, así los vecinos se atraen muy fuerte y los grupos se forman rápido, sin quedar
            enredados.
          </p>
          <p>Después se sueltan y el mapa se acomoda fino. El número KL de arriba mide el desacuerdo: tiene que bajar.</p>
        </>,
        <>
          <p>
            Cuatro grupos limpios, sin un solo punto mezclado. Pero mirá las distancias: en 3D los cuatro estaban a la
            misma distancia, y en un plano no se puede. El mapa elige alguna disposición y la diagonal queda más lejos.
          </p>
          <p>
            Es el amontonamiento de nuevo, en chiquito: en 2D no entra todo. Por eso leer distancias entre grupos es
            arriesgado.
          </p>
        </>,
      ]}
    />
  );
}

function OptimizacionGraphic({ step }: { step: number }) {
  const [az, setAz] = useState(30);
  const { ref, est, correr, pausar, reiniciar } = useCorrida({ clave: "cuatro", crear: crear4, maxIter: 900, porCuadro: 3 });
  const ver3D = step === 0;
  useEffect(() => {
    if (step === 3 && est.iter === 0) correr();
  }, [step, est.iter, correr]);

  const setup = ({ scene }: { scene: THREE.Scene }) => {
    const geo = new THREE.SphereGeometry(0.1, 12, 12);
    const mats = COLORES_GRUPO.map((c) => new THREE.MeshStandardMaterial({ color: new THREE.Color(c), roughness: 0.5 }));
    G4.X.forEach((p, i) => {
      const m = new THREE.Mesh(geo, mats[G4.g[i]]);
      m.position.set(p[0], p[1], p[2]);
      scene.add(m);
    });
  };

  if (ver3D) {
    return (
      <Frame
        readout={<Readout label="240 puntos en 3D" value="4 grupos" sub="a la misma distancia entre sí" />}
        controls={<Range label="Girar" value={az} min={0} max={359} step={1} onChange={setAz} format={(v) => `${v}°`} />}
      >
        <ThreeView setup={setup} label="Cuatro grupos de puntos en 3D" azimuth={az} onAzimuth={setAz} elevation={24} radius={15} target={[0, 0, 0]} />
      </Frame>
    );
  }
  const fase = est.iter === 0 ? "sin empezar" : est.iter < FIN_EXAGERACION ? "exageración temprana" : est.iter < 900 ? "ajuste fino" : "terminado";
  return (
    <Frame
      readout={<Readout label={`Iteración ${est.iter} · ${fase}`} value={est.kl !== null ? `KL ${fmt(est.kl, 3)}` : "KL —"} sub="divergencia: cuánto difieren los vecinos del mapa de los reales" />}
      controls={
        <>
          {!est.corriendo && est.iter < 900 && (
            <Btn solid onClick={correr}>
              {est.iter ? "Seguir" : "Correr"}
            </Btn>
          )}
          {est.corriendo && <Btn onClick={pausar}>Pausar</Btn>}
          <Btn onClick={reiniciar} disabled={est.iter === 0}>
            Reiniciar
          </Btn>
        </>
      }
    >
      <Visor vref={ref}>
        <Canvas label="Mapa 2D de t-SNE armándose iteración a iteración">
          {(w, h) => (est.Y.length ? <Puntos Y={est.Y} g={G4.g} w={w} h={h} top={MR.T} /> : null)}
        </Canvas>
      </Visor>
    </Frame>
  );
}

/* ═══════════════════════ 5. La perplejidad cambia el dibujo ═══════════════════════ */

const GP = paresDeGrupos();
const DP = dist2(GP.X);
const PERPS = [2, 5, 10, 30, 50, 100];
const P_CACHE = new Map<number, Float64Array>();
const pDe = (perp: number) => {
  let P = P_CACHE.get(perp);
  if (!P) {
    P = matrizP(DP, GP.X.length, perp);
    P_CACHE.set(perp, P);
  }
  return P;
};

/** ¿Se ven los tres pares? Distancia máxima dentro de un par contra la mínima entre pares distintos. */
function paresVisibles(Y: Mapa) {
  const c = [0, 1, 2, 3, 4, 5].map((k) => {
    let x = 0;
    let y = 0;
    let n = 0;
    Y.forEach((p, i) => {
      if (GP.g[i] === k) {
        x += p[0];
        y += p[1];
        n++;
      }
    });
    return [x / n, y / n];
  });
  const d = (a: number, b: number) => Math.hypot(c[a][0] - c[b][0], c[a][1] - c[b][1]);
  const dentro = Math.max(d(0, 1), d(2, 3), d(4, 5));
  let entre = Infinity;
  for (let a = 0; a < 6; a++) for (let b = a + 1; b < 6; b++) if (Math.floor(a / 2) !== Math.floor(b / 2)) entre = Math.min(entre, d(a, b));
  return dentro / entre;
}

export function EscenaPerplejidad() {
  return (
    <Scene
      id="tsne-perplejidad"
      eyebrow="Laboratorio"
      title="Un número que cambia todo el dibujo"
      graphic={(step) => <PerplejidadGraphic step={step} />}
      steps={[
        <>
          <p>
            Otro caso ilustrativo, ahora en 5 dimensiones: tres pares de grupos. Dentro de cada par, los dos grupos
            están cerca (cian con coral, verde con violeta, marrón con rosa); los pares están lejos entre sí.
          </p>
          <p>Con perplejidad 30, el mapa muestra justo eso: seis grupos, de a dos.</p>
        </>,
        <>
          <p>
            <span className="ac-try">Probá: bajá la perplejidad a 2 o 5</span>
            <br />
            Cada punto escucha a muy pocos vecinos. Los seis grupos quedan sueltos y a distancias parejas: se perdió
            que venían de a pares, y con 2 hasta aparecen pedacitos.
          </p>
        </>,
        <>
          <p>
            <span className="ac-try">Probá: subila a 50 y a 100</span>
            <br />
            Ahora cada punto escucha a una buena parte de los 240 puntos. Los pares se juntan, y con 100 los dos grupos de
            cada par se funden en uno.
          </p>
          <p>El texto de arriba te avisa cuándo se distinguen los tres pares.</p>
        </>,
        <>
          <p>
            Ninguna perplejidad es «la verdadera». El artículo original dice que los valores típicos van de 5 a 50, y
            scikit-learn usa 30 por defecto.
          </p>
          <p>
            Lo sano es mirar varios mapas. Lo que aparece con varias perplejidades es estructura; lo que aparece con
            una sola puede ser un efecto del <Term k="hiperparametro">hiperparámetro</Term>.
          </p>
        </>,
      ]}
    />
  );
}

function PerplejidadGraphic({ step }: { step: number }) {
  const [perp, setPerp] = useState(30);
  const crear = useMemo(() => () => new TSNE(pDe(perp), GP.X.length, 3), [perp]);
  const { ref, est } = useCorrida({ clave: `pares-${perp}`, crear, maxIter: 750, porCuadro: 8, auto: true });
  const ratio = est.Y.length ? paresVisibles(est.Y) : 1;
  const terminado = est.iter >= 750;
  const visibles = terminado && ratio < 0.5;
  const [done, mark] = useReto("pares");
  const stepRef = useRef(step);
  useEffect(() => {
    stepRef.current = step;
    if (step >= 1 && visibles && perp !== 30 && !done) mark();
  });

  return (
    <Frame
      readout={
        <Readout
          label={`Perplejidad ${perp}`}
          value={!terminado ? `iteración ${est.iter}` : visibles ? "se ven los 3 pares" : "no se ven los pares"}
          sub="240 puntos en 5 dimensiones"
        />
      }
      controls={
        <>
          <Range label="Perplejidad" value={PERPS.indexOf(perp)} min={0} max={PERPS.length - 1} step={1} onChange={(i) => setPerp(PERPS[i])} format={(i) => fmt(PERPS[i], 0)} />
          {step >= 1 && <RetoBadge done={done}>los 3 pares con otra perplejidad que no sea 30</RetoBadge>}
        </>
      }
    >
      <Visor vref={ref}>
        <Canvas label="Mapa de t-SNE de tres pares de grupos para la perplejidad elegida">
          {(w, h) => (est.Y.length ? <Puntos Y={est.Y} g={GP.g} w={w} h={h} top={MR.T} r={4} /> : null)}
        </Canvas>
      </Visor>
    </Frame>
  );
}
