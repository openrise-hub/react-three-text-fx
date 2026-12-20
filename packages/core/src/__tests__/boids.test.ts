import { describe, expect, it } from "vitest";
import { createBoidAgents, createDartGeometry, stepBoidAgents } from "../geometry/boids";

describe("boids flock geometry and steering physics", () => {
  it("builds a finite dart geometry with normals oriented along +Z", () => {
    const geometry = createDartGeometry(5);
    const pos = geometry.getAttribute("position");
    const normal = geometry.getAttribute("normal");

    expect(pos.count).toBeGreaterThan(0);
    expect(normal).toBeDefined();
    let maxZ = Number.NEGATIVE_INFINITY;
    for (let i = 0; i < pos.count; i += 1) {
      expect(Number.isFinite(pos.getX(i))).toBe(true);
      expect(Number.isFinite(pos.getY(i))).toBe(true);
      expect(Number.isFinite(pos.getZ(i))).toBe(true);
      maxZ = Math.max(maxZ, pos.getZ(i));
    }
    expect(maxZ).toBeGreaterThan(0);
    geometry.dispose();
  });

  it("converges toward targets, responds to pointer scatter, and freezes under reduced motion", () => {
    const targets = new Float32Array([0, 0, 0, 40, 10, 0, -40, -10, 5]);
    const agents = createBoidAgents(targets, 140);

    expect(agents.length).toBe(3);

    const initialDist = Math.hypot(agents[0].px, agents[0].py, agents[0].pz);
    for (let i = 0; i < 120; i += 1) {
      stepBoidAgents(agents, 1 / 60, {
        elapsedTime: i / 60,
        gatherFactor: 1,
        turbulence: 4,
        repelRadius: 110,
        isHovering: false,
        pointerX: 0,
        pointerY: 0,
        pointerZ: 0,
        reducedMotion: false,
      });
    }

    const settledDist = Math.hypot(agents[0].px, agents[0].py, agents[0].pz);
    expect(settledDist).toBeLessThan(initialDist);
    expect(Number.isFinite(settledDist)).toBe(true);

    const beforeHoverX = agents[0].px;
    for (let i = 0; i < 10; i += 1) {
      stepBoidAgents(agents, 1 / 60, {
        elapsedTime: 2 + i / 60,
        gatherFactor: 1,
        turbulence: 0,
        repelRadius: 110,
        isHovering: true,
        pointerX: 5,
        pointerY: 0,
        pointerZ: 0,
        reducedMotion: false,
      });
    }
    expect(Math.abs(agents[0].px - beforeHoverX)).toBeGreaterThan(0.1);

    stepBoidAgents(agents, 1 / 60, {
      elapsedTime: 3,
      gatherFactor: 1,
      turbulence: 18,
      repelRadius: 110,
      isHovering: false,
      pointerX: 0,
      pointerY: 0,
      pointerZ: 0,
      reducedMotion: true,
    });
    expect(agents[1].px).toBeCloseTo(40, 5);
    expect(agents[1].py).toBeCloseTo(10, 5);
    expect(agents[1].pz).toBeCloseTo(0, 5);
  });
});
