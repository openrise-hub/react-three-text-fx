import { describe, expect, it } from "vitest";
import { computeDominoPose, sampleDominoCells } from "../geometry/domino";

describe("domino chain geometry helpers", () => {
  it("samples domino positions strictly inside glyph polygons", () => {
    const square = [
      {
        outer: [
          { x: -20, y: -20 },
          { x: 20, y: -20 },
          { x: 20, y: 20 },
          { x: -20, y: 20 },
        ],
        holes: [],
      },
    ];

    const cells = sampleDominoCells(square, { spacing: 10, maxDominoes: 100 });
    expect(cells.length).toBeGreaterThan(0);
    for (const cell of cells) {
      expect(cell.nx).toBeGreaterThanOrEqual(-1);
      expect(cell.nx).toBeLessThanOrEqual(1);
    }
  });

  it("returns flat standing poses when reduced motion is active", () => {
    const pose = computeDominoPose({ x: 0, y: 0, nx: 0, ny: 0, seed: 0.5 }, 2.1, 1.5, 1.2, true);
    expect(pose.tiltX).toBe(0);
    expect(pose.accentMix).toBe(0);
  });

  it("topples tiles smoothly and clamps tilt angle bounds", () => {
    const cell = { x: 0, y: 0, nx: 0, ny: 0, seed: 0.1 };
    const toppled = computeDominoPose(cell, 1.0, 1.0, 1.2, false);
    const recovered = computeDominoPose(cell, 3.2, 1.0, 1.2, false);
    expect(toppled.tiltX).toBeCloseTo(1.2, 5);
    expect(toppled.accentMix).toBeCloseTo(1, 5);
    expect(recovered.tiltX).toBeCloseTo(0, 5);
  });
});
