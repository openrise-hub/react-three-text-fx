import { describe, expect, it } from "vitest";
import { buildClockworkGearLayout, buildSpurGearShape } from "../geometry/clockwork";

describe("clockwork gear geometry helpers", () => {
  it("builds a closed toothed gear shape with a center bore hole", () => {
    const shape = buildSpurGearShape(12, 36, 6, 10);
    const pts = shape.getPoints(4);
    expect(pts.length).toBeGreaterThan(24);
    expect(shape.holes.length).toBe(1);
  });

  it("meshes adjacent gears at exact pitch-radius distance with opposing tooth ratios", () => {
    const gears = buildClockworkGearLayout(360, 5);
    expect(gears.length).toBe(5);

    for (let i = 1; i < gears.length; i += 1) {
      const prev = gears[i - 1];
      const curr = gears[i];
      const dist = Math.hypot(curr.x - prev.x, curr.y - prev.y);
      expect(dist).toBeCloseTo(prev.pitchRadius + curr.pitchRadius, 4);
      expect(curr.speedRatio).toBeCloseTo((-prev.speedRatio * prev.teeth) / curr.teeth, 5);
      expect(Math.sign(curr.speedRatio)).toBe(-Math.sign(prev.speedRatio));
    }
  });
});
