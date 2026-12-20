import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { computeCrystalGrowthScale, createCrystalSpireGeometry } from "../geometry/crystal";
import {
  computeFloraBloomPose,
  createPetalGeometry,
  sampleNormalOrientedAnchors,
} from "../geometry/flora";
import { computeOrigamiFoldAngle } from "../geometry/origami";
import { applyTerrainRelief, sampleHeightmapFromLuma } from "../geometry/terrain";

describe("organic and sculptural text geometry builders", () => {
  it("builds tapered botanical petals and outward normal-oriented anchors", () => {
    const petal = createPetalGeometry(4);
    const pos = petal.getAttribute("position");
    expect(pos.count).toBeGreaterThan(0);
    expect(petal.getAttribute("normal")).toBeDefined();
    petal.dispose();

    const box = new THREE.BoxGeometry(40, 20, 10);
    const anchors = sampleNormalOrientedAnchors(box, 18);
    box.dispose();

    expect(anchors.length).toBe(18);
    for (const anchor of anchors) {
      const len = Math.hypot(anchor.nx, anchor.ny, anchor.nz);
      expect(len).toBeCloseTo(1, 3);
    }

    const pose = computeFloraBloomPose(anchors[0], 1.2, 0.85, false);
    expect(pose.scale).toBeGreaterThan(0);
    expect(Number.isFinite(pose.sway)).toBe(true);

    const staticPose = computeFloraBloomPose(anchors[0], 1.2, 0.85, true);
    expect(staticPose.scale).toBe(1);
    expect(staticPose.sway).toBe(0);
  });

  it("builds faceted hexagonal crystal spires with bounded growth scales", () => {
    const spire = createCrystalSpireGeometry(3, 12);
    const pos = spire.getAttribute("position");
    expect(pos.count).toBeGreaterThan(0);
    expect(spire.getAttribute("normal")).toBeDefined();
    spire.dispose();

    const growth = computeCrystalGrowthScale(0.42, 1.8, false);
    expect(growth).toBeGreaterThan(0.2);
    expect(growth).toBeLessThanOrEqual(1.5);
    expect(computeCrystalGrowthScale(0.42, 1.8, true)).toBe(1);
  });

  it("computes bounded origami hinge fold angles and flattens under reduced motion", () => {
    const angle = computeOrigamiFoldAngle(2, 6, 1.5, 1.1, false);
    expect(angle).toBeGreaterThanOrEqual(0);
    expect(angle).toBeLessThanOrEqual(Math.PI * 0.5);
    expect(computeOrigamiFoldAngle(2, 6, 1.5, 1.1, true)).toBe(0);
  });

  it("samples luminance heightmaps and displaces terrain relief vertices finitely", () => {
    const pixels = new Uint8ClampedArray([
      0, 0, 0, 255, 255, 255, 255, 255, 128, 128, 128, 255, 255, 0, 0, 255,
    ]);
    const heights = sampleHeightmapFromLuma(pixels, 2, 2);
    expect(heights.length).toBe(4);
    expect(heights[0]).toBeCloseTo(0, 4);
    expect(heights[1]).toBeCloseTo(1, 4);
    expect(heights[2]).toBeGreaterThan(0.4);
    expect(heights[2]).toBeLessThan(0.6);

    const plane = new THREE.PlaneGeometry(100, 50, 1, 1);
    applyTerrainRelief(plane, heights, 32, 0.8, false);
    const pos = plane.getAttribute("position");
    for (let i = 0; i < pos.count; i += 1) {
      expect(Number.isFinite(pos.getZ(i))).toBe(true);
    }
    expect(pos.getZ(1)).toBeGreaterThan(pos.getZ(0));
    plane.dispose();
  });
});
