import * as THREE from "three";
import type { PolygonWithHoles } from "./voxel";

export type AsciiCell = {
  x: number;
  y: number;
  col: number;
  row: number;
  seed: number;
};

export type AsciiSampleOptions = {
  cellSize: number;
  maxCells?: number;
};

export type AsciiCellState = {
  charIndex: number;
  brightness: number;
};

export const DEFAULT_ASCII_CHARSET = "0123456789ABCDEF";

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
  const raw = Math.sin(index * 15.731 + 61.913) * 43758.5453;
  return raw - Math.floor(raw);
}

export function sampleAsciiCells(
  polygons: PolygonWithHoles[],
  options: AsciiSampleOptions,
): AsciiCell[] {
  if (polygons.length === 0 || !Number.isFinite(options.cellSize) || options.cellSize <= 0) {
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

  const maxCells = Math.max(1, options.maxCells ?? 3200);
  const step = options.cellSize;
  const centerX = (minX + maxX) * 0.5;
  const centerY = (minY + maxY) * 0.5;
  const cells: AsciiCell[] = [];

  let col = 0;
  for (let x = minX + step * 0.5; x <= maxX; x += step) {
    let row = 0;
    for (let y = minY + step * 0.5; y <= maxY; y += step) {
      let inside = false;
      for (const poly of polygons) {
        if (pointInPolygonWithHoles(x, y, poly)) {
          inside = true;
          break;
        }
      }
      if (inside) {
        if (cells.length >= maxCells) {
          return cells;
        }
        cells.push({
          x: x - centerX,
          y: y - centerY,
          col,
          row,
          seed: seededUnit(cells.length + 1),
        });
      }
      row += 1;
    }
    col += 1;
  }

  return cells;
}

export function computeAsciiCellState(
  cell: AsciiCell,
  elapsedTime: number,
  rainSpeed: number,
  charsetLength: number,
  reducedMotion: boolean,
): AsciiCellState {
  const safeLen = Math.max(1, Math.floor(charsetLength));
  if (reducedMotion) {
    return {
      charIndex: Math.floor(cell.seed * safeLen) % safeLen,
      brightness: 1,
    };
  }

  const columnSpeed = 0.65 + (cell.col % 5) * 0.14;
  const wave = Math.sin(
    cell.row * 0.42 + elapsedTime * rainSpeed * columnSpeed + cell.seed * 6.28318,
  );
  const brightness = Math.max(0.28, Math.min(1, 0.64 + wave * 0.36));
  const rawIdx = Math.floor(cell.seed * safeLen + elapsedTime * rainSpeed * 1.8 + cell.row * 0.7);
  const charIndex = ((rawIdx % safeLen) + safeLen) % safeLen;

  return { charIndex, brightness };
}

export function createAsciiAtlasTexture(charset: string): THREE.CanvasTexture | null {
  if (typeof document === "undefined") {
    return null;
  }

  const chars = Array.from(charset.trim() || DEFAULT_ASCII_CHARSET).slice(0, 16);
  const cellPx = 64;
  const canvas = document.createElement("canvas");
  canvas.width = cellPx * chars.length;
  canvas.height = cellPx;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    return null;
  }

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#ffffff";
  ctx.font = `900 ${Math.floor(cellPx * 0.8)}px ui-monospace, SFMono-Regular, Menlo, monospace`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  for (let i = 0; i < chars.length; i += 1) {
    ctx.fillText(chars[i], i * cellPx + cellPx * 0.5, cellPx * 0.53);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.wrapS = THREE.ClampToEdgeWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.needsUpdate = true;
  return texture;
}
