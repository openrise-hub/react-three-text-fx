import * as THREE from "three";
import { tessellateGeometry } from "./tessellate";

export type FerrofluidGeometryOptions = {
  maxEdgeLength?: number;
  maxIterations?: number;
  maxTriangles?: number;
};

export function computeWeldedSmoothNormals(geometry: THREE.BufferGeometry): THREE.BufferGeometry {
  const posAttr = geometry.getAttribute("position") as THREE.BufferAttribute | undefined;
  if (!posAttr || posAttr.count === 0) {
    return geometry;
  }

  geometry.computeVertexNormals();
  const normalAttr = geometry.getAttribute("normal") as THREE.BufferAttribute;
  const buckets = new Map<string, [number, number, number]>();

  const makeKey = (x: number, y: number, z: number): string =>
    `${Math.round(x * 100)},${Math.round(y * 100)},${Math.round(z * 100)}`;

  for (let i = 0; i < posAttr.count; i += 1) {
    const key = makeKey(posAttr.getX(i), posAttr.getY(i), posAttr.getZ(i));
    const acc = buckets.get(key);
    const nx = normalAttr.getX(i);
    const ny = normalAttr.getY(i);
    const nz = normalAttr.getZ(i);
    if (acc) {
      acc[0] += nx;
      acc[1] += ny;
      acc[2] += nz;
    } else {
      buckets.set(key, [nx, ny, nz]);
    }
  }

  const smoothNormals = new Float32Array(posAttr.count * 3);
  for (let i = 0; i < posAttr.count; i += 1) {
    const key = makeKey(posAttr.getX(i), posAttr.getY(i), posAttr.getZ(i));
    const acc = buckets.get(key) ?? [0, 0, 1];
    const lenSq = acc[0] * acc[0] + acc[1] * acc[1] + acc[2] * acc[2];
    const invLen = lenSq > 1e-8 ? 1 / Math.sqrt(lenSq) : 1;
    const o = i * 3;
    smoothNormals[o] = lenSq > 1e-8 ? acc[0] * invLen : 0;
    smoothNormals[o + 1] = lenSq > 1e-8 ? acc[1] * invLen : 0;
    smoothNormals[o + 2] = lenSq > 1e-8 ? acc[2] * invLen : 1;
  }

  geometry.setAttribute("aSmoothNormal", new THREE.BufferAttribute(smoothNormals, 3));
  return geometry;
}

export function prepareFerrofluidGeometry(
  sourceGeometry: THREE.BufferGeometry,
  options: FerrofluidGeometryOptions = {},
): THREE.BufferGeometry {
  const maxEdgeLength = Number.isFinite(options.maxEdgeLength)
    ? Math.max(4, options.maxEdgeLength as number)
    : 12;
  const maxIterations = Number.isFinite(options.maxIterations)
    ? Math.max(0, Math.min(4, Math.floor(options.maxIterations as number)))
    : 3;
  const maxTriangles = Number.isFinite(options.maxTriangles)
    ? Math.max(500, Math.floor(options.maxTriangles as number))
    : 16000;

  const dense = tessellateGeometry(sourceGeometry, {
    maxEdgeLength,
    maxIterations,
    maxTriangles,
  });
  computeWeldedSmoothNormals(dense);
  dense.computeBoundingBox();
  return dense;
}
