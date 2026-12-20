import { describe, expect, it } from "vitest";
import {
  computeDropProgressPose,
  createDropBodies,
  launchDropBodies,
  stepDropBodies,
} from "../geometry/gravity";

describe("gravity drop rigid-body physics", () => {
  it("drops bodies under gravity, prevents tunneling below floorY, and separates overlaps", () => {
    const bodies = createDropBodies(
      [
        { baseX: 0, baseY: 0, radius: 18 },
        { baseX: 10, baseY: 0, radius: 18 },
      ],
      160,
    );

    const floorY = -60;
    for (let i = 0; i < 180; i += 1) {
      stepDropBodies(bodies, 1 / 60, {
        gravity: 420,
        restitution: 0.58,
        floorY,
        reducedMotion: false,
      });
    }

    for (const body of bodies) {
      expect(Number.isFinite(body.x)).toBe(true);
      expect(Number.isFinite(body.y)).toBe(true);
      expect(Number.isFinite(body.rz)).toBe(true);
      expect(body.y).toBeGreaterThanOrEqual(floorY + body.radius - 0.01);
    }

    const dx = Math.abs(bodies[1].x - bodies[0].x);
    expect(dx).toBeGreaterThan(25);
  });

  it("launches bodies upward and snaps back to rest under reduced motion", () => {
    const bodies = createDropBodies([{ baseX: 12, baseY: 4, radius: 16 }], 0);
    launchDropBodies(bodies, 260);
    expect(bodies[0].vy).toBeGreaterThan(0);

    stepDropBodies(bodies, 1 / 60, {
      gravity: 420,
      restitution: 0.58,
      floorY: -60,
      reducedMotion: true,
    });
    expect(bodies[0].x).toBe(12);
    expect(bodies[0].y).toBe(4);
    expect(bodies[0].rz).toBe(0);
  });

  it("computes deterministic scrub poses via computeDropProgressPose", () => {
    const pose0 = computeDropProgressPose(0, 10, 0, 180, -60, 18);
    const pose1 = computeDropProgressPose(1, 10, 0, 180, -60, 18);

    expect(pose0.y).toBeGreaterThan(pose1.y);
    expect(pose1.y).toBeGreaterThanOrEqual(-42);
  });
});
