import * as THREE from "three";
import { describe, expect, it } from "vitest";
import {
  centerGeometry,
  computeLineYOffset,
  computeResponsiveScale,
  getTextKey,
  normalizeTextLines,
  splitRenderableGlyphs,
} from "../geometry/text";

describe("shared text geometry helpers", () => {
  it("normalizes single and multi-line text with stable keys", () => {
    expect(normalizeTextLines("HELLO")).toEqual(["HELLO"]);
    expect(normalizeTextLines(["LINE 1", "LINE 2"])).toEqual(["LINE 1", "LINE 2"]);
    expect(getTextKey(["A", "B"])).toBe(getTextKey(["A", "B"]));
    expect(getTextKey(["A", "B"])).not.toBe(getTextKey(["AB"]));
  });

  it("computes responsive viewport scale with safe bounds", () => {
    expect(computeResponsiveScale(1200, 800)).toBeCloseTo(1, 5);
    expect(computeResponsiveScale(600, 800)).toBeCloseTo(0.35, 5);
    expect(computeResponsiveScale(400, 0)).toBeGreaterThan(0);
    expect(computeResponsiveScale(2400, 1200)).toBeCloseTo(1, 5);
  });

  it("centers geometry around the bounding box origin", () => {
    const geometry = new THREE.BoxGeometry(10, 4, 2);
    geometry.translate(15, -8, 6);

    centerGeometry(geometry);
    geometry.computeBoundingBox();
    const center = new THREE.Vector3();
    geometry.boundingBox?.getCenter(center);

    expect(center.x).toBeCloseTo(0, 5);
    expect(center.y).toBeCloseTo(0, 5);
    expect(center.z).toBeCloseTo(0, 5);
    geometry.dispose();
  });

  it("stacks multi-line y offsets symmetrically around zero", () => {
    const lineHeight = 52;
    const y0 = computeLineYOffset(0, 2, lineHeight);
    const y1 = computeLineYOffset(1, 2, lineHeight);
    expect(y0).toBeCloseTo(26, 5);
    expect(y1).toBeCloseTo(-26, 5);
    expect(computeLineYOffset(0, 1, lineHeight)).toBeCloseTo(0, 5);
  });

  it("splits text into renderable glyphs while skipping whitespace", () => {
    const glyphs = splitRenderableGlyphs("A B\nC");
    expect(glyphs).toEqual(["A", "B", "C"]);
    expect(splitRenderableGlyphs("   ")).toEqual([]);
  });
});
