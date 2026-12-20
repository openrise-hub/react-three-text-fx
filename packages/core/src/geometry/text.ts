import * as THREE from "three";
import { TextGeometry } from "three/examples/jsm/geometries/TextGeometry.js";
import type { Font } from "three/examples/jsm/loaders/FontLoader.js";

export type TextGeometryOptions = {
  font: Font;
  fontSize: number;
  depth: number;
  curveSegments: number;
  bevelSize: number;
  bevelThickness: number;
};

export type PositionedLineGeometry = {
  geometry: TextGeometry;
  yOffset: number;
};

export type GlyphGeometryItem = {
  char: string;
  geometry: TextGeometry;
};

const TEXT_KEY_SEPARATOR = "\u0000";

export function normalizeTextLines(text: string | string[]): string[] {
  return Array.isArray(text) ? text : [text];
}

export function getTextKey(text: string | string[]): string {
  return normalizeTextLines(text).join(TEXT_KEY_SEPARATOR);
}

export function computeResponsiveScale(width: number, height: number): number {
  const baseWidth = 1200;
  const aspectRatio = width / Math.max(1, height);
  const aspectScale = aspectRatio < 0.8 ? 0.7 : aspectRatio < 1 ? 0.85 : 1;
  const widthScale = Math.min(1, Math.max(0.1, width) / baseWidth);
  return widthScale * aspectScale;
}

export function centerGeometry(geometry: THREE.BufferGeometry): THREE.BufferGeometry {
  geometry.computeBoundingBox();
  if (!geometry.boundingBox) {
    return geometry;
  }

  const centerOffset = new THREE.Vector3();
  geometry.boundingBox.getCenter(centerOffset);
  geometry.translate(-centerOffset.x, -centerOffset.y, -centerOffset.z);
  return geometry;
}

export function computeLineYOffset(
  lineIndex: number,
  lineCount: number,
  lineHeight: number,
): number {
  const totalHeight = lineCount * lineHeight;
  return totalHeight / 2 - lineIndex * lineHeight - lineHeight / 2;
}

export function buildCenteredLineGeometries(
  lines: string[],
  options: TextGeometryOptions,
): PositionedLineGeometry[] {
  const lineHeight = options.fontSize * 1.3;
  return lines.map((lineText, lineIndex) => {
    const geometry = new TextGeometry(lineText, {
      font: options.font,
      size: options.fontSize,
      depth: options.depth,
      curveSegments: options.curveSegments,
      bevelEnabled: true,
      bevelSize: options.bevelSize,
      bevelThickness: options.bevelThickness,
    });

    centerGeometry(geometry);

    return {
      geometry,
      yOffset: computeLineYOffset(lineIndex, lines.length, lineHeight),
    };
  });
}

export function splitRenderableGlyphs(text: string): string[] {
  return Array.from(text).filter((char) => char.trim().length > 0);
}

export function buildGlyphGeometries(
  text: string,
  options: TextGeometryOptions,
): GlyphGeometryItem[] {
  const glyphs = splitRenderableGlyphs(text);
  return glyphs.map((char) => {
    const geometry = new TextGeometry(char, {
      font: options.font,
      size: options.fontSize,
      depth: options.depth,
      curveSegments: options.curveSegments,
      bevelEnabled: true,
      bevelSize: options.bevelSize,
      bevelThickness: options.bevelThickness,
    });
    centerGeometry(geometry);
    return { char, geometry };
  });
}
