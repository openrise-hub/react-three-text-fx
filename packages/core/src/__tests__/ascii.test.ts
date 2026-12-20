import { describe, expect, it } from "vitest";
import { computeAsciiCellState, sampleAsciiCells } from "../geometry/ascii";
import type { PolygonWithHoles } from "../geometry/voxel";
import { createAsciiInstancedMaterial } from "../shaders/ascii";

const SQUARE_WITH_HOLE: PolygonWithHoles[] = [
  {
    outer: [
      { x: 0, y: 0 },
      { x: 100, y: 0 },
      { x: 100, y: 100 },
      { x: 0, y: 100 },
    ],
    holes: [
      [
        { x: 35, y: 35 },
        { x: 65, y: 35 },
        { x: 65, y: 65 },
        { x: 35, y: 65 },
      ],
    ],
  },
];

describe("ascii matrix grid sampling and instanced shader", () => {
  it("samples centered cells respecting holes and maxCells cap", () => {
    const cells = sampleAsciiCells(SQUARE_WITH_HOLE, { cellSize: 10, maxCells: 200 });
    expect(cells.length).toBeGreaterThan(0);
    expect(cells.length).toBeLessThanOrEqual(200);

    const holeCell = cells.find((c) => Math.abs(c.x) < 10 && Math.abs(c.y) < 10);
    expect(holeCell).toBeUndefined();

    const capped = sampleAsciiCells(SQUARE_WITH_HOLE, { cellSize: 4, maxCells: 45 });
    expect(capped.length).toBeLessThanOrEqual(45);
  });

  it("computes bounded charIndex and brightness, locking full brightness under reduced motion", () => {
    const cell = { x: 10, y: 20, col: 3, row: 5, seed: 0.44 };
    const animated = computeAsciiCellState(cell, 2.35, 2.2, 16, false);
    expect(animated.charIndex).toBeGreaterThanOrEqual(0);
    expect(animated.charIndex).toBeLessThan(16);
    expect(animated.brightness).toBeGreaterThanOrEqual(0);
    expect(animated.brightness).toBeLessThanOrEqual(1);

    const frozen = computeAsciiCellState(cell, 2.35, 2.2, 16, true);
    expect(frozen.brightness).toBe(1);
    expect(frozen.charIndex).toBeGreaterThanOrEqual(0);
    expect(frozen.charIndex).toBeLessThan(16);
  });

  it("creates instanced ascii shader material referencing instanceMatrix and atlas attributes", () => {
    const material = createAsciiInstancedMaterial({
      atlasTexture: null,
      atlasCols: 16,
      color: "#4ade80",
    });

    expect(material.transparent).toBe(true);
    expect(material.depthWrite).toBe(false);
    expect(material.vertexShader).toContain("instanceMatrix");
    expect(material.vertexShader).toContain("attribute float aCharIndex;");
    expect(material.vertexShader).toContain("attribute float aBrightness;");
    expect(material.fragmentShader).toContain("uAtlasCols");
    expect(material.fragmentShader).toContain("uColor");
    material.dispose();
  });
});
