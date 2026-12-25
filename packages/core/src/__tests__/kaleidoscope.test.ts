import { describe, expect, it } from "vitest";
import { clampKaleidoscopeSegments, foldKaleidoscopeAngle } from "../geometry/kaleidoscope";
import { createKaleidoscopeMaterial } from "../shaders/kaleidoscope";

describe("kaleidoscope polar math and shader", () => {
  it("folds arbitrary angles into [0, PI / segments] with mirror symmetry", () => {
    const segments = 8;
    const halfWedge = Math.PI / segments;

    for (let i = -24; i <= 24; i += 1) {
      const folded = foldKaleidoscopeAngle(i * 0.27, segments);
      expect(folded).toBeGreaterThanOrEqual(0);
      expect(folded).toBeLessThanOrEqual(halfWedge + 1e-10);
    }

    const wedge = (Math.PI * 2) / segments;
    expect(foldKaleidoscopeAngle(0.18, segments)).toBeCloseTo(
      foldKaleidoscopeAngle(wedge - 0.18, segments),
      8,
    );
    expect(foldKaleidoscopeAngle(0.18, segments)).toBeCloseTo(
      foldKaleidoscopeAngle(0.18 + wedge * 3, segments),
      8,
    );
  });

  it("clamps segment counts to safe bounds", () => {
    expect(clampKaleidoscopeSegments(1)).toBe(2);
    expect(clampKaleidoscopeSegments(99)).toBe(24);
    expect(clampKaleidoscopeSegments(Number.NaN)).toBe(8);
  });

  it("initializes kaleidoscope shader uniforms and disposes cleanly", () => {
    const material = createKaleidoscopeMaterial({
      texture: null,
      color: 0xffdb33,
      backgroundColor: 0x111116,
      segments: 10,
      zoom: 1.4,
      waveAmplitude: 9,
    });

    expect(material.uniforms.uHasTexture.value).toBe(0);
    expect(material.uniforms.uSegments.value).toBe(10);
    expect(material.uniforms.uZoom.value).toBeCloseTo(1.4, 5);
    expect(material.uniforms.uWaveAmplitude.value).toBeCloseTo(9, 5);
    expect(material.vertexShader).toContain("uWaveAmplitude");
    expect(material.fragmentShader).toContain("uSegments");
    material.dispose();
  });
});
