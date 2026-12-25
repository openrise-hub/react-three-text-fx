import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { computeCoralSwayOffset, generateCoralBranches } from "../geometry/coral";

function makeDeterministicRng(seed = 12345): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

describe("coral branch geometry generator", () => {
  it("generates deterministic branches and terminal polyps with bounded depth", () => {
    const box = new THREE.BoxGeometry(80, 40, 20);
    const first = generateCoralBranches(box, {
      branchCount: 18,
      maxDepth: 3,
      branchLength: 12,
      rng: makeDeterministicRng(99),
    });
    const second = generateCoralBranches(box, {
      branchCount: 18,
      maxDepth: 3,
      branchLength: 12,
      rng: makeDeterministicRng(99),
    });

    expect(first.branches.length).toBeGreaterThan(18);
    expect(first.polyps.length).toBeGreaterThan(0);
    expect(first.branches).toEqual(second.branches);
    expect(first.polyps).toEqual(second.polyps);

    for (const branch of first.branches) {
      expect(branch.depth).toBeGreaterThanOrEqual(1);
      expect(branch.depth).toBeLessThanOrEqual(3);
      expect(Number.isFinite(branch.startX)).toBe(true);
      expect(Number.isFinite(branch.endZ)).toBe(true);
      expect(branch.length).toBeGreaterThan(0);
      expect(branch.radius).toBeGreaterThan(0);
    }

    for (const polyp of first.polyps) {
      expect(Number.isFinite(polyp.x)).toBe(true);
      expect(polyp.radius).toBeGreaterThan(0);
    }

    box.dispose();
  });

  it("handles empty geometries and zero sway safely", () => {
    const empty = new THREE.BufferGeometry();
    const result = generateCoralBranches(empty, { branchCount: 12, maxDepth: 2 });
    expect(result.branches).toHaveLength(0);
    expect(result.polyps).toHaveLength(0);
    expect(computeCoralSwayOffset(1.5, 0.4, 0, 2)).toBe(0);
    expect(Math.abs(computeCoralSwayOffset(1.5, 0.4, 0.12, 2))).toBeGreaterThan(0);
    empty.dispose();
  });
});
