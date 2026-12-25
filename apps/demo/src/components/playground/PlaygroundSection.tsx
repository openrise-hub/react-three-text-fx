import { Field, FieldLabel } from "@ui-sdk/react/field";
import { Input } from "@ui-sdk/react/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectItemIndicator,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@ui-sdk/react/select";
import {
  Slider,
  SliderControl,
  SliderIndicator,
  SliderThumb,
  SliderTrack,
  SliderValue,
} from "@ui-sdk/react/slider";
import { Switch, SwitchThumb } from "@ui-sdk/react/switch";
import { Tabs, TabsList, TabsTab } from "@ui-sdk/react/tabs";
import { toast } from "@ui-sdk/react/toast";
import { Check, ChevronDown, Copy, RotateCcw, Search, Shuffle, X } from "lucide-react";
import { useMemo, useState } from "react";
import type {
  KineticManifoldShape,
  LiquidChromeFinish,
  OrbitDirection,
  TrailPattern,
} from "react-three-text-fx";
import { FullscreenPreviewDialog } from "@/components/playground/FullscreenPreviewDialog";
import { TextEffectCanvas } from "@/components/playground/TextEffectCanvas";
import { Button } from "@/components/retroui/Button";
import {
  COLOR_SWATCHES,
  DEFAULT_PLAYGROUND_STATE,
  EFFECT_CATEGORIES,
  EFFECT_META,
  EFFECT_PRESETS,
  type EffectCategory,
  type EffectKind,
  generateEffectSnippet,
  NO_DEPTH_EFFECTS,
  NO_FONT_EFFECTS,
  type PlaygroundState,
} from "@/lib/presets";

type SliderRowProps = {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
};

function SliderRow({ label, value, min, max, step, onChange }: SliderRowProps) {
  return (
    <Field>
      <Slider
        value={value}
        min={min}
        max={max}
        step={step}
        onValueChange={(next) => {
          if (typeof next === "number") {
            onChange(next);
          }
        }}
      >
        <div className="flex items-center justify-between gap-3">
          <FieldLabel className="text-xs font-semibold text-[var(--foreground)]">
            {label}
          </FieldLabel>
          <SliderValue className="tabular-nums text-xs font-semibold text-[var(--muted-foreground)]" />
        </div>
        <SliderControl>
          <SliderTrack>
            <SliderIndicator />
            <SliderThumb />
          </SliderTrack>
        </SliderControl>
      </Slider>
    </Field>
  );
}

type SwitchRowProps = {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
};

function SwitchRow({ label, checked, onChange }: SwitchRowProps) {
  return (
    <Field className="flex min-h-[42px] cursor-pointer items-center justify-between gap-3 border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs font-semibold">
      <FieldLabel className="cursor-pointer">{label}</FieldLabel>
      <Switch checked={checked} onCheckedChange={(next) => onChange(next)}>
        <SwitchThumb />
      </Switch>
    </Field>
  );
}

type ColorRowProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
};

function ColorRow({ label, value, onChange }: ColorRowProps) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-xs font-semibold">{label}</span>
      <label className="flex h-9 cursor-pointer items-center gap-2 border border-[var(--border)] bg-[var(--surface)] px-2.5 text-xs font-medium">
        <input
          type="color"
          aria-label={label}
          value={value}
          onChange={(event) => onChange(event.currentTarget.value)}
          className="h-6 w-6 cursor-pointer border-0 bg-transparent p-0"
        />
        <span className="tabular-nums">{value}</span>
      </label>
    </div>
  );
}

export type PlaygroundSectionProps = {
  state: PlaygroundState;
  onStateChange: (next: PlaygroundState) => void;
};

const DIRECTION_ITEMS = [
  { value: "clockwise", label: "Clockwise" },
  { value: "counterclockwise", label: "Counterclockwise" },
];

const MANIFOLD_ITEMS = [
  { value: "torusKnot", label: "Torus Knot" },
  { value: "cylinder", label: "Cylinder" },
  { value: "torus", label: "Torus" },
];

const CHROME_FINISH_ITEMS = [
  { value: "chrome", label: "Chrome" },
  { value: "glass", label: "Glass" },
  { value: "iridescent", label: "Iridescent" },
];

const TRAIL_PATTERN_ITEMS = [
  { value: "lissajous", label: "Lissajous" },
  { value: "orbit", label: "Orbit" },
  { value: "wave", label: "Wave" },
];

const VALID_EFFECTS = new Set<string>(EFFECT_META.map((item) => item.value));

const CATEGORY_COUNTS: Record<EffectCategory, number> = EFFECT_CATEGORIES.reduce(
  (acc, item) => {
    acc[item.value] =
      item.value === "all"
        ? EFFECT_META.length
        : EFFECT_META.filter((meta) => meta.category === item.value).length;
    return acc;
  },
  {} as Record<EffectCategory, number>,
);

export function PlaygroundSection({ state, onStateChange }: PlaygroundSectionProps) {
  const [fullscreenOpen, setFullscreenOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [category, setCategory] = useState<EffectCategory>("all");
  const [query, setQuery] = useState("");

  const snippet = useMemo(() => generateEffectSnippet(state), [state]);
  const presetsForEffect = useMemo(
    () => EFFECT_PRESETS.filter((preset) => preset.effect === state.effect),
    [state.effect],
  );

  const filteredEffects = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return EFFECT_META.filter((item) => {
      if (category !== "all" && item.category !== category) {
        return false;
      }
      if (!normalized) {
        return true;
      }
      return (
        item.label.toLowerCase().includes(normalized) ||
        item.component.toLowerCase().includes(normalized) ||
        item.category.toLowerCase().includes(normalized)
      );
    });
  }, [category, query]);

  const update = <K extends keyof PlaygroundState>(key: K, value: PlaygroundState[K]) => {
    onStateChange({ ...state, [key]: value });
  };

  const applyEffect = (effect: EffectKind) => {
    const preset = EFFECT_PRESETS.find((item) => item.effect === effect);
    if (preset) {
      onStateChange({
        ...DEFAULT_PLAYGROUND_STATE,
        ...preset.values,
        effect,
      });
    } else {
      update("effect", effect);
    }
  };

  const handleCategoryChange = (nextCategory: EffectCategory) => {
    setCategory(nextCategory);
    if (nextCategory === "all") {
      return;
    }
    const activeInCategory = EFFECT_META.some(
      (item) => item.value === state.effect && item.category === nextCategory,
    );
    if (!activeInCategory) {
      const firstMatch = EFFECT_META.find((item) => item.category === nextCategory);
      if (firstMatch) {
        applyEffect(firstMatch.value);
      }
    }
  };

  const handleSurpriseMe = () => {
    const pool = filteredEffects.length > 1 ? filteredEffects : EFFECT_META;
    const candidates = pool.filter((item) => item.value !== state.effect);
    const pickPool = candidates.length > 0 ? candidates : pool;
    const picked = pickPool[Math.floor(Math.random() * pickPool.length)];
    if (picked) {
      applyEffect(picked.value);
      toast.info(`Loaded ${picked.label}`, {
        description: picked.component,
      });
    }
  };

  const handleCopySnippet = async () => {
    try {
      await navigator.clipboard.writeText(snippet);
      setCopied(true);
      toast.success("Snippet copied", {
        description: "Paste the TSX scene inside any React Three Fiber app.",
      });
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error("Copy failed", {
        description: "Clipboard permission was denied. Select the snippet manually.",
      });
    }
  };

  const handleReset = () => {
    onStateChange({
      ...DEFAULT_PLAYGROUND_STATE,
      effect: state.effect,
    });
    toast.info("Controls reset");
  };

  const activeMeta = EFFECT_META.find((item) => item.value === state.effect) ?? EFFECT_META[0];
  const activeTabValue = filteredEffects.some((item) => item.value === state.effect)
    ? state.effect
    : "";

  return (
    <section
      id="playground"
      className="mx-auto w-full max-w-6xl scroll-mt-6 px-4 py-12 sm:px-6 lg:py-16"
    >
      <div className="mb-6 flex flex-col gap-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-[var(--font-head)] text-3xl sm:text-4xl">Live 3D playground</h2>
            <p className="mt-1 text-sm text-[var(--muted-foreground)]">
              Filter by category, tweak uniforms live, and copy the TSX.
            </p>
          </div>
          <Button variant="outline" onClick={handleSurpriseMe} className="w-fit">
            <Shuffle className="h-3.5 w-3.5" aria-hidden="true" />
            Surprise me
          </Button>
        </div>

        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <fieldset
            aria-label="Filter effects by category"
            className="m-0 flex min-w-0 flex-wrap gap-1.5 border-0 p-0"
          >
            {EFFECT_CATEGORIES.map((item) => {
              const active = category === item.value;
              return (
                <button
                  key={item.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => handleCategoryChange(item.value)}
                  className={`brutal-press min-h-[36px] cursor-pointer border px-3 py-1 text-xs font-semibold ${
                    active
                      ? "border-[var(--primary)] bg-[var(--primary)] text-[var(--primary-foreground)]"
                      : "border-[var(--border)] bg-[var(--surface)] text-[var(--foreground)] hover:border-[var(--primary)]"
                  }`}
                >
                  {item.label}{" "}
                  <span className="tabular-nums opacity-75">({CATEGORY_COUNTS[item.value]})</span>
                </button>
              );
            })}
          </fieldset>

          <div className="relative w-full min-w-0 md:max-w-[260px]">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted-foreground)]"
              aria-hidden="true"
            />
            <Input
              type="search"
              name="playground-effect-search"
              aria-label="Filter effects"
              value={query}
              placeholder="Filter 44 effects..."
              onChange={(event) => setQuery(event.currentTarget.value)}
              className="min-h-[38px] w-full border border-[var(--border)] bg-[var(--surface)] pl-9 pr-9 text-xs font-medium text-[var(--foreground)] placeholder:text-[var(--muted-foreground)]"
            />
            {query ? (
              <button
                type="button"
                aria-label="Clear effect search"
                onClick={() => setQuery("")}
                className="absolute right-2 top-1/2 inline-flex h-6 w-6 -translate-y-1/2 cursor-pointer items-center justify-center text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            ) : null}
          </div>
        </div>

        {filteredEffects.length > 0 ? (
          <Tabs
            value={activeTabValue}
            onValueChange={(next) => {
              if (typeof next === "string" && VALID_EFFECTS.has(next)) {
                applyEffect(next as EffectKind);
              }
            }}
          >
            <TabsList
              aria-label="Choose 3D text effect"
              className="flex w-full flex-nowrap gap-1.5 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0"
            >
              {filteredEffects.map((item) => (
                <TabsTab key={item.value} value={item.value}>
                  {item.label}
                </TabsTab>
              ))}
            </TabsList>
          </Tabs>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-3 border border-[var(--border)] bg-[var(--card)] px-4 py-3 text-xs font-medium text-[var(--muted-foreground)]">
            <span>No effects match &ldquo;{query.trim()}&rdquo;</span>
            <Button
              variant="outline"
              onClick={() => {
                setQuery("");
                setCategory("all");
              }}
            >
              Clear filter
            </Button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(320px,0.75fr)]">
        <div className="flex min-w-0 flex-col gap-6">
          <div className="min-w-0 overflow-hidden border border-[var(--border)] bg-[var(--card)]">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] bg-[var(--surface)] px-4 py-2.5">
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-medium text-[var(--foreground)]">
                  {activeMeta.component}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="outline" onClick={handleReset} aria-label="Reset controls">
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  Reset
                </Button>
                <FullscreenPreviewDialog
                  state={state}
                  open={fullscreenOpen}
                  onOpenChange={setFullscreenOpen}
                />
              </div>
            </div>

            <div className="h-[340px] w-full sm:h-[420px]">
              <TextEffectCanvas
                state={state}
                cameraZ={state.effect === "orbit" ? 560 : 500}
                paused={fullscreenOpen}
                className="h-full w-full"
              />
            </div>

            <div className="flex flex-wrap gap-2 border-t border-[var(--border)] bg-[var(--surface)] p-3">
              {presetsForEffect.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => onStateChange({ ...state, ...preset.values })}
                  className="brutal-press min-h-[36px] cursor-pointer border border-[var(--border)] bg-[var(--card)] px-3 py-1.5 text-xs font-semibold text-[var(--foreground)] hover:border-[#000000] hover:bg-[var(--primary)] hover:text-[var(--primary-foreground)]"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          <div className="min-w-0 overflow-hidden border border-[var(--border)] bg-[var(--card)]">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] bg-[var(--surface)] px-4 py-2.5">
              <p className="text-xs font-semibold">Generated TSX</p>
              <Button onClick={handleCopySnippet}>
                {copied ? (
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                {copied ? "Copied" : "Copy TSX"}
              </Button>
            </div>
            <pre className="w-full max-w-full overflow-x-auto bg-[#0c0c0f] p-4 text-xs leading-relaxed text-[#f4f4f0]">
              <code>{snippet}</code>
            </pre>
          </div>
        </div>

        <aside className="flex min-w-0 flex-col gap-5 border border-[var(--border)] bg-[var(--card)] p-5">
          <Field>
            <FieldLabel
              htmlFor="playground-text"
              className="mb-1.5 block text-xs font-semibold text-[var(--foreground)]"
            >
              Text content
            </FieldLabel>
            <Input
              id="playground-text"
              name="playground-text"
              aria-label="Text content"
              value={state.text}
              autoComplete="off"
              spellCheck={false}
              maxLength={24}
              placeholder="TEXT FX"
              onChange={(event) => update("text", event.currentTarget.value)}
              className="min-h-[42px] w-full border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm font-semibold text-[var(--foreground)]"
            />
          </Field>

          <div className="flex flex-col gap-2">
            <span className="text-xs font-semibold">Material color</span>
            <div className="flex flex-wrap items-center gap-2">
              {COLOR_SWATCHES.map((swatch) => {
                const active = state.color.toLowerCase() === swatch.value.toLowerCase();
                return (
                  <button
                    key={swatch.value}
                    type="button"
                    aria-label={swatch.label}
                    aria-pressed={active}
                    onClick={() => update("color", swatch.value)}
                    className={`brutal-press h-9 w-9 cursor-pointer border ${
                      active
                        ? "border-[#000000] ring-2 ring-[var(--primary)]"
                        : "border-[var(--border)]"
                    }`}
                    style={{ backgroundColor: swatch.value }}
                  />
                );
              })}
              <label className="flex h-9 cursor-pointer items-center gap-2 border border-[var(--border)] bg-[var(--surface)] px-2.5 text-xs font-medium">
                <input
                  type="color"
                  aria-label="Custom color picker"
                  value={state.color}
                  onChange={(event) => update("color", event.currentTarget.value)}
                  className="h-6 w-6 cursor-pointer border-0 bg-transparent p-0"
                />
                <span className="tabular-nums">{state.color}</span>
              </label>
            </div>
          </div>

          <div className="flex flex-col gap-4 border-t border-[var(--border)] pt-4">
            {!NO_FONT_EFFECTS.has(state.effect) ? (
              <SliderRow
                label="Font size"
                value={state.fontSize}
                min={32}
                max={120}
                step={2}
                onChange={(value) => update("fontSize", value)}
              />
            ) : null}
            {!NO_DEPTH_EFFECTS.has(state.effect) ? (
              <SliderRow
                label="Depth"
                value={state.depth}
                min={4}
                max={36}
                step={1}
                onChange={(value) => update("depth", value)}
              />
            ) : null}
            <SliderRow
              label="Speed"
              value={state.speed}
              min={0.2}
              max={3}
              step={0.1}
              onChange={(value) => update("speed", value)}
            />
          </div>

          {state.effect === "exploding" ? (
            <div className="flex flex-col gap-4 border-t border-[var(--border)] pt-4">
              <SliderRow
                label="Particle radius"
                value={state.particleRadius}
                min={80}
                max={380}
                step={10}
                onChange={(value) => update("particleRadius", value)}
              />
              <SliderRow
                label="Animation duration"
                value={state.animationDuration}
                min={1}
                max={8}
                step={0.2}
                onChange={(value) => update("animationDuration", value)}
              />
              <SwitchRow
                label="Yoyo loop"
                checked={state.yoyo}
                onChange={(checked) => update("yoyo", checked)}
              />
            </div>
          ) : null}

          {state.effect === "glitch" ? (
            <div className="flex flex-col gap-4 border-t border-[var(--border)] pt-4">
              <SliderRow
                label="Intensity"
                value={state.intensity}
                min={0.1}
                max={1.5}
                step={0.05}
                onChange={(value) => update("intensity", value)}
              />
              <SliderRow
                label="Slice count"
                value={state.sliceCount}
                min={4}
                max={28}
                step={1}
                onChange={(value) => update("sliceCount", value)}
              />
              <SliderRow
                label="Chromatic offset"
                value={state.chromaticOffset}
                min={0}
                max={1}
                step={0.05}
                onChange={(value) => update("chromaticOffset", value)}
              />
              <SliderRow
                label="Scanline density"
                value={state.scanlineDensity}
                min={0.1}
                max={1.5}
                step={0.05}
                onChange={(value) => update("scanlineDensity", value)}
              />
              <SliderRow
                label="Interval"
                value={state.interval}
                min={0.6}
                max={5}
                step={0.2}
                onChange={(value) => update("interval", value)}
              />
            </div>
          ) : null}

          {state.effect === "orbit" ? (
            <div className="flex flex-col gap-4 border-t border-[var(--border)] pt-4">
              <SliderRow
                label="Orbit radius"
                value={state.radius}
                min={90}
                max={280}
                step={5}
                onChange={(value) => update("radius", value)}
              />
              <SliderRow
                label="Ring tilt"
                value={state.tilt}
                min={-0.8}
                max={0.8}
                step={0.04}
                onChange={(value) => update("tilt", value)}
              />
              <Select
                items={DIRECTION_ITEMS}
                value={state.direction}
                onValueChange={(next) => {
                  if (next === "clockwise" || next === "counterclockwise") {
                    update("direction", next as OrbitDirection);
                  }
                }}
              >
                <SelectLabel className="mb-1.5 block text-xs font-semibold">Direction</SelectLabel>
                <SelectTrigger>
                  <SelectValue />
                  <ChevronDown className="h-4 w-4" aria-hidden="true" />
                </SelectTrigger>
                <SelectContent>
                  {DIRECTION_ITEMS.map((item) => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                      <SelectItemIndicator>
                        <Check className="h-4 w-4" aria-hidden="true" />
                      </SelectItemIndicator>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          ) : null}

          {state.effect === "bezier" ? (
            <div className="flex flex-col gap-4 border-t border-[var(--border)] pt-4">
              <SliderRow
                label="Spread"
                value={state.spread}
                min={60}
                max={340}
                step={10}
                onChange={(value) => update("spread", value)}
              />
              <SliderRow
                label="Arc height"
                value={state.arcHeight}
                min={40}
                max={280}
                step={10}
                onChange={(value) => update("arcHeight", value)}
              />
              <SliderRow
                label="Max edge length"
                value={state.maxEdgeLength}
                min={8}
                max={32}
                step={2}
                onChange={(value) => update("maxEdgeLength", value)}
              />
              <SwitchRow
                label="Yoyo loop"
                checked={state.yoyo}
                onChange={(checked) => update("yoyo", checked)}
              />
            </div>
          ) : null}

          {state.effect === "ripple" ? (
            <div className="flex flex-col gap-4 border-t border-[var(--border)] pt-4">
              <SliderRow
                label="Amplitude"
                value={state.amplitude}
                min={1}
                max={20}
                step={0.5}
                onChange={(value) => update("amplitude", value)}
              />
              <SliderRow
                label="Frequency"
                value={state.frequency}
                min={0.01}
                max={0.14}
                step={0.005}
                onChange={(value) => update("frequency", value)}
              />
              <SliderRow
                label="Explode"
                value={state.explode}
                min={0}
                max={0.8}
                step={0.02}
                onChange={(value) => update("explode", value)}
              />
              <SliderRow
                label="Max edge length"
                value={state.maxEdgeLength}
                min={8}
                max={32}
                step={2}
                onChange={(value) => update("maxEdgeLength", value)}
              />
            </div>
          ) : null}

          {state.effect === "particles" ? (
            <div className="flex flex-col gap-4 border-t border-[var(--border)] pt-4">
              <SliderRow
                label="Particle count"
                value={state.particleCount}
                min={600}
                max={6000}
                step={200}
                onChange={(value) => update("particleCount", value)}
              />
              <SliderRow
                label="Point size"
                value={state.pointSize}
                min={1.5}
                max={8}
                step={0.2}
                onChange={(value) => update("pointSize", value)}
              />
              <SliderRow
                label="Repel radius"
                value={state.repelRadius}
                min={30}
                max={180}
                step={5}
                onChange={(value) => update("repelRadius", value)}
              />
              <SliderRow
                label="Repel strength"
                value={state.repelStrength}
                min={10}
                max={120}
                step={5}
                onChange={(value) => update("repelStrength", value)}
              />
            </div>
          ) : null}

          {state.effect === "stroke" ? (
            <div className="flex flex-col gap-4 border-t border-[var(--border)] pt-4">
              <SliderRow
                label="Wave amplitude"
                value={state.waveAmplitude}
                min={0}
                max={18}
                step={0.5}
                onChange={(value) => update("waveAmplitude", value)}
              />
              <SliderRow
                label="Pulse width"
                value={state.pulseWidth}
                min={0.04}
                max={0.4}
                step={0.02}
                onChange={(value) => update("pulseWidth", value)}
              />
              <SliderRow
                label="Draw duration"
                value={state.drawDuration}
                min={0.8}
                max={6}
                step={0.2}
                onChange={(value) => update("drawDuration", value)}
              />
            </div>
          ) : null}

          {state.effect === "twist" ? (
            <div className="flex flex-col gap-4 border-t border-[var(--border)] pt-4">
              <SliderRow
                label="Twist"
                value={state.twist}
                min={0}
                max={0.025}
                step={0.001}
                onChange={(value) => update("twist", value)}
              />
              <SliderRow
                label="Wave amplitude"
                value={state.waveAmplitude}
                min={0}
                max={28}
                step={1}
                onChange={(value) => update("waveAmplitude", value)}
              />
              <SliderRow
                label="Wave frequency"
                value={state.waveFrequency}
                min={0.005}
                max={0.06}
                step={0.005}
                onChange={(value) => update("waveFrequency", value)}
              />
            </div>
          ) : null}

          {state.effect === "voxel" ? (
            <div className="flex flex-col gap-4 border-t border-[var(--border)] pt-4">
              <SliderRow
                label="Voxel size"
                value={state.voxelSize}
                min={5}
                max={16}
                step={1}
                onChange={(value) => update("voxelSize", value)}
              />
              <SliderRow
                label="Depth layers"
                value={state.depthLayers}
                min={1}
                max={4}
                step={1}
                onChange={(value) => update("depthLayers", value)}
              />
              <SliderRow
                label="Wave amplitude"
                value={state.waveAmplitude}
                min={0}
                max={30}
                step={1}
                onChange={(value) => update("waveAmplitude", value)}
              />
              <SliderRow
                label="Tumble"
                value={state.tumble}
                min={0}
                max={2}
                step={0.05}
                onChange={(value) => update("tumble", value)}
              />
            </div>
          ) : null}

          {state.effect === "kinetic" ? (
            <div className="flex flex-col gap-4 border-t border-[var(--border)] pt-4">
              <Select
                items={MANIFOLD_ITEMS}
                value={state.manifoldShape}
                onValueChange={(next) => {
                  if (next === "torusKnot" || next === "cylinder" || next === "torus") {
                    update("manifoldShape", next as KineticManifoldShape);
                  }
                }}
              >
                <SelectLabel className="mb-1.5 block text-xs font-semibold">Shape</SelectLabel>
                <SelectTrigger>
                  <SelectValue />
                  <ChevronDown className="h-4 w-4" aria-hidden="true" />
                </SelectTrigger>
                <SelectContent>
                  {MANIFOLD_ITEMS.map((item) => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                      <SelectItemIndicator>
                        <Check className="h-4 w-4" aria-hidden="true" />
                      </SelectItemIndicator>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <SliderRow
                label="Scroll speed"
                value={state.scrollSpeed}
                min={0}
                max={1.5}
                step={0.05}
                onChange={(value) => update("scrollSpeed", value)}
              />
              <SliderRow
                label="Rows"
                value={state.kineticRows}
                min={2}
                max={8}
                step={1}
                onChange={(value) => update("kineticRows", value)}
              />
              <SliderRow
                label="Wave amplitude"
                value={state.waveAmplitude}
                min={0}
                max={18}
                step={0.5}
                onChange={(value) => update("waveAmplitude", value)}
              />
            </div>
          ) : null}

          {state.effect === "chrome" ? (
            <div className="flex flex-col gap-4 border-t border-[var(--border)] pt-4">
              <Select
                items={CHROME_FINISH_ITEMS}
                value={state.chromeFinish}
                onValueChange={(next) => {
                  if (next === "chrome" || next === "glass" || next === "iridescent") {
                    const nextRoughness =
                      next === "glass" ? 0.05 : next === "iridescent" ? 0.12 : 0.08;
                    onStateChange({
                      ...state,
                      chromeFinish: next as LiquidChromeFinish,
                      chromeRoughness: nextRoughness,
                    });
                  }
                }}
              >
                <SelectLabel className="mb-1.5 block text-xs font-semibold">Finish</SelectLabel>
                <SelectTrigger>
                  <SelectValue />
                  <ChevronDown className="h-4 w-4" aria-hidden="true" />
                </SelectTrigger>
                <SelectContent>
                  {CHROME_FINISH_ITEMS.map((item) => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                      <SelectItemIndicator>
                        <Check className="h-4 w-4" aria-hidden="true" />
                      </SelectItemIndicator>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <SliderRow
                label="Roughness"
                value={state.chromeRoughness}
                min={0.01}
                max={0.5}
                step={0.01}
                onChange={(value) => update("chromeRoughness", value)}
              />
              <SliderRow
                label="Wave amplitude"
                value={state.waveAmplitude}
                min={0}
                max={12}
                step={0.2}
                onChange={(value) => update("waveAmplitude", value)}
              />
              <SliderRow
                label="Wave frequency"
                value={state.waveFrequency}
                min={0.01}
                max={0.09}
                step={0.005}
                onChange={(value) => update("waveFrequency", value)}
              />
            </div>
          ) : null}

          {state.effect === "magnetic" ? (
            <div className="flex flex-col gap-4 border-t border-[var(--border)] pt-4">
              <SliderRow
                label="Letter spacing"
                value={state.letterSpacing}
                min={0}
                max={24}
                step={1}
                onChange={(value) => update("letterSpacing", value)}
              />
              <SliderRow
                label="Repel radius"
                value={state.repelRadius}
                min={40}
                max={220}
                step={5}
                onChange={(value) => update("repelRadius", value)}
              />
              <SliderRow
                label="Repel strength"
                value={state.repelStrength}
                min={10}
                max={100}
                step={2}
                onChange={(value) => update("repelStrength", value)}
              />
              <SliderRow
                label="Spring stiffness"
                value={state.springStiffness}
                min={40}
                max={260}
                step={10}
                onChange={(value) => update("springStiffness", value)}
              />
              <SliderRow
                label="Wave tilt"
                value={state.waveTilt}
                min={0}
                max={0.9}
                step={0.05}
                onChange={(value) => update("waveTilt", value)}
              />
            </div>
          ) : null}

          {state.effect === "melting" ? (
            <div className="flex flex-col gap-4 border-t border-[var(--border)] pt-4">
              <SliderRow
                label="Melt amount"
                value={state.meltAmount}
                min={8}
                max={96}
                step={2}
                onChange={(value) => update("meltAmount", value)}
              />
              <SliderRow
                label="Drip frequency"
                value={state.dripFrequency}
                min={0.015}
                max={0.12}
                step={0.005}
                onChange={(value) => update("dripFrequency", value)}
              />
              <SliderRow
                label="Viscosity"
                value={state.viscosity}
                min={0.1}
                max={1.5}
                step={0.05}
                onChange={(value) => update("viscosity", value)}
              />
              <SliderRow
                label="Max edge length"
                value={state.maxEdgeLength}
                min={8}
                max={32}
                step={2}
                onChange={(value) => update("maxEdgeLength", value)}
              />
            </div>
          ) : null}

          {state.effect === "hologram" ? (
            <div className="flex flex-col gap-4 border-t border-[var(--border)] pt-4">
              <SliderRow
                label="Scanline density"
                value={state.scanlineDensity}
                min={0.1}
                max={1.5}
                step={0.05}
                onChange={(value) => update("scanlineDensity", value)}
              />
              <SliderRow
                label="Fresnel power"
                value={state.fresnelPower}
                min={0.6}
                max={5}
                step={0.1}
                onChange={(value) => update("fresnelPower", value)}
              />
              <SliderRow
                label="Flicker"
                value={state.flicker}
                min={0}
                max={0.75}
                step={0.05}
                onChange={(value) => update("flicker", value)}
              />
              <SliderRow
                label="Reveal duration"
                value={state.revealDuration}
                min={0.8}
                max={6}
                step={0.2}
                onChange={(value) => update("revealDuration", value)}
              />
            </div>
          ) : null}

          {state.effect === "trail" ? (
            <div className="flex flex-col gap-4 border-t border-[var(--border)] pt-4">
              <Select
                items={TRAIL_PATTERN_ITEMS}
                value={state.trailPattern}
                onValueChange={(next) => {
                  if (next === "lissajous" || next === "orbit" || next === "wave") {
                    update("trailPattern", next as TrailPattern);
                  }
                }}
              >
                <SelectLabel className="mb-1.5 block text-xs font-semibold">Pattern</SelectLabel>
                <SelectTrigger>
                  <SelectValue />
                  <ChevronDown className="h-4 w-4" aria-hidden="true" />
                </SelectTrigger>
                <SelectContent>
                  {TRAIL_PATTERN_ITEMS.map((item) => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                      <SelectItemIndicator>
                        <Check className="h-4 w-4" aria-hidden="true" />
                      </SelectItemIndicator>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <SliderRow
                label="Trail count"
                value={state.trailCount}
                min={3}
                max={14}
                step={1}
                onChange={(value) => update("trailCount", value)}
              />
              <SliderRow
                label="Trail spread"
                value={state.trailSpread}
                min={0.04}
                max={0.35}
                step={0.02}
                onChange={(value) => update("trailSpread", value)}
              />
              <SliderRow
                label="Motion radius"
                value={state.motionRadius}
                min={10}
                max={90}
                step={2}
                onChange={(value) => update("motionRadius", value)}
              />
              <SliderRow
                label="Hue spread"
                value={state.hueSpread}
                min={0}
                max={0.8}
                step={0.02}
                onChange={(value) => update("hueSpread", value)}
              />
            </div>
          ) : null}

          {state.effect === "flipdot" ? (
            <div className="flex flex-col gap-4 border-t border-[var(--border)] pt-4">
              <SliderRow
                label="Dot spacing"
                value={state.dotSpacing}
                min={5}
                max={16}
                step={1}
                onChange={(value) => update("dotSpacing", value)}
              />
              <SliderRow
                label="Wave frequency"
                value={state.waveFrequency}
                min={0.6}
                max={6}
                step={0.2}
                onChange={(value) => update("waveFrequency", value)}
              />
              <SliderRow
                label="Flip speed"
                value={state.flipSpeed}
                min={0.3}
                max={3.5}
                step={0.1}
                onChange={(value) => update("flipSpeed", value)}
              />
            </div>
          ) : null}

          {state.effect === "neon" ? (
            <div className="flex flex-col gap-4 border-t border-[var(--border)] pt-4">
              <SliderRow
                label="Tube radius"
                value={state.tubeRadius}
                min={0.8}
                max={5}
                step={0.2}
                onChange={(value) => update("tubeRadius", value)}
              />
              <SliderRow
                label="Glow intensity"
                value={state.glowIntensity}
                min={0.4}
                max={2.4}
                step={0.1}
                onChange={(value) => update("glowIntensity", value)}
              />
              <SliderRow
                label="Flicker"
                value={state.flicker}
                min={0}
                max={1}
                step={0.05}
                onChange={(value) => update("flicker", value)}
              />
            </div>
          ) : null}

          {state.effect === "balloon" ? (
            <div className="flex flex-col gap-4 border-t border-[var(--border)] pt-4">
              <SliderRow
                label="Inflation"
                value={state.inflation}
                min={0}
                max={10}
                step={0.2}
                onChange={(value) => update("inflation", value)}
              />
              <SliderRow
                label="Crease strength"
                value={state.creaseStrength}
                min={0}
                max={0.8}
                step={0.04}
                onChange={(value) => update("creaseStrength", value)}
              />
              <SliderRow
                label="Buoyancy"
                value={state.buoyancy}
                min={0}
                max={24}
                step={1}
                onChange={(value) => update("buoyancy", value)}
              />
              <SliderRow
                label="Roughness"
                value={state.chromeRoughness}
                min={0.04}
                max={0.5}
                step={0.02}
                onChange={(value) => update("chromeRoughness", value)}
              />
            </div>
          ) : null}

          {state.effect === "slice" ? (
            <div className="flex flex-col gap-4 border-t border-[var(--border)] pt-4">
              <SliderRow
                label="Slice count"
                value={state.sliceCount}
                min={4}
                max={22}
                step={1}
                onChange={(value) => update("sliceCount", value)}
              />
              <SliderRow
                label="Slice gap"
                value={state.sliceGap}
                min={1.5}
                max={10}
                step={0.5}
                onChange={(value) => update("sliceGap", value)}
              />
              <SliderRow
                label="Wave shear"
                value={state.waveShear}
                min={0}
                max={32}
                step={1}
                onChange={(value) => update("waveShear", value)}
              />
            </div>
          ) : null}

          {state.effect === "boids" ? (
            <div className="flex flex-col gap-4 border-t border-[var(--border)] pt-4">
              <SliderRow
                label="Boid count"
                value={state.boidCount}
                min={100}
                max={900}
                step={20}
                onChange={(value) => update("boidCount", value)}
              />
              <SliderRow
                label="Boid size"
                value={state.boidSize}
                min={2}
                max={9}
                step={0.5}
                onChange={(value) => update("boidSize", value)}
              />
              <SliderRow
                label="Turbulence"
                value={state.turbulence}
                min={0}
                max={50}
                step={2}
                onChange={(value) => update("turbulence", value)}
              />
              <SliderRow
                label="Repel radius"
                value={state.repelRadius}
                min={40}
                max={200}
                step={5}
                onChange={(value) => update("repelRadius", value)}
              />
            </div>
          ) : null}

          {state.effect === "cloth" ? (
            <div className="flex flex-col gap-4 border-t border-[var(--border)] pt-4">
              <SliderRow
                label="Wind strength"
                value={state.windStrength}
                min={0}
                max={60}
                step={2}
                onChange={(value) => update("windStrength", value)}
              />
              <SliderRow
                label="Gravity"
                value={state.gravity}
                min={0}
                max={40}
                step={1}
                onChange={(value) => update("gravity", value)}
              />
            </div>
          ) : null}

          {state.effect === "gravity" ? (
            <div className="flex flex-col gap-4 border-t border-[var(--border)] pt-4">
              <SliderRow
                label="Gravity"
                value={state.gravity}
                min={120}
                max={900}
                step={20}
                onChange={(value) => update("gravity", value)}
              />
              <SliderRow
                label="Restitution"
                value={state.restitution}
                min={0.1}
                max={0.9}
                step={0.04}
                onChange={(value) => update("restitution", value)}
              />
              <SliderRow
                label="Drop height"
                value={state.dropHeight}
                min={60}
                max={280}
                step={10}
                onChange={(value) => update("dropHeight", value)}
              />
            </div>
          ) : null}

          {state.effect === "ascii" ? (
            <div className="flex flex-col gap-4 border-t border-[var(--border)] pt-4">
              <SliderRow
                label="Cell size"
                value={state.cellSize}
                min={5}
                max={16}
                step={1}
                onChange={(value) => update("cellSize", value)}
              />
              <SliderRow
                label="Rain speed"
                value={state.rainSpeed}
                min={0.4}
                max={6}
                step={0.2}
                onChange={(value) => update("rainSpeed", value)}
              />
            </div>
          ) : null}

          {state.effect === "constellation" ? (
            <div className="flex flex-col gap-4 border-t border-[var(--border)] pt-4">
              <SliderRow
                label="Node count"
                value={state.nodeCount}
                min={80}
                max={600}
                step={20}
                onChange={(value) => update("nodeCount", value)}
              />
              <SliderRow
                label="Link distance"
                value={state.linkDistance}
                min={10}
                max={55}
                step={2}
                onChange={(value) => update("linkDistance", value)}
              />
              <SliderRow
                label="Drift amplitude"
                value={state.driftAmplitude}
                min={0}
                max={16}
                step={1}
                onChange={(value) => update("driftAmplitude", value)}
              />
              <SliderRow
                label="Point size"
                value={state.pointSize}
                min={2}
                max={9}
                step={0.5}
                onChange={(value) => update("pointSize", value)}
              />
            </div>
          ) : null}

          {state.effect === "topo" ? (
            <div className="flex flex-col gap-4 border-t border-[var(--border)] pt-4">
              <ColorRow
                label="Line color"
                value={state.lineColor}
                onChange={(value) => update("lineColor", value)}
              />
              <SliderRow
                label="Contour scale"
                value={state.contourScale}
                min={0.04}
                max={0.4}
                step={0.02}
                onChange={(value) => update("contourScale", value)}
              />
              <SliderRow
                label="Elevation"
                value={state.elevation}
                min={0}
                max={28}
                step={1}
                onChange={(value) => update("elevation", value)}
              />
              <SliderRow
                label="Max edge length"
                value={state.maxEdgeLength}
                min={8}
                max={32}
                step={2}
                onChange={(value) => update("maxEdgeLength", value)}
              />
            </div>
          ) : null}

          {state.effect === "lens" ? (
            <div className="flex flex-col gap-4 border-t border-[var(--border)] pt-4">
              <ColorRow
                label="Lens tint"
                value={state.lensColor}
                onChange={(value) => update("lensColor", value)}
              />
              <SliderRow
                label="Lens radius"
                value={state.lensRadius}
                min={24}
                max={90}
                step={2}
                onChange={(value) => update("lensRadius", value)}
              />
              <SliderRow
                label="IOR"
                value={state.ior}
                min={1.05}
                max={2.4}
                step={0.05}
                onChange={(value) => update("ior", value)}
              />
              <SliderRow
                label="Sweep range"
                value={state.sweepRange}
                min={40}
                max={260}
                step={10}
                onChange={(value) => update("sweepRange", value)}
              />
            </div>
          ) : null}

          {state.effect === "pearl" ? (
            <div className="flex flex-col gap-4 border-t border-[var(--border)] pt-4">
              <SliderRow
                label="Iridescence"
                value={state.iridescence}
                min={0}
                max={1.5}
                step={0.05}
                onChange={(value) => update("iridescence", value)}
              />
              <SliderRow
                label="Wave amplitude"
                value={state.waveAmplitude}
                min={0}
                max={10}
                step={0.2}
                onChange={(value) => update("waveAmplitude", value)}
              />
            </div>
          ) : null}

          {state.effect === "prism" ? (
            <div className="flex flex-col gap-4 border-t border-[var(--border)] pt-4">
              <SliderRow
                label="Dispersion"
                value={state.dispersion}
                min={0.05}
                max={1.5}
                step={0.05}
                onChange={(value) => update("dispersion", value)}
              />
              <SliderRow
                label="Fresnel power"
                value={state.fresnelPower}
                min={0.6}
                max={5}
                step={0.1}
                onChange={(value) => update("fresnelPower", value)}
              />
            </div>
          ) : null}

          {state.effect === "flora" ? (
            <div className="flex flex-col gap-4 border-t border-[var(--border)] pt-4">
              <ColorRow
                label="Accent color"
                value={state.accentColor}
                onChange={(value) => update("accentColor", value)}
              />
              <SliderRow
                label="Petal count"
                value={state.petalCount}
                min={120}
                max={900}
                step={20}
                onChange={(value) => update("petalCount", value)}
              />
              <SliderRow
                label="Petal size"
                value={state.petalSize}
                min={2}
                max={9}
                step={0.2}
                onChange={(value) => update("petalSize", value)}
              />
              <SliderRow
                label="Bloom amount"
                value={state.bloomAmount}
                min={0}
                max={1.8}
                step={0.05}
                onChange={(value) => update("bloomAmount", value)}
              />
            </div>
          ) : null}

          {state.effect === "crystal" ? (
            <div className="flex flex-col gap-4 border-t border-[var(--border)] pt-4">
              <ColorRow
                label="Accent color"
                value={state.accentColor}
                onChange={(value) => update("accentColor", value)}
              />
              <SliderRow
                label="Crystal count"
                value={state.crystalCount}
                min={100}
                max={800}
                step={20}
                onChange={(value) => update("crystalCount", value)}
              />
              <SliderRow
                label="Crystal height"
                value={state.crystalHeight}
                min={4}
                max={32}
                step={1}
                onChange={(value) => update("crystalHeight", value)}
              />
            </div>
          ) : null}

          {state.effect === "origami" ? (
            <div className="flex flex-col gap-4 border-t border-[var(--border)] pt-4">
              <SliderRow
                label="Letter spacing"
                value={state.letterSpacing}
                min={0}
                max={24}
                step={1}
                onChange={(value) => update("letterSpacing", value)}
              />
              <SliderRow
                label="Fold strength"
                value={state.foldStrength}
                min={0.1}
                max={1.6}
                step={0.05}
                onChange={(value) => update("foldStrength", value)}
              />
            </div>
          ) : null}

          {state.effect === "terrain" ? (
            <div className="flex flex-col gap-4 border-t border-[var(--border)] pt-4">
              <ColorRow
                label="Wire color"
                value={state.wireColor}
                onChange={(value) => update("wireColor", value)}
              />
              <SliderRow
                label="Elevation"
                value={state.elevation}
                min={8}
                max={96}
                step={2}
                onChange={(value) => update("elevation", value)}
              />
            </div>
          ) : null}

          {state.effect === "splitflap" ? (
            <div className="flex flex-col gap-4 border-t border-[var(--border)] pt-4">
              <ColorRow
                label="Plate color"
                value={state.plateColor}
                onChange={(value) => update("plateColor", value)}
              />
              <SliderRow
                label="Tile width"
                value={state.tileWidth}
                min={24}
                max={56}
                step={2}
                onChange={(value) => update("tileWidth", value)}
              />
              <SliderRow
                label="Tile height"
                value={state.tileHeight}
                min={36}
                max={80}
                step={2}
                onChange={(value) => update("tileHeight", value)}
              />
              <SliderRow
                label="Tile gap"
                value={state.tileGap}
                min={2}
                max={14}
                step={1}
                onChange={(value) => update("tileGap", value)}
              />
            </div>
          ) : null}

          {state.effect === "drum" ? (
            <div className="flex flex-col gap-4 border-t border-[var(--border)] pt-4">
              <ColorRow
                label="Drum color"
                value={state.drumColor}
                onChange={(value) => update("drumColor", value)}
              />
              <SliderRow
                label="Radius"
                value={state.radius}
                min={36}
                max={90}
                step={2}
                onChange={(value) => update("radius", value)}
              />
              <SliderRow
                label="Drum width"
                value={state.drumWidth}
                min={20}
                max={52}
                step={2}
                onChange={(value) => update("drumWidth", value)}
              />
              <SliderRow
                label="Drum gap"
                value={state.drumGap}
                min={2}
                max={14}
                step={1}
                onChange={(value) => update("drumGap", value)}
              />
            </div>
          ) : null}

          {state.effect === "mobius" ? (
            <div className="flex flex-col gap-4 border-t border-[var(--border)] pt-4">
              <ColorRow
                label="Strip background"
                value={state.backgroundColor}
                onChange={(value) => update("backgroundColor", value)}
              />
              <SliderRow
                label="Radius"
                value={state.radius}
                min={60}
                max={160}
                step={5}
                onChange={(value) => update("radius", value)}
              />
              <SliderRow
                label="Strip width"
                value={state.stripWidth}
                min={20}
                max={80}
                step={2}
                onChange={(value) => update("stripWidth", value)}
              />
              <SliderRow
                label="Scroll speed"
                value={state.scrollSpeed}
                min={0}
                max={1.4}
                step={0.05}
                onChange={(value) => update("scrollSpeed", value)}
              />
              <SliderRow
                label="Wave amplitude"
                value={state.waveAmplitude}
                min={0}
                max={16}
                step={0.5}
                onChange={(value) => update("waveAmplitude", value)}
              />
              <SliderRow
                label="Rotation speed"
                value={state.rotationSpeed}
                min={0}
                max={1.2}
                step={0.05}
                onChange={(value) => update("rotationSpeed", value)}
              />
            </div>
          ) : null}

          {state.effect === "ribbon" ? (
            <div className="flex flex-col gap-4 border-t border-[var(--border)] pt-4">
              <ColorRow
                label="Band background"
                value={state.backgroundColor}
                onChange={(value) => update("backgroundColor", value)}
              />
              <SliderRow
                label="Band count"
                value={state.bandCount}
                min={2}
                max={9}
                step={1}
                onChange={(value) => update("bandCount", value)}
              />
              <SliderRow
                label="Band width"
                value={state.bandWidth}
                min={240}
                max={560}
                step={20}
                onChange={(value) => update("bandWidth", value)}
              />
              <SliderRow
                label="Band height"
                value={state.bandHeight}
                min={16}
                max={48}
                step={2}
                onChange={(value) => update("bandHeight", value)}
              />
              <SliderRow
                label="Scroll speed"
                value={state.scrollSpeed}
                min={0}
                max={1.4}
                step={0.05}
                onChange={(value) => update("scrollSpeed", value)}
              />
              <SliderRow
                label="Wave amplitude"
                value={state.waveAmplitude}
                min={0}
                max={60}
                step={2}
                onChange={(value) => update("waveAmplitude", value)}
              />
            </div>
          ) : null}

          {state.effect === "pendulum" ? (
            <div className="flex flex-col gap-4 border-t border-[var(--border)] pt-4">
              <ColorRow
                label="Rod color"
                value={state.rodColor}
                onChange={(value) => update("rodColor", value)}
              />
              <SliderRow
                label="Letter spacing"
                value={state.letterSpacing}
                min={0}
                max={24}
                step={1}
                onChange={(value) => update("letterSpacing", value)}
              />
              <SliderRow
                label="Rod length"
                value={state.rodLength}
                min={36}
                max={150}
                step={4}
                onChange={(value) => update("rodLength", value)}
              />
              <SliderRow
                label="Swing amplitude"
                value={state.swingAmplitude}
                min={0.05}
                max={0.85}
                step={0.02}
                onChange={(value) => update("swingAmplitude", value)}
              />
            </div>
          ) : null}

          {state.effect === "vortex" ? (
            <div className="flex flex-col gap-4 border-t border-[var(--border)] pt-4">
              <SliderRow
                label="Swirl"
                value={state.swirl}
                min={0.5}
                max={10}
                step={0.5}
                onChange={(value) => update("swirl", value)}
              />
              <SliderRow
                label="Radius"
                value={state.radius}
                min={80}
                max={300}
                step={10}
                onChange={(value) => update("radius", value)}
              />
              <SliderRow
                label="Max edge length"
                value={state.maxEdgeLength}
                min={8}
                max={32}
                step={2}
                onChange={(value) => update("maxEdgeLength", value)}
              />
              <SliderRow
                label="Animation duration"
                value={state.animationDuration}
                min={1}
                max={8}
                step={0.2}
                onChange={(value) => update("animationDuration", value)}
              />
            </div>
          ) : null}

          {state.effect === "shockwave" ? (
            <div className="flex flex-col gap-4 border-t border-[var(--border)] pt-4">
              <SliderRow
                label="Ring width"
                value={state.ringWidth}
                min={10}
                max={90}
                step={2}
                onChange={(value) => update("ringWidth", value)}
              />
              <SliderRow
                label="Strength"
                value={state.strength}
                min={4}
                max={64}
                step={2}
                onChange={(value) => update("strength", value)}
              />
              <SliderRow
                label="Max edge length"
                value={state.maxEdgeLength}
                min={8}
                max={32}
                step={2}
                onChange={(value) => update("maxEdgeLength", value)}
              />
            </div>
          ) : null}

          {state.effect === "elastic" ? (
            <div className="flex flex-col gap-4 border-t border-[var(--border)] pt-4">
              <SliderRow
                label="Letter spacing"
                value={state.letterSpacing}
                min={0}
                max={24}
                step={1}
                onChange={(value) => update("letterSpacing", value)}
              />
              <SliderRow
                label="Elasticity"
                value={state.elasticity}
                min={0.05}
                max={0.75}
                step={0.02}
                onChange={(value) => update("elasticity", value)}
              />
            </div>
          ) : null}

          {state.effect === "blueprint" ? (
            <div className="flex flex-col gap-4 border-t border-[var(--border)] pt-4">
              <ColorRow
                label="Line color"
                value={state.lineColor}
                onChange={(value) => update("lineColor", value)}
              />
              <SliderRow
                label="Reveal duration"
                value={state.revealDuration}
                min={0.8}
                max={6}
                step={0.2}
                onChange={(value) => update("revealDuration", value)}
              />
            </div>
          ) : null}

          {state.effect === "halftone" ? (
            <div className="flex flex-col gap-4 border-t border-[var(--border)] pt-4">
              <SliderRow
                label="Dot spacing"
                value={state.dotSpacing}
                min={5}
                max={16}
                step={1}
                onChange={(value) => update("dotSpacing", value)}
              />
              <SliderRow
                label="Wave frequency"
                value={state.waveFrequency}
                min={0.8}
                max={7}
                step={0.2}
                onChange={(value) => update("waveFrequency", value)}
              />
            </div>
          ) : null}

          {state.effect === "laser" ? (
            <div className="flex flex-col gap-4 border-t border-[var(--border)] pt-4">
              <ColorRow
                label="Hot color"
                value={state.hotColor}
                onChange={(value) => update("hotColor", value)}
              />
              <SliderRow
                label="Etch duration"
                value={state.etchDuration}
                min={0.8}
                max={7}
                step={0.2}
                onChange={(value) => update("etchDuration", value)}
              />
            </div>
          ) : null}

          {state.effect === "dissolve" ? (
            <div className="flex flex-col gap-4 border-t border-[var(--border)] pt-4">
              <ColorRow
                label="Ember color"
                value={state.emberColor}
                onChange={(value) => update("emberColor", value)}
              />
              <SliderRow
                label="Pixel size"
                value={state.pixelSize}
                min={2}
                max={14}
                step={1}
                onChange={(value) => update("pixelSize", value)}
              />
            </div>
          ) : null}

          {state.effect === "lenticular" ? (
            <div className="flex flex-col gap-4 border-t border-[var(--border)] pt-4">
              <Field className="flex flex-col gap-1.5">
                <FieldLabel className="text-xs font-semibold text-[var(--foreground)]">
                  Alternate text
                </FieldLabel>
                <Input
                  value={state.alternateText}
                  onChange={(event) => update("alternateText", event.currentTarget.value)}
                  className="h-9 border border-[var(--border)] bg-[var(--surface)] px-3 text-xs font-medium text-[var(--foreground)]"
                />
              </Field>
              <ColorRow
                label="Alternate color"
                value={state.secondaryColor}
                onChange={(value) => update("secondaryColor", value)}
              />
              <ColorRow
                label="Background"
                value={state.backgroundColor}
                onChange={(value) => update("backgroundColor", value)}
              />
              <SliderRow
                label="Slat count"
                value={state.slatCount}
                min={8}
                max={48}
                step={2}
                onChange={(value) => update("slatCount", value)}
              />
              <SliderRow
                label="Slat depth"
                value={state.slatDepth}
                min={4}
                max={28}
                step={1}
                onChange={(value) => update("slatDepth", value)}
              />
              <SliderRow
                label="Sweep angle"
                value={state.sweepAngle}
                min={0.2}
                max={1.1}
                step={0.02}
                onChange={(value) => update("sweepAngle", value)}
              />
              <SliderRow
                label="Sheen intensity"
                value={state.sheenIntensity}
                min={0}
                max={1.5}
                step={0.05}
                onChange={(value) => update("sheenIntensity", value)}
              />
            </div>
          ) : null}

          {state.effect === "stainedglass" ? (
            <div className="flex flex-col gap-4 border-t border-[var(--border)] pt-4">
              <ColorRow
                label="Accent color"
                value={state.accentColor}
                onChange={(value) => update("accentColor", value)}
              />
              <ColorRow
                label="Lead color"
                value={state.leadColor}
                onChange={(value) => update("leadColor", value)}
              />
              <SliderRow
                label="Cell scale"
                value={state.cellScale}
                min={0.04}
                max={0.22}
                step={0.01}
                onChange={(value) => update("cellScale", value)}
              />
              <SliderRow
                label="Lead width"
                value={state.leadWidth}
                min={0.03}
                max={0.18}
                step={0.01}
                onChange={(value) => update("leadWidth", value)}
              />
              <SliderRow
                label="Glow intensity"
                value={state.glowIntensity}
                min={0.2}
                max={2.2}
                step={0.05}
                onChange={(value) => update("glowIntensity", value)}
              />
            </div>
          ) : null}

          {state.effect === "caustic" ? (
            <div className="flex flex-col gap-4 border-t border-[var(--border)] pt-4">
              <ColorRow
                label="Caustic color"
                value={state.causticColor}
                onChange={(value) => update("causticColor", value)}
              />
              <SliderRow
                label="Caustic scale"
                value={state.causticScale}
                min={0.02}
                max={0.12}
                step={0.005}
                onChange={(value) => update("causticScale", value)}
              />
              <SliderRow
                label="Wave amplitude"
                value={state.waveAmplitude}
                min={0}
                max={8}
                step={0.25}
                onChange={(value) => update("waveAmplitude", value)}
              />
              <SliderRow
                label="Floor opacity"
                value={state.floorOpacity}
                min={0}
                max={1}
                step={0.02}
                onChange={(value) => update("floorOpacity", value)}
              />
            </div>
          ) : null}

          {state.effect === "ferrofluid" ? (
            <div className="flex flex-col gap-4 border-t border-[var(--border)] pt-4">
              <ColorRow
                label="Accent color"
                value={state.accentColor}
                onChange={(value) => update("accentColor", value)}
              />
              <SliderRow
                label="Spike height"
                value={state.spikeHeight}
                min={2}
                max={20}
                step={0.5}
                onChange={(value) => update("spikeHeight", value)}
              />
              <SliderRow
                label="Spike frequency"
                value={state.spikeFrequency}
                min={0.03}
                max={0.2}
                step={0.01}
                onChange={(value) => update("spikeFrequency", value)}
              />
              <SliderRow
                label="Field radius"
                value={state.fieldRadius}
                min={40}
                max={220}
                step={5}
                onChange={(value) => update("fieldRadius", value)}
              />
            </div>
          ) : null}

          {state.effect === "anamorphic" ? (
            <div className="flex flex-col gap-4 border-t border-[var(--border)] pt-4">
              <SliderRow
                label="Depth spread"
                value={state.depthSpread}
                min={40}
                max={240}
                step={5}
                onChange={(value) => update("depthSpread", value)}
              />
              <SliderRow
                label="Sweep angle"
                value={state.sweepAngle}
                min={0.2}
                max={1.2}
                step={0.02}
                onChange={(value) => update("sweepAngle", value)}
              />
            </div>
          ) : null}

          {state.effect === "domino" ? (
            <div className="flex flex-col gap-4 border-t border-[var(--border)] pt-4">
              <ColorRow
                label="Accent color"
                value={state.accentColor}
                onChange={(value) => update("accentColor", value)}
              />
              <SliderRow
                label="Spacing"
                value={state.dominoSpacing}
                min={5}
                max={16}
                step={1}
                onChange={(value) => update("dominoSpacing", value)}
              />
              <SliderRow
                label="Wave speed"
                value={state.waveSpeed}
                min={0.4}
                max={3.5}
                step={0.1}
                onChange={(value) => update("waveSpeed", value)}
              />
              <SliderRow
                label="Tilt angle"
                value={state.tiltAngle}
                min={0.3}
                max={1.4}
                step={0.05}
                onChange={(value) => update("tiltAngle", value)}
              />
            </div>
          ) : null}

          {state.effect === "ember" ? (
            <div className="flex flex-col gap-4 border-t border-[var(--border)] pt-4">
              <ColorRow
                label="Ember color"
                value={state.emberColor}
                onChange={(value) => update("emberColor", value)}
              />
              <ColorRow
                label="Char color"
                value={state.charColor}
                onChange={(value) => update("charColor", value)}
              />
              <SliderRow
                label="Burn width"
                value={state.burnWidth}
                min={0.06}
                max={0.32}
                step={0.01}
                onChange={(value) => update("burnWidth", value)}
              />
              <SliderRow
                label="Spark count"
                value={state.sparkCount}
                min={100}
                max={1400}
                step={50}
                onChange={(value) => update("sparkCount", value)}
              />
              <SliderRow
                label="Rise height"
                value={state.riseHeight}
                min={60}
                max={240}
                step={10}
                onChange={(value) => update("riseHeight", value)}
              />
            </div>
          ) : null}

          {state.effect === "pinart" ? (
            <div className="flex flex-col gap-4 border-t border-[var(--border)] pt-4">
              <ColorRow
                label="Base color"
                value={state.backColor}
                onChange={(value) => update("backColor", value)}
              />
              <SliderRow
                label="Pin spacing"
                value={state.pinSpacing}
                min={5}
                max={14}
                step={1}
                onChange={(value) => update("pinSpacing", value)}
              />
              <SliderRow
                label="Push depth"
                value={state.pushDepth}
                min={10}
                max={52}
                step={2}
                onChange={(value) => update("pushDepth", value)}
              />
              <SliderRow
                label="Wave speed"
                value={state.waveSpeed}
                min={0.4}
                max={3.5}
                step={0.1}
                onChange={(value) => update("waveSpeed", value)}
              />
            </div>
          ) : null}

          {state.effect === "accordion" ? (
            <div className="flex flex-col gap-4 border-t border-[var(--border)] pt-4">
              <ColorRow
                label="Background"
                value={state.backgroundColor}
                onChange={(value) => update("backgroundColor", value)}
              />
              <SliderRow
                label="Folds"
                value={state.folds}
                min={4}
                max={16}
                step={2}
                onChange={(value) => update("folds", value)}
              />
              <SliderRow
                label="Fold depth"
                value={state.foldDepth}
                min={0.2}
                max={0.9}
                step={0.02}
                onChange={(value) => update("foldDepth", value)}
              />
            </div>
          ) : null}

          {state.effect === "slitscan" ? (
            <div className="flex flex-col gap-4 border-t border-[var(--border)] pt-4">
              <ColorRow
                label="Background"
                value={state.backgroundColor}
                onChange={(value) => update("backgroundColor", value)}
              />
              <SliderRow
                label="Slit delay"
                value={state.slitDelay}
                min={0.2}
                max={4}
                step={0.1}
                onChange={(value) => update("slitDelay", value)}
              />
              <SliderRow
                label="Smear strength"
                value={state.smearStrength}
                min={0.02}
                max={0.4}
                step={0.02}
                onChange={(value) => update("smearStrength", value)}
              />
              <SliderRow
                label="Chromatic split"
                value={state.chromaticSplit}
                min={0}
                max={0.8}
                step={0.02}
                onChange={(value) => update("chromaticSplit", value)}
              />
              <SliderRow
                label="Wave amplitude"
                value={state.waveAmplitude}
                min={0}
                max={32}
                step={1}
                onChange={(value) => update("waveAmplitude", value)}
              />
            </div>
          ) : null}

          {state.effect === "clockwork" ? (
            <div className="flex flex-col gap-4 border-t border-[var(--border)] pt-4">
              <ColorRow
                label="Gear color"
                value={state.gearColor}
                onChange={(value) => update("gearColor", value)}
              />
              <ColorRow
                label="Accent color"
                value={state.accentColor}
                onChange={(value) => update("accentColor", value)}
              />
              <SliderRow
                label="Gear count"
                value={state.gearCount}
                min={2}
                max={8}
                step={1}
                onChange={(value) => update("gearCount", value)}
              />
            </div>
          ) : null}

          {state.effect === "metaball" ? (
            <div className="flex flex-col gap-4 border-t border-[var(--border)] pt-4">
              <ColorRow
                label="Accent color"
                value={state.accentColor}
                onChange={(value) => update("accentColor", value)}
              />
              <SliderRow
                label="Ball count"
                value={state.ballCount}
                min={8}
                max={48}
                step={2}
                onChange={(value) => update("ballCount", value)}
              />
              <SliderRow
                label="Ball radius"
                value={state.ballRadius}
                min={6}
                max={26}
                step={1}
                onChange={(value) => update("ballRadius", value)}
              />
              <SliderRow
                label="Smoothness"
                value={state.smoothness}
                min={4}
                max={28}
                step={1}
                onChange={(value) => update("smoothness", value)}
              />
              <SliderRow
                label="Wobble"
                value={state.wobbleAmplitude}
                min={0}
                max={14}
                step={0.5}
                onChange={(value) => update("wobbleAmplitude", value)}
              />
            </div>
          ) : null}

          {state.effect === "embroidery" ? (
            <div className="flex flex-col gap-4 border-t border-[var(--border)] pt-4">
              <ColorRow
                label="Accent thread"
                value={state.accentColor}
                onChange={(value) => update("accentColor", value)}
              />
              <SliderRow
                label="Stitch spacing"
                value={state.stitchSpacing}
                min={4}
                max={12}
                step={1}
                onChange={(value) => update("stitchSpacing", value)}
              />
              <SliderRow
                label="Stitch length"
                value={state.stitchLength}
                min={4}
                max={16}
                step={0.5}
                onChange={(value) => update("stitchLength", value)}
              />
              <SliderRow
                label="Stitch angle"
                value={state.stitchAngle}
                min={-1.2}
                max={1.2}
                step={0.05}
                onChange={(value) => update("stitchAngle", value)}
              />
              <SliderRow
                label="Sew duration"
                value={state.sewDuration}
                min={1}
                max={7}
                step={0.2}
                onChange={(value) => update("sewDuration", value)}
              />
            </div>
          ) : null}

          {state.effect === "coral" ? (
            <div className="flex flex-col gap-4 border-t border-[var(--border)] pt-4">
              <ColorRow
                label="Coral color"
                value={state.coralColor}
                onChange={(value) => update("coralColor", value)}
              />
              <ColorRow
                label="Polyp glow"
                value={state.polypColor}
                onChange={(value) => update("polypColor", value)}
              />
              <SliderRow
                label="Branch count"
                value={state.branchCount}
                min={20}
                max={160}
                step={10}
                onChange={(value) => update("branchCount", value)}
              />
              <SliderRow
                label="Branch length"
                value={state.branchLength}
                min={6}
                max={26}
                step={1}
                onChange={(value) => update("branchLength", value)}
              />
              <SliderRow
                label="Sway amount"
                value={state.swayAmount}
                min={0}
                max={0.4}
                step={0.02}
                onChange={(value) => update("swayAmount", value)}
              />
            </div>
          ) : null}

          {state.effect === "ledmatrix" ? (
            <div className="flex flex-col gap-4 border-t border-[var(--border)] pt-4">
              <ColorRow
                label="Off LED color"
                value={state.offColor}
                onChange={(value) => update("offColor", value)}
              />
              <SliderRow
                label="Columns"
                value={state.ledCols}
                min={16}
                max={64}
                step={2}
                onChange={(value) => update("ledCols", value)}
              />
              <SliderRow
                label="Rows"
                value={state.ledRows}
                min={7}
                max={15}
                step={2}
                onChange={(value) => update("ledRows", value)}
              />
              <SliderRow
                label="LED spacing"
                value={state.ledSpacing}
                min={6}
                max={16}
                step={1}
                onChange={(value) => update("ledSpacing", value)}
              />
              <SliderRow
                label="Scroll speed"
                value={state.ledScrollSpeed}
                min={1}
                max={18}
                step={0.5}
                onChange={(value) => update("ledScrollSpeed", value)}
              />
            </div>
          ) : null}

          {state.effect === "kaleidoscope" ? (
            <div className="flex flex-col gap-4 border-t border-[var(--border)] pt-4">
              <ColorRow
                label="Background"
                value={state.backgroundColor}
                onChange={(value) => update("backgroundColor", value)}
              />
              <SliderRow
                label="Segments"
                value={state.segments}
                min={2}
                max={20}
                step={1}
                onChange={(value) => update("segments", value)}
              />
              <SliderRow
                label="Zoom"
                value={state.zoom}
                min={0.5}
                max={2.4}
                step={0.1}
                onChange={(value) => update("zoom", value)}
              />
              <SliderRow
                label="Wave amplitude"
                value={state.waveAmplitude}
                min={0}
                max={24}
                step={1}
                onChange={(value) => update("waveAmplitude", value)}
              />
            </div>
          ) : null}

          <div className="flex flex-col gap-3 border-t border-[var(--border)] pt-4">
            <SwitchRow
              label="Autoplay"
              checked={state.autoplay}
              onChange={(checked) => update("autoplay", checked)}
            />
            <SwitchRow
              label="Manual scrubber"
              checked={state.useManualProgress}
              onChange={(checked) => update("useManualProgress", checked)}
            />
            {state.useManualProgress ? (
              <SliderRow
                label="Progress"
                value={state.progress}
                min={0}
                max={1}
                step={0.01}
                onChange={(value) => update("progress", value)}
              />
            ) : null}
            <SwitchRow
              label="Respect reduced motion"
              checked={state.respectReducedMotion}
              onChange={(checked) => update("respectReducedMotion", checked)}
            />
          </div>
        </aside>
      </div>
    </section>
  );
}
