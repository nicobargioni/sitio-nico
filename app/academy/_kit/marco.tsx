"use client";

/** Marco del gráfico (escenario + controles), lectura flotante, botones y deslizadores. */

import type { ReactNode } from "react";
import { fmt } from "./util";

export function Frame({ children, readout, controls }: { children: ReactNode; readout?: ReactNode; controls?: ReactNode }) {
  return (
    <div className="ac-frame">
      <div className="ac-stage">
        {children}
        {readout}
      </div>
      {controls && <div className="ac-ctl">{controls}</div>}
    </div>
  );
}

export function Readout({ label, value, sub, show = true }: { label: ReactNode; value: ReactNode; sub?: ReactNode; show?: boolean }) {
  if (!show) return null;
  return (
    <div className="ac-readout" aria-live="polite">
      <div className="l">{label}</div>
      <div className="v">{value}</div>
      {sub && <div className="s">{sub}</div>}
    </div>
  );
}

export function Btn({ children, onClick, active, solid, disabled }: { children: ReactNode; onClick: () => void; active?: boolean; solid?: boolean; disabled?: boolean }) {
  return (
    <button type="button" className={`ac-btn${solid ? " solid" : ""}`} aria-pressed={active} onClick={onClick} disabled={disabled}>
      {children}
    </button>
  );
}

export function Range({
  label,
  value,
  min,
  max,
  step,
  onChange,
  format = (v) => fmt(v),
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
  format?: (v: number) => string;
}) {
  return (
    <label className="ac-sl">
      <span>{label}</span>
      <input className="ac-range" type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(+e.target.value)} />
      <b>{format(value)}</b>
    </label>
  );
}
