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
import { Check, ChevronDown, Copy, RotateCcw } from "lucide-react";
import { useMemo, useState } from "react";
import type { OrbitDirection } from "react-three-text-fx";
import { FullscreenPreviewDialog } from "@/components/playground/FullscreenPreviewDialog";
import { TextEffectCanvas } from "@/components/playground/TextEffectCanvas";
import { Button } from "@/components/retroui/Button";
import {
  COLOR_SWATCHES,
  DEFAULT_PLAYGROUND_STATE,
  EFFECT_PRESETS,
  type EffectKind,
  generateEffectSnippet,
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
          <FieldLabel className="text-xs font-bold uppercase tracking-wider text-[var(--foreground)]">
            {label}
          </FieldLabel>
          <SliderValue className="tabular-nums text-xs font-bold text-[var(--muted-foreground)]" />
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
    <Field className="flex min-h-[44px] cursor-pointer items-center justify-between gap-3 border-2 border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs font-bold uppercase tracking-wider">
      <FieldLabel className="cursor-pointer">{label}</FieldLabel>
      <Switch checked={checked} onCheckedChange={(next) => onChange(next)}>
        <SwitchThumb />
      </Switch>
    </Field>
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

export function PlaygroundSection({ state, onStateChange }: PlaygroundSectionProps) {
  const [fullscreenOpen, setFullscreenOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const snippet = useMemo(() => generateEffectSnippet(state), [state]);
  const presetsForEffect = useMemo(
    () => EFFECT_PRESETS.filter((preset) => preset.effect === state.effect),
    [state.effect],
  );

  const update = <K extends keyof PlaygroundState>(key: K, value: PlaygroundState[K]) => {
    onStateChange({ ...state, [key]: value });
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

  return (
    <section
      id="playground"
      className="mx-auto w-full max-w-6xl scroll-mt-6 px-4 py-12 sm:px-6 lg:py-16"
    >
      <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--muted-foreground)]">
            Interactive Studio
          </p>
          <h2 className="mt-1 font-[var(--font-head)] text-3xl uppercase tracking-tight sm:text-4xl">
            Live 3D Playground
          </h2>
        </div>

        <Tabs
          value={state.effect}
          onValueChange={(next) => {
            if (next === "exploding" || next === "glitch" || next === "orbit") {
              const preset = EFFECT_PRESETS.find((item) => item.effect === next);
              if (preset) {
                onStateChange({
                  ...DEFAULT_PLAYGROUND_STATE,
                  ...preset.values,
                  effect: next as EffectKind,
                });
              } else {
                update("effect", next as EffectKind);
              }
            }
          }}
        >
          <TabsList aria-label="Choose 3D text effect">
            <TabsTab value="exploding">ExplodingText</TabsTab>
            <TabsTab value="glitch">GlitchText</TabsTab>
            <TabsTab value="orbit">OrbitText</TabsTab>
          </TabsList>
        </Tabs>
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(320px,0.75fr)]">
        <div className="flex min-w-0 flex-col gap-6">
          <div className="min-w-0 overflow-hidden border-2 border-[var(--border)] bg-[var(--card)] shadow-[var(--shadow-md)]">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[var(--border)] bg-[var(--surface)] px-4 py-3">
              <div className="flex items-center gap-2">
                <span
                  className="inline-block h-2.5 w-2.5 border border-[#000000] bg-[var(--primary)]"
                  aria-hidden="true"
                />
                <span className="text-xs font-bold uppercase tracking-wider">
                  Local Font · WebGL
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

            <div className="flex flex-wrap gap-2 border-t-2 border-[var(--border)] bg-[var(--surface)] p-3">
              {presetsForEffect.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => onStateChange({ ...state, ...preset.values })}
                  className="brutal-press min-h-[38px] cursor-pointer border-2 border-[var(--border)] bg-[var(--card)] px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-[var(--foreground)] hover:bg-[var(--primary)] hover:text-[var(--primary-foreground)]"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          <div className="min-w-0 overflow-hidden border-2 border-[var(--border)] bg-[var(--card)] shadow-[var(--shadow-md)]">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[var(--border)] bg-[var(--surface)] px-4 py-3">
              <p className="text-xs font-bold uppercase tracking-wider">Generated TSX</p>
              <Button onClick={handleCopySnippet}>
                {copied ? (
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                {copied ? "Copied" : "Copy TSX"}
              </Button>
            </div>
            <pre className="w-full max-w-full overflow-x-auto bg-[#0f0f12] p-4 text-xs leading-relaxed text-[#f4f4f0]">
              <code>{snippet}</code>
            </pre>
          </div>
        </div>

        <aside className="flex min-w-0 flex-col gap-5 border-2 border-[var(--border)] bg-[var(--card)] p-5 shadow-[var(--shadow-md)]">
          <Field>
            <FieldLabel className="mb-1.5 block text-xs font-bold uppercase tracking-wider">
              Text content
            </FieldLabel>
            <Input
              name="playground-text"
              value={state.text}
              autoComplete="off"
              spellCheck={false}
              maxLength={24}
              placeholder="TEXT FX…"
              onChange={(event) => update("text", event.currentTarget.value)}
              className="min-h-[44px] w-full border-2 border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm font-bold uppercase text-[var(--foreground)]"
            />
          </Field>

          <div className="flex flex-col gap-2">
            <span className="text-xs font-bold uppercase tracking-wider">Material color</span>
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
                    className={`brutal-press h-10 w-10 cursor-pointer border-2 ${
                      active
                        ? "border-[#000000] ring-2 ring-[var(--primary)]"
                        : "border-[var(--border)]"
                    }`}
                    style={{ backgroundColor: swatch.value }}
                  />
                );
              })}
              <label className="flex h-10 cursor-pointer items-center gap-2 border-2 border-[var(--border)] bg-[var(--surface)] px-2.5 text-xs font-bold uppercase">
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

          <div className="flex flex-col gap-4 border-t-2 border-[var(--border)] pt-4">
            <SliderRow
              label="Font size"
              value={state.fontSize}
              min={32}
              max={120}
              step={2}
              onChange={(value) => update("fontSize", value)}
            />
            <SliderRow
              label="Depth"
              value={state.depth}
              min={4}
              max={36}
              step={1}
              onChange={(value) => update("depth", value)}
            />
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
            <div className="flex flex-col gap-4 border-t-2 border-[var(--border)] pt-4">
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
            <div className="flex flex-col gap-4 border-t-2 border-[var(--border)] pt-4">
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
            <div className="flex flex-col gap-4 border-t-2 border-[var(--border)] pt-4">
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
                <SelectLabel className="mb-1.5 block text-xs font-bold uppercase tracking-wider">
                  Direction
                </SelectLabel>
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

          <div className="flex flex-col gap-3 border-t-2 border-[var(--border)] pt-4">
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
