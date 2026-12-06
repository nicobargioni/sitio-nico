"use client";

import { useState } from "react";
import { Btn, CORAL, CYAN, Canvas, Frame, INK, MR, Range, Readout, Scene, Term, fmt, useStepReset } from "@/app/academy/_kit";
import { Sel, pct } from "./comun";
import { G_CATEGORIAS, G_CONJUNTOS, G_ITEMS, G_N } from "./datos-groceries";
import { G_CON_REGLAS, G_REGLAS, gNombre, type ReglaG } from "./math";

/* ═══════════════════════ 7. Caso real: Groceries ═══════════════════════ */

const IX = Object.fromEntries(G_ITEMS.map(([en], i) => [en, i])) as Record<string, number>;
const OPCIONES = [...G_CON_REGLAS].sort((a, b) => gNombre(a).localeCompare(gNombre(b), "es")).map((v) => ({ v, t: gNombre(v) }));
const N_PARES = G_CONJUNTOS.filter(([ix]) => ix.length === 2).length;
const N_TRIOS = G_CONJUNTOS.filter(([ix]) => ix.length === 3).length;
const MEJOR = [...G_REGLAS].sort((a, b) => b.lift - a.lift)[0];
const TOP_LECHE = G_CON_REGLAS.filter((i) => {
  const r = G_REGLAS.filter((x) => x.a.length === 1 && x.a[0] === i).sort((x, y) => y.confianza - x.confianza)[0];
  return r.b.length === 1 && r.b[0] === IX["whole milk"];
}).length;
const TOP_ITEMS = G_CONJUNTOS.filter(([ix]) => ix.length === 1).slice(0, 10);
const nombres = (ix: number[]) => ix.map(gNombre).join(" + ");

export function EscenaGroceries() {
  return (
    <Scene
      id="groceries"
      eyebrow="Caso real · 2006"
      title="Un mes de tickets de un supermercado de verdad"
      steps={[
        <>
          <p>
            Basta de datos ilustrativos. <strong>Groceries</strong> es un dataset público: {fmt(G_N, 0)} tickets reales
            de un mes de un supermercado, con los productos agrupados en {G_CATEGORIAS} categorías. Lo publicaron Michael
            Hahsler, Kurt Hornik y Thomas Reutterer en 2006 dentro de arules, el paquete de R para reglas de asociación.
          </p>
          <p>
            Cada ticket tiene en promedio 4,4 productos de 169: la tabla de tickets por productos es una{" "}
            <Term k="matriz-dispersa">matriz dispersa</Term>. Las barras muestran los diez más vendidos. La leche entera
            está en uno de cada cuatro tickets.
          </p>
        </>,
        <>
          <p>
            Corrí <Term k="apriori">Apriori</Term> sobre esos tickets con soporte mínimo de 1 %. Ahora podés armar el clásico «quien compró esto
            también compró» de un <Term k="sistema-de-recomendacion">sistema de recomendación</Term>.
          </p>
          <p>
            <span className="ac-try">Probá: elegí un producto</span>
            <br />
            Cada barra es una regla que arranca en ese producto, ordenada por <Term k="lift">lift</Term>. El largo es la confianza. Quien
            compra carne vacuna lleva raíces (zanahoria, papa) con lift 3,0: tiene sentido para un guiso.
          </p>
        </>,
        <>
          <p>
            Ahora ordená por confianza, como haría alguien apurado. Para {TOP_LECHE} de los {G_CON_REGLAS.length}{" "}
            productos con reglas, la primera recomendación es la misma: leche entera.
          </p>
          <p>
            Mirá la cerveza en botella: {"{cerveza en botella} → {leche entera}"} tiene confianza 25 % y lift 0,99.
            Recomienda leche porque la leche está en todos lados, igual que tu bolsa del almacén. La barra coral marca
            las reglas con lift menor a 1.
          </p>
          <p>
            <span className="ac-try">Probá: cambiá entre confianza y lift</span>
          </p>
        </>,
        <>
          <p>
            El resultado completo: {G_ITEMS.length} productos frecuentes, {N_PARES} pares, {N_TRIOS} tríos y ningún
            conjunto de cuatro. De ahí salen {G_REGLAS.length} reglas. La de lift más alto es{" "}
            {`{${nombres(MEJOR.a)}} → {${nombres(MEJOR.b)}}`}, con {fmt(MEJOR.lift, 2)}.
          </p>
          <p>
            Para una <Term k="venta-cruzada">venta cruzada</Term> te sirven las de lift alto y confianza razonable a la
            vez.
          </p>
          <p>
            <span className="ac-try">Probá: subí la confianza mínima</span>
          </p>
        </>,
      ]}
      graphic={(st) => <GroceriesGraphic step={st} />}
    />
  );
}

function GroceriesGraphic({ step }: { step: number }) {
  const [x, setX] = useState(IX.beef);
  const [porLift, setPorLift] = useState(true);
  const [minConf, setMinConf] = useState(0);
  useStepReset(step, (s) => {
    setX(s === 2 ? IX["bottled beer"] : s === 3 ? IX.curd : IX.beef);
    setPorLift(s !== 2);
    setMinConf(0);
  });
  const rs = G_REGLAS.filter((r) => r.a.length === 1 && r.a[0] === x && r.confianza >= minConf - 1e-9).sort((a, b) =>
    porLift ? b.lift - a.lift : b.confianza - a.confianza,
  );
  const nx = G_CONJUNTOS.find(([ix]) => ix.length === 1 && ix[0] === x)?.[1] ?? 0;

  return (
    <Frame
      readout={
        step === 0 ? (
          <Readout label="Groceries (arules, R)" value={`${fmt(G_N, 0)} tickets`} sub={`${G_CATEGORIAS} categorías · un mes`} />
        ) : (
          <Readout
            label={`Quien compró ${gNombre(x)} también compró`}
            value={rs.length ? `lift ${fmt(rs[0].lift, 2)}` : "—"}
            sub={rs.length ? `${nombres(rs[0].b)} · ${nx} tickets con ${gNombre(x)}` : "ninguna regla con esa confianza"}
          />
        )
      }
      controls={
        step >= 1 ? (
          <>
            <Sel label="Compró" value={x} options={OPCIONES} onChange={setX} />
            <Btn active={porLift} onClick={() => setPorLift(true)}>
              por lift
            </Btn>
            <Btn active={!porLift} onClick={() => setPorLift(false)}>
              por confianza
            </Btn>
            {step >= 3 && <Range label="Confianza mín." value={minConf} min={0} max={0.5} step={0.05} onChange={setMinConf} format={(v) => pct(v)} />}
          </>
        ) : undefined
      }
    >
      <Canvas label="Barras: productos más vendidos o reglas que arrancan en el producto elegido">
        {(w, h) => (step === 0 ? <TopProductos w={w} h={h} /> : <BarrasReglas w={w} h={h} rs={rs} />)}
      </Canvas>
    </Frame>
  );
}

function TopProductos({ w, h }: { w: number; h: number }) {
  const top = MR.T;
  const L = Math.min(150, w * 0.38);
  const R = 52;
  const rowH = (h - top - 12) / TOP_ITEMS.length;
  const max = TOP_ITEMS[0][1] / G_N;
  const sx = (v: number) => L + (v / max) * (w - L - R);
  return (
    <g>
      {TOP_ITEMS.map(([ix, n], i) => {
        const y = top + rowH * (i + 0.5);
        const v = n / G_N;
        return (
          <g key={ix[0]}>
            <text x={L - 8} y={y + 4} textAnchor="end" fontSize={12} fill={INK}>
              {gNombre(ix[0]).replace(" (zanahoria, papa)", "")}
            </text>
            <rect x={L} y={y - rowH * 0.32} width={sx(v) - L} height={rowH * 0.64} rx={3} fill={CYAN} opacity={0.85} />
            <text x={sx(v) + 5} y={y + 4} fontSize={12} fill="var(--muted)">
              {pct(v, 1)}
            </text>
          </g>
        );
      })}
    </g>
  );
}

function BarrasReglas({ w, h, rs }: { w: number; h: number; rs: ReglaG[] }) {
  const top = MR.T + 16; // la lectura flotante de esta escena tiene tres renglones
  const rowH = 38;
  const n = Math.max(1, Math.min(rs.length, Math.floor((h - top - 6) / rowH)));
  const L = 12;
  const R = 12;
  const track = Math.max(60, w - L - R - 122);
  const sx = (v: number) => L + v * track;
  return (
    <g>
      {rs.slice(0, n).map((r, i) => {
        const y = top + rowH * i;
        const bajo = r.lift < 1;
        return (
          <g key={nombres(r.b)}>
            <text x={L} y={y + 13} fontSize={12.5} fill={INK}>
              {nombres(r.b)}
            </text>
            <rect x={L} y={y + 19} width={track} height={11} rx={3} fill="rgba(10,10,15,.05)" />
            <rect x={L} y={y + 19} width={Math.max(2, sx(r.confianza) - L)} height={11} rx={3} fill={bajo ? CORAL : CYAN} opacity={0.88} />
            <text x={L + track + 8} y={y + 29} fontSize={12} fill="var(--muted)">
              {`${pct(r.confianza)} · lift ${fmt(r.lift, 2)}`}
            </text>
          </g>
        );
      })}
    </g>
  );
}
