import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { computeWeldedSmoothNormals, prepareFerrofluidGeometry } from "../geometry/ferrofluid";
import {
  createFerrofluidMaterial,
  patchFerrofluidFragmentShader,
  patchFerrofluidVertexShader,
} from "../shaders/ferrofluid";

describe("ferrofluid geometry and shader helpers", () => {
  it("computes welded unit-length smooth normals across duplicate positions", () => {
    const source = new THREE.BoxGeometry(30, 20, 10);
    const nonIndexed = source.toNonIndexed();
    source.dispose();

    computeWeldedSmoothNormals(nonIndexed);
    const smooth = nonIndexed.getAttribute("aSmoothNormal");
    expect(smooth).toBeDefined();
    expect(smooth.count).toBe(nonIndexed.getAttribute("position").count);

    for (let i = 0; i < smooth.count; i += 1) {
      const len = Math.hypot(smooth.getX(i), smooth.getY(i), smooth.getZ(i));
      expect(len).toBeCloseTo(1, 4);
    }

    nonIndexed.dispose();
  });

  it("prepares tessellated geometry with bounding box and smooth normals", () => {
    const source = new THREE.BoxGeometry(32, 16, 8);
    const prepared = prepareFerrofluidGeometry(source, {
      maxEdgeLength: 14,
      maxIterations: 2,
      maxTriangles: 4000,
    });

    expect(prepared.getAttribute("aSmoothNormal")).toBeDefined();
    expect(prepared.boundingBox).not.toBeNull();

    source.dispose();
    prepared.dispose();
  });

  it("patches vertex and fragment shaders with spike displacement and normal updates", () => {
    const vert = patchFerrofluidVertexShader(
      "#include <common>\n#include <beginnormal_vertex>\n#include <begin_vertex>",
    );
    const frag = patchFerrofluidFragmentShader(
      "#include <common>\n#include <emissivemap_fragment>",
    );

    expect(vert).toContain("aSmoothNormal");
    expect(vert).toContain("objectNormal = normalize");
    expect(vert).toContain("transformed += fSafeNorm");
    expect(frag).toContain("uAccentColor");

    const material = createFerrofluidMaterial({
      color: 0x18181b,
      accentColor: 0x22d3ee,
      spikeHeight: 10,
      spikeFrequency: 0.08,
      fieldRadius: 120,
    });

    expect(material.metalness).toBeCloseTo(0.95, 5);
    expect(material.userData.ferroUniforms.uSpikeHeight.value).toBeCloseTo(10, 5);
    material.dispose();
  });
});
