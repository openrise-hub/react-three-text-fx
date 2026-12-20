import * as THREE from "three";
import type { Font } from "three/examples/jsm/loaders/FontLoader.js";
import { computeLineYOffset } from "./text";

export function buildStrokeLineGeometry(contours: THREE.Vector2[][]): THREE.BufferGeometry {
  let segmentCount = 0;
  for (const contour of contours) {
    if (contour.length >= 2) {
      segmentCount += contour.length - 1;
    }
  }

  const positions = new Float32Array(segmentCount * 2 * 3);
  const lineProgress = new Float32Array(segmentCount * 2);

  let writeIdx = 0;

  for (const contour of contours) {
    if (contour.length < 2) {
      continue;
    }

    let totalLen = 0;
    const cumulative = new Float32Array(contour.length);
    for (let i = 1; i < contour.length; i += 1) {
      totalLen += contour[i].distanceTo(contour[i - 1]);
      cumulative[i] = totalLen;
    }
    const safeTotal = Math.max(totalLen, 1e-4);

    for (let i = 0; i < contour.length - 1; i += 1) {
      const a = contour[i];
      const b = contour[i + 1];
      const p0 = cumulative[i] / safeTotal;
      const p1 = cumulative[i + 1] / safeTotal;

      const vOffset = writeIdx * 2;
      positions[vOffset * 3] = a.x;
      positions[vOffset * 3 + 1] = a.y;
      positions[vOffset * 3 + 2] = 0;

      positions[(vOffset + 1) * 3] = b.x;
      positions[(vOffset + 1) * 3 + 1] = b.y;
      positions[(vOffset + 1) * 3 + 2] = 0;

      lineProgress[vOffset] = p0;
      lineProgress[vOffset + 1] = p1;

      writeIdx += 1;
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("aLineProgress", new THREE.BufferAttribute(lineProgress, 1));
  return geometry;
}

export function extractFontStrokePaths(
  font: Font,
  lines: string[],
  fontSize: number,
  curveSegments: number,
): THREE.Vector2[][] {
  const contours: THREE.Vector2[][] = [];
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
    const lineContours: THREE.Vector2[][] = [];

    for (const shape of shapes) {
      const outer = shape.getPoints(curveSegments);
      if (outer.length >= 2) {
        lineContours.push(outer);
        for (const p of outer) {
          minX = Math.min(minX, p.x);
          maxX = Math.max(maxX, p.x);
          minY = Math.min(minY, p.y);
          maxY = Math.max(maxY, p.y);
        }
      }

      for (const hole of shape.holes) {
        const holePoints = hole.getPoints(curveSegments);
        if (holePoints.length >= 2) {
          lineContours.push(holePoints);
        }
      }
    }

    const centerX = Number.isFinite(minX) ? (minX + maxX) * 0.5 : 0;
    const centerY = Number.isFinite(minY) ? (minY + maxY) * 0.5 : 0;
    const yOffset = computeLineYOffset(lineIndex, lines.length, lineHeight);

    for (const contour of lineContours) {
      contours.push(contour.map((p) => new THREE.Vector2(p.x - centerX, p.y - centerY + yOffset)));
    }
  });

  return contours;
}
