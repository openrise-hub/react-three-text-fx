import type { PolygonWithHoles } from "./voxel";

export type FlipDotCell = {
  x: number;
  y: number;
  nx: number;
  ny: number;
  seed: number;
};

export type FlipDotGridOptions = {
  dotSpacing: number;
  maxDots?: number;
};

export type FlipDotPose = {
  flipAngle: number;
  litFactor: number;
};

function pointInRing(px: number, py: number, ring: { x: number; y: number }[]): boolean {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i, i += 1) {
    const xi = ring[i].x;
    const yi = ring[i].y;
    const xj = ring[j].x;
    const yj = ring[j].y;

    const intersects = yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi + 1e-12) + xi;
    if (intersects) {
      inside = !inside;
    }
  }
  return inside;
}

function pointInPolygonWithHoles(px: number, py: number, polygon: PolygonWithHoles): boolean {
  if (!pointInRing(px, py, polygon.outer)) {
    return false;
  }
  for (const hole of polygon.holes) {
    if (pointInRing(px, py, hole)) {
      return false;
    }
  }
  return true;
}

function seededUnit(index: number): number {
  const raw = Math.sin(index * 19.317 + 41.721) * 43758.5453;
  return raw - Math.floor(raw);
}

export function sampleFlipDotGrid(
  polygons: PolygonWithHoles[],
  options: FlipDotGridOptions,
): FlipDotCell[] {
  if (polygons.length === 0 || !Number.isFinite(options.dotSpacing) || options.dotSpacing <= 0) {
    return [];
  }

  let minX = Number.POSITIVE_INFINITY;
  let maxX = Number.NEGATIVE_INFINITY;
  let minY = Number.POSITIVE_INFINITY;
  let maxY = Number.NEGATIVE_INFINITY;

  for (const poly of polygons) {
    for (const p of poly.outer) {
      minX = Math.min(minX, p.x);
      maxX = Math.max(maxX, p.x);
      minY = Math.min(minY, p.y);
      maxY = Math.max(maxY, p.y);
    }
  }

  if (!Number.isFinite(minX) || !Number.isFinite(minY)) {
    return [];
  }

  const maxDots = Math.max(1, options.maxDots ?? 3500);
  const step = options.dotSpacing;
  const centerX = (minX + maxX) * 0.5;
  const centerY = (minY + maxY) * 0.5;
  const halfW = Math.max(0.001, (maxX - minX) * 0.5);
  const halfH = Math.max(0.001, (maxY - minY) * 0.5);
  const dots: FlipDotCell[] = [];

  for (let x = minX + step * 0.5; x <= maxX; x += step) {
    for (let y = minY + step * 0.5; y <= maxY; y += step) {
      let inside = false;
      for (const poly of polygons) {
        if (pointInPolygonWithHoles(x, y, poly)) {
          inside = true;
          break;
        }
      }
      if (!inside) {
        continue;
      }

      if (dots.length >= maxDots) {
        return dots;
      }

      const localX = x - centerX;
      const localY = y - centerY;
      dots.push({
        x: localX,
        y: localY,
        nx: Math.max(-1, Math.min(1, localX / halfW)),
        ny: Math.max(-1, Math.min(1, localY / halfH)),
        seed: seededUnit(dots.length + 1),
      });
    }
  }

  return dots;
}

export function computeFlipDotPose(
  cell: FlipDotCell,
  elapsedTime: number,
  waveFrequency: number,
  flipSpeed: number,
  reducedMotion: boolean,
): FlipDotPose {
  if (reducedMotion) {
    return { flipAngle: 0, litFactor: 1 };
  }

  const phase =
    (cell.nx * 0.85 + cell.ny * 0.25) * waveFrequency - elapsedTime * flipSpeed + cell.seed * 0.6;
  const wave = 0.5 + 0.5 * Math.sin(phase);
  const snapped = Math.min(1, Math.max(0, (wave - 0.18) / 0.64));
  const eased = snapped * snapped * (3 - 2 * snapped);

  return {
    flipAngle: (1 - eased) * Math.PI,
    litFactor: eased,
  };
}
