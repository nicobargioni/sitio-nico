"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

/*
 * Lienzo 3D con three. Importalo directo desde "@/app/academy/_kit/ThreeView" (no está en el índice del kit
 * para que las lecciones sin 3D no carguen three).
 * Criterio táctil (celular y tablet): el dedo sigue scrolleando la página; el giro se hace con un deslizador
 * (`azimuth` + `onAzimuth`). Con mouse, además, se arrastra.
 */

export type Label3D = { text: string; pos: [number, number, number]; strong?: boolean };
export type ThreeApi = { scene: THREE.Scene; camera: THREE.PerspectiveCamera };

/**
 * Escena 3D que llena el escenario. La cámara orbita alrededor del origen:
 * `azimuth` (grados) la controla un deslizador; con mouse también se arrastra.
 * En pantallas táctiles el dedo sigue scrolleando la página (no se captura el gesto).
 * `setup` arma la escena una sola vez y puede devolver un `tick` por cuadro.
 */
export function ThreeView({
  setup,
  label,
  labels = [],
  azimuth,
  onAzimuth,
  elevation = 32,
  radius = 13,
  target = [0, 1, 0],
}: {
  setup: (api: ThreeApi) => ((t: number) => void) | void;
  label: string;
  labels?: Label3D[];
  azimuth: number;
  onAzimuth?: (deg: number) => void;
  elevation?: number;
  radius?: number;
  target?: [number, number, number];
}) {
  const ref = useRef<HTMLDivElement>(null);
  const lbRefs = useRef<(HTMLDivElement | null)[]>([]);
  const labelsRef = useRef(labels);
  const az = useRef(azimuth);
  const onAzRef = useRef(onAzimuth);
  const setupRef = useRef(setup);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    labelsRef.current = labels;
    az.current = azimuth;
    onAzRef.current = onAzimuth;
    setupRef.current = setup;
  });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      requestAnimationFrame(() => setFailed(true));
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    el.prepend(renderer.domElement);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 200);
    scene.add(new THREE.AmbientLight(0xffffff, 0.8));
    const dir = new THREE.DirectionalLight(0xffffff, 0.85);
    dir.position.set(5, 10, 6);
    scene.add(dir);
    const tick = setupRef.current({ scene, camera });
    const tgt = new THREE.Vector3(...target);

    let w = 1;
    let h = 1;
    const resize = () => {
      w = Math.max(1, el.clientWidth);
      h = Math.max(1, el.clientHeight);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      // En pantallas angostas se aleja la cámara para que entre todo.
      camera.fov = w / h < 0.9 ? 52 : 42;
      camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(el);

    // Arrastre con mouse para girar.
    let dragX: number | null = null;
    const down = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      dragX = e.clientX;
      renderer.domElement.setPointerCapture(e.pointerId);
    };
    const move = (e: PointerEvent) => {
      if (dragX === null) return;
      const dx = e.clientX - dragX;
      dragX = e.clientX;
      az.current = (((az.current - dx * 0.4) % 360) + 360) % 360;
      onAzRef.current?.(Math.round(az.current));
    };
    const up = () => (dragX = null);
    renderer.domElement.addEventListener("pointerdown", down);
    renderer.domElement.addEventListener("pointermove", move);
    renderer.domElement.addEventListener("pointerup", up);
    renderer.domElement.style.cursor = "grab";

    let visible = true;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(el);
    const clock = new THREE.Clock();
    const v = new THREE.Vector3();
    let raf = 0;
    const loop = () => {
      raf = requestAnimationFrame(loop);
      if (!visible) return;
      const a = (az.current * Math.PI) / 180;
      const e = (elevation * Math.PI) / 180;
      const rr = radius * (w / h < 0.9 ? 1.12 : 1);
      camera.position.set(tgt.x + rr * Math.cos(e) * Math.sin(a), tgt.y + rr * Math.sin(e), tgt.z + rr * Math.cos(e) * Math.cos(a));
      camera.lookAt(tgt);
      if (tick) tick(clock.getElapsedTime());
      renderer.render(scene, camera);
      labelsRef.current.forEach((lb, i) => {
        const d = lbRefs.current[i];
        if (!d) return;
        v.set(...lb.pos).project(camera);
        const x = ((v.x + 1) / 2) * w;
        const y = ((1 - v.y) / 2) * h;
        d.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`;
        d.style.visibility = v.z < 1 ? "visible" : "hidden";
      });
    };
    loop();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      renderer.domElement.removeEventListener("pointerdown", down);
      renderer.domElement.removeEventListener("pointermove", move);
      renderer.domElement.removeEventListener("pointerup", up);
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose?.();
        const mat = m.material as THREE.Material | THREE.Material[] | undefined;
        if (Array.isArray(mat)) mat.forEach((x) => x.dispose());
        else mat?.dispose?.();
      });
      renderer.dispose();
      renderer.domElement.remove();
    };
    // La escena se arma una sola vez; los cambios llegan por refs dentro de `tick`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div ref={ref} className="ac-3d" role="img" aria-label={label}>
      {failed && <p className="ac-note" style={{ padding: 16 }}>Tu navegador no pudo abrir el gráfico 3D (WebGL).</p>}
      {labels.map((lb, i) => (
        <div
          key={i}
          ref={(d) => {
            lbRefs.current[i] = d;
          }}
          className={`ac-lb${lb.strong ? " strong" : ""}`}
        >
          {lb.text}
        </div>
      ))}
    </div>
  );
}
