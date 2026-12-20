import { describe, expect, it } from "vitest";
import {
  createLiquidChromeMaterial,
  createStudioEnvironmentScene,
  disposeStudioEnvironmentScene,
  getLiquidFinishParams,
  patchLiquidChromeVertexShader,
} from "../shaders/chrome";

const BASE_VERTEX_SHADER = `
#include <common>
void main() {
  #include <beginnormal_vertex>
  #include <begin_vertex>
}
`;

describe("liquid chrome material and studio environment", () => {
  it("returns valid physical parameters for chrome, glass, and iridescent finishes", () => {
    const chrome = getLiquidFinishParams("chrome");
    const glass = getLiquidFinishParams("glass");
    const iridescent = getLiquidFinishParams("iridescent");

    expect(chrome.metalness).toBeGreaterThan(0.9);
    expect(chrome.transmission).toBe(0);
    expect(glass.transmission).toBeGreaterThan(0.8);
    expect(glass.ior).toBeGreaterThan(1.3);
    expect(glass.thickness).toBeGreaterThan(0);
    expect(iridescent.iridescence).toBeGreaterThan(0.9);
    expect(chrome.envMapIntensity).toBeGreaterThan(1);
    expect(glass.envMapIntensity).toBeGreaterThan(1);
    expect(iridescent.envMapIntensity).toBeGreaterThan(1);
  });

  it("patches vertex shader with liquid uniforms and normal perturbation", () => {
    const patched = patchLiquidChromeVertexShader(BASE_VERTEX_SHADER);

    expect(patched).toContain("uniform float uTime;");
    expect(patched).toContain("uniform float uWaveAmplitude;");
    expect(patched).toContain("uniform float uWaveFrequency;");
    expect(patched).toContain("uniform float uReducedMotion;");
    expect(patched).toContain("objectNormal");
    expect(patched).toContain("transformed");
  });

  it("creates liquid chrome physical material with cache key and uniforms", () => {
    const material = createLiquidChromeMaterial({
      color: "#f5f5f5",
      finish: "chrome",
      waveAmplitude: 2.5,
      waveFrequency: 0.04,
    });

    expect(material.customProgramCacheKey()).toBe("liquid-chrome-physical-v1");
    expect(material.userData.liquidChromeUniforms).toBeDefined();
    expect(material.userData.liquidChromeUniforms.uTime.value).toBe(0);
    expect(material.userData.liquidChromeUniforms.uWaveAmplitude.value).toBeCloseTo(2.5);
    expect(material.userData.liquidChromeUniforms.uWaveFrequency.value).toBeCloseTo(0.04);
    expect(material.userData.liquidChromeUniforms.uReducedMotion.value).toBe(0);
    material.dispose();
  });

  it("builds and cleanly disposes a procedural studio environment scene", () => {
    const scene = createStudioEnvironmentScene();
    expect(scene.children.length).toBeGreaterThanOrEqual(3);

    expect(() => disposeStudioEnvironmentScene(scene)).not.toThrow();
    expect(scene.children.length).toBe(0);
  });
});
