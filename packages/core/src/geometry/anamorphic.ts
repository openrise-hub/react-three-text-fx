import * as THREE from "three";
import { tessellateGeometry } from "./tessellate";

export type AnamorphicGeometryOptions = {
  depthSpread: number;
  cameraZ: number;
  maxEdgeLength?: number;
  rng?: () => number;
};

export function computeInversePerspectiveScale(
  baseZ: number,
  zOffset: number,
  cameraZ: number,
): number {
  const safeCameraZ = Number.isFinite(cameraZ) && cameraZ > 40 ? cameraZ : 520;
  const origDist = Math.max(40, safeCameraZ - baseZ);
  const newDist = Math.max(40, safeCameraZ - (baseZ + zOffset));
  return Math.max(0.25, Math.min(4, newDist / origDist));
}

export function buildAnamorphicGeometry(
  sourceGeometry: THREE.BufferGeometry,
  options: AnamorphicGeometryOptions,
): THREE.BufferGeometry {
  const safeSpread = Number.isFinite(options.depthSpread)
    ? Math.max(0, Math.min(280, options.depthSpread))
    : 150;
  const safeCameraZ =
    Number.isFinite(options.cameraZ) && options.cameraZ > 40 ? options.cameraZ : 520;
  const rng = options.rng ?? Math.random;

  const dense = tessellateGeometry(sourceGeometry, {
    maxEdgeLength: Number.isFinite(options.maxEdgeLength)
      ? Math.max(6, options.maxEdgeLength as number)
      : 18,
    maxIterations: 2,
    maxTriangles: 9000,
  });

  const geometry = dense.getIndex() ? dense.toNonIndexed() : dense;
  if (geometry !== dense) {
    dense.dispose();
  }

  const posAttr = geometry.getAttribute("position") as THREE.BufferAttribute;
  const triCount = Math.floor(posAttr.count / 3);
  const zOffsets = new Float32Array(posAttr.count);

  for (let t = 0; t < triCount; t += 1) {
    const zOffset = (rng() * 2 - 1) * safeSpread;
    const base = t * 3;
    for (let k = 0; k < 3; k += 1) {
      const idx = base + k;
      const x = posAttr.getX(idx);
      const y = posAttr.getY(idx);
      const z = posAttr.getZ(idx);
      const scale = computeInversePerspectiveScale(z, zOffset, safeCameraZ);
      posAttr.setXYZ(idx, x * scale, y * scale, z + zOffset);
      zOffsets[idx] = zOffset;
    }
  }

  posAttr.needsUpdate = true;
  geometry.setAttribute("aDepthOffset", new THREE.BufferAttribute(zOffsets, 1));
  geometry.computeVertexNormals();
  geometry.computeBoundingBox();
  return geometry;
}

export function computeAnamorphicYaw(
  elapsed: number,
  sweepAngle: number,
  isStatic: boolean,
): number {
  if (isStatic) {
    return 0;
  }
  const safeSweep = Number.isFinite(sweepAngle) ? Math.max(0.1, Math.min(1.3, sweepAngle)) : 0.78;
  const s = Math.sin(elapsed);
  return s * s * s * safeSweep;
}
