import { describe, expect, it } from "vitest";
import {
  computeDominoFlipRotation,
  computeGlyphLinePositions,
  createInitialGlyphSpringState,
  stepMagneticGlyphSpring,
} from "../geometry/magnetic";

describe("magnetic glyph layout and spring physics", () => {
  it("centers glyph line positions around origin and preserves whitespace gaps", () => {
    const layout = computeGlyphLinePositions(
      [
        [
          { char: "A", width: 20 },
          { char: " ", width: 12 },
          { char: "B", width: 20 },
        ],
        [{ char: "C", width: 24 }],
      ],
      { fontSize: 60, letterSpacing: 4 },
    );

    expect(layout.length).toBe(3);
    expect(layout[0].char).toBe("A");
    expect(layout[1].char).toBe("B");
    expect(layout[2].char).toBe("C");

    const rowZeroCenter = (layout[0].baseX + layout[1].baseX) * 0.5;
    expect(rowZeroCenter).toBeCloseTo(0, 5);
    expect(layout[1].baseX).toBeGreaterThan(layout[0].baseX + 20);
    expect(layout[2].baseX).toBeCloseTo(0, 5);
    expect(layout[0].baseY).toBeGreaterThan(layout[2].baseY);
  });

  it("repels nearby glyphs from the pointer and settles cleanly at rest", () => {
    const state = createInitialGlyphSpringState();
    const params = {
      repelRadius: 120,
      repelStrength: 42,
      springStiffness: 120,
      springDamping: 14,
      waveTilt: 0.35,
    };

    stepMagneticGlyphSpring(state, [0, 0, 0], [10, 0, 0], true, params, 1 / 60, false);
    expect(Math.abs(state.dx) + Math.abs(state.dz)).toBeGreaterThan(0.01);
    expect(state.dx).toBeLessThan(0);

    for (let i = 0; i < 120; i += 1) {
      stepMagneticGlyphSpring(state, [0, 0, 0], [10, 0, 0], false, params, 1 / 60, false);
      expect(Number.isFinite(state.dx)).toBe(true);
      expect(Number.isFinite(state.dy)).toBe(true);
      expect(Number.isFinite(state.dz)).toBe(true);
      expect(Number.isFinite(state.rx)).toBe(true);
      expect(Number.isFinite(state.ry)).toBe(true);
    }

    expect(Math.abs(state.dx)).toBeLessThan(0.25);
    expect(Math.abs(state.dz)).toBeLessThan(0.25);
  });

  it("snaps spring state to rest when reduced motion is active", () => {
    const state = {
      dx: 12,
      dy: -6,
      dz: 18,
      rx: 0.3,
      ry: -0.25,
      vx: 5,
      vy: 4,
      vz: -3,
      vrx: 1,
      vry: -1,
    };
    stepMagneticGlyphSpring(
      state,
      [0, 0, 0],
      [0, 0, 0],
      true,
      {
        repelRadius: 120,
        repelStrength: 42,
        springStiffness: 120,
        springDamping: 14,
        waveTilt: 0.35,
      },
      1 / 60,
      true,
    );

    expect(state.dx).toBe(0);
    expect(state.dy).toBe(0);
    expect(state.dz).toBe(0);
    expect(state.rx).toBe(0);
    expect(state.ry).toBe(0);
  });

  it("computes deterministic staggered domino flip rotations", () => {
    const start = computeDominoFlipRotation(0, 5, 0);
    const midFirst = computeDominoFlipRotation(0, 5, 0.2);
    const midLast = computeDominoFlipRotation(4, 5, 0.2);
    const end = computeDominoFlipRotation(4, 5, 1);

    expect(start).toBeCloseTo(0, 5);
    expect(end).toBeCloseTo(0, 5);
    expect(midFirst).not.toBe(midLast);
    expect(Number.isFinite(midFirst)).toBe(true);
    expect(Number.isFinite(midLast)).toBe(true);
  });
});
