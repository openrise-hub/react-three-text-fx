import * as THREE from "three";

export type CausticFloorBounds = {
  width: number;
  depth: number;
  y: number;
};

export function computeCausticFloorBounds(
  geometries: THREE.BufferGeometry[],
  padding = 48,
): CausticFloorBounds {
  const safePadding = Number.isFinite(padding) && padding >= 0 ? padding : 48;
  const box = new THREE.Box3();
  const temp = new THREE.Box3();
  let hasBounds = false;

  for (const geometry of geometries) {
    geometry.computeBoundingBox();
    if (geometry.boundingBox) {
      temp.copy(geometry.boundingBox);
      if (!hasBounds) {
        box.copy(temp);
        hasBounds = true;
      } else {
        box.union(temp);
      }
    }
  }

  if (!hasBounds) {
    return {
      width: 320 + safePadding * 2,
      depth: 140 + safePadding * 2,
      y: -52,
    };
  }

  const size = new THREE.Vector3();
  box.getSize(size);
  return {
    width: Math.max(180, size.x + safePadding * 2),
    depth: Math.max(120, size.z + safePadding * 2.6),
    y: box.min.y - 26,
  };
}

export function sampleCausticPattern(x: number, y: number, time: number, scale: number): number {
  const safeScale = Number.isFinite(scale) && scale > 0 ? scale : 0.04;
  const t = Number.isFinite(time) ? time : 0;
  let px = (Number.isFinite(x) ? x : 0) * safeScale;
  let py = (Number.isFinite(y) ? y : 0) * safeScale;
  let intensity = 0;

  for (let i = 0; i < 3; i += 1) {
    const phase = t * (0.65 + i * 0.18);
    const nx = px + Math.sin(py * 1.7 + phase) * 0.65;
    const ny = py + Math.cos(px * 1.5 - phase * 0.9) * 0.65;
    const denom = Math.abs(Math.sin(nx) + Math.cos(ny)) + 0.18;
    intensity += Math.min(1.5, 0.22 / denom);
    px = nx * 1.25;
    py = ny * 1.25;
  }

  return Math.max(0, Math.min(1, intensity / 2.2));
}
