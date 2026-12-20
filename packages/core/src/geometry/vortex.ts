import * as THREE from "three";
import { type TessellateOptions, tessellateGeometry } from "./tessellate";

function seededUnit(index: number): number {
  const raw = Math.sin(index * 19.193 + 83.471) * 43758.5453;
  return raw - Math.floor(raw);
}

export function buildVortexTextGeometry(
  sourceGeometry: THREE.BufferGeometry,
  options: TessellateOptions,
): THREE.BufferGeometry {
  const geometry = tessellateGeometry(sourceGeometry, options);
  const posAttr = geometry.getAttribute("position") as THREE.BufferAttribute;
  const vertexCount = posAttr.count;
  const triCount = Math.floor(vertexCount / 3);

  const centroids = new Float32Array(vertexCount * 3);
  const seeds = new Float32Array(vertexCount);

  for (let t = 0; t < triCount; t += 1) {
    const i0 = t * 3;
    const i1 = i0 + 1;
    const i2 = i0 + 2;
    const cx = (posAttr.getX(i0) + posAttr.getX(i1) + posAttr.getX(i2)) / 3;
    const cy = (posAttr.getY(i0) + posAttr.getY(i1) + posAttr.getY(i2)) / 3;
    const cz = (posAttr.getZ(i0) + posAttr.getZ(i1) + posAttr.getZ(i2)) / 3;
    const s = seededUnit(t + 1);

    for (const idx of [i0, i1, i2]) {
      centroids[idx * 3] = cx;
      centroids[idx * 3 + 1] = cy;
      centroids[idx * 3 + 2] = cz;
      seeds[idx] = s;
    }
  }

  geometry.setAttribute("aCentroid", new THREE.BufferAttribute(centroids, 3));
  geometry.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 1));
  geometry.computeVertexNormals();
  return geometry;
}
