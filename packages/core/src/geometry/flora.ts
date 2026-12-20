import * as THREE from "three";

export type SurfaceAnchor = {
  px: number;
  py: number;
  pz: number;
  nx: number;
  ny: number;
  nz: number;
  seed: number;
};

export type FloraBloomPose = {
  scale: number;
  sway: number;
};

function seededUnit(index: number): number {
  const raw = Math.sin(index * 13.731 + 47.917) * 43758.5453;
  return raw - Math.floor(raw);
}

export function createPetalGeometry(size: number): THREE.BufferGeometry {
  const s = Math.max(1, size);
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.quadraticCurveTo(s * 0.65, s * 0.55, 0, s * 1.9);
  shape.quadraticCurveTo(-s * 0.65, s * 0.55, 0, 0);

  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: s * 0.16,
    bevelEnabled: false,
    curveSegments: 6,
  });
  geometry.rotateX(Math.PI * 0.5);
  geometry.computeVertexNormals();
  return geometry;
}

export function sampleNormalOrientedAnchors(
  sourceGeometry: THREE.BufferGeometry,
  sampleCount: number,
): SurfaceAnchor[] {
  const geometry = sourceGeometry.getIndex() ? sourceGeometry.toNonIndexed() : sourceGeometry;
  const shouldDispose = geometry !== sourceGeometry;
  const posAttr = geometry.getAttribute("position") as THREE.BufferAttribute;
  const triCount = Math.floor(posAttr.count / 3);
  if (triCount <= 0) {
    if (shouldDispose) {
      geometry.dispose();
    }
    return [];
  }

  const areas = new Float32Array(triCount);
  const cdf = new Float32Array(triCount);
  const vA = new THREE.Vector3();
  const vB = new THREE.Vector3();
  const vC = new THREE.Vector3();
  const ab = new THREE.Vector3();
  const ac = new THREE.Vector3();
  const cross = new THREE.Vector3();
  let totalArea = 0;

  for (let i = 0; i < triCount; i += 1) {
    vA.fromBufferAttribute(posAttr, i * 3);
    vB.fromBufferAttribute(posAttr, i * 3 + 1);
    vC.fromBufferAttribute(posAttr, i * 3 + 2);
    ab.subVectors(vB, vA);
    ac.subVectors(vC, vA);
    cross.crossVectors(ab, ac);
    const area = cross.length() * 0.5;
    areas[i] = area;
    totalArea += area;
    cdf[i] = totalArea;
  }

  const count = Math.max(1, Math.floor(sampleCount));
  const anchors: SurfaceAnchor[] = [];
  const safeTotal = Math.max(1e-6, totalArea);

  for (let i = 0; i < count; i += 1) {
    const pick = ((i + 0.5) / count) * safeTotal;
    let low = 0;
    let high = triCount - 1;
    while (low < high) {
      const mid = (low + high) >> 1;
      if (cdf[mid] < pick) {
        low = mid + 1;
      } else {
        high = mid;
      }
    }

    vA.fromBufferAttribute(posAttr, low * 3);
    vB.fromBufferAttribute(posAttr, low * 3 + 1);
    vC.fromBufferAttribute(posAttr, low * 3 + 2);
    ab.subVectors(vB, vA);
    ac.subVectors(vC, vA);
    cross.crossVectors(ab, ac);
    const len = cross.length();
    if (len > 1e-6) {
      cross.divideScalar(len);
    } else {
      cross.set(0, 0, 1);
    }

    let r1 = seededUnit(i * 3 + 1);
    let r2 = seededUnit(i * 3 + 2);
    if (r1 + r2 > 1) {
      r1 = 1 - r1;
      r2 = 1 - r2;
    }
    const r0 = 1 - r1 - r2;

    anchors.push({
      px: vA.x * r0 + vB.x * r1 + vC.x * r2,
      py: vA.y * r0 + vB.y * r1 + vC.y * r2,
      pz: vA.z * r0 + vB.z * r1 + vC.z * r2,
      nx: cross.x,
      ny: cross.y,
      nz: cross.z,
      seed: seededUnit(i * 3 + 3),
    });
  }

  if (shouldDispose) {
    geometry.dispose();
  }
  return anchors;
}

export function computeFloraBloomPose(
  anchor: SurfaceAnchor,
  elapsedTime: number,
  bloomAmount: number,
  reducedMotion: boolean,
): FloraBloomPose {
  if (reducedMotion) {
    return { scale: 1, sway: 0 };
  }

  const wave = 0.5 + 0.5 * Math.sin(elapsedTime * 1.9 + anchor.seed * 6.28318);
  const scale = Math.max(0.25, 0.55 + wave * Math.max(0.1, bloomAmount));
  const sway = Math.sin(elapsedTime * 1.35 + anchor.seed * 9.1) * 0.28;
  return { scale, sway };
}
