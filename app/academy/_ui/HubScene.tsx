"use client";

import { useCallback } from "react";
import * as THREE from "three";
import Scene3D, { type SceneApi } from "./Scene3D";

/** Generador con semilla: las nubes son siempre las mismas. */
function rng(seed: number) {
  let s = seed >>> 0;
  const next = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
  const gauss = () => {
    let u = 0;
    let v = 0;
    while (!u) u = next();
    while (!v) v = next();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  };
  return { next, gauss };
}

/**
 * Hero 3D de Academy: cuatro nubes de puntos, una por paradigma, que respiran y giran.
 * Un centroide por nube (anillo) remite a K-Means; las líneas tenues unen cada punto con su centro.
 */
const CLUSTERS = [
  { c: new THREE.Vector3(-2.2, 0.6, -1.2), color: "#0891b2" },
  { c: new THREE.Vector3(2.0, 1.1, -0.8), color: "#f0521f" },
  { c: new THREE.Vector3(-0.8, -1.2, 1.9), color: "#7c3aed" },
  { c: new THREE.Vector3(1.6, -0.9, 1.6), color: "#059669" },
];

export default function HubScene() {
  const setup = useCallback(({ scene }: SceneApi) => {
    const r = rng(3);
    const group = new THREE.Group();
    scene.add(group);
    const pts: { mesh: THREE.Mesh; base: THREE.Vector3; phase: number }[] = [];
    const lineMat = new THREE.LineBasicMaterial({ color: 0x0a0a0f, transparent: true, opacity: 0.07 });

    CLUSTERS.forEach(({ c, color }) => {
      const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.35, metalness: 0.1 });
      const geo = new THREE.SphereGeometry(0.075, 12, 12);
      const linePts: THREE.Vector3[] = [];
      for (let i = 0; i < 70; i++) {
        const base = new THREE.Vector3(c.x + r.gauss() * 0.7, c.y + r.gauss() * 0.7, c.z + r.gauss() * 0.7);
        const mesh = new THREE.Mesh(geo, mat);
        mesh.position.copy(base);
        group.add(mesh);
        pts.push({ mesh, base, phase: r.next() * Math.PI * 2 });
        if (i % 3 === 0) linePts.push(c, base);
      }
      group.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(linePts), lineMat));
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(0.2, 0.018, 12, 48),
        new THREE.MeshBasicMaterial({ color: 0x0a0a0a, transparent: true, opacity: 0.45 }),
      );
      ring.position.copy(c);
      group.add(ring);
      (ring.userData as { spin: number }).spin = r.next() + 0.5;
    });

    return (t: number) => {
      pts.forEach((p) => {
        p.mesh.position.set(
          p.base.x + Math.sin(t * 0.8 + p.phase) * 0.06,
          p.base.y + Math.cos(t * 0.7 + p.phase) * 0.06,
          p.base.z,
        );
      });
      group.children.forEach((o) => {
        const spin = (o.userData as { spin?: number }).spin;
        if (spin) {
          o.rotation.x = t * spin;
          o.rotation.y = t * spin * 0.6;
        }
      });
    };
  }, []);

  return <Scene3D setup={setup} height={460} autoRotate cameraPos={[0, 1.5, 8.5]} ariaLabel="Cuatro nubes de puntos en 3D, una por cada tipo de aprendizaje" />;
}
