import type * as THREE from "three";
import { sampleGeometrySurfacePoints } from "./particles";

export type ConstellationNode = {
  bx: number;
  by: number;
  bz: number;
  seed: number;
};

function seededUnit(index: number): number {
  const raw = Math.sin(index * 11.733 + 37.917) * 43758.5453;
  return raw - Math.floor(raw);
}

export function sampleConstellationNodes(
  geometry: THREE.BufferGeometry,
  nodeCount: number,
): ConstellationNode[] {
  const safeCount = Math.max(2, Math.min(800, Math.round(nodeCount)));
  const points = sampleGeometrySurfacePoints(geometry, safeCount);
  const nodes: ConstellationNode[] = [];

  for (let i = 0; i < safeCount; i += 1) {
    nodes.push({
      bx: points[i * 3],
      by: points[i * 3 + 1],
      bz: points[i * 3 + 2],
      seed: seededUnit(i + 1),
    });
  }

  return nodes;
}

export function buildConstellationLinkPairs(
  nodes: ConstellationNode[],
  linkDistance: number,
  maxLinks = 1400,
): Uint16Array {
  const safeDistSq = Math.max(1, linkDistance * linkDistance);
  const pairs: number[] = [];

  for (let i = 0; i < nodes.length; i += 1) {
    const a = nodes[i];
    for (let j = i + 1; j < nodes.length; j += 1) {
      const b = nodes[j];
      const dx = a.bx - b.bx;
      const dy = a.by - b.by;
      const dz = a.bz - b.bz;
      if (dx * dx + dy * dy + dz * dz <= safeDistSq) {
        pairs.push(i, j);
        if (pairs.length >= maxLinks * 2) {
          return new Uint16Array(pairs);
        }
      }
    }
  }

  return new Uint16Array(pairs);
}

export function computeConstellationFrame(
  nodes: ConstellationNode[],
  pairs: Uint16Array,
  elapsedTime: number,
  driftAmplitude: number,
  reducedMotion: boolean,
  pointPositions: Float32Array,
  linePositions: Float32Array,
): void {
  const amp = reducedMotion ? 0 : Math.max(0, driftAmplitude);

  for (let i = 0; i < nodes.length; i += 1) {
    const node = nodes[i];
    const phase = elapsedTime * 1.45 + node.seed * 6.28318;
    const px = node.bx + Math.sin(phase) * amp;
    const py = node.by + Math.cos(phase * 1.2) * amp;
    const pz = node.bz + Math.sin(phase * 0.8 + node.bx * 0.02) * amp * 0.8;

    pointPositions[i * 3] = px;
    pointPositions[i * 3 + 1] = py;
    pointPositions[i * 3 + 2] = pz;
  }

  for (let k = 0; k < pairs.length; k += 1) {
    const nodeIdx = pairs[k];
    linePositions[k * 3] = pointPositions[nodeIdx * 3];
    linePositions[k * 3 + 1] = pointPositions[nodeIdx * 3 + 1];
    linePositions[k * 3 + 2] = pointPositions[nodeIdx * 3 + 2];
  }
}
