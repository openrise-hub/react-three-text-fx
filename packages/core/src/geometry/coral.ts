import * as THREE from "three";

export interface CoralBranch {
  startX: number;
  startY: number;
  startZ: number;
  endX: number;
  endY: number;
  endZ: number;
  length: number;
  radius: number;
  depth: number;
  phase: number;
}

export interface CoralPolyp {
  x: number;
  y: number;
  z: number;
  radius: number;
  phase: number;
}

export interface CoralStructure {
  branches: CoralBranch[];
  polyps: CoralPolyp[];
}

export interface CoralBranchOptions {
  branchCount?: number;
  maxDepth?: number;
  branchLength?: number;
  rng?: () => number;
}

function createMulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makePerpendicularBasis(
  normal: THREE.Vector3,
  tangentA: THREE.Vector3,
  tangentB: THREE.Vector3,
): void {
  if (Math.abs(normal.y) < 0.9) {
    tangentA.set(0, 1, 0);
  } else {
    tangentA.set(1, 0, 0);
  }
  tangentA.crossVectors(tangentA, normal).normalize();
  tangentB.crossVectors(normal, tangentA).normalize();
}

export function computeCoralSwayOffset(
  elapsed: number,
  phase: number,
  swayAmount: number,
  depth: number,
): number {
  if (!Number.isFinite(swayAmount) || swayAmount <= 0) {
    return 0;
  }
  return Math.sin(elapsed * 1.6 + phase) * swayAmount * (1 + depth * 0.45);
}

export function generateCoralBranches(
  sourceGeometry: THREE.BufferGeometry,
  options: CoralBranchOptions = {},
): CoralStructure {
  const rawCount = options.branchCount;
  const rawMaxDepth = options.maxDepth;
  const rawLength = options.branchLength;
  const safeRoots = Math.max(
    0,
    Math.min(
      240,
      Math.floor(typeof rawCount === "number" && Number.isFinite(rawCount) ? rawCount : 90),
    ),
  );
  const safeMaxDepth = Math.max(
    1,
    Math.min(
      4,
      Math.floor(typeof rawMaxDepth === "number" && Number.isFinite(rawMaxDepth) ? rawMaxDepth : 2),
    ),
  );
  const safeLength = Math.max(
    2,
    Math.min(40, typeof rawLength === "number" && Number.isFinite(rawLength) ? rawLength : 14),
  );
  const rng = options.rng ?? createMulberry32(4219);

  if (safeRoots === 0) {
    return { branches: [], polyps: [] };
  }

  const posAttr = sourceGeometry.getAttribute("position") as THREE.BufferAttribute | undefined;
  if (!posAttr || posAttr.count < 3) {
    return { branches: [], polyps: [] };
  }

  const geometry = sourceGeometry.getIndex() ? sourceGeometry.toNonIndexed() : sourceGeometry;
  const positions = geometry.getAttribute("position") as THREE.BufferAttribute;
  const triCount = Math.floor(positions.count / 3);
  if (triCount === 0) {
    if (geometry !== sourceGeometry) {
      geometry.dispose();
    }
    return { branches: [], polyps: [] };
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
    totalArea += 0.5 * cross.length();
    areas[i] = totalArea;
  }

  if (totalArea <= 1e-10) {
    if (geometry !== sourceGeometry) {
      geometry.dispose();
    }
    return { branches: [], polyps: [] };
  }

  const branches: CoralBranch[] = [];
  const polyps: CoralPolyp[] = [];
  const origin = new THREE.Vector3();
  const normal = new THREE.Vector3();
  const tangentA = new THREE.Vector3();
  const tangentB = new THREE.Vector3();

  const growBranch = (
    start: THREE.Vector3,
    dir: THREE.Vector3,
    length: number,
    radius: number,
    depth: number,
    phase: number,
  ) => {
    const end = start.clone().addScaledVector(dir, length);
    branches.push({
      startX: start.x,
      startY: start.y,
      startZ: start.z,
      endX: end.x,
      endY: end.y,
      endZ: end.z,
      length,
      radius,
      depth,
      phase,
    });

    if (depth >= safeMaxDepth) {
      polyps.push({
        x: end.x,
        y: end.y,
        z: end.z,
        radius: Math.max(1.1, radius * 1.45),
        phase,
      });
      return;
    }

    makePerpendicularBasis(dir, tangentA, tangentB);
    const baseAzimuth = rng() * Math.PI * 2;
    const forkCount = 2;
    for (let f = 0; f < forkCount; f += 1) {
      const azimuth = baseAzimuth + f * Math.PI + (rng() - 0.5) * 0.65;
      const spread = 0.42 + rng() * 0.34;
      const childDir = dir
        .clone()
        .addScaledVector(tangentA, Math.cos(azimuth) * spread)
        .addScaledVector(tangentB, Math.sin(azimuth) * spread)
        .normalize();
      growBranch(
        end,
        childDir,
        length * (0.68 + rng() * 0.14),
        Math.max(0.45, radius * 0.66),
        depth + 1,
        phase + 0.55 + f * 0.35,
      );
    }
  };

  for (let i = 0; i < safeRoots; i += 1) {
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
    e1.subVectors(v1, v0);
    e2.subVectors(v2, v0);
    normal.crossVectors(e1, e2);
    if (normal.lengthSq() <= 1e-10) {
      continue;
    }
    normal.normalize();

    const r1 = Math.sqrt(Math.max(0, rng()));
    const r2 = rng();
    const w0 = 1 - r1;
    const w1 = r1 * (1 - r2);
    const w2 = r1 * r2;
    origin.set(
      v0.x * w0 + v1.x * w1 + v2.x * w2,
      v0.y * w0 + v1.y * w1 + v2.y * w2,
      v0.z * w0 + v1.z * w1 + v2.z * w2,
    );

    const rootLength = safeLength * (0.72 + rng() * 0.56);
    const rootRadius = Math.max(0.85, safeLength * 0.14);
    const phase = rng() * Math.PI * 2;
    growBranch(origin, normal.clone(), rootLength, rootRadius, 1, phase);
  }

  if (geometry !== sourceGeometry) {
    geometry.dispose();
  }

  return { branches, polyps };
}
