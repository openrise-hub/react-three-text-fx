import { Toast, ToastDescription, ToastRegion, ToastTitle } from "@ui-sdk/react/toast";
import { useEffect, useState } from "react";
import { ComponentsSection } from "@/components/landing/ComponentsSection";
import { HeroSection } from "@/components/landing/HeroSection";
import { ShowcaseSection } from "@/components/landing/ShowcaseSection";
import { SiteHeader } from "@/components/landing/SiteHeader";
import { PlaygroundSection } from "@/components/playground/PlaygroundSection";
import {
  DEFAULT_PLAYGROUND_STATE,
  EFFECT_PRESETS,
  type EffectKind,
  type EffectPreset,
  type PlaygroundState,
} from "@/lib/presets";

export default function App() {
  const [isDark, setIsDark] = useState(true);
  const [playgroundState, setPlaygroundState] = useState<PlaygroundState>(DEFAULT_PLAYGROUND_STATE);

  useEffect(() => {
    document.body.classList.toggle("dark", isDark);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    metaTheme?.setAttribute("content", isDark ? "#0d0d10" : "#faf8f2");
  }, [isDark]);

  const handleSelectPreset = (preset: EffectPreset) => {
    setPlaygroundState((prev) => ({
      ...prev,
      ...preset.values,
      autoplay: preset.values.autoplay ?? true,
      useManualProgress: preset.values.useManualProgress ?? false,
    }));
    document.getElementById("playground")?.scrollIntoView({ behavior: "smooth" });
  };

  const handleSelectEffect = (effect: EffectKind) => {
    const preset = EFFECT_PRESETS.find((item) => item.effect === effect);
    setPlaygroundState({
      ...DEFAULT_PLAYGROUND_STATE,
      ...preset?.values,
      effect,
      autoplay: true,
      useManualProgress: false,
    });
    document.getElementById("playground")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--foreground)]">
      <SiteHeader isDark={isDark} onToggleTheme={() => setIsDark((prev) => !prev)} />
      <main id="main-content">
        <HeroSection onSelectEffect={handleSelectEffect} />
        <PlaygroundSection state={playgroundState} onStateChange={setPlaygroundState} />
        <ShowcaseSection onSelectPreset={handleSelectPreset} />
        <ComponentsSection />
      </main>
      <footer className="border-t border-[var(--border)] bg-[var(--surface)]">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-start justify-between gap-4 px-4 py-7 text-xs font-medium text-[var(--muted-foreground)] sm:flex-row sm:items-center sm:px-6">
          <p>react-three-text-fx, MIT License</p>
          <div className="flex flex-wrap gap-5">
            <a href="#playground" className="hover:text-[var(--foreground)] hover:underline">
              Playground
            </a>
            <a href="#docs" className="hover:text-[var(--foreground)] hover:underline">
              API docs
            </a>
            <a
              href="https://github.com/openrise-hub/react-three-text-fx"
              target="_blank"
              rel="noreferrer"
              className="hover:text-[var(--foreground)] hover:underline"
            >
              GitHub
            </a>
          </div>
        </div>
      </footer>
      <ToastRegion>
        {() => (
          <Toast>
            <div className="flex flex-col gap-0.5">
              <ToastTitle />
              <ToastDescription />
            </div>
          </Toast>
        )}
      </ToastRegion>
    </div>
  );
}
