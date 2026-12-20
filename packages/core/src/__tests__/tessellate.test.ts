import * as THREE from "three";
import { describe, expect, it, vi } from "vitest";
import { tessellateGeometry } from "../geometry/tessellate";

function maxTriangleEdge(geometry: THREE.BufferGeometry): number {
  const pos = geometry.getAttribute("position") as THREE.BufferAttribute;
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  const c = new THREE.Vector3();
  let maxLen = 0;

  for (let i = 0; i < pos.count; i += 3) {
    a.fromBufferAttribute(pos, i);
    b.fromBufferAttribute(pos, i + 1);
    c.fromBufferAttribute(pos, i + 2);
    maxLen = Math.max(maxLen, a.distanceTo(b), b.distanceTo(c), c.distanceTo(a));
  }

  return maxLen;
}

describe("tessellateGeometry", () => {
  it("converts indexed geometry to non-indexed, disposes source, and subdivides long edges", () => {
    const box = new THREE.BoxGeometry(10, 10, 10);
    expect(box.getIndex()).not.toBeNull();
    const disposeSpy = vi.spyOn(box, "dispose");

    const result = tessellateGeometry(box, {
      maxEdgeLength: 8,
      maxIterations: 4,
      maxTriangles: 5000,
    });

    expect(disposeSpy).toHaveBeenCalledTimes(1);
    expect(result.getIndex()).toBeNull();
    expect(result.getAttribute("position").count).toBeGreaterThan(36);
    expect(maxTriangleEdge(result)).toBeLessThanOrEqual(8);

    const pos = result.getAttribute("position") as THREE.BufferAttribute;
    const norm = result.getAttribute("normal") as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i += 1) {
      expect(Number.isFinite(pos.getX(i))).toBe(true);
      expect(Number.isFinite(norm.getX(i))).toBe(true);
    }

    result.dispose();
  });

  it("respects the maxTriangles budget cap", () => {
    const box = new THREE.BoxGeometry(20, 20, 20);
    const result = tessellateGeometry(box, {
      maxEdgeLength: 0.5,
      maxIterations: 8,
      maxTriangles: 100,
    });

    const triangleCount = result.getAttribute("position").count / 3;
    expect(triangleCount).toBeLessThanOrEqual(100);
    result.dispose();
  });
});
