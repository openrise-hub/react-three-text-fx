import { ArrowDownRight, ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { TextEffectCanvas } from "@/components/playground/TextEffectCanvas";
import {
  DEFAULT_PLAYGROUND_STATE,
  EFFECT_META,
  EFFECT_PRESETS,
  type EffectKind,
  type PlaygroundState,
} from "@/lib/presets";

const SHOWCASE_LEAD_ORDER: EffectKind[] = [
  "kinetic",
  "chrome",
  "topo",
  "lens",
  "dissolve",
  "neon",
  "prism",
  "exploding",
  "pearl",
  "vortex",
  "mobius",
  "hologram",
  "flora",
  "blueprint",
  "glitch",
  "splitflap",
  "laser",
  "crystal",
  "melting",
  "boids",
  "shockwave",
  "ribbon",
];

export const HERO_SHOWCASE_ORDER: EffectKind[] = [
  ...SHOWCASE_LEAD_ORDER,
  ...EFFECT_META.map((item) => item.value).filter((kind) => !SHOWCASE_LEAD_ORDER.includes(kind)),
];

const CYCLE_DURATION_MS = 6000;
const TRANSITION_OUT_MS = 240;

function buildShowcaseState(effect: EffectKind): PlaygroundState {
  const preset = EFFECT_PRESETS.find((item) => item.effect === effect);
  return {
    ...DEFAULT_PLAYGROUND_STATE,
    ...preset?.values,
    effect,
    autoplay: true,
    useManualProgress: false,
    respectReducedMotion: true,
  };
}

function readReducedMotion(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export type HeroShowcaseProps = {
  onOpenInPlayground: (effect: EffectKind) => void;
  paused?: boolean;
};

export function HeroShowcase({ onOpenInPlayground, paused = false }: HeroShowcaseProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const transitionTimerRef = useRef<number | null>(null);
  const [index, setIndex] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [isPaused, setIsPaused] = useState(() => readReducedMotion());
  const [inView, setInView] = useState(true);
  const [cycleTick, setCycleTick] = useState(0);

  const activeEffect = HERO_SHOWCASE_ORDER[index] ?? "kinetic";
  const activeMeta = useMemo(
    () => EFFECT_META.find((item) => item.value === activeEffect) ?? EFFECT_META[0],
    [activeEffect],
  );
  const activeState = useMemo(() => buildShowcaseState(activeEffect), [activeEffect]);

  const goToOffset = (offset: number) => {
    if (transitionTimerRef.current !== null) {
      window.clearTimeout(transitionTimerRef.current);
      transitionTimerRef.current = null;
    }
    if (readReducedMotion()) {
      setIndex((prev) => (prev + offset + HERO_SHOWCASE_ORDER.length) % HERO_SHOWCASE_ORDER.length);
      setCycleTick((prev) => prev + 1);
      return;
    }
    setIsTransitioning(true);
    transitionTimerRef.current = window.setTimeout(() => {
      setIndex((prev) => (prev + offset + HERO_SHOWCASE_ORDER.length) % HERO_SHOWCASE_ORDER.length);
      setCycleTick((prev) => prev + 1);
      setIsTransitioning(false);
      transitionTimerRef.current = null;
    }, TRANSITION_OUT_MS);
  };

  useEffect(() => {
    return () => {
      if (transitionTimerRef.current !== null) {
        window.clearTimeout(transitionTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const node = stageRef.current;
    if (!node || typeof IntersectionObserver === "undefined") {
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setInView(entry.isIntersecting);
        }
      },
      { threshold: 0.05 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (isPaused || paused || !inView) {
      return;
    }
    const timer = window.setInterval(() => {
      setIsTransitioning(true);
      transitionTimerRef.current = window.setTimeout(() => {
        setIndex((prev) => (prev + 1) % HERO_SHOWCASE_ORDER.length);
        setCycleTick((prev) => prev + 1);
        setIsTransitioning(false);
        transitionTimerRef.current = null;
      }, TRANSITION_OUT_MS);
    }, CYCLE_DURATION_MS);
    return () => window.clearInterval(timer);
  }, [isPaused, paused, inView]);

  const progressRunning = !isPaused && !paused && inView && !isTransitioning;

  return (
    <div
      ref={stageRef}
      data-hero-showcase="true"
      data-active-effect={activeEffect}
      className="relative flex h-[340px] w-full min-w-0 flex-col overflow-hidden border border-[var(--border)] bg-[#0c0c0f] sm:h-[400px] lg:h-[440px]"
    >
      <div
        className="min-h-0 flex-1 overflow-hidden transition-[opacity,transform] duration-[260ms] ease-out"
        style={{
          opacity: isTransitioning ? 0 : 1,
          transform: isTransitioning ? "scale(0.985)" : "scale(1)",
        }}
      >
        <TextEffectCanvas
          state={activeState}
          cameraZ={activeEffect === "orbit" ? 560 : 500}
          paused={!inView || paused}
          className="h-full w-full"
        />
      </div>

      <div className="relative flex flex-wrap items-center justify-between gap-2 border-t border-[#26262f] bg-[#111116] px-3 py-2 text-[#f4f4f0]">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="truncate font-mono text-xs font-medium text-[#f4f4f0]">
            {activeMeta.component}
          </span>
          <span className="tabular-nums text-xs text-[#9b9ba6]">
            {index + 1}/{HERO_SHOWCASE_ORDER.length}
          </span>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => goToOffset(-1)}
            aria-label="Previous effect"
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center border border-[#2d2d37] bg-[#18181f] text-[#f4f4f0] transition-colors hover:border-[#ffdb33] hover:text-[#ffdb33]"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => {
              setIsPaused((prev) => !prev);
              setCycleTick((prev) => prev + 1);
            }}
            aria-label={isPaused ? "Resume showcase" : "Pause showcase"}
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center border border-[#2d2d37] bg-[#18181f] text-[#f4f4f0] transition-colors hover:border-[#ffdb33] hover:text-[#ffdb33]"
          >
            {isPaused ? (
              <Play className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Pause className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </button>
          <button
            type="button"
            onClick={() => goToOffset(1)}
            aria-label="Next effect"
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center border border-[#2d2d37] bg-[#18181f] text-[#f4f4f0] transition-colors hover:border-[#ffdb33] hover:text-[#ffdb33]"
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onOpenInPlayground(activeEffect)}
            className="ml-1 inline-flex h-8 cursor-pointer items-center gap-1 border border-[#ffdb33] bg-[#ffdb33] px-2.5 text-xs font-semibold text-[#000000] transition-colors hover:bg-[#ffe45e]"
          >
            Try in playground
            <ArrowDownRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        <div
          key={`${activeEffect}-${cycleTick}`}
          aria-hidden="true"
          className="hero-progress-bar pointer-events-none absolute bottom-0 left-0 h-[2px] w-full origin-left bg-[#ffdb33]"
          style={{
            animationDuration: `${CYCLE_DURATION_MS}ms`,
            animationPlayState: progressRunning ? "running" : "paused",
          }}
        />
      </div>
    </div>
  );
}
