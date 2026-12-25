import { describe, expect, it } from "vitest";
import { buildAccordionGeometry, updateAccordionPositions } from "../geometry/accordion";

describe("accordion concertina geometry helpers", () => {
  it("preserves exact panel arc length across folded states", () => {
    const width = 320;
    const folds = 8;
    const geometry = buildAccordionGeometry(width, 120, folds);
    updateAccordionPositions(geometry, 0.55, width, folds);

    const pos = geometry.getAttribute("position");
    const uv = geometry.getAttribute("uv");
    const panelWidth = width / folds;

    for (let i = 0; i < pos.count; i += 3) {
      let maxSeg = 0;
      for (let a = 0; a < 3; a += 1) {
        for (let b = a + 1; b < 3; b += 1) {
          const ua = Math.round(uv.getX(i + a) * folds);
          const ub = Math.round(uv.getX(i + b) * folds);
          if (Math.abs(ua - ub) === 1 && Math.abs(uv.getY(i + a) - uv.getY(i + b)) < 0.01) {
            const dx = pos.getX(i + b) - pos.getX(i + a);
            const dz = pos.getZ(i + b) - pos.getZ(i + a);
            maxSeg = Math.hypot(dx, dz);
            expect(maxSeg).toBeCloseTo(panelWidth, 4);
          }
        }
      }
    }

    geometry.dispose();
  });

  it("compresses total X span monotonically as foldAmount increases", () => {
    const geometry = buildAccordionGeometry(360, 120, 6);
    updateAccordionPositions(geometry, 0, 360, 6);
    const flatSpan = (geometry.boundingBox?.max.x ?? 0) - (geometry.boundingBox?.min.x ?? 0);

    updateAccordionPositions(geometry, 0.7, 360, 6);
    const foldedSpan = (geometry.boundingBox?.max.x ?? 0) - (geometry.boundingBox?.min.x ?? 0);

    expect(flatSpan).toBeCloseTo(360, 3);
    expect(foldedSpan).toBeLessThan(flatSpan);

    geometry.dispose();
  });
});
