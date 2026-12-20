import { describe, expect, it } from "vitest";
import {
  DEFAULT_PLAYGROUND_STATE,
  EFFECT_META,
  EFFECT_PRESETS,
  generateEffectSnippet,
} from "../lib/presets";

describe("playground presets and TSX snippet generator", () => {
  it("provides presets for all nine exported effects", () => {
    const effects = new Set(EFFECT_PRESETS.map((preset) => preset.effect));
    for (const meta of EFFECT_META) {
      expect(effects.has(meta.value)).toBe(true);
    }
  });

  it("generates valid TSX snippets for all nine effect components", () => {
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
    }
  });
});
