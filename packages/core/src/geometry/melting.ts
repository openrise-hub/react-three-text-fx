import * as THREE from "three";
import { type TessellateOptions, tessellateGeometry } from "./tessellate";

export type MeltingGeometryResult = {
  geometry: THREE.BufferGeometry;
  minY: number;
  maxY: number;
};

function seededUnit(value: number): number {
  const raw = Math.sin(value * 12.9898 + 78.233) * 43758.5453;
  return raw - Math.floor(raw);
}

export function createMeltingTextGeometry(
  sourceGeometry: THREE.BufferGeometry,
  options: TessellateOptions,
): MeltingGeometryResult {
  const geometry = tessellateGeometry(sourceGeometry, options);
  const posAttr = geometry.getAttribute("position") as THREE.BufferAttribute;
  const vertexCount = posAttr.count;

  let minY = Number.POSITIVE_INFINITY;
  let maxY = Number.NEGATIVE_INFINITY;

  for (let i = 0; i < vertexCount; i += 1) {
    const y = posAttr.getY(i);
    if (y < minY) {
      minY = y;
    }
    if (y > maxY) {
      maxY = y;
    }
  }

  if (!Number.isFinite(minY) || !Number.isFinite(maxY)) {
    minY = -1;
    maxY = 1;
  }

  const span = Math.max(0.001, maxY - minY);
  const heights = new Float32Array(vertexCount);
  const seeds = new Float32Array(vertexCount);

  for (let i = 0; i < vertexCount; i += 1) {
    const x = posAttr.getX(i);
    const y = posAttr.getY(i);
    const normY = (y - minY) / span;
    heights[i] = Math.max(0, Math.min(1, normY));
    seeds[i] = seededUnit(x * 0.37 + 1.13);
  }

  geometry.setAttribute("aHeight", new THREE.BufferAttribute(heights, 1));
  geometry.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 1));
  geometry.computeVertexNormals();

  return { geometry, minY, maxY };
}
