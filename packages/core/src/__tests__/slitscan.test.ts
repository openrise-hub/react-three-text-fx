import { describe, expect, it } from "vitest";
import { computeSlitScanPhase, computeSlitScanWave } from "../geometry/slitscan";
import { createSlitScanMaterial } from "../shaders/slitscan";

describe("slit scan timing and shader helpers", () => {
  it("staggers scan phase symmetrically around vertical center", () => {
    const center = computeSlitScanPhase(0.5, 2.0, 1.6);
    const top = computeSlitScanPhase(1.0, 2.0, 1.6);
    const bottom = computeSlitScanPhase(0.0, 2.0, 1.6);
    expect(center).toBeCloseTo(2.0, 5);
    expect(top).toBeCloseTo(1.2, 5);
    expect(bottom).toBeCloseTo(2.8, 5);
  });

  it("computes bounded Z wave displacement", () => {
    const amp = 14;
    const wave = computeSlitScanWave(0.25, 0.25, 0, amp);
    expect(Math.abs(wave)).toBeLessThanOrEqual(amp);
  });

  it("creates slit scan shader material with expected uniforms", () => {
    const mat = createSlitScanMaterial({
      texture: null,
      color: 0xffdb33,
      slitDelay: 1.8,
      smearStrength: 0.2,
      chromaticSplit: 0.3,
      waveAmplitude: 12,
    });

    expect(mat.uniforms.uSlitDelay.value).toBeCloseTo(1.8, 5);
    expect(mat.uniforms.uSmearStrength.value).toBeCloseTo(0.2, 5);
    expect(mat.fragmentShader).toContain("scanOffset");

    mat.dispose();
  });
});
