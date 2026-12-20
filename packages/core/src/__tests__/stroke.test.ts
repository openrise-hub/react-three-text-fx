import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { buildStrokeLineGeometry } from "../geometry/stroke";
import { createStrokeShaderMaterial } from "../shaders/stroke";

describe("stroke line geometry builder", () => {
  it("emits paired LineSegments vertices with normalized progress and no bridging segments", () => {
    const contourA = [new THREE.Vector2(0, 0), new THREE.Vector2(10, 0), new THREE.Vector2(10, 10)];
    const contourB = [new THREE.Vector2(50, 0), new THREE.Vector2(60, 0)];

    const geometry = buildStrokeLineGeometry([contourA, contourB]);
    const pos = geometry.getAttribute("position") as THREE.BufferAttribute;
    const progress = geometry.getAttribute("aLineProgress") as THREE.BufferAttribute;

    expect(pos.count).toBe(6);
    expect(progress.count).toBe(6);

    for (let i = 0; i < pos.count; i += 2) {
      const dx = Math.abs(pos.getX(i + 1) - pos.getX(i));
      expect(dx).toBeLessThan(20);
      expect(progress.getX(i)).toBeGreaterThanOrEqual(0);
      expect(progress.getX(i + 1)).toBeLessThanOrEqual(1);
      expect(progress.getX(i + 1)).toBeGreaterThanOrEqual(progress.getX(i));
    }

    geometry.dispose();
  });

  it("handles empty contour arrays cleanly", () => {
    const geometry = buildStrokeLineGeometry([]);
    expect(geometry.getAttribute("position").count).toBe(0);
    expect(geometry.getAttribute("aLineProgress").count).toBe(0);
    geometry.dispose();
  });
});

describe("stroke shader material", () => {
  it("exposes shared uniforms for draw progress, pulse highlight, and reduced motion", () => {
    const material = createStrokeShaderMaterial({
      color: "#ffdb33",
      pulseColor: "#ffffff",
      waveAmplitude: 2.5,
      pulseWidth: 0.14,
    });

    const u = material.uniforms;
    expect(u.uTime).toBeDefined();
    expect(u.uDrawProgress).toBeDefined();
    expect(u.uWaveAmplitude.value).toBeCloseTo(2.5, 5);
    expect(u.uPulseWidth.value).toBeCloseTo(0.14, 5);
    expect(u.uColor).toBeDefined();
    expect(u.uPulseColor).toBeDefined();
    expect(u.uReducedMotion).toBeDefined();
    material.dispose();
  });
});
