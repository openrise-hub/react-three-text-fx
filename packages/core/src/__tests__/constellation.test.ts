import * as THREE from "three";
import { describe, expect, it } from "vitest";
import {
  buildConstellationLinkPairs,
  computeConstellationFrame,
  sampleConstellationNodes,
} from "../geometry/constellation";
import {
  createConstellationLineMaterial,
  createConstellationPointMaterial,
} from "../shaders/constellation";

describe("constellation plexus nodes, links, and shaders", () => {
  it("samples exact node count and builds bounded link pairs within linkDistance", () => {
    const box = new THREE.BoxGeometry(80, 40, 12);
    const nodes = sampleConstellationNodes(box, 24);
    box.dispose();

    expect(nodes.length).toBe(24);
    for (const node of nodes) {
      expect(Number.isFinite(node.bx)).toBe(true);
      expect(Number.isFinite(node.by)).toBe(true);
      expect(Number.isFinite(node.bz)).toBe(true);
    }

    const pairs = buildConstellationLinkPairs(nodes, 40, 30);
    expect(pairs.length).toBeLessThanOrEqual(60);
    expect(pairs.length % 2).toBe(0);

    const pointPositions = new Float32Array(nodes.length * 3);
    const linePositions = new Float32Array(pairs.length * 3);
    computeConstellationFrame(nodes, pairs, 1.5, 5, false, pointPositions, linePositions);

    for (let i = 0; i < pointPositions.length; i += 1) {
      expect(Number.isFinite(pointPositions[i])).toBe(true);
    }
    for (let i = 0; i < linePositions.length; i += 1) {
      expect(Number.isFinite(linePositions[i])).toBe(true);
    }

    computeConstellationFrame(nodes, pairs, 1.5, 5, true, pointPositions, linePositions);
    expect(pointPositions[0]).toBeCloseTo(nodes[0].bx, 5);
    expect(pointPositions[1]).toBeCloseTo(nodes[0].by, 5);
    expect(pointPositions[2]).toBeCloseTo(nodes[0].bz, 5);
  });

  it("creates additive depthWrite-false point and line materials", () => {
    const pointMat = createConstellationPointMaterial({
      nodeColor: "#ffffff",
      pointSize: 4.5,
    });
    const lineMat = createConstellationLineMaterial({
      color: "#60a5fa",
      opacity: 0.45,
    });

    expect(pointMat.transparent).toBe(true);
    expect(pointMat.depthWrite).toBe(false);
    expect(pointMat.blending).toBe(THREE.AdditiveBlending);
    expect(lineMat.transparent).toBe(true);
    expect(lineMat.depthWrite).toBe(false);
    expect(lineMat.blending).toBe(THREE.AdditiveBlending);
    pointMat.dispose();
    lineMat.dispose();
  });
});
