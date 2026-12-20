import { describe, expect, it } from "vitest";
import { computeSliceLayerPoses } from "../geometry/slice";

describe("slice stack layer poses", () => {
  it("generates clamped slice count with monotonic z depth and bounded shadeFactor", () => {
    const poses = computeSliceLayerPoses({
      sliceCount: 12,
      sliceGap: 4.5,
      waveShear: 14,
      elapsedTime: 1.5,
      reducedMotion: false,
    });

    expect(poses.length).toBe(12);
    for (let i = 0; i < poses.length; i += 1) {
      expect(poses[i].shadeFactor).toBeGreaterThanOrEqual(0);
      expect(poses[i].shadeFactor).toBeLessThanOrEqual(1);
      if (i > 0) {
        expect(poses[i].z).toBeGreaterThan(poses[i - 1].z);
      }
    }

    const clamped = computeSliceLayerPoses({
      sliceCount: 99,
      sliceGap: 3,
      waveShear: 10,
      elapsedTime: 0,
      reducedMotion: false,
    });
    expect(clamped.length).toBe(24);
  });

  it("collapses wave shear cleanly under reduced motion", () => {
    const poses = computeSliceLayerPoses({
      sliceCount: 8,
      sliceGap: 5,
      waveShear: 18,
      elapsedTime: 2.4,
      reducedMotion: true,
    });

    expect(poses.length).toBe(8);
    for (const pose of poses) {
      expect(pose.offsetX).toBe(0);
      expect(pose.offsetY).toBe(0);
      expect(pose.rotationZ).toBe(0);
    }
  });
});
