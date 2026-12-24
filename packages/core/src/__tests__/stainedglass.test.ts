import * as THREE from "three";
import { describe, expect, it } from "vitest";
import {
  computeStainedGlassCellCount,
  prepareStainedGlassGeometry,
} from "../geometry/stainedglass";
import { createStainedGlassMaterial } from "../shaders/stainedglass";

describe("stained glass geometry and shader helpers", () => {
  it("subdivides source geometry into non-indexed triangles with normals", () => {
    const source = new THREE.BoxGeometry(40, 20, 8);
    const prepared = prepareStainedGlassGeometry(source, {
      maxEdgeLength: 16,
      maxIterations: 2,
      maxTriangles: 4000,
    });

    expect(prepared.getAttribute("position").count).toBeGreaterThanOrEqual(36);
    expect(prepared.getAttribute("normal")).toBeDefined();
    expect(prepared.boundingBox).not.toBeNull();

    source.dispose();
    prepared.dispose();
  });

  it("estimates positive cell counts safely for invalid bounds", () => {
    expect(computeStainedGlassCellCount(200, 80, 0.1)).toBe(160);
    expect(computeStainedGlassCellCount(0, -10, Number.NaN)).toBeGreaterThanOrEqual(1);
  });

  it("creates Voronoi stained glass shader material with expected uniforms", () => {
    const material = createStainedGlassMaterial({
      color: 0xff4d4f,
      accentColor: 0x22d3ee,
      leadColor: 0x111116,
      cellScale: 0.09,
      leadWidth: 0.08,
      glowIntensity: 1.2,
    });

    expect(material.uniforms.uCellScale.value).toBeCloseTo(0.09, 5);
    expect(material.uniforms.uLeadWidth.value).toBeCloseTo(0.08, 5);
    expect(material.uniforms.uGlowIntensity.value).toBeCloseTo(1.2, 5);
    expect(material.fragmentShader).toContain("voronoi");
    expect(material.fragmentShader).toContain("uLeadColor");

    material.dispose();
  });
});
