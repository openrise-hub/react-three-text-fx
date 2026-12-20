import type { Font } from "three/examples/jsm/loaders/FontLoader.js";
import { computeLineYOffset } from "./text";

export type Point2D = {
  x: number;
  y: number;
};

export type PolygonWithHoles = {
  outer: Point2D[];
  holes: Point2D[][];
};

export type VoxelCell = {
  x: number;
  y: number;
  z: number;
  seed: number;
};

export type VoxelSampleOptions = {
  voxelSize: number;
  depthLayers: number;
  maxVoxels?: number;
};

export type VoxelInstancePose = {
  position: [number, number, number];
  rotation: [number, number, number];
};

function pointInRing(px: number, py: number, ring: Point2D[]): boolean {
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
  const raw = Math.sin(index * 12.9898 + 78.233) * 43758.5453;
  return raw - Math.floor(raw);
}

export function voxelizePolygonShapes(
  polygons: PolygonWithHoles[],
  options: VoxelSampleOptions,
): VoxelCell[] {
  if (polygons.length === 0 || options.voxelSize <= 0) {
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

  const maxVoxels = Math.max(1, options.maxVoxels ?? 4500);
  const depthLayers = Math.max(1, Math.floor(options.depthLayers));
  const step = options.voxelSize;
  const centerX = (minX + maxX) * 0.5;
  const centerY = (minY + maxY) * 0.5;
  const cells: VoxelCell[] = [];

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

      for (let layer = 0; layer < depthLayers; layer += 1) {
        if (cells.length >= maxVoxels) {
          return cells;
        }
        const z = (layer - (depthLayers - 1) * 0.5) * step;
        cells.push({
          x: x - centerX,
          y: y - centerY,
          z,
          seed: seededUnit(cells.length + 1),
        });
      }
    }
  }

  return cells;
}

export function extractFontPolygons(
  font: Font,
  lines: string[],
  fontSize: number,
  curveSegments: number,
): PolygonWithHoles[] {
  const polygons: PolygonWithHoles[] = [];
  const lineHeight = fontSize * 1.3;

  lines.forEach((lineText, lineIndex) => {
    const shapes = font.generateShapes(lineText, fontSize);
    if (shapes.length === 0) {
      return;
    }

    let minX = Number.POSITIVE_INFINITY;
    let maxX = Number.NEGATIVE_INFINITY;
    let minY = Number.POSITIVE_INFINITY;
    let maxY = Number.NEGATIVE_INFINITY;

    const linePolys = shapes.map((shape) => {
      const outer = shape.getPoints(curveSegments).map((p) => {
        minX = Math.min(minX, p.x);
        maxX = Math.max(maxX, p.x);
        minY = Math.min(minY, p.y);
        maxY = Math.max(maxY, p.y);
        return { x: p.x, y: p.y };
      });
      const holes = shape.holes.map((hole) =>
        hole.getPoints(curveSegments).map((p) => ({ x: p.x, y: p.y })),
      );
      return { outer, holes };
    });

    const centerX = Number.isFinite(minX) ? (minX + maxX) * 0.5 : 0;
    const centerY = Number.isFinite(minY) ? (minY + maxY) * 0.5 : 0;
    const yOffset = computeLineYOffset(lineIndex, lines.length, lineHeight);

    for (const poly of linePolys) {
      polygons.push({
        outer: poly.outer.map((p) => ({ x: p.x - centerX, y: p.y - centerY + yOffset })),
        holes: poly.holes.map((ring) =>
          ring.map((p) => ({ x: p.x - centerX, y: p.y - centerY + yOffset })),
        ),
      });
    }
  });

  return polygons;
}

export function computeVoxelInstancePose(
  voxel: VoxelCell,
  elapsedTime: number,
  waveAmplitude: number,
  tumble: number,
  reducedMotion: boolean,
): VoxelInstancePose {
  if (reducedMotion) {
    return {
      position: [voxel.x, voxel.y, voxel.z],
      rotation: [0, 0, 0],
    };
  }

  const wave = Math.sin(voxel.x * 0.045 + elapsedTime * 2.2 + voxel.seed * 6.2831853);
  const pulse = 0.5 + 0.5 * wave;
  const offsetZ = wave * waveAmplitude;
  const rot = pulse * tumble * 0.65;

  return {
    position: [voxel.x, voxel.y, voxel.z + offsetZ],
    rotation: [rot, rot * 0.85, 0],
  };
}
