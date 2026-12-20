import { toast } from "@ui-sdk/react/toast";
import { ArrowDown, Copy } from "lucide-react";
import { featureCards } from "@/components/landing/constants";

const INSTALL_CMD = "npm install react-three-text-fx three @react-three/fiber";

export function HeroSection() {
  const handleCopyInstall = async () => {
    try {
      await navigator.clipboard.writeText(INSTALL_CMD);
      toast.success("Install command copied");
    } catch {
      toast.error("Copy failed", {
        description: "Clipboard permission was denied.",
      });
    }
  };

  return (
    <section
      id="top"
      className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-4 pb-12 pt-6 sm:px-6 lg:pb-16 lg:pt-10"
    >
      <div className="grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] lg:items-end">
        <div className="flex min-w-0 flex-col gap-6">
          <p className="inline-flex w-fit border-2 border-[#000000] bg-[var(--primary)] px-3 py-1 text-xs font-bold uppercase tracking-[0.2em] text-[var(--primary-foreground)]">
            React 19 · R3F 9 · Three.js
          </p>
          <h1 className="break-words font-[var(--font-head)] text-3xl uppercase leading-[1.04] tracking-tight sm:text-5xl lg:text-6xl">
            Procedural 3D text effects for React Three Fiber
          </h1>
          <p className="max-w-2xl text-base leading-relaxed text-[var(--muted-foreground)] sm:text-lg">
            Forty-four procedural WebGL text effects built for React Three Fiber across optics,
            physics, kinetic, organic, and retro styles: shard explosions, chromatic glass,
            magnifying lenses, iridescent pearl, topographic contours, botanical blooms, crystal
            geodes, origami folds, heightfield terrain, split-flap boards, odometer drums, Mobius
            strips, stacked ribbons, pendulums, vortex funnels, shockwave rings, elastic bounce, CAD
            blueprints, halftone dots, laser etching, Bayer pixel dissolves, and more.
          </p>
          <div className="flex flex-wrap gap-3">
            <a
              href="#playground"
              className="brutal-press inline-flex min-h-[44px] items-center gap-2 border-2 border-[#000000] bg-[var(--primary)] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-[var(--primary-foreground)] shadow-[var(--shadow-sm)] hover:bg-[var(--primary-hover)]"
            >
              Open Playground
              <ArrowDown className="h-4 w-4" aria-hidden="true" />
            </a>
            <a
              href="#docs"
              className="brutal-press inline-flex min-h-[44px] items-center border-2 border-[var(--border)] bg-[var(--secondary)] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-[var(--secondary-foreground)] shadow-[var(--shadow-sm)] hover:opacity-90"
            >
              API Reference
            </a>
          </div>
        </div>

        <div className="min-w-0 border-2 border-[var(--border)] bg-[var(--card)] p-5 shadow-[var(--shadow-md)]">
          <p className="text-xs font-bold uppercase tracking-wider text-[var(--muted-foreground)]">
            Quick install
          </p>
          <div className="mt-3 flex min-w-0 items-center justify-between gap-2 border-2 border-[var(--border)] bg-[#0f0f12] px-3 py-2.5">
            <code className="min-w-0 overflow-x-auto whitespace-nowrap text-xs text-[#f4f4f0]">
              {INSTALL_CMD}
            </code>
            <button
              type="button"
              onClick={handleCopyInstall}
              aria-label="Copy install command"
              className="brutal-press inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center border-2 border-[#000000] bg-[var(--primary)] text-[var(--primary-foreground)]"
            >
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
          <p className="mt-3 text-xs text-[var(--muted-foreground)]">
            Dual ESM/CJS exports with strict TypeScript declarations and zero runtime Three.js
            bundling.
          </p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {featureCards.map((item) => (
          <div
            key={item.title}
            className="border-2 border-[var(--border)] bg-[var(--card)] p-5 shadow-[var(--shadow-sm)]"
          >
            <p className="text-xs font-bold uppercase tracking-wider">{item.title}</p>
            <p className="mt-2 text-sm text-[var(--muted-foreground)]">{item.copy}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
