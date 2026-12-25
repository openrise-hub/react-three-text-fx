import { sampleFlipDotGrid } from "./flipdot";
import type { PolygonWithHoles } from "./voxel";

export type EmbroideryStitch = {
  x: number;
  y: number;
  z: number;
  angle: number;
  order: number;
  shade: number;
};

export type EmbroiderySampleOptions = {
  stitchSpacing: number;
  stitchAngle?: number;
  maxStitches?: number;
};

export function sampleEmbroideryStitches(
  polygons: PolygonWithHoles[],
  options: EmbroiderySampleOptions,
): EmbroideryStitch[] {
  const safeSpacing =
    Number.isFinite(options.stitchSpacing) && options.stitchSpacing > 2 ? options.stitchSpacing : 6;
  const baseAngle = Number.isFinite(options.stitchAngle) ? (options.stitchAngle as number) : 0.65;
  const maxStitches = Math.max(1, Math.floor(options.maxStitches ?? 2600));

  const grid = sampleFlipDotGrid(polygons, {
    dotSpacing: safeSpacing,
    maxDots: maxStitches,
  });

  if (grid.length === 0) {
    return [];
  }

  const ordered = [...grid].sort((a, b) => a.x - b.x || a.y - b.y);
  const denom = Math.max(1, ordered.length - 1);

  return ordered.map((cell, index) => ({
    x: cell.x,
    y: cell.y,
    z: ((index % 3) - 1) * 0.55,
    angle: baseAngle + (cell.seed - 0.5) * 0.22,
    order: index / denom,
    shade: 0.78 + cell.seed * 0.22,
  }));
}

export function computeStitchReveal(order: number, progress: number): number {
  const safeProgress = Math.max(0, Math.min(1, Number.isFinite(progress) ? progress : 1));
  if (safeProgress >= 1) {
    return 1;
  }
  const window = 0.08;
  const raw = (safeProgress - order * (1 - window)) / window;
  const clamped = Math.max(0, Math.min(1, raw));
  return clamped * clamped * (3 - 2 * clamped);
}
