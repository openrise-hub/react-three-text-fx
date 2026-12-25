import type { PolygonWithHoles } from "./voxel";

export type PinArtPin = {
  x: number;
  y: number;
  heightFactor: number;
  nx: number;
};

export type PinArtGrid = {
  pins: PinArtPin[];
  width: number;
  height: number;
};

export type PinArtGridOptions = {
  pinSpacing: number;
  padding?: number;
  maxPins?: number;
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

function pointInPolygon(px: number, py: number, polygon: PolygonWithHoles): boolean {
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

export function buildPinArtGrid(
  polygons: PolygonWithHoles[],
  options: PinArtGridOptions,
): PinArtGrid {
  const safeSpacing =
    Number.isFinite(options.pinSpacing) && options.pinSpacing > 2 ? options.pinSpacing : 8;
  const safePadding =
    Number.isFinite(options.padding) && (options.padding as number) >= 0
      ? (options.padding as number)
      : 18;
  const maxPins = Math.max(16, Math.floor(options.maxPins ?? 3200));

  if (polygons.length === 0) {
    return { pins: [], width: 100, height: 60 };
  }

  let minX = Number.POSITIVE_INFINITY;
  let maxX = Number.NEGATIVE_INFINITY;
  let minY = Number.POSITIVE_INFINITY;
  let maxY = Number.NEGATIVE_INFINITY;

  for (const poly of polygons) {
    for (const pt of poly.outer) {
      minX = Math.min(minX, pt.x);
      maxX = Math.max(maxX, pt.x);
      minY = Math.min(minY, pt.y);
      maxY = Math.max(maxY, pt.y);
    }
  }

  if (!Number.isFinite(minX) || !Number.isFinite(minY)) {
    return { pins: [], width: 100, height: 60 };
  }

  minX -= safePadding;
  maxX += safePadding;
  minY -= safePadding;
  maxY += safePadding;

  const width = Math.max(safeSpacing, maxX - minX);
  const height = Math.max(safeSpacing, maxY - minY);
  const cols = Math.max(2, Math.floor(width / safeSpacing));
  const rows = Math.max(2, Math.floor(height / safeSpacing));
  const actualCols =
    cols * rows > maxPins
      ? Math.max(2, Math.floor(cols * Math.sqrt(maxPins / (cols * rows))))
      : cols;
  const actualRows =
    cols * rows > maxPins
      ? Math.max(2, Math.floor(rows * Math.sqrt(maxPins / (cols * rows))))
      : rows;
  const stepX = width / actualCols;
  const stepY = height / actualRows;
  const centerX = (minX + maxX) * 0.5;
  const centerY = (minY + maxY) * 0.5;

  const insideMask = new Uint8Array(actualCols * actualRows);
  for (let r = 0; r < actualRows; r += 1) {
    const wy = minY + (r + 0.5) * stepY;
    for (let c = 0; c < actualCols; c += 1) {
      const wx = minX + (c + 0.5) * stepX;
      for (const poly of polygons) {
        if (pointInPolygon(wx, wy, poly)) {
          insideMask[r * actualCols + c] = 1;
          break;
        }
      }
    }
  }

  const pins: PinArtPin[] = [];
  for (let r = 0; r < actualRows; r += 1) {
    const wy = minY + (r + 0.5) * stepY;
    for (let c = 0; c < actualCols; c += 1) {
      const wx = minX + (c + 0.5) * stepX;
      let heightFactor = insideMask[r * actualCols + c] ? 1 : 0;
      if (heightFactor === 0) {
        let neighbors = 0;
        for (let dr = -1; dr <= 1; dr += 1) {
          for (let dc = -1; dc <= 1; dc += 1) {
            const nr = r + dr;
            const nc = c + dc;
            if (nr >= 0 && nr < actualRows && nc >= 0 && nc < actualCols) {
              neighbors += insideMask[nr * actualCols + nc];
            }
          }
        }
        if (neighbors > 0) {
          heightFactor = Math.min(0.45, neighbors * 0.08);
        }
      }
      const lx = wx - centerX;
      pins.push({
        x: lx,
        y: wy - centerY,
        heightFactor,
        nx: Math.max(-1, Math.min(1, lx / Math.max(1, width * 0.5))),
      });
    }
  }

  return { pins, width, height };
}

export function computePinDisplacement(
  pin: PinArtPin,
  elapsedTime: number,
  pushDepth: number,
  waveSpeed: number,
  isStatic: boolean,
): { z: number; mix: number } {
  const safeDepth = Number.isFinite(pushDepth) && pushDepth > 0 ? pushDepth : 28;
  if (isStatic) {
    return { z: pin.heightFactor * safeDepth, mix: pin.heightFactor };
  }
  const safeSpeed = Number.isFinite(waveSpeed) && waveSpeed > 0 ? waveSpeed : 1.5;
  const press = 0.55 + 0.45 * Math.sin(elapsedTime * safeSpeed - pin.nx * 2.2);
  const eased = Math.max(0, Math.min(1, pin.heightFactor * (0.35 + 0.65 * press)));
  return { z: eased * safeDepth, mix: eased };
}
