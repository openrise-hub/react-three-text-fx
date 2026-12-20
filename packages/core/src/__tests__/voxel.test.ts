import { describe, expect, it } from "vitest";
import {
  computeVoxelInstancePose,
  type PolygonWithHoles,
  voxelizePolygonShapes,
} from "../geometry/voxel";

describe("voxel polygon sampler and pose math", () => {
  it("voxelizes a hollow square polygon accurately while excluding the hole", () => {
    const hollowSquare: PolygonWithHoles = {
      outer: [
        { x: 0, y: 0 },
        { x: 10, y: 0 },
        { x: 10, y: 10 },
        { x: 0, y: 10 },
      ],
      holes: [
        [
          { x: 3, y: 3 },
          { x: 7, y: 3 },
          { x: 7, y: 7 },
          { x: 3, y: 7 },
        ],
      ],
    };

    const voxels = voxelizePolygonShapes([hollowSquare], {
      voxelSize: 2,
      depthLayers: 1,
      maxVoxels: 500,
    });

    expect(voxels.length).toBeGreaterThan(0);

    const hasCenterHoleVoxel = voxels.some((v) => Math.abs(v.x) < 0.8 && Math.abs(v.y) < 0.8);
    expect(hasCenterHoleVoxel).toBe(false);

    const avgX = voxels.reduce((sum, v) => sum + v.x, 0) / voxels.length;
    const avgY = voxels.reduce((sum, v) => sum + v.y, 0) / voxels.length;
    expect(Math.abs(avgX)).toBeLessThan(2);
    expect(Math.abs(avgY)).toBeLessThan(2);
  });

  it("caps voxel count at maxVoxels and handles empty polygon arrays cleanly", () => {
    const square: PolygonWithHoles = {
      outer: [
        { x: 0, y: 0 },
        { x: 100, y: 0 },
        { x: 100, y: 100 },
        { x: 0, y: 100 },
      ],
      holes: [],
    };

    const capped = voxelizePolygonShapes([square], {
      voxelSize: 2,
      depthLayers: 2,
      maxVoxels: 50,
    });
    expect(capped.length).toBeLessThanOrEqual(50);

    expect(
      voxelizePolygonShapes([], {
        voxelSize: 4,
        depthLayers: 1,
      }),
    ).toEqual([]);
  });

  it("returns static rest pose under reduced motion and finite animated pose otherwise", () => {
    const voxel = { x: 10, y: 4, z: 2, seed: 0.35 };
    const rest = computeVoxelInstancePose(voxel, 3.2, 12, 1, true);
    expect(rest.position).toEqual([10, 4, 2]);
    expect(rest.rotation).toEqual([0, 0, 0]);

    const animated = computeVoxelInstancePose(voxel, 3.2, 12, 1, false);
    for (const value of [...animated.position, ...animated.rotation]) {
      expect(Number.isFinite(value)).toBe(true);
    }
    expect(animated.position[2]).not.toBe(2);
  });
});
