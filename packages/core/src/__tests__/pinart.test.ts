import { describe, expect, it } from "vitest";
import { buildPinArtGrid, computePinDisplacement } from "../geometry/pinart";

describe("pin art grid and displacement helpers", () => {
  it("builds a padded rectangular pin grid with elevated interior pins", () => {
    const square = [
      {
        outer: [
          { x: -16, y: -16 },
          { x: 16, y: -16 },
          { x: 16, y: 16 },
          { x: -16, y: 16 },
        ],
        holes: [],
      },
    ];

    const grid = buildPinArtGrid(square, { pinSpacing: 8, padding: 16, maxPins: 500 });
    expect(grid.pins.length).toBeGreaterThan(0);
    expect(grid.pins.some((p) => p.heightFactor === 1)).toBe(true);
    expect(grid.pins.some((p) => p.heightFactor === 0)).toBe(true);
    expect(grid.width).toBeCloseTo(64, 5);
  });

  it("computes static and animated pin displacement within depth bounds", () => {
    const pin = { x: 0, y: 0, heightFactor: 1, nx: 0 };
    const staticPose = computePinDisplacement(pin, 2, 30, 1.5, true);
    expect(staticPose.z).toBeCloseTo(30, 5);
    expect(staticPose.mix).toBeCloseTo(1, 5);

    const dynamicPose = computePinDisplacement(pin, 0.5, 30, 1.5, false);
    expect(dynamicPose.z).toBeGreaterThanOrEqual(0);
    expect(dynamicPose.z).toBeLessThanOrEqual(30);
  });
});
