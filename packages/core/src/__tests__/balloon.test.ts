import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { buildBalloonTextGeometry } from "../geometry/balloon";
import { createBalloonMaterial, patchBalloonVertexShader } from "../shaders/balloon";

const BASE_VERTEX_SHADER = `
#include <common>
void main() {
  #include <beginnormal_vertex>
  #include <begin_vertex>
}
`;

describe("balloon inflate geometry and physical shader", () => {
  it("welds coincident vertex normals into unit aSmoothNormal and computes aSeamFactor", () => {
    const source = new THREE.BoxGeometry(40, 40, 20);
    let disposed = false;
    const origDispose = source.dispose.bind(source);
    source.dispose = () => {
      disposed = true;
      origDispose();
    };

    const geometry = buildBalloonTextGeometry(source, {
      maxEdgeLength: 20,
      maxIterations: 1,
      maxTriangles: 800,
    });

    expect(disposed).toBe(true);
    expect(geometry.getIndex()).toBeNull();

    const pos = geometry.getAttribute("position");
    const smooth = geometry.getAttribute("aSmoothNormal");
    const seam = geometry.getAttribute("aSeamFactor");

    expect(smooth).toBeDefined();
    expect(seam).toBeDefined();
    expect(smooth.count).toBe(pos.count);
    expect(seam.count).toBe(pos.count);

    const byKey = new Map<string, [number, number, number]>();
    for (let i = 0; i < pos.count; i += 1) {
      const nx = smooth.getX(i);
      const ny = smooth.getY(i);
      const nz = smooth.getZ(i);
      const len = Math.hypot(nx, ny, nz);
      expect(len).toBeCloseTo(1, 3);

      const s = seam.getX(i);
      expect(s).toBeGreaterThanOrEqual(0);
      expect(s).toBeLessThanOrEqual(1);

      const key = `${pos.getX(i).toFixed(2)}:${pos.getY(i).toFixed(2)}:${pos.getZ(i).toFixed(2)}`;
      const existing = byKey.get(key);
      if (existing) {
        expect(nx).toBeCloseTo(existing[0], 4);
        expect(ny).toBeCloseTo(existing[1], 4);
        expect(nz).toBeCloseTo(existing[2], 4);
      } else {
        byKey.set(key, [nx, ny, nz]);
      }
    }

    geometry.dispose();
  });

  it("patches vertex shader with balloon inflation uniforms and smooth normals", () => {
    const patched = patchBalloonVertexShader(BASE_VERTEX_SHADER);

    expect(patched).toContain("attribute vec3 aSmoothNormal;");
    expect(patched).toContain("attribute float aSeamFactor;");
    expect(patched).toContain("uniform float uInflation;");
    expect(patched).toContain("uniform float uCreaseStrength;");
    expect(patched).toContain("uniform float uReducedMotion;");
    expect(patched).toContain("objectNormal");
    expect(patched).toContain("transformed");
  });

  it("creates balloon physical material with cache key and uniforms", () => {
    const material = createBalloonMaterial({
      color: "#ff4d8d",
      roughness: 0.16,
      metalness: 0.65,
      inflation: 4.2,
      creaseStrength: 0.28,
    });

    expect(material.customProgramCacheKey()).toBe("balloon-inflate-physical-v1");
    expect(material.userData.balloonUniforms.uInflation.value).toBeCloseTo(4.2);
    expect(material.userData.balloonUniforms.uCreaseStrength.value).toBeCloseTo(0.28);
    expect(material.userData.balloonUniforms.uReducedMotion.value).toBe(0);
    expect(material.clearcoat).toBe(1);
    material.dispose();
  });
});
