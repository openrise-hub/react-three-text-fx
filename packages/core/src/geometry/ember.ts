import type * as THREE from "three";
import { sampleGeometrySurfacePoints } from "./particles";

export type EmberSpark = {
  baseX: number;
  baseY: number;
  baseZ: number;
  normY: number;
  phase: number;
  driftX: number;
  driftZ: number;
  speed: number;
};

export type EmberSparkOptions = {
  sparkCount?: number;
  rng?: () => number;
};

export function sampleEmberSparks(
  sourceGeometry: THREE.BufferGeometry,
  options: EmberSparkOptions = {},
): EmberSpark[] {
  const safeCount = Math.max(0, Math.min(2400, Math.floor(options.sparkCount ?? 600)));
  if (safeCount === 0) {
    return [];
  }

  const rng = options.rng ?? Math.random;
  const points = sampleGeometrySurfacePoints(sourceGeometry, safeCount, rng);

  let minY = Number.POSITIVE_INFINITY;
  let maxY = Number.NEGATIVE_INFINITY;
  for (let i = 0; i < safeCount; i += 1) {
    const y = points[i * 3 + 1];
    minY = Math.min(minY, y);
    maxY = Math.max(maxY, y);
  }
  const spanY = Math.max(1, maxY - minY);

  const sparks: EmberSpark[] = [];
  for (let i = 0; i < safeCount; i += 1) {
    const o = i * 3;
    const baseY = points[o + 1];
    sparks.push({
      baseX: points[o],
      baseY,
      baseZ: points[o + 2],
      normY: (baseY - minY) / spanY,
      phase: rng(),
      driftX: (rng() - 0.5) * 2,
      driftZ: (rng() - 0.5) * 2,
      speed: 0.65 + rng() * 0.9,
    });
  }
  return sparks;
}

export function stepEmberSpark(
  spark: EmberSpark,
  burnProgress: number,
  elapsedTime: number,
  riseHeight: number,
  turbulence: number,
): { x: number; y: number; z: number; alpha: number } {
  const safeRise = Number.isFinite(riseHeight) && riseHeight > 0 ? riseHeight : 140;
  const safeTurb = Number.isFinite(turbulence) ? turbulence : 22;
  const activeDelta = burnProgress - spark.normY;
  if (activeDelta < -0.18 || activeDelta > 0.72) {
    return { x: spark.baseX, y: spark.baseY, z: spark.baseZ, alpha: 0 };
  }

  const localLife = (((elapsedTime * spark.speed * 0.65 + spark.phase) % 1) + 1) % 1;
  const swirl = Math.sin(elapsedTime * 3.1 + spark.phase * Math.PI * 2) * safeTurb;
  const fadeFront = Math.max(0, 1 - Math.abs(activeDelta - 0.1) / 0.45);
  return {
    x: spark.baseX + spark.driftX * localLife * safeTurb + swirl * localLife * 0.4,
    y: spark.baseY + localLife * safeRise,
    z: spark.baseZ + spark.driftZ * localLife * safeTurb * 0.6,
    alpha: fadeFront * (1 - localLife),
  };
}
