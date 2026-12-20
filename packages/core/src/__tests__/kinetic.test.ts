import { describe, expect, it } from "vitest";
import {
  computeKineticRepeat,
  createKineticManifoldGeometry,
  type KineticManifoldShape,
} from "../geometry/kinetic";
import { createKineticMaterial } from "../shaders/kinetic";

describe("kinetic marquee geometry and shader", () => {
  it("builds valid manifold geometries with position and uv attributes", () => {
    const shapes: KineticManifoldShape[] = ["torusKnot", "cylinder", "torus"];

    for (const shape of shapes) {
      const geometry = createKineticManifoldGeometry(shape, 95, 32);
      const pos = geometry.getAttribute("position");
      const uv = geometry.getAttribute("uv");

      expect(pos).toBeDefined();
      expect(uv).toBeDefined();
      expect(pos.count).toBeGreaterThan(0);
      expect(uv.count).toBe(pos.count);
      geometry.dispose();
    }
  });

  it("clamps invalid manifold dimensions safely", () => {
    const geometry = createKineticManifoldGeometry("torusKnot", -10, 0);
    const pos = geometry.getAttribute("position");

    expect(pos.count).toBeGreaterThan(0);
    for (let i = 0; i < Math.min(30, pos.count); i += 1) {
      expect(Number.isFinite(pos.getX(i))).toBe(true);
      expect(Number.isFinite(pos.getY(i))).toBe(true);
      expect(Number.isFinite(pos.getZ(i))).toBe(true);
    }
    geometry.dispose();
  });

  it("computes positive repeat values tailored per manifold shape", () => {
    const knotRepeat = computeKineticRepeat("torusKnot", 4);
    const cylRepeat = computeKineticRepeat("cylinder", 4);
    const torusRepeat = computeKineticRepeat("torus", 4);

    expect(knotRepeat.repeatX).toBeGreaterThan(0);
    expect(knotRepeat.repeatY).toBeGreaterThan(0);
    expect(cylRepeat.repeatX).toBeGreaterThan(0);
    expect(cylRepeat.repeatY).toBeGreaterThan(0);
    expect(torusRepeat.repeatX).toBeGreaterThan(0);
    expect(torusRepeat.repeatY).toBeGreaterThan(0);
    expect(knotRepeat.repeatX).toBeGreaterThan(cylRepeat.repeatX);
  });

  it("creates kinetic shader material with required uniforms and shader invariants", () => {
    const material = createKineticMaterial({
      texture: null,
      scrollSpeed: 0.45,
      waveAmplitude: 6,
      repeatX: 6,
      repeatY: 2,
    });

    expect(material.uniforms.uTime).toBeDefined();
    expect(material.uniforms.uScrollSpeed.value).toBeCloseTo(0.45);
    expect(material.uniforms.uWaveAmplitude.value).toBeCloseTo(6);
    expect(material.uniforms.uReducedMotion.value).toBe(0);
    expect(material.vertexShader).toContain("uTime");
    expect(material.vertexShader).toContain("uWaveAmplitude");
    expect(material.vertexShader).toContain("uReducedMotion");
    expect(material.fragmentShader).toContain("uScrollSpeed");
    expect(material.fragmentShader).toContain("uTime");
    material.dispose();
  });
});
