import * as THREE from "three";
import { computeTriangleCentroid } from "./explosion";
import { tessellateGeometry } from "./tessellate";

export type RippleGeometryBuildOptions = {
  maxEdgeLength?: number;
  maxTriangles?: number;
};

const MIN_LEN_SQ = 1e-8;

export function prepareRippleGeometry(
  sourceGeometry: THREE.BufferGeometry,
  options: RippleGeometryBuildOptions = {},
): THREE.BufferGeometry {
  const geometry = tessellateGeometry(sourceGeometry, {
    maxEdgeLength: options.maxEdgeLength ?? 10,
    maxIterations: 3,
    maxTriangles: options.maxTriangles ?? 22000,
  });

  const posAttr = geometry.getAttribute("position") as THREE.BufferAttribute;
  const positions = posAttr.array as ArrayLike<number>;
  const vertexCount = posAttr.count;
  const faceCount = Math.floor(vertexCount / 3);

  const aFaceNormal = new Float32Array(vertexCount * 3);
  const aCentroid = new Float32Array(vertexCount * 3);
  const aPhase = new Float32Array(vertexCount);

  const v0 = new THREE.Vector3();
  const v1 = new THREE.Vector3();
  const v2 = new THREE.Vector3();
  const e1 = new THREE.Vector3();
  const e2 = new THREE.Vector3();
  const faceNormal = new THREE.Vector3();

  for (let faceIdx = 0; faceIdx < faceCount; faceIdx += 1) {
    const i0 = faceIdx * 3;
    const i1 = i0 + 1;
    const i2 = i0 + 2;

    v0.set(positions[i0 * 3], positions[i0 * 3 + 1], positions[i0 * 3 + 2]);
    v1.set(positions[i1 * 3], positions[i1 * 3 + 1], positions[i1 * 3 + 2]);
    v2.set(positions[i2 * 3], positions[i2 * 3 + 1], positions[i2 * 3 + 2]);

    e1.subVectors(v1, v0);
    e2.subVectors(v2, v0);
    faceNormal.crossVectors(e1, e2);

    if (faceNormal.lengthSq() < MIN_LEN_SQ) {
      faceNormal.set(0, 0, 1);
    } else {
      faceNormal.normalize();
    }

    const centroid = computeTriangleCentroid(positions, i0, i1, i2);
    const phase = (Math.sin(faceIdx * 12.9898) * 43758.5453) % 1;
    const normalizedPhase = phase < 0 ? phase + 1 : phase;

    for (const vertIdx of [i0, i1, i2]) {
      aFaceNormal[vertIdx * 3] = faceNormal.x;
      aFaceNormal[vertIdx * 3 + 1] = faceNormal.y;
      aFaceNormal[vertIdx * 3 + 2] = faceNormal.z;

      aCentroid[vertIdx * 3] = centroid.x;
      aCentroid[vertIdx * 3 + 1] = centroid.y;
      aCentroid[vertIdx * 3 + 2] = centroid.z;

      aPhase[vertIdx] = normalizedPhase;
    }
  }

  geometry.setAttribute("aFaceNormal", new THREE.BufferAttribute(aFaceNormal, 3));
  geometry.setAttribute("aCentroid", new THREE.BufferAttribute(aCentroid, 3));
  geometry.setAttribute("aPhase", new THREE.BufferAttribute(aPhase, 1));

  return geometry;
}
