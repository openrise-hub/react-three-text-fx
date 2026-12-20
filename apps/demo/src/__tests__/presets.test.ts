import { describe, expect, it } from "vitest";
import {
  DEFAULT_PLAYGROUND_STATE,
  EFFECT_META,
  EFFECT_PRESETS,
  generateEffectSnippet,
} from "../lib/presets";

describe("playground presets and TSX snippet generator", () => {
  it("provides presets for all twenty-four exported effects", () => {
    expect(EFFECT_META.length).toBe(24);
    const effects = new Set(EFFECT_PRESETS.map((preset) => preset.effect));
    for (const meta of EFFECT_META) {
      expect(effects.has(meta.value)).toBe(true);
    }
  });

  it("generates valid TSX snippets for all twenty-four effect components", () => {
    const noFontEffects = new Set(["kinetic", "cloth"]);
    const noDepthEffects = new Set([
      "kinetic",
      "cloth",
      "stroke",
      "voxel",
      "flipdot",
      "neon",
      "slice",
      "ascii",
    ]);

    for (const meta of EFFECT_META) {
      const snippet = generateEffectSnippet({
        ...DEFAULT_PLAYGROUND_STATE,
        effect: meta.value,
        text: "HELLO",
        useManualProgress: true,
        progress: 0.42,
      });

      expect(snippet).toContain(`import { ${meta.component} }`);
      expect(snippet).toContain(`<${meta.component}`);
      expect(snippet).toContain('text={"HELLO"}');
      expect(snippet).toContain("animationProgress={0.42}");
      if (noFontEffects.has(meta.value)) {
        expect(snippet).not.toContain("fontPath=");
        expect(snippet).not.toContain("fontSize=");
      } else {
        expect(snippet).toContain("fontPath=");
      }
      if (noDepthEffects.has(meta.value)) {
        expect(snippet).not.toContain("depth=");
      }
    }
  });
});
