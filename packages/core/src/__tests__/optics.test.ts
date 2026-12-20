import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { computeLensSweepPose } from "../geometry/lens";
import { createChromaticGlassMaterial } from "../shaders/chromatic";
import { createPearlAuraMaterial } from "../shaders/pearl";
import { createTopoContourMaterial } from "../shaders/topo";

describe("studio optical shaders and lens sweep math", () => {
  it("creates topo contour material with fwidth guard and required uniforms", () => {
    const material = createTopoContourMaterial({
      color: "#15161c",
      lineColor: "#22d3ee",
      contourScale: 0.14,
      elevation: 10,
    });

    expect(material.uniforms.uTime).toBeDefined();
    expect(material.uniforms.uColor).toBeDefined();
    expect(material.uniforms.uLineColor).toBeDefined();
    expect(material.uniforms.uContourScale.value).toBeCloseTo(0.14);
    expect(material.uniforms.uElevation.value).toBeCloseTo(10);
    expect(material.uniforms.uReducedMotion.value).toBe(0);
    expect(material.fragmentShader).toContain("max(fwidth(");
    material.dispose();
  });

  it("computes bounded horizontal lens sweep and centers cleanly under reduced motion", () => {
    const sampleA = computeLensSweepPose(0.5, 160, false);
    const sampleB = computeLensSweepPose(2.1, 160, false);
    expect(Math.abs(sampleA.x)).toBeLessThanOrEqual(160.01);
    expect(Math.abs(sampleB.x)).toBeLessThanOrEqual(160.01);
    expect(sampleA.x).not.toBeCloseTo(sampleB.x, 3);
    expect(Number.isFinite(sampleA.tiltZ)).toBe(true);

    const staticPose = computeLensSweepPose(2.1, 160, true);
    expect(staticPose.x).toBe(0);
    expect(staticPose.tiltZ).toBe(0);
  });

  it("creates pearl aura thin-film material with cosine palette uniforms", () => {
    const material = createPearlAuraMaterial({
      color: "#f4ede6",
      iridescence: 0.85,
      waveAmplitude: 2.8,
    });

    expect(material.uniforms.uColor).toBeDefined();
    expect(material.uniforms.uTime).toBeDefined();
    expect(material.uniforms.uIridescence.value).toBeCloseTo(0.85);
    expect(material.uniforms.uWaveAmplitude.value).toBeCloseTo(2.8);
    expect(material.uniforms.uReducedMotion.value).toBe(0);
    expect(material.fragmentShader).toContain("cos(6.28318");
    material.dispose();
  });

  it("creates chromatic glass material with separate RGB Fresnel dispersion", () => {
    const material = createChromaticGlassMaterial({
      color: "#e2e8f0",
      dispersion: 0.45,
      fresnelPower: 2.4,
    });

    expect(material.transparent).toBe(true);
    expect(material.blending).toBe(THREE.AdditiveBlending);
    expect(material.depthWrite).toBe(false);
    expect(material.uniforms.uColor).toBeDefined();
    expect(material.uniforms.uDispersion.value).toBeCloseTo(0.45);
    expect(material.uniforms.uFresnelPower.value).toBeCloseTo(2.4);
    expect(material.uniforms.uReducedMotion.value).toBe(0);
    expect(material.fragmentShader).toContain("fresnelR");
    expect(material.fragmentShader).toContain("fresnelG");
    expect(material.fragmentShader).toContain("fresnelB");
    material.dispose();
  });
});
