import { ArrowUpRight } from "lucide-react";
import { EFFECT_PRESETS, type EffectPreset } from "@/lib/presets";

export type ShowcaseSectionProps = {
  onSelectPreset: (preset: EffectPreset) => void;
};

export function ShowcaseSection({ onSelectPreset }: ShowcaseSectionProps) {
  return (
    <section
      id="gallery"
      className="scroll-mt-6 border-y-2 border-[#000000] bg-[var(--accent)] text-[var(--accent-foreground)]"
    >
      <div className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 lg:py-16">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#000000]">
              Presets Gallery
            </p>
            <h2 className="mt-1 font-[var(--font-head)] text-3xl uppercase text-[#000000] sm:text-4xl">
              Load any preset live
            </h2>
          </div>
          <a
            href="#playground"
            className="brutal-press inline-flex min-h-[44px] w-fit items-center gap-2 border-2 border-[#000000] bg-[#111111] px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#faf8f2] shadow-[4px_4px_0_0_#000000]"
          >
            Jump to studio
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {EFFECT_PRESETS.map((preset) => (
            <div
              key={preset.id}
              className="brutal-card-hover flex flex-col justify-between gap-4 border-2 border-[#000000] bg-[var(--card)] p-5 text-[var(--card-foreground)] shadow-[4px_4px_0_0_#000000]"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="border border-[#000000] bg-[var(--primary)] px-2 py-0.5 text-[11px] font-bold uppercase text-[var(--primary-foreground)]">
                    {preset.effect}
                  </span>
                  <span
                    className="h-4 w-4 border border-[#000000]"
                    style={{ backgroundColor: preset.values.color ?? "#ffdb33" }}
                    aria-hidden="true"
                  />
                </div>
                <h3 className="mt-3 font-[var(--font-head)] text-lg uppercase">{preset.label}</h3>
                <p className="mt-1.5 text-sm text-[var(--muted-foreground)]">{preset.summary}</p>
              </div>

              <button
                type="button"
                onClick={() => onSelectPreset(preset)}
                className="brutal-press flex min-h-[44px] w-full cursor-pointer items-center justify-between border-2 border-[#000000] bg-[var(--primary)] px-4 py-2 text-xs font-bold uppercase tracking-wider text-[var(--primary-foreground)] hover:bg-[var(--primary-hover)]"
              >
                Load in Playground
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
