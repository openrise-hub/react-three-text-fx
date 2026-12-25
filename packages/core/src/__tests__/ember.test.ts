import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { sampleEmberSparks, stepEmberSpark } from "../geometry/ember";
import { createEmberSparkMaterial, createEmberTextMaterial } from "../shaders/ember";

describe("ember burn geometry and shader helpers", () => {
  it("samples deterministic rising sparks within normalized height range", () => {
    let seed = 0.41;
    const rng = () => {
      seed = (seed * 9301 + 49297) % 233280;
      return seed / 233280;
    };

    const geo = new THREE.BoxGeometry(100, 60, 12);
    const sparks = sampleEmberSparks(geo, { sparkCount: 120, rng });
    expect(sparks.length).toBe(120);
    for (const spark of sparks) {
      expect(spark.normY).toBeGreaterThanOrEqual(0);
      expect(spark.normY).toBeLessThanOrEqual(1);
    }

    const active = stepEmberSpark(sparks[0], sparks[0].normY + 0.05, 0.4, 120, 18);
    expect(active.y).toBeGreaterThanOrEqual(sparks[0].baseY);
    expect(active.alpha).toBeGreaterThanOrEqual(0);

    geo.dispose();
  });

  it("creates ember burn text and additive spark shader materials", () => {
    const textMat = createEmberTextMaterial({
      color: 0xf5f5f5,
      emberColor: 0xff5a1f,
      charColor: 0x1c1917,
      burnWidth: 0.16,
      minY: -30,
      maxY: 30,
    });
    const sparkMat = createEmberSparkMaterial({ emberColor: 0xff8a1f, sparkSize: 6 });

    expect(textMat.fragmentShader).toContain("discard");
    expect(textMat.uniforms.uBurnWidth.value).toBeCloseTo(0.16, 5);
    expect(sparkMat.blending).toBe(THREE.AdditiveBlending);

    textMat.dispose();
    sparkMat.dispose();
  });
});
