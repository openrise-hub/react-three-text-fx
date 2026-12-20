import { ArrowUpRight } from "lucide-react";
import { EFFECT_PRESETS, type EffectPreset } from "@/lib/presets";

export type ShowcaseSectionProps = {
  onSelectPreset: (preset: EffectPreset) => void;
};

export function ShowcaseSection({ onSelectPreset }: ShowcaseSectionProps) {
  return (
    <section
      id="gallery"
      className="scroll-mt-6 border-y border-[var(--border)] bg-[var(--surface)]"
    >
      <div className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 lg:py-16">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 className="font-[var(--font-head)] text-3xl sm:text-4xl">Presets gallery</h2>
            <p className="mt-1.5 text-sm text-[var(--muted-foreground)]">
              Load any preset straight into the playground.
            </p>
          </div>
          <a
            href="#playground"
            className="brutal-press inline-flex min-h-[40px] w-fit items-center gap-2 border border-[var(--border)] bg-[var(--card)] px-4 py-2 text-xs font-semibold text-[var(--foreground)] hover:border-[var(--primary)]"
          >
            Jump to studio
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {EFFECT_PRESETS.map((preset) => (
            <div
              key={preset.id}
              className="studio-card-hover flex flex-col justify-between gap-4 border border-[var(--border)] bg-[var(--card)] p-5 text-[var(--card-foreground)]"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-medium text-[var(--muted-foreground)]">
                    {preset.effect}
                  </span>
                  <span
                    className="h-3.5 w-3.5 border border-[var(--border)]"
                    style={{ backgroundColor: preset.values.color ?? "#ffdb33" }}
                    aria-hidden="true"
                  />
                </div>
                <h3 className="mt-2 font-[var(--font-head)] text-lg">{preset.label}</h3>
                <p className="mt-1.5 text-sm text-[var(--muted-foreground)]">{preset.summary}</p>
              </div>

              <button
                type="button"
                onClick={() => onSelectPreset(preset)}
                className="brutal-press flex min-h-[40px] w-full cursor-pointer items-center justify-between border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2 text-xs font-semibold text-[var(--foreground)] hover:border-[#000000] hover:bg-[var(--primary)] hover:text-[var(--primary-foreground)]"
              >
                Load in playground
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
