import type * as THREE from "three";
import { tessellateGeometry } from "./tessellate";

export type StainedGlassGeometryOptions = {
  maxEdgeLength?: number;
  maxIterations?: number;
  maxTriangles?: number;
};

export function prepareStainedGlassGeometry(
  sourceGeometry: THREE.BufferGeometry,
  options: StainedGlassGeometryOptions = {},
): THREE.BufferGeometry {
  const maxEdgeLength = Number.isFinite(options.maxEdgeLength)
    ? Math.max(4, options.maxEdgeLength as number)
    : 14;
  const maxIterations = Number.isFinite(options.maxIterations)
    ? Math.max(0, Math.min(4, Math.floor(options.maxIterations as number)))
    : 3;
  const maxTriangles = Number.isFinite(options.maxTriangles)
    ? Math.max(500, Math.floor(options.maxTriangles as number))
    : 14000;

  const dense = tessellateGeometry(sourceGeometry, {
    maxEdgeLength,
    maxIterations,
    maxTriangles,
  });
  dense.computeVertexNormals();
  dense.computeBoundingBox();
  return dense;
}

export function computeStainedGlassCellCount(
  boundsWidth: number,
  boundsHeight: number,
  cellScale: number,
): number {
  const safeScale = Number.isFinite(cellScale) ? Math.max(0.02, cellScale) : 0.12;
  const w = Number.isFinite(boundsWidth) && boundsWidth > 0 ? boundsWidth : 100;
  const h = Number.isFinite(boundsHeight) && boundsHeight > 0 ? boundsHeight : 50;
  return Math.max(1, Math.round(w * safeScale * (h * safeScale)));
}
