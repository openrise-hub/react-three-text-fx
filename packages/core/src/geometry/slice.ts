import * as THREE from "three";
import type { Font } from "three/examples/jsm/loaders/FontLoader.js";
import { centerGeometry, computeLineYOffset } from "./text";

export type SliceLineGeometry = {
  geometry: THREE.ShapeGeometry;
  yOffset: number;
};

export type SlicePoseOptions = {
  sliceCount: number;
  sliceGap: number;
  waveShear: number;
  elapsedTime: number;
  reducedMotion: boolean;
};

export type SliceLayerPose = {
  z: number;
  offsetX: number;
  offsetY: number;
  rotationZ: number;
  shadeFactor: number;
};

export function buildCenteredSliceGeometries(
  font: Font,
  lines: string[],
  fontSize: number,
  curveSegments: number,
): SliceLineGeometry[] {
  const lineHeight = fontSize * 1.3;
  return lines.map((lineText, lineIndex) => {
    const shapes = font.generateShapes(lineText, fontSize);
    const geometry = new THREE.ShapeGeometry(shapes, curveSegments);
    centerGeometry(geometry);
    return {
      geometry,
      yOffset: computeLineYOffset(lineIndex, lines.length, lineHeight),
    };
  });
}

export function computeSliceLayerPoses(options: SlicePoseOptions): SliceLayerPose[] {
  const safeCount = Math.max(3, Math.min(24, Math.round(options.sliceCount)));
  const safeGap = Math.max(0.5, options.sliceGap);
  const poses: SliceLayerPose[] = [];

  for (let i = 0; i < safeCount; i += 1) {
    const ratio = i / Math.max(1, safeCount - 1);
    const z = (i - (safeCount - 1) * 0.5) * safeGap;

    if (options.reducedMotion) {
      poses.push({
        z,
        offsetX: 0,
        offsetY: 0,
        rotationZ: 0,
        shadeFactor: ratio,
      });
      continue;
    }

    const phase = options.elapsedTime * 1.65 - ratio * 2.4;
    const envelope = 1 - ratio * 0.45;
    poses.push({
      z,
      offsetX: Math.sin(phase) * options.waveShear * envelope,
      offsetY: Math.cos(phase * 0.85) * options.waveShear * 0.32 * envelope,
      rotationZ: Math.sin(phase * 0.7) * 0.04 * envelope,
      shadeFactor: ratio,
    });
  }

  return poses;
}
