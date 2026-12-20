import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { prepareRippleGeometry } from "../geometry/ripple";
import {
  createRippleMaterial,
  patchRippleVertexShader,
  type RippleUniforms,
} from "../shaders/ripple";

describe("ripple geometry math", () => {
  it("assigns finite unit-length per-face normals, centroids, and phases identically per triangle", () => {
    const geometry = new THREE.BoxGeometry(10, 10, 10);
    const prepared = prepareRippleGeometry(geometry, { maxEdgeLength: 8 });

    const faceNormal = prepared.getAttribute("aFaceNormal") as THREE.BufferAttribute;
    const centroid = prepared.getAttribute("aCentroid") as THREE.BufferAttribute;
    const phase = prepared.getAttribute("aPhase") as THREE.BufferAttribute;

    expect(faceNormal).toBeDefined();
    expect(centroid).toBeDefined();
    expect(phase).toBeDefined();
    expect(prepared.getIndex()).toBeNull();

    for (let f = 0; f < faceNormal.count / 3; f += 1) {
      const i0 = f * 3;
      const len = Math.hypot(faceNormal.getX(i0), faceNormal.getY(i0), faceNormal.getZ(i0));
      expect(Number.isFinite(len)).toBe(true);
      expect(len).toBeCloseTo(1, 5);

      for (const attr of [faceNormal, centroid, phase]) {
        for (let c = 0; c < attr.itemSize; c += 1) {
          expect(attr.array[(i0 + 1) * attr.itemSize + c]).toBe(attr.array[i0 * attr.itemSize + c]);
          expect(attr.array[(i0 + 2) * attr.itemSize + c]).toBe(attr.array[i0 * attr.itemSize + c]);
        }
      }
    }

    prepared.dispose();
  });

  it("handles degenerate zero-area triangles safely without NaN normals", () => {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute(
      "position",
      new THREE.BufferAttribute(new Float32Array([0, 0, 0, 0, 0, 0, 0, 0, 0]), 3),
    );

    const prepared = prepareRippleGeometry(geometry, { maxEdgeLength: 0 });
    const faceNormal = prepared.getAttribute("aFaceNormal") as THREE.BufferAttribute;
    const len = Math.hypot(faceNormal.getX(0), faceNormal.getY(0), faceNormal.getZ(0));
    expect(Number.isFinite(len)).toBe(true);
    expect(len).toBeCloseTo(1, 5);
    prepared.dispose();
  });
});

describe("ripple shader and material", () => {
  it("patches beginnormal_vertex and begin_vertex cleanly", () => {
    const patched = patchRippleVertexShader(THREE.ShaderLib.phong.vertexShader);
    expect(patched).toContain("uniform float uTime;");
    expect(patched).toContain("uniform float uAmplitude;");
    expect(patched).toContain("uniform float uFrequency;");
    expect(patched).toContain("uniform float uExplode;");
    expect(patched).toContain("uniform float uReducedMotion;");
    expect(patched).toContain("aFaceNormal * displacement");
    expect(patched).toContain("objectNormal = normalize(objectNormal");
  });

  it("shares rippleUniforms between userData and onBeforeCompile", () => {
    const material = createRippleMaterial({
      color: "#22d3ee",
      specular: "#ffffff",
      shininess: 22,
      amplitude: 8,
      frequency: 0.08,
      explode: 0.2,
    });

    const uniforms = material.userData.rippleUniforms as RippleUniforms;
    expect(uniforms.uAmplitude.value).toBeCloseTo(8, 5);
    expect(uniforms.uExplode.value).toBeCloseTo(0.2, 5);

    const mockShader = {
      uniforms: {} as Record<string, { value: unknown }>,
      vertexShader: THREE.ShaderLib.phong.vertexShader,
    };
    material.onBeforeCompile(mockShader as never, {} as never);
    expect(mockShader.uniforms.uTime).toBe(uniforms.uTime);
    expect(mockShader.uniforms.uAmplitude).toBe(uniforms.uAmplitude);
    material.dispose();
  });
});
