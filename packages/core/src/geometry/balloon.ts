import * as THREE from "three";
import { type TessellateOptions, tessellateGeometry } from "./tessellate";

function positionKey(x: number, y: number, z: number): string {
  return `${x.toFixed(2)}:${y.toFixed(2)}:${z.toFixed(2)}`;
}

export function buildBalloonTextGeometry(
  sourceGeometry: THREE.BufferGeometry,
  options: TessellateOptions,
): THREE.BufferGeometry {
  const geometry = tessellateGeometry(sourceGeometry, options);
  geometry.computeVertexNormals();

  const posAttr = geometry.getAttribute("position") as THREE.BufferAttribute;
  const normalAttr = geometry.getAttribute("normal") as THREE.BufferAttribute;
  const vertexCount = posAttr.count;

  const accumNormals = new Map<string, [number, number, number]>();
  let maxHalfZ = 0.001;

  for (let i = 0; i < vertexCount; i += 1) {
    const x = posAttr.getX(i);
    const y = posAttr.getY(i);
    const z = posAttr.getZ(i);
    maxHalfZ = Math.max(maxHalfZ, Math.abs(z));

    const key = positionKey(x, y, z);
    const entry = accumNormals.get(key);
    const nx = normalAttr.getX(i);
    const ny = normalAttr.getY(i);
    const nz = normalAttr.getZ(i);
    if (entry) {
      entry[0] += nx;
      entry[1] += ny;
      entry[2] += nz;
    } else {
      accumNormals.set(key, [nx, ny, nz]);
    }
  }

  for (const entry of accumNormals.values()) {
    const len = Math.hypot(entry[0], entry[1], entry[2]);
    if (len > 1e-6) {
      entry[0] /= len;
      entry[1] /= len;
      entry[2] /= len;
    } else {
      entry[0] = 0;
      entry[1] = 0;
      entry[2] = 1;
    }
  }

  const smoothNormals = new Float32Array(vertexCount * 3);
  const seamFactors = new Float32Array(vertexCount);

  for (let i = 0; i < vertexCount; i += 1) {
    const x = posAttr.getX(i);
    const y = posAttr.getY(i);
    const z = posAttr.getZ(i);
    const smooth = accumNormals.get(positionKey(x, y, z)) ?? [0, 0, 1];
    smoothNormals[i * 3] = smooth[0];
    smoothNormals[i * 3 + 1] = smooth[1];
    smoothNormals[i * 3 + 2] = smooth[2];
    seamFactors[i] = Math.max(0, Math.min(1, 1 - Math.abs(z) / maxHalfZ));
  }

  geometry.setAttribute("aSmoothNormal", new THREE.BufferAttribute(smoothNormals, 3));
  geometry.setAttribute("aSeamFactor", new THREE.BufferAttribute(seamFactors, 1));
  return geometry;
}
