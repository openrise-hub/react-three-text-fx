import { describe, expect, it } from "vitest";
import { buildLenticularSlatGeometry, computeLenticularSweepAngle } from "../geometry/lenticular";
import { createLenticularMaterial } from "../shaders/lenticular";

describe("lenticular geometry and sweep helpers", () => {
  it("builds non-indexed prism slats with consistent per-triangle face side tags", () => {
    const geometry = buildLenticularSlatGeometry(12, 360, 120, 14);
    const pos = geometry.getAttribute("position");
    const sides = geometry.getAttribute("aFaceSide");
    const uvs = geometry.getAttribute("uv");

    expect(geometry.getIndex()).toBeNull();
    expect(pos.count).toBe(12 * 12);
    expect(sides.count).toBe(pos.count);
    expect(uvs.count).toBe(pos.count);

    let sideZeroCount = 0;
    let sideOneCount = 0;
    for (let i = 0; i < sides.count; i += 3) {
      const s0 = sides.getX(i);
      const s1 = sides.getX(i + 1);
      const s2 = sides.getX(i + 2);
      expect(s0).toBe(s1);
      expect(s1).toBe(s2);
      if (s0 === 0) sideZeroCount += 1;
      if (s0 === 1) sideOneCount += 1;
    }

    expect(sideZeroCount).toBe(24);
    expect(sideOneCount).toBe(24);

    geometry.dispose();
  });

  it("clamps degenerate slat counts and dimensions safely", () => {
    const geometry = buildLenticularSlatGeometry(0, -10, Number.NaN, -5);
    const pos = geometry.getAttribute("position");

    expect(pos.count).toBe(4 * 12);
    for (let i = 0; i < pos.count; i += 1) {
      expect(Number.isFinite(pos.getX(i))).toBe(true);
      expect(Number.isFinite(pos.getY(i))).toBe(true);
      expect(Number.isFinite(pos.getZ(i))).toBe(true);
    }

    geometry.dispose();
  });

  it("computes bounded oscillating and static sweep angles", () => {
    expect(computeLenticularSweepAngle(0, 0.72, false)).toBe(0);
    expect(computeLenticularSweepAngle(Math.PI * 0.5, 0.72, false)).toBeCloseTo(0.72, 5);
    expect(computeLenticularSweepAngle(Math.PI * 1.5, 0.72, false)).toBeCloseTo(-0.72, 5);
    expect(computeLenticularSweepAngle(3, 0.72, true)).toBeCloseTo(-0.72 * 0.65, 5);
  });

  it("creates a lenticular shader material with expected uniforms and fallback flags", () => {
    const material = createLenticularMaterial({
      textureA: null,
      textureB: null,
      sheenIntensity: 0.75,
    });

    expect(material.uniforms.uHasTextureA.value).toBe(0);
    expect(material.uniforms.uHasTextureB.value).toBe(0);
    expect(material.uniforms.uSheenIntensity.value).toBeCloseTo(0.75, 5);
    expect(material.fragmentShader).toContain("vFaceSide");
    expect(material.vertexShader).toContain("aFaceSide");

    material.dispose();
  });
});
