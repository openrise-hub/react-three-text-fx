import { describe, expect, it } from "vitest";
import { computeGlyphOrbitTransform } from "../geometry/orbit";

describe("orbit glyph transform math", () => {
  it("places glyphs at the requested orbital radius and handles single or empty counts", () => {
    const transform = computeGlyphOrbitTransform({
      index: 0,
      total: 4,
      radius: 140,
      tilt: 0,
      phase: 0,
      direction: "clockwise",
    });

    const radialDistance = Math.hypot(transform.position[0], transform.position[2]);
    expect(radialDistance).toBeCloseTo(140, 5);
    expect(transform.position[1]).toBeCloseTo(0, 5);

    const single = computeGlyphOrbitTransform({
      index: 0,
      total: 1,
      radius: 100,
      tilt: 0.2,
      phase: 0,
      direction: "clockwise",
    });
    expect(Number.isFinite(single.position[0])).toBe(true);

    const empty = computeGlyphOrbitTransform({
      index: 0,
      total: 0,
      radius: 100,
      tilt: 0.2,
      phase: 0,
      direction: "clockwise",
    });
    expect(empty.position).toEqual([0, 0, 0]);
  });

  it("applies tilt to vertical elevation and reverses direction cleanly", () => {
    const cw = computeGlyphOrbitTransform({
      index: 0,
      total: 4,
      radius: 120,
      tilt: 0.35,
      phase: Math.PI / 2,
      direction: "clockwise",
    });
    const ccw = computeGlyphOrbitTransform({
      index: 0,
      total: 4,
      radius: 120,
      tilt: 0.35,
      phase: Math.PI / 2,
      direction: "counterclockwise",
    });

    expect(cw.position[0]).toBeCloseTo(-ccw.position[0], 5);
    expect(Math.abs(cw.position[1])).toBeGreaterThan(0);
    expect(Math.hypot(...cw.position)).toBeCloseTo(120, 4);
  });
});
