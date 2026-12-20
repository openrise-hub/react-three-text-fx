import * as THREE from "three";

export function createCrystalSpireGeometry(radius: number, height: number): THREE.BufferGeometry {
  const r = Math.max(0.6, radius);
  const h = Math.max(2, height);
  const geometry = new THREE.ConeGeometry(r, h, 6, 1);
  geometry.translate(0, h * 0.5, 0);
  geometry.rotateX(Math.PI * 0.5);
  geometry.computeVertexNormals();
  return geometry;
}

export function computeCrystalGrowthScale(
  seed: number,
  elapsedTime: number,
  reducedMotion: boolean,
): number {
  if (reducedMotion) {
    return 1;
  }
  const wave = 0.5 + 0.5 * Math.sin(elapsedTime * 1.65 + seed * 6.28318);
  return 0.55 + wave * 0.85;
}
