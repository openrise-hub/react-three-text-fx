import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { createHologramBodyMaterial, createHologramWireMaterial } from "../shaders/hologram";

describe("hologram text shaders", () => {
  it("creates hologram body material with additive blending and required uniforms", () => {
    const material = createHologramBodyMaterial({
      color: "#22d3ee",
      scanlineDensity: 0.45,
      fresnelPower: 2.2,
      flicker: 0.25,
      minY: -30,
      maxY: 30,
    });

    expect(material.transparent).toBe(true);
    expect(material.depthWrite).toBe(false);
    expect(material.blending).toBe(THREE.AdditiveBlending);
    expect(material.uniforms.uColor).toBeDefined();
    expect(material.uniforms.uTime).toBeDefined();
    expect(material.uniforms.uScanlineDensity.value).toBeCloseTo(0.45);
    expect(material.uniforms.uFresnelPower.value).toBeCloseTo(2.2);
    expect(material.uniforms.uFlicker.value).toBeCloseTo(0.25);
    expect(material.uniforms.uReveal.value).toBeCloseTo(1);
    expect(material.uniforms.uMinY.value).toBeCloseTo(-30);
    expect(material.uniforms.uMaxY.value).toBeCloseTo(30);
    expect(material.uniforms.uReducedMotion.value).toBe(0);
    expect(material.fragmentShader).toContain("discard;");
    expect(material.fragmentShader).toContain("uReveal");
    material.dispose();
  });

  it("creates synchronized hologram wireframe material", () => {
    const material = createHologramWireMaterial({
      wireColor: "#99f6ff",
      flicker: 0.3,
      minY: -25,
      maxY: 25,
    });

    expect(material.transparent).toBe(true);
    expect(material.depthWrite).toBe(false);
    expect(material.blending).toBe(THREE.AdditiveBlending);
    expect(material.uniforms.uWireColor).toBeDefined();
    expect(material.uniforms.uTime).toBeDefined();
    expect(material.uniforms.uFlicker.value).toBeCloseTo(0.3);
    expect(material.uniforms.uReveal.value).toBeCloseTo(1);
    expect(material.uniforms.uMinY.value).toBeCloseTo(-25);
    expect(material.uniforms.uMaxY.value).toBeCloseTo(25);
    expect(material.uniforms.uReducedMotion.value).toBe(0);
    expect(material.fragmentShader).toContain("discard;");
    material.dispose();
  });
});
