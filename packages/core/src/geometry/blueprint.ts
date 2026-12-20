import * as THREE from "three";

export function createBlueprintGridGeometry(
  width: number,
  height: number,
  step: number,
): THREE.BufferGeometry {
  const safeW = Math.max(40, width);
  const safeH = Math.max(20, height);
  const safeStep = Math.max(8, step);
  const halfW = safeW * 0.5;
  const halfH = safeH * 0.5;
  const vertices: number[] = [];

  for (let x = -halfW; x <= halfW + 0.01; x += safeStep) {
    vertices.push(x, -halfH, 0, x, halfH, 0);
  }
  for (let y = -halfH; y <= halfH + 0.01; y += safeStep) {
    vertices.push(-halfW, y, 0, halfW, y, 0);
  }

  const corners: Array<[number, number]> = [
    [-halfW, -halfH],
    [halfW, -halfH],
    [-halfW, halfH],
    [halfW, halfH],
  ];
  const tick = 8;
  for (const [cx, cy] of corners) {
    vertices.push(cx - tick, cy, 0, cx + tick, cy, 0);
    vertices.push(cx, cy - tick, 0, cx, cy + tick, 0);
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3));
  return geometry;
}
