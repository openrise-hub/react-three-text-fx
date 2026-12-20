import { describe, expect, it } from "vitest";
import { computeDrumAngle, DRUM_ALPHABET } from "../geometry/drum";
import { createMobiusGeometry } from "../geometry/mobius";
import { computeRibbonBandPoses } from "../geometry/ribbon";
import { computeSplitFlapState, SPLIT_FLAP_CHARSET } from "../geometry/splitflap";

describe("mechanical and kinetic text geometry math", () => {
  it("computes split-flap cycling state and locks target character under reduced motion", () => {
    const state = computeSplitFlapState("A", 1.25, 0, SPLIT_FLAP_CHARSET, false);
    expect(state.flapAngle).toBeGreaterThanOrEqual(0);
    expect(state.flapAngle).toBeLessThanOrEqual(Math.PI);
    expect(SPLIT_FLAP_CHARSET).toContain(state.currentChar);
    expect(SPLIT_FLAP_CHARSET).toContain(state.nextChar);

    const locked = computeSplitFlapState("X", 1.25, 0, SPLIT_FLAP_CHARSET, true);
    expect(locked.currentChar).toBe("X");
    expect(locked.nextChar).toBe("X");
    expect(locked.flapAngle).toBe(0);
  });

  it("computes staggered cylinder drum angles snapping cleanly at progress 1 or reduced motion", () => {
    const targetIdx = DRUM_ALPHABET.indexOf("B");
    const expected = (targetIdx / DRUM_ALPHABET.length) * Math.PI * 2;

    const mid = computeDrumAngle("B", 1, 5, 0.35, false);
    expect(Number.isFinite(mid)).toBe(true);

    const done = computeDrumAngle("B", 1, 5, 1, false);
    expect(done % (Math.PI * 2)).toBeCloseTo(expected, 4);

    const staticAngle = computeDrumAngle("B", 1, 5, 0.25, true);
    expect(staticAngle).toBeCloseTo(expected, 4);
  });

  it("builds a finite parametric Mobius strip with normals and UVs", () => {
    const geometry = createMobiusGeometry(105, 44, 96, 16);
    const pos = geometry.getAttribute("position");
    const normal = geometry.getAttribute("normal");
    const uv = geometry.getAttribute("uv");

    expect(pos.count).toBeGreaterThan(0);
    expect(normal.count).toBe(pos.count);
    expect(uv.count).toBe(pos.count);

    for (let i = 0; i < Math.min(40, pos.count); i += 1) {
      expect(Number.isFinite(pos.getX(i))).toBe(true);
      expect(Number.isFinite(pos.getY(i))).toBe(true);
      expect(Number.isFinite(pos.getZ(i))).toBe(true);
    }
    geometry.dispose();

    const clamped = createMobiusGeometry(-10, 0, 2, 1);
    expect(clamped.getAttribute("position").count).toBeGreaterThan(0);
    clamped.dispose();
  });

  it("computes parallel ribbon band poses with alternating scroll directions", () => {
    const bands = computeRibbonBandPoses(5, 34, 0.45);
    expect(bands.length).toBe(5);
    expect(bands[0].direction).toBe(1);
    expect(bands[1].direction).toBe(-1);
    expect(bands[2].direction).toBe(1);

    for (let i = 1; i < bands.length; i += 1) {
      expect(bands[i].y).toBeLessThan(bands[i - 1].y);
    }
  });
});
