import { describe, expect, it } from "vitest";
import { DEFAULT_PLAYGROUND_STATE, EFFECT_PRESETS, generateEffectSnippet } from "../lib/presets";

describe("playground presets and TSX snippet generator", () => {
  it("provides presets for all three exported effects", () => {
    const effects = new Set(EFFECT_PRESETS.map((preset) => preset.effect));
    expect(effects.has("exploding")).toBe(true);
    expect(effects.has("glitch")).toBe(true);
    expect(effects.has("orbit")).toBe(true);
  });

  it("generates valid TSX snippets for ExplodingText, GlitchText, and OrbitText", () => {
    const exploding = generateEffectSnippet({
      ...DEFAULT_PLAYGROUND_STATE,
      effect: "exploding",
      text: "HELLO",
      useManualProgress: true,
      progress: 0.42,
    });
    expect(exploding).toContain("import { ExplodingText }");
    expect(exploding).toContain('text={"HELLO"}');
    expect(exploding).toContain("animationProgress={0.42}");
    expect(exploding).toContain("particleRadius={");

    const glitch = generateEffectSnippet({
      ...DEFAULT_PLAYGROUND_STATE,
      effect: "glitch",
      text: "SIGNAL",
      intensity: 0.85,
      sliceCount: 16,
    });
    expect(glitch).toContain("import { GlitchText }");
    expect(glitch).toContain("intensity={0.85}");
    expect(glitch).toContain("sliceCount={16}");

    const orbit = generateEffectSnippet({
      ...DEFAULT_PLAYGROUND_STATE,
      effect: "orbit",
      text: "ORBIT",
      direction: "counterclockwise",
      radius: 190,
    });
    expect(orbit).toContain("import { OrbitText }");
    expect(orbit).toContain('direction="counterclockwise"');
    expect(orbit).toContain("radius={190}");
  });
});
