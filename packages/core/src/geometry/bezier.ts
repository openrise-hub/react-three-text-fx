import * as THREE from "three";
import { computeSafeRotationAxis, computeTriangleCentroid } from "./explosion";
import { tessellateGeometry } from "./tessellate";

export type BezierGeometryBuildOptions = {
  spread: number;
  arcHeight: number;
  maxEdgeLength?: number;
  maxTriangles?: number;
  rng?: () => number;
};

export type PreparedBezierGeometry = {
  geometry: THREE.BufferGeometry;
  totalDuration: number;
  faceCount: number;
};

const BASE_DURATION = 1.0;
const DELAY_STRETCH = 0.12;
const X_DELAY_SPAN = 0.45;

export function prepareBezierGeometry(
  sourceGeometry: THREE.BufferGeometry,
  options: BezierGeometryBuildOptions,
): PreparedBezierGeometry {
  const geometry = tessellateGeometry(sourceGeometry, {
    maxEdgeLength: options.maxEdgeLength ?? 10,
    maxIterations: 3,
    maxTriangles: options.maxTriangles ?? 20000,
  });

  geometry.computeBoundingBox();
  const minX = geometry.boundingBox?.min.x ?? 0;
  const maxX = geometry.boundingBox?.max.x ?? 0;
  const spanX = Math.max(1e-4, maxX - minX);

  const posAttr = geometry.getAttribute("position") as THREE.BufferAttribute;
  const positions = posAttr.array as ArrayLike<number>;
  const vertexCount = posAttr.count;
  const faceCount = Math.floor(vertexCount / 3);
  const rng = options.rng ?? Math.random;

  const aAnimation = new Float32Array(vertexCount * 2);
  const aCentroid = new Float32Array(vertexCount * 3);
  const aControl0 = new Float32Array(vertexCount * 3);
  const aControl1 = new Float32Array(vertexCount * 3);
  const aEndPosition = new Float32Array(vertexCount * 3);
  const aAxisAngle = new Float32Array(vertexCount * 4);

  let maxEndTime = BASE_DURATION;

  for (let faceIdx = 0; faceIdx < faceCount; faceIdx += 1) {
    const i0 = faceIdx * 3;
    const i1 = i0 + 1;
    const i2 = i0 + 2;

    const centroid = computeTriangleCentroid(positions, i0, i1, i2);
    const normX = (centroid.x - minX) / spanX;
    const delay = Math.max(0, normX * X_DELAY_SPAN + DELAY_STRETCH * rng());
    const duration = BASE_DURATION;

    const side = centroid.y >= 0 ? 1 : -1;
    const driftX = (rng() - 0.5) * options.spread * 1.4;
    const driftY = side * (0.25 + 0.75 * rng()) * options.arcHeight;
    const driftZ = (rng() - 0.5) * options.spread * 1.6;

    const c0x = centroid.x + driftX * 0.35;
    const c0y = centroid.y + driftY * 0.9;
    const c0z = centroid.z + driftZ * 0.45;

    const c1x = centroid.x + driftX * 0.75;
    const c1y = centroid.y - driftY * 0.45;
    const c1z = centroid.z + driftZ * 0.85;

    const endX = centroid.x + driftX;
    const endY = centroid.y + (rng() - 0.5) * options.spread * 0.9;
    const endZ = centroid.z + driftZ;

    const axis = computeSafeRotationAxis(centroid);
    const angle = Math.PI * (0.75 + 2.25 * rng());

    if (delay + duration > maxEndTime) {
      maxEndTime = delay + duration;
    }

    for (const vertIdx of [i0, i1, i2]) {
      aAnimation[vertIdx * 2] = delay;
      aAnimation[vertIdx * 2 + 1] = duration;

      aCentroid[vertIdx * 3] = centroid.x;
      aCentroid[vertIdx * 3 + 1] = centroid.y;
      aCentroid[vertIdx * 3 + 2] = centroid.z;

      aControl0[vertIdx * 3] = c0x;
      aControl0[vertIdx * 3 + 1] = c0y;
      aControl0[vertIdx * 3 + 2] = c0z;

      aControl1[vertIdx * 3] = c1x;
      aControl1[vertIdx * 3 + 1] = c1y;
      aControl1[vertIdx * 3 + 2] = c1z;

      aEndPosition[vertIdx * 3] = endX;
      aEndPosition[vertIdx * 3 + 1] = endY;
      aEndPosition[vertIdx * 3 + 2] = endZ;

      aAxisAngle[vertIdx * 4] = axis.x;
      aAxisAngle[vertIdx * 4 + 1] = axis.y;
      aAxisAngle[vertIdx * 4 + 2] = axis.z;
      aAxisAngle[vertIdx * 4 + 3] = angle;
    }
  }

  geometry.setAttribute("aAnimation", new THREE.BufferAttribute(aAnimation, 2));
  geometry.setAttribute("aCentroid", new THREE.BufferAttribute(aCentroid, 3));
  geometry.setAttribute("aControl0", new THREE.BufferAttribute(aControl0, 3));
  geometry.setAttribute("aControl1", new THREE.BufferAttribute(aControl1, 3));
  geometry.setAttribute("aEndPosition", new THREE.BufferAttribute(aEndPosition, 3));
  geometry.setAttribute("aAxisAngle", new THREE.BufferAttribute(aAxisAngle, 4));

  return {
    geometry,
    totalDuration: maxEndTime,
    faceCount,
  };
}
