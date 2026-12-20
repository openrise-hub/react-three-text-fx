import { describe, expect, it } from "vitest";
import { computeTrailLayerPoses, type TrailPattern } from "../geometry/trail";

describe("trail echo layer pose math", () => {
  it("generates exact trail count with monotonic opacity decay across patterns", () => {
    const patterns: TrailPattern[] = ["lissajous", "orbit", "wave"];

    for (const pattern of patterns) {
      const poses = computeTrailLayerPoses({
        trailCount: 8,
        trailSpread: 0.14,
        motionRadius: 36,
        hueSpread: 0.28,
        pattern,
        elapsedTime: 1.4,
        reducedMotion: false,
      });

      expect(poses.length).toBe(8);
      expect(poses[0].opacity).toBe(1);
      expect(poses[0].scale).toBe(1);
      expect(poses[0].hueShift).toBe(0);

      for (let i = 1; i < poses.length; i += 1) {
        expect(poses[i].opacity).toBeLessThan(poses[i - 1].opacity);
        expect(poses[i].opacity).toBeGreaterThan(0);
        expect(poses[i].hueShift).toBeGreaterThan(poses[i - 1].hueShift);
        for (const coord of poses[i].position) {
          expect(Number.isFinite(coord)).toBe(true);
        }
      }
    }
  });

  it("collapses trail offsets cleanly when reduced motion is active", () => {
    const poses = computeTrailLayerPoses({
      trailCount: 6,
      trailSpread: 0.18,
      motionRadius: 42,
      hueSpread: 0.3,
      pattern: "lissajous",
      elapsedTime: 3.1,
      reducedMotion: true,
    });

    expect(poses.length).toBe(6);
    for (const pose of poses) {
      expect(pose.position).toEqual([0, 0, 0]);
      expect(pose.rotation).toEqual([0, 0, 0]);
      expect(Number.isFinite(pose.scale)).toBe(true);
    }
  });
});
