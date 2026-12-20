import type { PolygonWithHoles } from "./voxel";

export type HalftoneDot = {
  x: number;
  y: number;
  nx: number;
  ny: number;
};

export type HalftoneOptions = {
  dotSpacing: number;
  maxDots?: number;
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

export function sampleHalftoneGrid(
  polygons: PolygonWithHoles[],
  options: HalftoneOptions,
): HalftoneDot[] {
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

  const maxDots = Math.max(1, options.maxDots ?? 3000);
  const step = options.dotSpacing;
  const centerX = (minX + maxX) * 0.5;
  const centerY = (minY + maxY) * 0.5;
  const halfW = Math.max(0.001, (maxX - minX) * 0.5);
  const halfH = Math.max(0.001, (maxY - minY) * 0.5);
  const diag = Math.hypot(halfW, halfH) + step;
  const cos45 = Math.SQRT1_2;
  const sin45 = Math.SQRT1_2;
  const dots: HalftoneDot[] = [];

  for (let u = -diag; u <= diag; u += step) {
    for (let v = -diag; v <= diag; v += step) {
      const lx = u * cos45 - v * sin45;
      const ly = u * sin45 + v * cos45;
      const wx = lx + centerX;
      const wy = ly + centerY;
      let inside = false;
      for (const poly of polygons) {
        if (pointInPolygonWithHoles(wx, wy, poly)) {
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
      dots.push({
        x: lx,
        y: ly,
        nx: Math.max(-1, Math.min(1, lx / halfW)),
        ny: Math.max(-1, Math.min(1, ly / halfH)),
      });
    }
  }

  return dots;
}

export function computeHalftoneRadius(
  dot: HalftoneDot,
  elapsedTime: number,
  waveFrequency: number,
  reducedMotion: boolean,
): number {
  if (reducedMotion) {
    return 0.85;
  }
  const wave =
    0.5 + 0.5 * Math.sin((dot.nx * 0.9 + dot.ny * 0.45) * waveFrequency - elapsedTime * 2.4);
  return 0.28 + wave * 0.86;
}
