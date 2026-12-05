"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

export type SceneApi = {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  controls: OrbitControls;
};

/**
 * Lienzo 3D reutilizable para Academy.
 * `setup` arma la escena una vez y puede devolver una función `tick(t)` que corre en cada frame.
 * Arrastrar rota, la rueda hace zoom. Respeta prefers-reduced-motion (sin auto-rotación).
 * `deps` vuelve a ejecutar setup cuando cambian (por ejemplo, al cambiar un dataset).
 */
export default function Scene3D({
  setup,
  deps = [],
  height = 420,
  autoRotate = false,
  cameraPos = [6, 5, 7],
  className = "",
  ariaLabel,
}: {
  setup: (api: SceneApi) => ((t: number) => void) | void;
  deps?: unknown[];
  height?: number;
  autoRotate?: boolean;
  cameraPos?: [number, number, number];
  className?: string;
  ariaLabel: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const setupRef = useRef(setup);
  useEffect(() => {
    setupRef.current = setup;
  });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(el.clientWidth, height);
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, el.clientWidth / height, 0.1, 200);
    camera.position.set(...cameraPos);

    scene.add(new THREE.AmbientLight(0xffffff, 0.75));
    const dir = new THREE.DirectionalLight(0xffffff, 0.9);
    dir.position.set(5, 10, 6);
    scene.add(dir);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.autoRotate = autoRotate && !reduced;
    controls.autoRotateSpeed = 0.8;
    // No secuestrar el scroll de la página: zoom sólo con ctrl/cmd + rueda.
    controls.enableZoom = false;
    const onWheel = (e: WheelEvent) => {
      if (!(e.ctrlKey || e.metaKey)) return;
      e.preventDefault();
      const f = e.deltaY > 0 ? 1.08 : 0.92;
      camera.position.sub(controls.target).multiplyScalar(f).add(controls.target);
    };
    renderer.domElement.addEventListener("wheel", onWheel, { passive: false });

    const tick = setupRef.current({ scene, camera, controls });

    let raf = 0;
    const clock = new THREE.Clock();
    let visible = true;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(el);
    const loop = () => {
      raf = requestAnimationFrame(loop);
      if (!visible) return;
      controls.update();
      if (tick) tick(clock.getElapsedTime());
      renderer.render(scene, camera);
    };
    loop();

    const ro = new ResizeObserver(() => {
      const w = el.clientWidth;
      renderer.setSize(w, height);
      camera.aspect = w / height;
      camera.updateProjectionMatrix();
    });
    ro.observe(el);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      renderer.domElement.removeEventListener("wheel", onWheel);
      controls.dispose();
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose?.();
        const mat = m.material as THREE.Material | THREE.Material[] | undefined;
        if (Array.isArray(mat)) mat.forEach((x) => x.dispose());
        else mat?.dispose?.();
      });
      renderer.dispose();
      el.removeChild(renderer.domElement);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [height, autoRotate, ...deps]);

  return (
    <div
      ref={ref}
      role="img"
      aria-label={ariaLabel}
      className={`w-full cursor-grab active:cursor-grabbing touch-none ${className}`}
      style={{ height }}
    />
  );
}
