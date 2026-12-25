import { describe, expect, it } from "vitest";
import { evaluateSmoothMin, MAX_METABALLS, sampleMetaballNodes } from "../geometry/metaball";
import { createMetaballMaterial } from "../shaders/metaball";

describe("metaball raymarching geometry and shader helpers", () => {
  it("smooth-blends distances strictly below the hard minimum inside blend radius", () => {
    const hard = Math.min(2, 2);
    const smooth = evaluateSmoothMin(2, 2, 4);
    expect(smooth).toBeLessThan(hard);
    expect(evaluateSmoothMin(10, 0.5, 0)).toBeCloseTo(0.5, 2);
  });

  it("caps sampled metaball nodes at MAX_METABALLS", () => {
    const square = [
      {
        outer: [
          { x: -120, y: -40 },
          { x: 120, y: -40 },
          { x: 120, y: 40 },
          { x: -120, y: 40 },
        ],
        holes: [],
      },
    ];

    const result = sampleMetaballNodes(square, { ballCount: 200, baseRadius: 12 });
    expect(result.nodes.length).toBeLessThanOrEqual(MAX_METABALLS);
    expect(result.nodes.length).toBeGreaterThan(0);
    expect(result.width).toBeGreaterThan(240);
  });

  it("creates raymarching metaball shader material with fixed ball array", () => {
    const mat = createMetaballMaterial({
      color: 0xe4e4e7,
      accentColor: 0x22d3ee,
      smoothness: 16,
    });

    expect(mat.uniforms.uBalls.value.length).toBe(MAX_METABALLS);
    expect(mat.uniforms.uSmoothness.value).toBeCloseTo(16, 5);
    expect(mat.fragmentShader).toContain("sminPoly");

    mat.dispose();
  });
});
