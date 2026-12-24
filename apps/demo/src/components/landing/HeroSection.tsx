import { toast } from "@ui-sdk/react/toast";
import { ArrowDown, Check, Copy } from "lucide-react";
import { useState } from "react";
import { HeroShowcase } from "@/components/landing/HeroShowcase";
import { EFFECT_META, type EffectKind } from "@/lib/presets";

const INSTALL_CMD = "npm install react-three-text-fx three @react-three/fiber";

export type HeroSectionProps = {
  onSelectEffect: (effect: EffectKind) => void;
  pauseShowcase?: boolean;
};

export function HeroSection({ onSelectEffect, pauseShowcase = false }: HeroSectionProps) {
  const [copied, setCopied] = useState(false);

  const handleCopyInstall = async () => {
    try {
      await navigator.clipboard.writeText(INSTALL_CMD);
      setCopied(true);
      toast.success("Install command copied");
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      toast.error("Copy failed", {
        description: "Clipboard permission was denied.",
      });
    }
  };

  return (
    <section
      id="top"
      className="mx-auto w-full max-w-6xl px-4 pb-12 pt-8 sm:px-6 lg:pb-16 lg:pt-12"
    >
      <div className="grid grid-cols-[minmax(0,1fr)] items-center gap-8 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] lg:gap-10">
        <div className="flex min-w-0 flex-col gap-6">
          <h1 className="break-words font-[var(--font-head)] text-4xl leading-[1.03] tracking-tight sm:text-5xl lg:text-[54px]">
            3D text effects for React Three Fiber
          </h1>
          <p className="max-w-lg text-base leading-relaxed text-[var(--muted-foreground)] sm:text-lg">
            {EFFECT_META.length} procedural WebGL text effects for React Three Fiber. Customize
            live, copy the TSX.
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <a
              href="#playground"
              className="brutal-press inline-flex min-h-[44px] items-center gap-2 border border-[#000000] bg-[var(--primary)] px-5 py-2.5 text-sm font-semibold text-[var(--primary-foreground)] hover:bg-[var(--primary-hover)]"
            >
              Open playground
              <ArrowDown className="h-4 w-4" aria-hidden="true" />
            </a>
            <a
              href="#docs"
              className="inline-flex min-h-[44px] items-center px-3 text-sm font-semibold text-[var(--foreground)] underline-offset-4 hover:underline"
            >
              API reference
            </a>
          </div>

          <div className="flex min-w-0 items-center justify-between gap-2 border border-[var(--border)] bg-[var(--surface)] pl-3.5 pr-1.5 py-1.5">
            <code className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap py-1 font-mono text-xs text-[var(--foreground)] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:text-[13px]">
              {INSTALL_CMD}
            </code>
            <button
              type="button"
              onClick={handleCopyInstall}
              aria-label="Copy install command"
              className="brutal-press inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center border border-[var(--border)] bg-[var(--card)] text-[var(--foreground)] hover:border-[var(--primary)] hover:bg-[var(--primary)] hover:text-[var(--primary-foreground)]"
            >
              {copied ? (
                <Check className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Copy className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        <HeroShowcase onOpenInPlayground={onSelectEffect} paused={pauseShowcase} />
      </div>
    </section>
  );
}
