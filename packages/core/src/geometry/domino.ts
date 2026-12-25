import { sampleFlipDotGrid } from "./flipdot";
import type { PolygonWithHoles } from "./voxel";

export type DominoCell = {
  x: number;
  y: number;
  nx: number;
  ny: number;
  seed: number;
};

export type DominoOptions = {
  spacing: number;
  maxDominoes?: number;
};

export type DominoPose = {
  tiltX: number;
  accentMix: number;
};

export function sampleDominoCells(
  polygons: PolygonWithHoles[],
  options: DominoOptions,
): DominoCell[] {
  const safeSpacing = Number.isFinite(options.spacing) && options.spacing > 0 ? options.spacing : 9;
  return sampleFlipDotGrid(polygons, {
    dotSpacing: safeSpacing,
    maxDots: Math.max(1, options.maxDominoes ?? 2200),
  });
}

export function computeDominoPose(
  cell: DominoCell,
  elapsedTime: number,
  waveSpeed: number,
  tiltAngle: number,
  isStatic: boolean,
): DominoPose {
  if (isStatic) {
    return { tiltX: 0, accentMix: 0 };
  }

  const safeSpeed = Number.isFinite(waveSpeed) && waveSpeed > 0 ? waveSpeed : 1.4;
  const safeTilt = Number.isFinite(tiltAngle) ? Math.max(0.1, Math.min(1.45, tiltAngle)) : 1.15;
  const cycle = (((elapsedTime * safeSpeed - (cell.nx * 0.9 + cell.ny * 0.15) * 1.4) % 4) + 4) % 4;

  let factor = 0;
  if (cycle < 0.7) {
    const t = cycle / 0.7;
    factor = t * t;
  } else if (cycle < 1.8) {
    factor = 1;
  } else if (cycle < 2.6) {
    const t = (cycle - 1.8) / 0.8;
    factor = 1 - t * t * (3 - 2 * t);
  }

  return {
    tiltX: factor * safeTilt,
    accentMix: factor,
  };
}
