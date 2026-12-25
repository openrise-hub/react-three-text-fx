import * as THREE from "three";
import { describe, expect, it } from "vitest";
import {
  buildAnamorphicGeometry,
  computeAnamorphicYaw,
  computeInversePerspectiveScale,
} from "../geometry/anamorphic";

describe("anamorphic forced-perspective geometry helpers", () => {
  it("preserves exact screen-space ray projection from the sweet-spot camera", () => {
    const cameraZ = 520;
    const zOffset = -120;
    const baseZ = 10;
    const scale = computeInversePerspectiveScale(baseZ, zOffset, cameraZ);
    const x = 48;
    const origRay = x / (cameraZ - baseZ);
    const newRay = (x * scale) / (cameraZ - (baseZ + zOffset));
    expect(newRay).toBeCloseTo(origRay, 5);
  });

  it("assigns one consistent zOffset per triangle on non-indexed output", () => {
    let seed = 0.23;
    const rng = () => {
      seed = (seed * 9301 + 49297) % 233280;
      return seed / 233280;
    };

    const source = new THREE.BoxGeometry(80, 30, 12);
    const built = buildAnamorphicGeometry(source, {
      depthSpread: 140,
      cameraZ: 520,
      maxEdgeLength: 24,
      rng,
    });

    expect(built.getIndex()).toBeNull();
    const offsets = built.getAttribute("aDepthOffset");
    expect(offsets).toBeDefined();
    for (let i = 0; i < offsets.count; i += 3) {
      expect(offsets.getX(i)).toBe(offsets.getX(i + 1));
      expect(offsets.getX(i + 1)).toBe(offsets.getX(i + 2));
    }

    source.dispose();
    built.dispose();
  });

  it("dwells at zero alignment when reduced motion or alignment time is active", () => {
    expect(computeAnamorphicYaw(0, 0.8, false)).toBe(0);
    expect(computeAnamorphicYaw(Math.PI * 0.5, 0.8, false)).toBeCloseTo(0.8, 5);
    expect(computeAnamorphicYaw(1.23, 0.8, true)).toBe(0);
  });
});
