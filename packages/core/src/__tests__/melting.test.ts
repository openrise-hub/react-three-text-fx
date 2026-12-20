import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { createMeltingTextGeometry } from "../geometry/melting";
import { createMeltingMaterial, patchMeltingVertexShader } from "../shaders/melting";

const BASE_VERTEX_SHADER = `
#include <common>
void main() {
  #include <beginnormal_vertex>
  #include <begin_vertex>
}
`;

describe("melting text geometry and shader", () => {
  it("tessellates source geometry and computes normalized aHeight and aSeed attributes", () => {
    const source = new THREE.BoxGeometry(60, 40, 12);
    let disposed = false;
    const origDispose = source.dispose.bind(source);
    source.dispose = () => {
      disposed = true;
      origDispose();
    };

    const result = createMeltingTextGeometry(source, {
      maxEdgeLength: 20,
      maxIterations: 2,
      maxTriangles: 1200,
    });

    expect(disposed).toBe(true);
    expect(result.geometry.getIndex()).toBeNull();
    expect(result.minY).toBeCloseTo(-20, 4);
    expect(result.maxY).toBeCloseTo(20, 4);

    const pos = result.geometry.getAttribute("position");
    const height = result.geometry.getAttribute("aHeight");
    const seed = result.geometry.getAttribute("aSeed");

    expect(height).toBeDefined();
    expect(seed).toBeDefined();
    expect(height.count).toBe(pos.count);
    expect(seed.count).toBe(pos.count);

    for (let i = 0; i < height.count; i += 1) {
      const h = height.getX(i);
      const s = seed.getX(i);
      expect(Number.isFinite(h)).toBe(true);
      expect(h).toBeGreaterThanOrEqual(0);
      expect(h).toBeLessThanOrEqual(1);
      expect(Number.isFinite(s)).toBe(true);
    }

    result.geometry.dispose();
  });

  it("patches vertex shader with melt uniforms, floor clamping, and normal perturbation", () => {
    const patched = patchMeltingVertexShader(BASE_VERTEX_SHADER);

    expect(patched).toContain("uniform float uTime;");
    expect(patched).toContain("uniform float uMeltAmount;");
    expect(patched).toContain("uniform float uDripFrequency;");
    expect(patched).toContain("uniform float uFloorY;");
    expect(patched).toContain("uniform float uViscosity;");
    expect(patched).toContain("uniform float uReducedMotion;");
    expect(patched).toContain("objectNormal");
    expect(patched).toContain("uFloorY");
  });

  it("creates melting Phong material with cache key and uniforms", () => {
    const material = createMeltingMaterial({
      color: "#ff6b35",
      specular: "#ffffff",
      shininess: 90,
      meltAmount: 48,
      dripFrequency: 0.045,
      viscosity: 0.65,
      floorY: -50,
    });

    expect(material.customProgramCacheKey()).toBe("melting-text-phong-v1");
    expect(material.userData.meltingUniforms.uMeltAmount.value).toBeCloseTo(48);
    expect(material.userData.meltingUniforms.uDripFrequency.value).toBeCloseTo(0.045);
    expect(material.userData.meltingUniforms.uViscosity.value).toBeCloseTo(0.65);
    expect(material.userData.meltingUniforms.uFloorY.value).toBeCloseTo(-50);
    expect(material.userData.meltingUniforms.uReducedMotion.value).toBe(0);
    material.dispose();
  });
});
