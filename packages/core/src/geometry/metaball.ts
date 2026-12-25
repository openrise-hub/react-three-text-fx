import { sampleFlipDotGrid } from "./flipdot";
import type { PolygonWithHoles } from "./voxel";

export const MAX_METABALLS = 48;

export type MetaballNode = {
  x: number;
  y: number;
  z: number;
  radius: number;
  phase: number;
};

export type MetaballSampleOptions = {
  ballCount?: number;
  baseRadius?: number;
  rng?: () => number;
};

export function evaluateSmoothMin(a: number, b: number, k: number): number {
  const safeK = Number.isFinite(k) && k > 0.001 ? k : 0.001;
  const h = Math.max(0, Math.min(1, 0.5 + (0.5 * (b - a)) / safeK));
  return b + (a - b) * h - safeK * h * (1 - h);
}

export function sampleMetaballNodes(
  polygons: PolygonWithHoles[],
  options: MetaballSampleOptions = {},
): { nodes: MetaballNode[]; width: number; height: number } {
  const safeCount = Math.max(
    1,
    Math.min(
      MAX_METABALLS,
      Math.round(Number.isFinite(options.ballCount) ? (options.ballCount as number) : 36),
    ),
  );
  const safeRadius =
    Number.isFinite(options.baseRadius) && (options.baseRadius as number) > 2
      ? (options.baseRadius as number)
      : 14;
  const rng = options.rng ?? Math.random;

  const grid = sampleFlipDotGrid(polygons, {
    dotSpacing: Math.max(6, safeRadius * 0.72),
    maxDots: 1200,
  });

  if (grid.length === 0) {
    return { nodes: [], width: 280, height: 120 };
  }

  let minX = Number.POSITIVE_INFINITY;
  let maxX = Number.NEGATIVE_INFINITY;
  let minY = Number.POSITIVE_INFINITY;
  let maxY = Number.NEGATIVE_INFINITY;
  for (const pt of grid) {
    minX = Math.min(minX, pt.x);
    maxX = Math.max(maxX, pt.x);
    minY = Math.min(minY, pt.y);
    maxY = Math.max(maxY, pt.y);
  }

  const count = Math.min(safeCount, grid.length);
  const step = Math.max(1, grid.length / count);
  const nodes: MetaballNode[] = [];
  for (let i = 0; i < count; i += 1) {
    const pick = grid[Math.min(grid.length - 1, Math.floor(i * step))];
    nodes.push({
      x: pick.x,
      y: pick.y,
      z: (rng() - 0.5) * safeRadius * 0.9,
      radius: safeRadius * (0.8 + rng() * 0.45),
      phase: rng() * Math.PI * 2,
    });
  }

  const pad = safeRadius * 3.2;
  return {
    nodes,
    width: Math.max(180, maxX - minX + pad * 2),
    height: Math.max(110, maxY - minY + pad * 2),
  };
}
