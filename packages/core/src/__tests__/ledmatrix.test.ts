import { describe, expect, it } from "vitest";
import { rasterizeMarqueeBitmap, sampleLedGridFrame } from "../geometry/ledmatrix";

describe("LED matrix bitmap helpers", () => {
  it("rasterizes uppercase text with expected dimensions and lit pixels", () => {
    const bitmap = rasterizeMarqueeBitmap("fx!");
    expect(bitmap.rows).toBe(7);
    expect(bitmap.cols).toBe(3 * 6 + 4);
    expect(bitmap.pixels.length).toBe(bitmap.cols * bitmap.rows);
    const litCount = bitmap.pixels.reduce((sum, val) => sum + val, 0);
    expect(litCount).toBeGreaterThan(20);
  });

  it("handles empty input and unknown characters with fallback glyphs", () => {
    const emptyBitmap = rasterizeMarqueeBitmap("   ");
    const fallbackBitmap = rasterizeMarqueeBitmap("~");
    expect(emptyBitmap.cols).toBeGreaterThan(0);
    expect(fallbackBitmap.pixels.some((val) => val === 1)).toBe(true);
  });

  it("wraps scrolled frames cleanly with modular horizontal indexing", () => {
    const bitmap = rasterizeMarqueeBitmap("AB");
    const frame0 = sampleLedGridFrame(bitmap, 16, 9, 0);
    const frameWrapped = sampleLedGridFrame(bitmap, 16, 9, bitmap.cols);
    const frameNegWrapped = sampleLedGridFrame(bitmap, 16, 9, -bitmap.cols);

    expect(frame0.length).toBe(16 * 9);
    expect(Array.from(frame0)).toEqual(Array.from(frameWrapped));
    expect(Array.from(frame0)).toEqual(Array.from(frameNegWrapped));
    expect(frame0.some((v) => v === 1)).toBe(true);
  });
});
