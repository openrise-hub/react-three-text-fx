import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { createTwistMaterial, patchTwistVertexShader, type TwistUniforms } from "../shaders/twist";

describe("twist ribbon shader and material", () => {
  it("rotates objectNormal and deforms transformed vertices around the x axis", () => {
    const patched = patchTwistVertexShader(THREE.ShaderLib.phong.vertexShader);
    expect(patched).toContain("uniform float uTime;");
    expect(patched).toContain("uniform float uTwist;");
    expect(patched).toContain("uniform float uWaveAmplitude;");
    expect(patched).toContain("uniform float uWaveFrequency;");
    expect(patched).toContain("uniform float uReducedMotion;");
    expect(patched).toContain("objectNormal.yz = twistRot * objectNormal.yz;");
    expect(patched).toContain("transformed.yz = twistRot * transformed.yz;");
  });

  it("shares twistUniforms between userData and onBeforeCompile", () => {
    const material = createTwistMaterial({
      color: "#a3e635",
      specular: "#ffffff",
      shininess: 32,
      twist: 0.012,
      waveAmplitude: 10,
      waveFrequency: 0.03,
    });

    const uniforms = material.userData.twistUniforms as TwistUniforms;
    expect(uniforms.uTwist.value).toBeCloseTo(0.012, 6);
    expect(uniforms.uWaveAmplitude.value).toBeCloseTo(10, 5);

    const mockShader = {
      uniforms: {} as Record<string, { value: unknown }>,
      vertexShader: THREE.ShaderLib.phong.vertexShader,
    };
    material.onBeforeCompile(mockShader as never, {} as never);
    expect(mockShader.uniforms.uTime).toBe(uniforms.uTime);
    expect(mockShader.uniforms.uTwist).toBe(uniforms.uTwist);
    expect(mockShader.uniforms.uReducedMotion).toBe(uniforms.uReducedMotion);
    material.dispose();
  });
});
