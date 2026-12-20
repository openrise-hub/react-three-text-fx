import * as THREE from "three";

export type ExplosionPoint = {
  x: number;
  y: number;
  z: number;
};

export type ExplosionGeometryBuildOptions = {
  particleRadius: number;
  rng?: () => number;
};

export type PreparedExplosionGeometry = {
  geometry: THREE.BufferGeometry;
  totalDuration: number;
  faceCount: number;
};

const BASE_DURATION = 1.0;
const DELAY_STRETCH = 0.05;
const LENGTH_FACTOR = 0.001;
const MIN_CENTROID_LENGTH_SQ = 1e-8;

export function fibSpherePoint(index: number, total: number, radius: number): ExplosionPoint {
  if (total <= 0 || !Number.isFinite(radius)) {
    return { x: 0, y: 0, z: 0 };
  }

  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  const step = 2.0 / total;
  const clampedY = Math.max(-1, Math.min(1, index * step - 1 + step * 0.5));
  const ringRadius = Math.sqrt(Math.max(0, 1 - clampedY * clampedY));
  const phi = index * goldenAngle;

  return {
    x: Math.cos(phi) * ringRadius * radius,
    y: clampedY * radius,
    z: Math.sin(phi) * ringRadius * radius,
  };
}

export function computeTriangleCentroid(
  positions: ArrayLike<number>,
  i0: number,
  i1: number,
  i2: number,
): THREE.Vector3 {
  return new THREE.Vector3(
    (positions[i0 * 3] + positions[i1 * 3] + positions[i2 * 3]) / 3,
    (positions[i0 * 3 + 1] + positions[i1 * 3 + 1] + positions[i2 * 3 + 1]) / 3,
    (positions[i0 * 3 + 2] + positions[i1 * 3 + 2] + positions[i2 * 3 + 2]) / 3,
  );
}

export function computeSafeRotationAxis(centroid: THREE.Vector3): THREE.Vector3 {
  if (centroid.lengthSq() < MIN_CENTROID_LENGTH_SQ) {
    return new THREE.Vector3(0, 1, 0);
  }

  const normalized = centroid.clone().normalize();
  const axis = new THREE.Vector3(normalized.x, -normalized.y, -normalized.z);

  if (axis.lengthSq() < MIN_CENTROID_LENGTH_SQ) {
    return new THREE.Vector3(0, 1, 0);
  }

  return axis.normalize();
}

export function prepareExplosionGeometry(
  sourceGeometry: THREE.BufferGeometry,
  options: ExplosionGeometryBuildOptions,
): PreparedExplosionGeometry {
  const geometry = sourceGeometry.getIndex() ? sourceGeometry.toNonIndexed() : sourceGeometry;
  if (geometry !== sourceGeometry) {
    sourceGeometry.dispose();
  }

  geometry.computeBoundingBox();
  const maxLength = geometry.boundingBox?.max.length() ?? 0;

  const positionAttr = geometry.getAttribute("position") as THREE.BufferAttribute;
  const positions = positionAttr.array as ArrayLike<number>;
  const vertexCount = positionAttr.count;
  const faceCount = Math.floor(vertexCount / 3);
  const rng = options.rng ?? Math.random;

  const aAnimation = new Float32Array(vertexCount * 2);
  const aCentroid = new Float32Array(vertexCount * 3);
  const aEndPosition = new Float32Array(vertexCount * 3);
  const aAxisAngle = new Float32Array(vertexCount * 4);

  let maxEndTime = BASE_DURATION;

  for (let faceIdx = 0; faceIdx < faceCount; faceIdx += 1) {
    const i0 = faceIdx * 3;
    const i1 = i0 + 1;
    const i2 = i0 + 2;

    const centroid = computeTriangleCentroid(positions, i0, i1, i2);
    const delay =
      Math.max(0, (maxLength - centroid.length()) * LENGTH_FACTOR) + DELAY_STRETCH * rng();
    const duration = BASE_DURATION;
    const endPoint = fibSpherePoint(faceIdx, faceCount, options.particleRadius);
    const axis = computeSafeRotationAxis(centroid);
    const angle = Math.PI * (0.5 + 1.5 * rng());

    if (delay + duration > maxEndTime) {
      maxEndTime = delay + duration;
    }

    for (const vertIdx of [i0, i1, i2]) {
      aAnimation[vertIdx * 2] = delay;
      aAnimation[vertIdx * 2 + 1] = duration;

      aCentroid[vertIdx * 3] = centroid.x;
      aCentroid[vertIdx * 3 + 1] = centroid.y;
      aCentroid[vertIdx * 3 + 2] = centroid.z;

      aEndPosition[vertIdx * 3] = endPoint.x;
      aEndPosition[vertIdx * 3 + 1] = endPoint.y;
      aEndPosition[vertIdx * 3 + 2] = endPoint.z;

      aAxisAngle[vertIdx * 4] = axis.x;
      aAxisAngle[vertIdx * 4 + 1] = axis.y;
      aAxisAngle[vertIdx * 4 + 2] = axis.z;
      aAxisAngle[vertIdx * 4 + 3] = angle;
    }
  }

  geometry.setAttribute("aAnimation", new THREE.BufferAttribute(aAnimation, 2));
  geometry.setAttribute("aCentroid", new THREE.BufferAttribute(aCentroid, 3));
  geometry.setAttribute("aEndPosition", new THREE.BufferAttribute(aEndPosition, 3));
  geometry.setAttribute("aAxisAngle", new THREE.BufferAttribute(aAxisAngle, 4));

  return {
    geometry,
    totalDuration: maxEndTime,
    faceCount,
  };
}
