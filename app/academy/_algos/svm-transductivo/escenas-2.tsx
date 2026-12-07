"use client";

import { useEffect, useMemo, useState } from "react";
import { Btn, Canvas, Frame, Layer, Range, Readout, Scene, Term, fmt, useReducedMotion, useStepOverride, useStepReset } from "@/app/academy/_kit";
import { Clip, MS, PuntosSemi, Recta, escalaIgual, pct } from "../_semi-comun/dibujo";
import { SIN } from "../_semi-comun/math";
import { BOX, E, FOTOS, acc, correr, dentro, escenario } from "./datos";
import { VIOLETA } from "./escenas-1";

const XD: [number, number] = [BOX[0], BOX[1]];
const YD: [number, number] = [BOX[2], BOX[3]];
const N_CAMBIOS = FOTOS.filter((f) => f.cambio).length;

/** Etiquetas provisorias de una foto: las 4 leídas más las que el método les puso a las grises. */
function labDeFoto(k: number) {
  const l = new Int8Array(E.pts.length).fill(SIN);
  E.L.forEach((i) => (l[i] = E.pts[i].c));
  FOTOS[k].yu.forEach((v, j) => (l[E.U[j]] = v > 0 ? 1 : 0));
  return l;
}

/* ═══════════════════════ 4. El atajo de Joachims ═══════════════════════ */

export function EscenaEntrenar() {
  return (
    <Scene
      id="tsvm-entrenar"
      eyebrow="Cómo se entrena"
      title="Adivinar, dar vuelta de a pares, apretar"
      graphic={(step) => <EntrenarGraphic step={step} />}
      steps={[
        <>
          <p>
            Joachims no prueba las 2¹⁵⁶ combinaciones. Arranca con la SVM común de las 4 leídas y le pone una etiqueta
            provisoria a cada gris según de qué lado cae, cuidando una sola cosa: que la proporción de cada clase sea la de
            las leídas (acá, mitad y mitad). Las grises chicas ya tienen su color provisorio.
          </p>
        </>,
        <>
          <p>
            Después entrena con todas, pero las provisorias pesan casi nada: C* arranca en 0,00001. En cada vuelta duplica
            ese peso y reentrena.
          </p>
          <p>
            <span className="ac-try">Probá: tocá «Un paso» o «Reproducir»</span>
            <br />
            Arriba ves el peso de las grises y la cantidad de pares dados vuelta.
          </p>
        </>,
        <>
          <p>
            El movimiento clave: si encuentra una gris provisoria cian y una coral que están las dos del lado equivocado de
            la calle, les intercambia las etiquetas y reentrena. Cambiar de a pares mantiene la proporción. Las dos que
            acaba de cambiar tienen anillo negro.
          </p>
          <p>
            En este ejemplo hace {N_CAMBIOS} intercambios en {FOTOS.length} reentrenamientos.
          </p>
        </>,
        <>
          <p>
            Cuando el peso de las grises llega a C* = 1 y no queda ningún par para cambiar, termina: acierta{" "}
            {pct(acc(E, FOTOS[FOTOS.length - 1].m))} y deja {dentro(E, FOTOS[FOTOS.length - 1].m)} grises en la calle.
          </p>
          <p>
            Subir el peso de a poco es lo que evita los peores valles: al principio la recta casi no se mueve por las
            provisorias, y cuando empiezan a pesar ya están casi todas bien. Igual no hay garantía de encontrar el mejor
            mínimo.
          </p>
        </>,
      ]}
    />
  );
}

function EntrenarGraphic({ step }: { step: number }) {
  const [k, setK] = useState(0);
  const [on, setOn] = useState(false);
  const reduce = useReducedMotion();
  const fin = FOTOS.length - 1;
  useStepReset(step, (s) => {
    setOn(false);
    setK(s === 3 ? fin : s === 2 ? FOTOS.findIndex((f) => f.cambio) : 0);
  });
  useEffect(() => {
    if (!on || k >= fin) return;
    const id = setTimeout(() => setK((v) => Math.min(fin, v + 1)), 420);
    return () => clearTimeout(id);
  }, [on, k, fin]);
  const corriendo = on && k < fin;
  const f = FOTOS[k];
  const lab = useMemo(() => labDeFoto(k), [k]);
  const anillo = useMemo(() => (f.cambio ? new Set(f.cambio.map((j) => E.U[j])) : undefined), [f]);
  const cambios = FOTOS.slice(0, k + 1).filter((q) => q.cambio).length;
  return (
    <Frame
      readout={
        <Readout
          label={`Reentrenamiento ${k} de ${fin} · peso de las grises C* = ${f.peso === 0 ? "0" : f.peso < 0.01 ? f.peso.toExponential(1).replace(".", ",") : fmt(f.peso, 2)}`}
          value={`acierta ${pct(acc(E, f.m))}`}
          sub={`${cambios} pares dados vuelta${f.cambio ? " · ¡intercambio!" : ""}`}
        />
      }
      controls={
        step >= 1 ? (
          <>
            <Btn solid onClick={() => setK((v) => Math.min(fin, v + 1))} disabled={k >= fin}>
              Un paso
            </Btn>
            <Btn
              onClick={() => {
                if (reduce) return setK(fin);
                if (k >= fin) setK(0);
                setOn(true);
              }}
              disabled={corriendo}
            >
              Reproducir
            </Btn>
            <Btn onClick={() => (setOn(false), setK(0))} disabled={k === 0}>
              Reiniciar
            </Btn>
          </>
        ) : undefined
      }
    >
      <Canvas label="Entrenamiento del SVM transductivo: etiquetas provisorias de las grises y la recta en cada reentrenamiento">
        {(w, h) => {
          const s = escalaIgual(w, h, XD, YD, MS);
          const par = f.cambio?.map((j) => E.pts[E.U[j]]);
          return (
            <>
              <Clip id="tsvm-ent-clip" s={s} />
              <rect x={s.L} y={s.T} width={w - s.L - s.R} height={h - s.T - s.B} fill="none" stroke="rgba(10,10,15,.1)" rx={6} />
              <Recta m={f.m} s={s} clip="tsvm-ent-clip" color={k === 0 ? "#0a0a0a" : VIOLETA} />
              <PuntosSemi pts={E.pts} s={s} lab={lab} semillas={E.setL} anillo={anillo} r={4} />
              <Layer on={!!par}>
                {par && <line x1={s.sx(par[0].x)} y1={s.sy(par[0].y)} x2={s.sx(par[1].x)} y2={s.sy(par[1].y)} stroke="#0a0a0a" strokeWidth={1.4} strokeDasharray="4 4" />}
              </Layer>
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}

/* ═══════════════════════ 5. El supuesto de baja densidad ═══════════════════════ */

const HUECOS = [0, 0.25, 0.5, 0.75, 1, 1.25];
const POR_HUECO = HUECOS.map((hu) => {
  const e = escenario(hu);
  const F = correr(e);
  return { e, svm: F[0].m, ts: F[F.length - 1].m };
});

export function EscenaDensidad() {
  const cerrado = POR_HUECO[0];
  return (
    <Scene
      id="tsvm-densidad"
      eyebrow="Laboratorio"
      title="La frontera tiene que pasar por donde no hay nadie"
      graphic={(step) => <DensidadGraphic step={step} />}
      steps={[
        <>
          <p>
            Todo lo anterior funcionó porque había un pasillo vacío entre las clases. La recta negra punteada es la SVM común
            y la violeta, la transductiva.
          </p>
          <p>
            Esa es la apuesta del método, el <Term k="baja-densidad">supuesto de baja densidad</Term>: la frontera entre clases
            pasa por una zona con pocos datos. Olivier Chapelle y Alexander Zien lo pusieron en el título de un trabajo de
            2005: separar por baja densidad.
          </p>
        </>,
        <>
          <p>
            <span className="ac-try">Probá: cerrá el pasillo</span>
            <br />
            Con el pasillo en 0,75 o más, el transductivo gana. Por debajo, las nubes se tocan y la zona más vacía ya no está
            entre las clases: el transductivo la encuentra igual, en otro lado, y corta mal.
          </p>
          <p>
            Sin pasillo, la SVM común acierta {pct(acc(cerrado.e, cerrado.svm))} y la transductiva{" "}
            {pct(acc(cerrado.e, cerrado.ts))}: peor que tirar una moneda.
          </p>
        </>,
        <>
          <p>
            Ahora las grises muestran su clase verdadera. Es el mismo <Term k="supuesto-de-cluster">supuesto de cluster</Term> del autoentrenamiento y la propagación,
            visto desde la frontera: si cada clase forma un grupo compacto, entre los grupos hay poca gente. Cuando eso no
            pasa, los datos sin etiqueta empujan la recta hacia el lugar equivocado con la misma convicción.
          </p>
        </>,
      ]}
    />
  );
}

function DensidadGraphic({ step }: { step: number }) {
  const [k, setK] = useStepOverride(step, step === 1 ? 0 : 4);
  const r = POR_HUECO[k];
  const lab = useMemo(() => {
    const l = new Int8Array(r.e.pts.length).fill(SIN);
    r.e.L.forEach((i) => (l[i] = r.e.pts[i].c));
    return l;
  }, [r]);
  return (
    <Frame
      readout={<Readout label={`Ancho del pasillo ${fmt(HUECOS[k], 2)}`} value={`común ${pct(acc(r.e, r.svm), 0)} · transd. ${pct(acc(r.e, r.ts), 0)}`} sub="acierto sobre las 156 grises" />}
      controls={step >= 1 ? <Range label="Pasillo" value={k} min={0} max={HUECOS.length - 1} step={1} onChange={setK} format={(v) => fmt(HUECOS[v], 2)} /> : undefined}
    >
      <Canvas label="Dos nubes con un pasillo de ancho variable y las rectas de la SVM común y la transductiva">
        {(w, h) => {
          const s = escalaIgual(w, h, XD, YD, MS);
          const verdad = r.e.pts.map((p) => p.c);
          return (
            <>
              <Clip id="tsvm-den-clip" s={s} />
              <rect x={s.L} y={s.T} width={w - s.L - s.R} height={h - s.T - s.B} fill="none" stroke="rgba(10,10,15,.1)" rx={6} />
              <Recta m={r.svm} s={s} clip="tsvm-den-clip" calle={false} punteada ancho={1.8} />
              <Recta m={r.ts} s={s} clip="tsvm-den-clip" color={VIOLETA} />
              <PuntosSemi pts={r.e.pts} s={s} lab={step >= 2 ? verdad : lab} semillas={r.e.setL} r={4} />
            </>
          );
        }}
      </Canvas>
    </Frame>
  );
}
