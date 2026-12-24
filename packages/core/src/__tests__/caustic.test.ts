import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { computeCausticFloorBounds, sampleCausticPattern } from "../geometry/caustic";
import { createCausticFloorMaterial, createCausticTextMaterial } from "../shaders/caustic";

describe("caustic pool geometry and shader helpers", () => {
  it("computes padded floor bounds beneath source geometries", () => {
    const geo = new THREE.BoxGeometry(200, 60, 20);
    const bounds = computeCausticFloorBounds([geo], 40);

    expect(bounds.width).toBeCloseTo(280, 5);
    expect(bounds.depth).toBeGreaterThanOrEqual(120);
    expect(bounds.y).toBeLessThan(-30);

    geo.dispose();
  });

  it("samples bounded deterministic caustic intensities", () => {
    const a = sampleCausticPattern(12, 8, 1.4, 0.045);
    const b = sampleCausticPattern(12, 8, 1.4, 0.045);
    const c = sampleCausticPattern(12, 8, 2.8, 0.045);

    expect(a).toBe(b);
    expect(a).toBeGreaterThanOrEqual(0);
    expect(a).toBeLessThanOrEqual(1);
    expect(c).toBeGreaterThanOrEqual(0);
    expect(c).toBeLessThanOrEqual(1);
  });

  it("creates text and additive floor caustic shader materials", () => {
    const textMat = createCausticTextMaterial({
      color: 0x0ea5e9,
      causticColor: 0xbae6fd,
      causticScale: 0.05,
      waveAmplitude: 3,
    });
    const floorMat = createCausticFloorMaterial({
      causticColor: 0x67e8f9,
      causticScale: 0.05,
      floorOpacity: 0.7,
    });

    expect(textMat.uniforms.uCausticScale.value).toBeCloseTo(0.05, 5);
    expect(textMat.fragmentShader).toContain("causticField");
    expect(floorMat.transparent).toBe(true);
    expect(floorMat.blending).toBe(THREE.AdditiveBlending);

    textMat.dispose();
    floorMat.dispose();
  });
});
