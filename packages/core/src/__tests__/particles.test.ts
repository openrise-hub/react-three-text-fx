import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { sampleGeometrySurfacePoints } from "../geometry/particles";
import { createParticleMorphMaterial } from "../shaders/particles";

describe("particle surface sampling", () => {
  it("samples exact particle count lying on the box surface", () => {
    const box = new THREE.BoxGeometry(10, 6, 4);
    let seed = 1;
    const rng = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    const points = sampleGeometrySurfacePoints(box, 500, rng);
    expect(points.length).toBe(500 * 3);

    for (let i = 0; i < points.length; i += 3) {
      const x = points[i];
      const y = points[i + 1];
      const z = points[i + 2];
      expect(Number.isFinite(x)).toBe(true);
      expect(Number.isFinite(y)).toBe(true);
      expect(Number.isFinite(z)).toBe(true);

      const onSurface =
        Math.abs(Math.abs(x) - 5) < 1e-4 ||
        Math.abs(Math.abs(y) - 3) < 1e-4 ||
        Math.abs(Math.abs(z) - 2) < 1e-4;
      expect(onSurface).toBe(true);
    }

    box.dispose();
  });

  it("handles empty or zero-area geometry safely without NaN", () => {
    const empty = new THREE.BufferGeometry();
    const out = sampleGeometrySurfacePoints(empty, 20);
    expect(out.length).toBe(60);
    for (let i = 0; i < out.length; i += 1) {
      expect(out[i]).toBe(0);
    }
    empty.dispose();
  });
});

describe("particle morph material", () => {
  it("exposes shared uniforms for morph, pointer repulsion, and reduced motion", () => {
    const material = createParticleMorphMaterial({
      color: "#ffdb33",
      pointSize: 3.5,
      repelRadius: 90,
      repelStrength: 55,
    });

    const u = material.uniforms;
    expect(u.uTime).toBeDefined();
    expect(u.uMorph).toBeDefined();
    expect(u.uPointer).toBeDefined();
    expect(u.uHoverStrength).toBeDefined();
    expect(u.uRepelRadius.value).toBeCloseTo(90, 5);
    expect(u.uRepelStrength.value).toBeCloseTo(55, 5);
    expect(u.uPointSize.value).toBeCloseTo(3.5, 5);
    expect(u.uColor).toBeDefined();
    expect(u.uReducedMotion).toBeDefined();
    material.dispose();
  });
});
