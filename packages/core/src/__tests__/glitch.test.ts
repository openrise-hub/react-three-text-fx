import * as THREE from "three";
import { describe, expect, it } from "vitest";
import {
  computeGlitchBurst,
  createGlitchMaterial,
  type GlitchUniforms,
  patchGlitchShaders,
} from "../shaders/glitch";

describe("glitch shader patching and uniforms", () => {
  it("injects slice displacement, chromatic offset, and scanline logic cleanly", () => {
    const patched = patchGlitchShaders(
      THREE.ShaderLib.phong.vertexShader,
      THREE.ShaderLib.phong.fragmentShader,
    );

    expect(patched.vertexShader).toContain("uniform float uTime;");
    expect(patched.vertexShader).toContain("uniform float uIntensity;");
    expect(patched.vertexShader).toContain("uniform float uSliceCount;");
    expect(patched.vertexShader).toContain("uniform float uBurst;");
    expect(patched.vertexShader).toContain("varying vec3 vGlitchPos;");
    expect(patched.fragmentShader).toContain("uniform float uChromaticOffset;");
    expect(patched.fragmentShader).toContain("uniform float uScanlineDensity;");
    expect(patched.fragmentShader).toContain("varying vec3 vGlitchPos;");
  });

  it("bounds glitch burst strength and zeroes motion when reduced motion is enabled", () => {
    expect(computeGlitchBurst(1.2, 2.2, 0.8, true)).toBe(0);
    expect(computeGlitchBurst(1.2, 0, 0.8, false)).toBe(0);

    for (let t = 0; t <= 10; t += 0.13) {
      const value = computeGlitchBurst(t, 2.2, 0.75, false);
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThanOrEqual(1);
    }
  });

  it("shares glitch uniform references between userData and onBeforeCompile", () => {
    const material = createGlitchMaterial({
      color: "#ffdb33",
      specular: "#ffffff",
      shininess: 16,
      intensity: 0.75,
      sliceCount: 12,
      chromaticOffset: 0.35,
      scanlineDensity: 0.65,
    });

    const uniforms = material.userData.glitchUniforms as GlitchUniforms;
    expect(uniforms).toBeDefined();
    expect(uniforms.uIntensity.value).toBeCloseTo(0.75, 5);
    expect(uniforms.uSliceCount.value).toBeCloseTo(12, 5);

    const mockShader = {
      uniforms: {} as Record<string, { value: unknown }>,
      vertexShader: THREE.ShaderLib.phong.vertexShader,
      fragmentShader: THREE.ShaderLib.phong.fragmentShader,
    };

    material.onBeforeCompile(mockShader as never, {} as never);
    expect(mockShader.uniforms.uTime).toBe(uniforms.uTime);
    expect(mockShader.uniforms.uBurst).toBe(uniforms.uBurst);
    expect(mockShader.uniforms.uChromaticOffset).toBe(uniforms.uChromaticOffset);
    material.dispose();
  });
});
