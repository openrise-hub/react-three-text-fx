import { describe, expect, it } from "vitest";
import {
  DEFAULT_PLAYGROUND_STATE,
  EFFECT_CATEGORIES,
  EFFECT_META,
  EFFECT_PRESETS,
  generateEffectSnippet,
  NO_DEPTH_EFFECTS,
  NO_FONT_EFFECTS,
} from "../lib/presets";

describe("playground presets and TSX snippet generator", () => {
  it("provides presets and valid categories for all forty-four exported effects", () => {
    expect(EFFECT_META.length).toBe(44);
    const validCategories = new Set(
      EFFECT_CATEGORIES.filter((item) => item.value !== "all").map((item) => item.value),
    );
    const effects = new Set(EFFECT_PRESETS.map((preset) => preset.effect));
    for (const meta of EFFECT_META) {
      expect(validCategories.has(meta.category)).toBe(true);
      expect(effects.has(meta.value)).toBe(true);
    }
  });

  it("generates valid TSX snippets for all forty-four effect components", () => {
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
      if (NO_FONT_EFFECTS.has(meta.value)) {
        expect(snippet).not.toContain("fontPath=");
        expect(snippet).not.toContain("fontSize=");
      } else {
        expect(snippet).toContain("fontPath=");
      }
      if (NO_DEPTH_EFFECTS.has(meta.value)) {
        expect(snippet).not.toContain("depth=");
      }
    }
  });
});
