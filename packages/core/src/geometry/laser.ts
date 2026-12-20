import * as THREE from "three";

export type LaserSegmentRecord = {
  ax: number;
  ay: number;
  bx: number;
  by: number;
  p0: number;
  p1: number;
};

export type LaserContourTable = {
  geometry: THREE.BufferGeometry;
  segments: LaserSegmentRecord[];
  totalLength: number;
};

export function buildLaserContourSegments(contours: THREE.Vector2[][]): LaserContourTable {
  let totalLength = 0;
  const rawSegments: Array<{ ax: number; ay: number; bx: number; by: number; len: number }> = [];

  for (const contour of contours) {
    for (let i = 0; i < contour.length - 1; i += 1) {
      const a = contour[i];
      const b = contour[i + 1];
      const len = a.distanceTo(b);
      if (len < 1e-4) {
        continue;
      }
      rawSegments.push({ ax: a.x, ay: a.y, bx: b.x, by: b.y, len });
      totalLength += len;
    }
  }

  const safeTotal = Math.max(1e-4, totalLength);
  const positions = new Float32Array(rawSegments.length * 2 * 3);
  const progress = new Float32Array(rawSegments.length * 2);
  const segments: LaserSegmentRecord[] = [];
  let accum = 0;

  for (let i = 0; i < rawSegments.length; i += 1) {
    const seg = rawSegments[i];
    const p0 = accum / safeTotal;
    accum += seg.len;
    const p1 = accum / safeTotal;

    const v = i * 2;
    positions[v * 3] = seg.ax;
    positions[v * 3 + 1] = seg.ay;
    positions[v * 3 + 2] = 0;
    positions[(v + 1) * 3] = seg.bx;
    positions[(v + 1) * 3 + 1] = seg.by;
    positions[(v + 1) * 3 + 2] = 0;
    progress[v] = p0;
    progress[v + 1] = p1;

    segments.push({ ax: seg.ax, ay: seg.ay, bx: seg.bx, by: seg.by, p0, p1 });
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("aProgress", new THREE.BufferAttribute(progress, 1));
  return { geometry, segments, totalLength };
}

export function computeLaserHeadPosition(
  segments: LaserSegmentRecord[],
  progress: number,
): [number, number, number] {
  if (segments.length === 0) {
    return [0, 0, 0];
  }
  const p = Math.max(0, Math.min(1, progress));
  for (let i = 0; i < segments.length; i += 1) {
    const seg = segments[i];
    if (p <= seg.p1 || i === segments.length - 1) {
      const span = Math.max(1e-5, seg.p1 - seg.p0);
      const t = Math.max(0, Math.min(1, (p - seg.p0) / span));
      return [seg.ax + (seg.bx - seg.ax) * t, seg.ay + (seg.by - seg.ay) * t, 0];
    }
  }
  const last = segments[segments.length - 1];
  return [last.bx, last.by, 0];
}
