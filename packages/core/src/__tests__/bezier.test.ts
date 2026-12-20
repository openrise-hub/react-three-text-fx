import * as THREE from "three";
import { describe, expect, it, vi } from "vitest";
import { prepareBezierGeometry } from "../geometry/bezier";
import { createBezierMaterial, patchBezierVertexShader } from "../shaders/bezier";

describe("bezier text geometry math", () => {
  it("converts indexed geometry, disposes source, and assigns bit-identical per-face attributes", () => {
    const box = new THREE.BoxGeometry(10, 6, 4);
    const disposeSpy = vi.spyOn(box, "dispose");
    let step = 0;
    const rng = () => {
      step += 1;
      return (step * 0.219) % 1;
    };

    const prepared = prepareBezierGeometry(box, {
      spread: 140,
      arcHeight: 110,
      maxEdgeLength: 0,
      rng,
    });

    expect(disposeSpy).toHaveBeenCalledTimes(1);
    expect(prepared.geometry.getIndex()).toBeNull();

    const attrs = [
      prepared.geometry.getAttribute("aAnimation"),
      prepared.geometry.getAttribute("aCentroid"),
      prepared.geometry.getAttribute("aControl0"),
      prepared.geometry.getAttribute("aControl1"),
      prepared.geometry.getAttribute("aEndPosition"),
      prepared.geometry.getAttribute("aAxisAngle"),
    ] as THREE.BufferAttribute[];

    for (const attr of attrs) {
      expect(attr).toBeDefined();
    }

    const faceCount = attrs[0].count / 3;
    for (let f = 0; f < faceCount; f += 1) {
      const i0 = f * 3;
      const i1 = i0 + 1;
      const i2 = i0 + 2;
      for (const attr of attrs) {
        for (let c = 0; c < attr.itemSize; c += 1) {
          expect(attr.array[i1 * attr.itemSize + c]).toBe(attr.array[i0 * attr.itemSize + c]);
          expect(attr.array[i2 * attr.itemSize + c]).toBe(attr.array[i0 * attr.itemSize + c]);
        }
      }
    }

    prepared.geometry.dispose();
  });

  it("guards triangles centered at the origin with a finite unit rotation axis", () => {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute(
      "position",
      new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 0, 2, 0]), 3),
    );

    const prepared = prepareBezierGeometry(geometry, {
      spread: 80,
      arcHeight: 60,
      maxEdgeLength: 0,
      rng: () => 0.4,
    });

    const axisAngle = prepared.geometry.getAttribute("aAxisAngle") as THREE.BufferAttribute;
    const len = Math.hypot(axisAngle.getX(0), axisAngle.getY(0), axisAngle.getZ(0));
    expect(Number.isFinite(len)).toBe(true);
    expect(len).toBeCloseTo(1, 6);
    prepared.geometry.dispose();
  });
});

describe("bezier shader and material", () => {
  it("injects cubic bezier evaluation, normal rotation, and duration guards", () => {
    const patched = patchBezierVertexShader(THREE.ShaderLib.phong.vertexShader);
    expect(patched).toContain("uniform float uTime;");
    expect(patched).toContain("attribute vec3 aControl0;");
    expect(patched).toContain("attribute vec3 aControl1;");
    expect(patched).toContain("cubicBezier(");
    expect(patched).toContain("objectNormal = rotateVector(tQuat, objectNormal);");
    expect(patched).toContain("if (d <= 0.0)");
  });

  it("shares the uTime uniform object between userData and onBeforeCompile", () => {
    const material = createBezierMaterial({
      color: "#ffdb33",
      specular: "#ffffff",
      shininess: 14,
    });
    const shared = material.userData.uTime as { value: number };
    expect(shared.value).toBe(0);

    const mockShader = {
      uniforms: {} as Record<string, { value: unknown }>,
      vertexShader: THREE.ShaderLib.phong.vertexShader,
    };
    material.onBeforeCompile(mockShader as never, {} as never);
    expect(mockShader.uniforms.uTime).toBe(shared);
    material.dispose();
  });
});
