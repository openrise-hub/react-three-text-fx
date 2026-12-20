import { describe, expect, it } from "vitest";
import { computeFlipDotPose, sampleFlipDotGrid } from "../geometry/flipdot";
import type { PolygonWithHoles } from "../geometry/voxel";

const SQUARE_WITH_HOLE: PolygonWithHoles[] = [
  {
    outer: [
      { x: 0, y: 0 },
      { x: 100, y: 0 },
      { x: 100, y: 100 },
      { x: 0, y: 100 },
    ],
    holes: [
      [
        { x: 35, y: 35 },
        { x: 65, y: 35 },
        { x: 65, y: 65 },
        { x: 35, y: 65 },
      ],
    ],
  },
];

describe("flip-dot grid sampling and pose animation", () => {
  it("samples centered 2D dots respecting holes and maxDots cap", () => {
    const dots = sampleFlipDotGrid(SQUARE_WITH_HOLE, { dotSpacing: 10, maxDots: 200 });
    expect(dots.length).toBeGreaterThan(0);
    expect(dots.length).toBeLessThanOrEqual(200);

    const holeDot = dots.find((dot) => Math.abs(dot.x) < 10 && Math.abs(dot.y) < 10);
    expect(holeDot).toBeUndefined();

    for (const dot of dots) {
      expect(dot.nx).toBeGreaterThanOrEqual(-1);
      expect(dot.nx).toBeLessThanOrEqual(1);
      expect(dot.ny).toBeGreaterThanOrEqual(-1);
      expect(dot.ny).toBeLessThanOrEqual(1);
    }

    const capped = sampleFlipDotGrid(SQUARE_WITH_HOLE, { dotSpacing: 4, maxDots: 40 });
    expect(capped.length).toBeLessThanOrEqual(40);
  });

  it("computes bounded flip angle and lit factor, freezing flat under reduced motion", () => {
    const cell = { x: 10, y: 5, nx: 0.25, ny: -0.1, seed: 0.42 };
    const animated = computeFlipDotPose(cell, 1.35, 2.6, 1.2, false);

    expect(Number.isFinite(animated.flipAngle)).toBe(true);
    expect(animated.flipAngle).toBeGreaterThanOrEqual(0);
    expect(animated.flipAngle).toBeLessThanOrEqual(Math.PI);
    expect(animated.litFactor).toBeGreaterThanOrEqual(0);
    expect(animated.litFactor).toBeLessThanOrEqual(1);

    const staticPose = computeFlipDotPose(cell, 1.35, 2.6, 1.2, true);
    expect(staticPose.flipAngle).toBe(0);
    expect(staticPose.litFactor).toBe(1);
  });
});
