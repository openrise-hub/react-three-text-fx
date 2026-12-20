import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { computeElasticGlyphScale } from "../geometry/elastic";
import { computePendulumPose } from "../geometry/pendulum";
import { buildVortexTextGeometry } from "../geometry/vortex";
import { createShockwaveMaterial, patchShockwaveVertexShader } from "../shaders/shockwave";
import { createVortexMaterial, patchVortexVertexShader } from "../shaders/vortex";

const BASE_VERTEX = `
#include <common>
void main() {
  #include <beginnormal_vertex>
  #include <begin_vertex>
}
`;

describe("physics field text geometry and shaders", () => {
  it("computes pendulum swing preserving rod length and freezing under reduced motion", () => {
    const pose = computePendulumPose(1, 5, 1.4, 90, 0.35, false);
    const len = Math.hypot(pose.bobX, pose.bobY);
    expect(len).toBeCloseTo(90, 3);
    expect(Number.isFinite(pose.angle)).toBe(true);

    const staticPose = computePendulumPose(1, 5, 1.4, 90, 0.35, true);
    expect(staticPose.angle).toBe(0);
    expect(staticPose.bobX).toBe(0);
    expect(staticPose.bobY).toBe(-90);
  });

  it("builds non-indexed vortex geometry with per-face centroids and patches shader", () => {
    const box = new THREE.BoxGeometry(50, 30, 12);
    const geo = buildVortexTextGeometry(box, {
      maxEdgeLength: 18,
      maxIterations: 2,
      maxTriangles: 1000,
    });

    expect(geo.getIndex()).toBeNull();
    const centroid = geo.getAttribute("aCentroid");
    const seed = geo.getAttribute("aSeed");
    expect(centroid).toBeDefined();
    expect(seed).toBeDefined();
    expect(centroid.count).toBe(geo.getAttribute("position").count);

    for (let i = 0; i < centroid.count; i += 3) {
      expect(centroid.getX(i)).toBeCloseTo(centroid.getX(i + 1), 5);
      expect(centroid.getX(i)).toBeCloseTo(centroid.getX(i + 2), 5);
      expect(seed.getX(i)).toBeCloseTo(seed.getX(i + 1), 5);
    }
    geo.dispose();

    const patched = patchVortexVertexShader(BASE_VERTEX);
    expect(patched).toContain("uSwirl");
    expect(patched).toContain("uProgress");
    expect(patched).toContain("uReducedMotion");

    const mat = createVortexMaterial({
      color: "#a855f7",
      specular: "#ffffff",
      shininess: 60,
      swirl: 4.5,
      radius: 190,
    });
    expect(mat.customProgramCacheKey()).toBe("vortex-swirl-phong-v1");
    mat.dispose();
  });

  it("patches shockwave ring shader with wave uniforms and normal tilt", () => {
    const patched = patchShockwaveVertexShader(BASE_VERTEX);
    expect(patched).toContain("uWaveRadius");
    expect(patched).toContain("uRingWidth");
    expect(patched).toContain("uStrength");
    expect(patched).toContain("uReducedMotion");
    expect(patched).toContain("objectNormal");

    const mat = createShockwaveMaterial({
      color: "#22d3ee",
      specular: "#ffffff",
      shininess: 70,
      ringWidth: 36,
      strength: 28,
    });
    expect(mat.customProgramCacheKey()).toBe("shockwave-ring-phong-v1");
    mat.dispose();
  });

  it("computes volume-preserving elastic squash-and-stretch glyph scale", () => {
    const scale = computeElasticGlyphScale(2, 6, 1.35, 0.35, false);
    const volume = scale.sx * scale.sy * scale.sz;
    expect(volume).toBeCloseTo(1, 3);

    const staticScale = computeElasticGlyphScale(2, 6, 1.35, 0.35, true);
    expect(staticScale).toEqual({ sx: 1, sy: 1, sz: 1, offsetY: 0 });
  });
});
