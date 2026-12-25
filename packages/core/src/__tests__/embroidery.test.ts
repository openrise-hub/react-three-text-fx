import { describe, expect, it } from "vitest";
import { computeStitchReveal, sampleEmbroideryStitches } from "../geometry/embroidery";

describe("embroidery stitch geometry helpers", () => {
  it("samples stitches strictly sorted left-to-right with normalized sew order", () => {
    const rect = [
      {
        outer: [
          { x: -30, y: -15 },
          { x: 30, y: -15 },
          { x: 30, y: 15 },
          { x: -30, y: 15 },
        ],
        holes: [],
      },
    ];

    const stitches = sampleEmbroideryStitches(rect, { stitchSpacing: 6, stitchAngle: 0.65 });
    expect(stitches.length).toBeGreaterThan(0);
    expect(stitches[0].order).toBe(0);
    expect(stitches[stitches.length - 1].order).toBe(1);
    for (let i = 1; i < stitches.length; i += 1) {
      expect(stitches[i].x).toBeGreaterThanOrEqual(stitches[i - 1].x);
    }
  });

  it("reveals stitches progressively between zero and one", () => {
    expect(computeStitchReveal(0.8, 0)).toBe(0);
    expect(computeStitchReveal(0.0, 0.5)).toBe(1);
    expect(computeStitchReveal(0.8, 1)).toBe(1);
  });
});
