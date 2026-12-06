/**
 * Estilos del formato de lección con scroll. Se inyectan una vez por lección desde <LeccionRaiz>.
 * Prefijo de clases: `ac-` (Academy). Raíz: `.ac`.
 *
 * Layout por ancho:
 * - Desktop y tablet horizontal (≥1024px): dos columnas, texto a la izquierda y gráfico sticky a la derecha.
 * - Tablet vertical (640–1023px): gráfico sticky arriba (54% del alto) y texto abajo en una columna de ~60ch centrada.
 * - Celular (<640px): gráfico sticky arriba (48% del alto, mínimo 300px) y tarjetas de texto a todo el ancho.
 * Si cambiás el corte de 1024, cambiá también `MOBILE_MAX` en Scene.tsx.
 */
export const CSS = `
.ac{--hdr:65px}
.ac-head{max-width:46rem;margin:0 0 1.5rem}
.ac-head h2{font-family:var(--font-space-grotesk),var(--font-geist-sans),sans-serif;font-weight:700;font-size:clamp(1.9rem,4vw,2.6rem);line-height:1.1;letter-spacing:-.01em;margin:.5rem 0 0;color:var(--fg)}
.ac-scene{display:grid;grid-template-columns:minmax(260px,340px) minmax(0,1fr);gap:48px;position:relative}
.ac-steps{grid-column:1;grid-row:1;padding:6vh 0 28vh;position:relative;z-index:1;min-width:0}
.ac-step{min-height:78vh;display:flex;align-items:center}
.ac-step:first-child{min-height:60vh}
.ac-card{min-width:0;flex:1 1 auto;opacity:.32;transition:opacity .4s ease;font-size:17px;line-height:1.62;color:rgba(10,10,10,.86)}
.ac-step.on .ac-card{opacity:1}
.ac-card p{margin:0 0 .75em}
.ac-card p:last-child{margin-bottom:0}
.ac-card strong{color:var(--fg)}
.ac-n{font:600 12px/1 var(--font-geist-mono),monospace;color:var(--cyan);letter-spacing:.06em;margin-bottom:.7rem;display:block}
.ac-card h3{font-family:var(--font-space-grotesk),sans-serif;font-weight:700;font-size:1.35rem;line-height:1.2;margin:0 0 .5em;color:var(--fg)}
.ac-eq{max-width:100%;font:500 15px/1.5 var(--font-geist-mono),monospace;background:var(--surface);border:1px solid var(--border);border-radius:8px;padding:9px 12px;margin:.25em 0 .85em;overflow-x:auto;white-space:nowrap;color:var(--fg)}
.ac-try{display:inline-block;font:600 12.5px/1.35 var(--font-geist-mono),monospace;color:var(--fg);background:#fff;border:1px dashed var(--cyan);border-radius:6px;padding:4px 8px;margin:.1em 0 .4em}
.ac-c{color:var(--cyan);font-weight:600}
.ac-k{color:var(--coral);font-weight:600}
.ac-year{display:inline-block;font:700 13px/1 var(--font-geist-mono),monospace;color:#fff;background:var(--fg);border-radius:6px;padding:5px 8px;margin-bottom:.6rem}
.ac-graphic{grid-column:2;grid-row:1;position:sticky;top:calc(var(--hdr) + 16px);height:calc(100vh - var(--hdr) - 32px);height:calc(100svh - var(--hdr) - 32px);align-self:start;z-index:2}
.ac-frame{height:100%;display:flex;flex-direction:column;background:var(--surface);border:1px solid var(--border);border-radius:16px;overflow:hidden}
.ac-stage{position:relative;flex:1;min-height:0;overflow:hidden}
.ac-stage svg{display:block;position:absolute;inset:0;touch-action:pan-y;user-select:none;-webkit-user-select:none}
.ac-ax text{font:500 12px var(--font-geist-mono),monospace;fill:var(--muted)}
.ac-axl{font:500 12.5px var(--font-geist-sans),sans-serif;fill:var(--muted)}
.ac-layer{transition:opacity .55s ease}
.ac-readout{position:absolute;left:12px;top:12px;background:rgba(255,255,255,.94);border:1px solid var(--border);border-radius:10px;padding:7px 11px;pointer-events:none;max-width:calc(100% - 24px);z-index:3}
.ac-readout .l{font:500 12px/1.3 var(--font-geist-sans),sans-serif;color:var(--muted)}
.ac-readout .v{font:600 22px/1.15 var(--font-geist-mono),monospace;color:var(--fg);font-variant-numeric:tabular-nums}
.ac-readout .s{font:400 12px/1.3 var(--font-geist-sans),sans-serif;color:var(--muted);margin-top:2px}
.ac-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:8px 10px;padding:10px 12px;border-top:1px solid var(--border);background:#fff;min-height:52px}
.ac-btn{font:600 13px/1 var(--font-geist-sans),sans-serif;padding:9px 12px;border-radius:999px;border:1px solid var(--border-strong);background:#fff;color:var(--fg);cursor:pointer;white-space:nowrap}
.ac-btn:hover{background:var(--surface)}
.ac-btn[aria-pressed=true],.ac-btn.solid{background:var(--fg);color:#fff;border-color:var(--fg)}
.ac-btn:disabled{opacity:.4;cursor:default}
.ac-btn:focus-visible,.ac-range:focus-visible,.ac-h:focus-visible{outline:2px solid var(--cyan);outline-offset:2px}
.ac-sl{display:flex;align-items:center;gap:8px;font:500 12.5px var(--font-geist-sans),sans-serif;color:var(--muted);flex:1 1 160px;min-width:0}
.ac-sl b{font:600 12.5px var(--font-geist-mono),monospace;color:var(--fg);min-width:4.5ch;text-align:right;font-variant-numeric:tabular-nums}
.ac-range{flex:1;min-width:60px;accent-color:var(--cyan)}
.ac-note{font:500 12.5px/1.35 var(--font-geist-sans),sans-serif;color:var(--muted)}
.ac-ok{display:inline-flex;align-items:center;gap:6px;font:600 12.5px var(--font-geist-mono),monospace;color:#047857;background:#ecfdf5;border:1px solid #a7f3d0;border-radius:999px;padding:5px 10px}
.ac-goal{display:inline-flex;align-items:center;gap:6px;font:600 12.5px var(--font-geist-mono),monospace;color:var(--coral);background:#fff7f3;border:1px dashed var(--coral);border-radius:999px;padding:5px 10px}
.ac-h{cursor:grab;touch-action:none;outline:none}
.ac-h:active{cursor:grabbing}
.ac-pulse{transform-box:fill-box;transform-origin:center;animation:acPulse 1.6s ease-out infinite}
@keyframes acPulse{0%{transform:scale(.6);opacity:.85}100%{transform:scale(1.9);opacity:0}}
.ac-3d{position:absolute;inset:0;touch-action:pan-y}
.ac-3d canvas{display:block;width:100%;height:100%}
.ac-lb{position:absolute;left:0;top:0;white-space:nowrap;font:500 12px var(--font-geist-mono),monospace;color:var(--muted);pointer-events:none;text-shadow:0 0 4px #fff,0 0 2px #fff;will-change:transform}
.ac-lb.strong{font:700 12.5px var(--font-geist-sans),sans-serif;color:var(--fg)}

/* Glosario */
.ac-term{all:unset;display:inline;cursor:help;color:inherit;font:inherit;text-decoration:underline dotted;text-decoration-color:var(--cyan);text-decoration-thickness:1.5px;text-underline-offset:3px;border-radius:3px;-webkit-tap-highlight-color:transparent}
.ac-term:hover,.ac-term[aria-expanded=true]{background:rgba(8,145,178,.1);text-decoration-style:solid}
.ac-term:focus-visible{outline:2px solid var(--cyan);outline-offset:2px}
.ac-tip{position:fixed;z-index:1000;left:0;top:0;width:min(320px,calc(100vw - 24px));background:#0b1117;color:#e6edf3;border-radius:12px;padding:12px 14px;box-shadow:0 12px 32px rgba(0,0,0,.28);font:400 14px/1.5 var(--font-geist-sans),sans-serif;text-align:left;animation:acTip .14s ease-out}
.ac-tip .t{display:block;font:700 14.5px/1.25 var(--font-space-grotesk),var(--font-geist-sans),sans-serif;color:#fff;margin-bottom:3px}
.ac-tip .sg{display:block;font:500 11.5px/1.35 var(--font-geist-mono),monospace;color:#7dd3e6;margin-bottom:6px}
.ac-tip .d{display:block}
.ac-tip .ej{display:block;margin-top:7px;padding-top:7px;border-top:1px solid rgba(255,255,255,.12);color:#b8c4d0;font-size:13px}
.ac-tip .mas{display:inline-block;margin-top:9px;font:600 13px/1.3 var(--font-geist-sans),sans-serif;color:#7dd3e6;text-decoration:none;padding:4px 0}
.ac-tip .mas:hover,.ac-tip .mas:focus-visible{text-decoration:underline;color:#a5e4f2}
.ac-tip .ar{position:absolute;width:12px;height:12px;background:#0b1117;transform:rotate(45deg)}
.ac-tip[data-side=bottom] .ar{top:-5px}
.ac-tip[data-side=top] .ar{bottom:-5px}
@keyframes acTip{from{opacity:0;transform:translateY(2px)}to{opacity:1;transform:none}}

@media (max-width:1023px){
  .ac-scene{display:block}
  .ac-graphic{top:var(--hdr);height:48vh;height:48svh;min-height:300px;margin:0 -24px;padding:8px 16px;background:var(--bg)}
  .ac-scene.tall .ac-graphic{height:58vh;height:58svh}
  .ac-frame{border-radius:12px}
  .ac-steps{padding:2vh 0 30vh}
  .ac-step,.ac-step:first-child{min-height:62vh;align-items:flex-start;padding-top:5vh}
  .ac-card{opacity:1;background:#fff;border:1px solid var(--border);border-radius:12px;padding:14px 16px;box-shadow:0 6px 18px rgba(0,0,0,.06);font-size:16px}
  .ac-step:not(.on) .ac-card{opacity:.75}
  .ac-readout{left:8px;top:8px;padding:5px 8px}
  .ac-readout .v{font-size:17px}
  .ac-readout .l,.ac-readout .s{font-size:11px}
  .ac-ctl{padding:7px 8px;gap:6px 8px;min-height:0}
  .ac-btn{padding:7px 10px;font-size:12px}
  .ac-sl{flex-basis:130px;font-size:11.5px}
  .ac-note,.ac-ok,.ac-goal{font-size:11.5px}
}
@media (min-width:640px) and (max-width:1023px){
  .ac-graphic{height:54vh;height:54svh;margin:0 -24px;padding:10px 24px}
  .ac-scene.tall .ac-graphic{height:60vh;height:60svh}
  .ac-steps{max-width:60ch;margin:0 auto}
  .ac-card{font-size:17px;padding:18px 20px}
  .ac-readout{left:12px;top:12px;padding:7px 11px}
  .ac-readout .v{font-size:20px}
  .ac-readout .l,.ac-readout .s{font-size:12px}
  .ac-ctl{padding:9px 12px;gap:8px 10px}
  .ac-btn{padding:9px 12px;font-size:13px}
  .ac-sl{flex-basis:160px;font-size:12.5px}
  .ac-note,.ac-ok,.ac-goal{font-size:12.5px}
}
@media (prefers-reduced-motion: reduce){
  .ac *,.ac *::before,.ac *::after,.ac-tip{transition:none !important;animation:none !important}
}
`;
