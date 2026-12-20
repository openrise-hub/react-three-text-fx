import * as THREE from "three";

export function sampleGeometrySurfacePoints(
  sourceGeometry: THREE.BufferGeometry,
  count: number,
  rng: () => number = Math.random,
): Float32Array {
  const safeCount = Math.max(0, Math.floor(count));
  const out = new Float32Array(safeCount * 3);
  if (safeCount === 0) {
    return out;
  }

  const posAttr = sourceGeometry.getAttribute("position") as THREE.BufferAttribute | undefined;
  if (!posAttr || posAttr.count < 3) {
    return out;
  }

  const geometry = sourceGeometry.getIndex() ? sourceGeometry.toNonIndexed() : sourceGeometry;
  const positions = geometry.getAttribute("position") as THREE.BufferAttribute;
  const triCount = Math.floor(positions.count / 3);
  if (triCount === 0) {
    if (geometry !== sourceGeometry) {
      geometry.dispose();
    }
    return out;
  }

  const areas = new Float64Array(triCount);
  const v0 = new THREE.Vector3();
  const v1 = new THREE.Vector3();
  const v2 = new THREE.Vector3();
  const e1 = new THREE.Vector3();
  const e2 = new THREE.Vector3();
  const cross = new THREE.Vector3();

  let totalArea = 0;
  for (let i = 0; i < triCount; i += 1) {
    const o = i * 3;
    v0.fromBufferAttribute(positions, o);
    v1.fromBufferAttribute(positions, o + 1);
    v2.fromBufferAttribute(positions, o + 2);
    e1.subVectors(v1, v0);
    e2.subVectors(v2, v0);
    cross.crossVectors(e1, e2);
    const area = 0.5 * cross.length();
    totalArea += area;
    areas[i] = totalArea;
  }

  if (totalArea <= 1e-10) {
    if (geometry !== sourceGeometry) {
      geometry.dispose();
    }
    return out;
  }

  for (let p = 0; p < safeCount; p += 1) {
    const target = rng() * totalArea;
    let low = 0;
    let high = triCount - 1;
    while (low < high) {
      const mid = (low + high) >> 1;
      if (areas[mid] < target) {
        low = mid + 1;
      } else {
        high = mid;
      }
    }

    const triBase = low * 3;
    v0.fromBufferAttribute(positions, triBase);
    v1.fromBufferAttribute(positions, triBase + 1);
    v2.fromBufferAttribute(positions, triBase + 2);

    const r1 = Math.sqrt(Math.max(0, rng()));
    const r2 = rng();
    const w0 = 1 - r1;
    const w1 = r1 * (1 - r2);
    const w2 = r1 * r2;

    out[p * 3] = v0.x * w0 + v1.x * w1 + v2.x * w2;
    out[p * 3 + 1] = v0.y * w0 + v1.y * w1 + v2.y * w2;
    out[p * 3 + 2] = v0.z * w0 + v1.z * w1 + v2.z * w2;
  }

  if (geometry !== sourceGeometry) {
    geometry.dispose();
  }

  return out;
}
