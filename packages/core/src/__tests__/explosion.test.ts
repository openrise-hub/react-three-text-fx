import * as THREE from "three";
import { describe, expect, it, vi } from "vitest";
import {
  computeSafeRotationAxis,
  computeTriangleCentroid,
  fibSpherePoint,
  prepareExplosionGeometry,
} from "../geometry/explosion";
import { createExplosionMaterial, patchExplosionVertexShader } from "../shaders/explosion";

describe("explosion geometry math", () => {
  it("places fibonacci sphere points at exact radius and handles non-positive counts", () => {
    const point = fibSpherePoint(3, 12, 150);
    const length = Math.hypot(point.x, point.y, point.z);
    expect(length).toBeCloseTo(150, 5);

    const safe = fibSpherePoint(0, 0, 100);
    expect(Number.isFinite(safe.x)).toBe(true);
    expect(Number.isFinite(safe.y)).toBe(true);
    expect(Number.isFinite(safe.z)).toBe(true);
  });

  it("computes triangle centroids and guards degenerate zero-length centroids", () => {
    const positions = new Float32Array([0, 0, 0, 3, 0, 0, 0, 6, 0]);
    const centroid = computeTriangleCentroid(positions, 0, 1, 2);
    expect(centroid.x).toBeCloseTo(1, 6);
    expect(centroid.y).toBeCloseTo(2, 6);
    expect(centroid.z).toBeCloseTo(0, 6);

    const originAxis = computeSafeRotationAxis(new THREE.Vector3(0, 0, 0));
    expect(Number.isFinite(originAxis.x)).toBe(true);
    expect(Number.isFinite(originAxis.y)).toBe(true);
    expect(Number.isFinite(originAxis.z)).toBe(true);
    expect(originAxis.length()).toBeCloseTo(1, 6);
  });

  it("converts indexed geometry to non-indexed and disposes the source geometry", () => {
    const box = new THREE.BoxGeometry(10, 10, 10);
    expect(box.getIndex()).not.toBeNull();
    const disposeSpy = vi.spyOn(box, "dispose");

    const prepared = prepareExplosionGeometry(box, {
      particleRadius: 120,
      rng: () => 0.5,
    });

    expect(disposeSpy).toHaveBeenCalledTimes(1);
    expect(prepared.geometry.getIndex()).toBeNull();
    expect(prepared.geometry.getAttribute("aAnimation")).toBeDefined();
    expect(prepared.geometry.getAttribute("aCentroid")).toBeDefined();
    expect(prepared.geometry.getAttribute("aEndPosition")).toBeDefined();
    expect(prepared.geometry.getAttribute("aAxisAngle")).toBeDefined();
    prepared.geometry.dispose();
  });

  it("assigns identical per-face shard attributes to all three vertices of every triangle", () => {
    const box = new THREE.BoxGeometry(8, 8, 8);
    let callCount = 0;
    const sequenceRng = () => {
      callCount += 1;
      return (callCount * 0.173) % 1;
    };

    const { geometry } = prepareExplosionGeometry(box, {
      particleRadius: 90,
      rng: sequenceRng,
    });

    const anim = geometry.getAttribute("aAnimation") as THREE.BufferAttribute;
    const centroid = geometry.getAttribute("aCentroid") as THREE.BufferAttribute;
    const endPos = geometry.getAttribute("aEndPosition") as THREE.BufferAttribute;
    const axisAngle = geometry.getAttribute("aAxisAngle") as THREE.BufferAttribute;

    const faceCount = anim.count / 3;
    for (let f = 0; f < faceCount; f += 1) {
      const i0 = f * 3;
      const i1 = i0 + 1;
      const i2 = i0 + 2;

      for (const attr of [anim, centroid, endPos, axisAngle]) {
        for (let c = 0; c < attr.itemSize; c += 1) {
          expect(attr.array[i1 * attr.itemSize + c]).toBe(attr.array[i0 * attr.itemSize + c]);
          expect(attr.array[i2 * attr.itemSize + c]).toBe(attr.array[i0 * attr.itemSize + c]);
        }
      }
    }

    geometry.dispose();
  });

  it("keeps normalized axis finite for triangles centered at the origin", () => {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute(
      "position",
      new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 0, 2, 0]), 3),
    );

    const prepared = prepareExplosionGeometry(geometry, {
      particleRadius: 60,
      rng: () => 0.25,
    });

    const axisAngle = prepared.geometry.getAttribute("aAxisAngle") as THREE.BufferAttribute;
    const len = Math.hypot(axisAngle.getX(0), axisAngle.getY(0), axisAngle.getZ(0));
    expect(Number.isFinite(len)).toBe(true);
    expect(len).toBeCloseTo(1, 6);
    prepared.geometry.dispose();
  });
});

describe("explosion shader patching and material uniforms", () => {
  it("transforms objectNormal, rotates around aCentroid before translating, and guards duration", () => {
    const patched = patchExplosionVertexShader(THREE.ShaderLib.phong.vertexShader);

    expect(patched).toContain("uniform float uTime;");
    expect(patched).toContain("attribute vec3 aCentroid;");
    expect(patched).toContain("max(aAnimation.y, 0.0001)");
    expect(patched).toContain("objectNormal = rotateVector(tQuat, objectNormal);");
    expect(patched).toContain("vec3 localOffset = position - aCentroid;");
    expect(patched).toContain("vec3 displacedCentroid = mix(aCentroid, aEndPosition, tProgress);");
    expect(patched).toContain("vec3 transformed = displacedCentroid + rotatedOffset;");
    expect(patched).toContain("if (d <= 0.0)");
  });

  it("shares the uTime uniform reference between userData and onBeforeCompile shader uniforms", () => {
    const material = createExplosionMaterial({
      color: "#ffdb33",
      specular: "#cccccc",
      shininess: 8,
    });

    const sharedUniform = material.userData.uTime as { value: number };
    expect(sharedUniform).toBeDefined();
    expect(sharedUniform.value).toBe(0);

    const mockShader = {
      uniforms: {} as Record<string, { value: unknown }>,
      vertexShader: THREE.ShaderLib.phong.vertexShader,
    };

    material.onBeforeCompile(mockShader as never, {} as never);
    expect(mockShader.uniforms.uTime).toBe(sharedUniform);

    sharedUniform.value = 0.75;
    expect((mockShader.uniforms.uTime as { value: number }).value).toBe(0.75);
    material.dispose();
  });
});
