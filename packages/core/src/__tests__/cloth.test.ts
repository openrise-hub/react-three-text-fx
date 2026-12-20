import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { createClothSimulation, stepClothSimulation, syncClothGeometry } from "../geometry/cloth";

describe("cloth banner Verlet simulation", () => {
  it("keeps pinned top vertices fixed, stays finite under large dt, and syncs PlaneGeometry", () => {
    const sim = createClothSimulation({
      width: 240,
      height: 120,
      segmentsX: 8,
      segmentsY: 6,
    });
    const pinnedIndex = 0;
    const pinnedStartX = sim.posX[pinnedIndex];
    const pinnedStartY = sim.posY[pinnedIndex];
    const pinnedStartZ = sim.posZ[pinnedIndex];
    const freeIndex = sim.posX.length - 1;
    const freeStartZ = sim.posZ[freeIndex];

    for (let i = 0; i < 120; i += 1) {
      stepClothSimulation(sim, 0.5, {
        elapsedTime: i * 0.016,
        windStrength: 28,
        gravity: 16,
        reducedMotion: false,
      });
    }

    expect(sim.posX[pinnedIndex]).toBeCloseTo(pinnedStartX, 5);
    expect(sim.posY[pinnedIndex]).toBeCloseTo(pinnedStartY, 5);
    expect(sim.posZ[pinnedIndex]).toBeCloseTo(pinnedStartZ, 5);
    expect(Math.abs(sim.posZ[freeIndex] - freeStartZ)).toBeGreaterThan(0.1);

    for (let i = 0; i < sim.posX.length; i += 1) {
      expect(Number.isFinite(sim.posX[i])).toBe(true);
      expect(Number.isFinite(sim.posY[i])).toBe(true);
      expect(Number.isFinite(sim.posZ[i])).toBe(true);
    }

    const geometry = new THREE.PlaneGeometry(240, 120, 8, 6);
    syncClothGeometry(sim, geometry);
    const pos = geometry.getAttribute("position");
    expect(pos.getZ(freeIndex)).toBeCloseTo(sim.posZ[freeIndex], 4);
    geometry.dispose();
  });

  it("resets cloth flat under reduced motion", () => {
    const sim = createClothSimulation({
      width: 160,
      height: 80,
      segmentsX: 4,
      segmentsY: 4,
    });
    stepClothSimulation(sim, 0.016, {
      elapsedTime: 1.5,
      windStrength: 40,
      gravity: 20,
      reducedMotion: false,
    });
    stepClothSimulation(sim, 0.016, {
      elapsedTime: 2.0,
      windStrength: 40,
      gravity: 20,
      reducedMotion: true,
    });

    for (let i = 0; i < sim.posZ.length; i += 1) {
      expect(sim.posZ[i]).toBe(0);
    }
  });
});
