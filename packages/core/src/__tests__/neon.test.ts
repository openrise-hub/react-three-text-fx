import * as THREE from "three";
import { describe, expect, it } from "vitest";
import {
  buildNeonTubeGeometries,
  computeNeonFlickerIntensity,
  dedupeContourPoints,
} from "../geometry/neon";
import { createNeonHaloMaterial } from "../shaders/neon";

describe("neon tube geometry and halo shader", () => {
  it("deduplicates near-identical contour points and removes trailing closure duplicate", () => {
    const raw = [
      new THREE.Vector2(0, 0),
      new THREE.Vector2(0.0002, 0.0001),
      new THREE.Vector2(20, 0),
      new THREE.Vector2(20, 20),
      new THREE.Vector2(0, 20),
      new THREE.Vector2(0.001, 0),
    ];

    const result = dedupeContourPoints(raw, 1e-3);
    expect(result.closed).toBe(true);
    expect(result.points.length).toBe(4);
  });

  it("builds finite core and halo tube geometries and skips degenerate contours", () => {
    const square = [
      new THREE.Vector2(-20, -20),
      new THREE.Vector2(20, -20),
      new THREE.Vector2(20, 20),
      new THREE.Vector2(-20, 20),
      new THREE.Vector2(-20, -20),
    ];
    const tiny = [new THREE.Vector2(0, 0), new THREE.Vector2(5, 0)];

    const result = buildNeonTubeGeometries([square, tiny], {
      tubeRadius: 2.2,
      haloScale: 2.2,
      radialSegments: 8,
    });

    expect(result.coreGeometries.length).toBe(1);
    expect(result.haloGeometries.length).toBe(1);

    const corePos = result.coreGeometries[0].getAttribute("position");
    const coreUv = result.coreGeometries[0].getAttribute("uv");
    expect(corePos.count).toBeGreaterThan(0);
    expect(coreUv.count).toBe(corePos.count);

    for (let i = 0; i < Math.min(40, corePos.count); i += 1) {
      expect(Number.isFinite(corePos.getX(i))).toBe(true);
      expect(Number.isFinite(corePos.getY(i))).toBe(true);
      expect(Number.isFinite(corePos.getZ(i))).toBe(true);
    }

    for (const g of result.coreGeometries) {
      g.dispose();
    }
    for (const g of result.haloGeometries) {
      g.dispose();
    }
  });

  it("computes bounded neon flicker and stays steady under reduced motion", () => {
    const value = computeNeonFlickerIntensity(1.37, 0.4, false);
    expect(Number.isFinite(value)).toBe(true);
    expect(value).toBeGreaterThan(0);
    expect(value).toBeLessThanOrEqual(1.3);

    expect(computeNeonFlickerIntensity(1.37, 0.8, true)).toBe(1);
  });

  it("creates additive neon halo material with required uniforms", () => {
    const material = createNeonHaloMaterial({
      color: "#ff2e93",
      glowIntensity: 1.2,
    });

    expect(material.transparent).toBe(true);
    expect(material.depthWrite).toBe(false);
    expect(material.blending).toBe(THREE.AdditiveBlending);
    expect(material.uniforms.uColor).toBeDefined();
    expect(material.uniforms.uTime).toBeDefined();
    expect(material.uniforms.uGlowIntensity.value).toBeCloseTo(1.2);
    expect(material.uniforms.uFlickerFactor.value).toBeCloseTo(1);
    expect(material.uniforms.uReducedMotion.value).toBe(0);
    material.dispose();
  });
});
