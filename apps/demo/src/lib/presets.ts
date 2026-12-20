import type { OrbitDirection } from "react-three-text-fx";

export type EffectKind = "exploding" | "glitch" | "orbit";

export type PlaygroundState = {
  effect: EffectKind;
  text: string;
  color: string;
  fontSize: number;
  depth: number;
  speed: number;
  autoplay: boolean;
  useManualProgress: boolean;
  progress: number;
  respectReducedMotion: boolean;
  particleRadius: number;
  animationDuration: number;
  yoyo: boolean;
  intensity: number;
  sliceCount: number;
  chromaticOffset: number;
  scanlineDensity: number;
  interval: number;
  radius: number;
  tilt: number;
  direction: OrbitDirection;
};

export type EffectPreset = {
  id: string;
  label: string;
  effect: EffectKind;
  summary: string;
  values: Partial<PlaygroundState>;
};

export const COLOR_SWATCHES = [
  { label: "Solar Yellow", value: "#ffdb33" },
  { label: "Studio White", value: "#f5f5f5" },
  { label: "Signal Red", value: "#ff4d4f" },
  { label: "Electric Cyan", value: "#22d3ee" },
  { label: "Acid Lime", value: "#a3e635" },
] as const;

export const DEFAULT_PLAYGROUND_STATE: PlaygroundState = {
  effect: "exploding",
  text: "TEXT FX",
  color: "#ffdb33",
  fontSize: 82,
  depth: 18,
  speed: 1.1,
  autoplay: true,
  useManualProgress: false,
  progress: 0.25,
  respectReducedMotion: true,
  particleRadius: 220,
  animationDuration: 3.6,
  yoyo: true,
  intensity: 0.8,
  sliceCount: 14,
  chromaticOffset: 0.4,
  scanlineDensity: 0.65,
  interval: 2.2,
  radius: 175,
  tilt: 0.28,
  direction: "clockwise",
};

export const EFFECT_PRESETS: EffectPreset[] = [
  {
    id: "supernova",
    label: "Supernova",
    effect: "exploding",
    summary: "Wide Fibonacci shard burst with smooth yoyo reassembly.",
    values: {
      effect: "exploding",
      text: "BLAST",
      color: "#ffdb33",
      fontSize: 92,
      depth: 20,
      particleRadius: 240,
      animationDuration: 3.4,
      speed: 1.2,
      yoyo: true,
    },
  },
  {
    id: "frozen-shatter",
    label: "Frozen Shatter",
    effect: "exploding",
    summary: "Paused mid-explosion frame ideal for scroll scrubbing.",
    values: {
      effect: "exploding",
      text: "SHARD",
      color: "#22d3ee",
      fontSize: 86,
      depth: 18,
      particleRadius: 210,
      useManualProgress: true,
      progress: 0.35,
      autoplay: false,
    },
  },
  {
    id: "signal-cut",
    label: "Signal Cut",
    effect: "glitch",
    summary: "High-contrast horizontal slice tears and scanline flicker.",
    values: {
      effect: "glitch",
      text: "GLITCH",
      color: "#ff4d4f",
      fontSize: 88,
      depth: 16,
      intensity: 0.9,
      sliceCount: 16,
      chromaticOffset: 0.55,
      scanlineDensity: 0.75,
      interval: 1.8,
      speed: 1.3,
    },
  },
  {
    id: "crt-drift",
    label: "CRT Drift",
    effect: "glitch",
    summary: "Subtle periodic chromatic pulses over solid display type.",
    values: {
      effect: "glitch",
      text: "SIGNAL",
      color: "#a3e635",
      fontSize: 84,
      depth: 16,
      intensity: 0.5,
      sliceCount: 10,
      chromaticOffset: 0.25,
      scanlineDensity: 0.5,
      interval: 2.8,
      speed: 0.9,
    },
  },
  {
    id: "solar-ring",
    label: "Solar Ring",
    effect: "orbit",
    summary: "Tilted orbital carousel with hover slowdown interaction.",
    values: {
      effect: "orbit",
      text: "ORBIT FX",
      color: "#ffdb33",
      fontSize: 54,
      depth: 14,
      radius: 175,
      tilt: 0.32,
      speed: 0.85,
      direction: "clockwise",
    },
  },
  {
    id: "counter-halo",
    label: "Counter Halo",
    effect: "orbit",
    summary: "Flat counter-rotating glyph ring in crisp white.",
    values: {
      effect: "orbit",
      text: "THREE JS",
      color: "#f5f5f5",
      fontSize: 50,
      depth: 12,
      radius: 195,
      tilt: -0.14,
      speed: 1.15,
      direction: "counterclockwise",
    },
  },
];

export function formatEscapedJsxText(text: string): string {
  const sanitized = text.trim() || "TEXT FX";
  return JSON.stringify(sanitized);
}

export function generateEffectSnippet(state: PlaygroundState): string {
  const fontExpr = '"/fonts/helvetiker_bold.typeface.json"';
  const textExpr = formatEscapedJsxText(state.text);
  const commonProps = [
    `text={${textExpr}}`,
    `fontPath={${fontExpr}}`,
    `color="${state.color}"`,
    `fontSize={${state.fontSize}}`,
    `depth={${state.depth}}`,
    `speed={${state.speed}}`,
    `autoplay={${state.autoplay}}`,
    `respectReducedMotion={${state.respectReducedMotion}}`,
  ];

  if (state.useManualProgress) {
    commonProps.push(`animationProgress={${Number(state.progress.toFixed(2))}}`);
  }

  let componentName = "ExplodingText";
  const specificProps: string[] = [];

  if (state.effect === "exploding") {
    componentName = "ExplodingText";
    specificProps.push(
      `particleRadius={${state.particleRadius}}`,
      `animationDuration={${state.animationDuration}}`,
      `yoyo={${state.yoyo}}`,
    );
  } else if (state.effect === "glitch") {
    componentName = "GlitchText";
    specificProps.push(
      `intensity={${state.intensity}}`,
      `sliceCount={${state.sliceCount}}`,
      `chromaticOffset={${state.chromaticOffset}}`,
      `scanlineDensity={${state.scanlineDensity}}`,
      `interval={${state.interval}}`,
    );
  } else {
    componentName = "OrbitText";
    specificProps.push(
      `radius={${state.radius}}`,
      `tilt={${state.tilt}}`,
      `direction="${state.direction}"`,
    );
  }

  const allProps = [...commonProps, ...specificProps].map((line) => `          ${line}`).join("\n");

  return [
    'import { Suspense } from "react";',
    'import { Canvas } from "@react-three/fiber";',
    `import { ${componentName} } from "react-three-text-fx";`,
    "",
    "export function Scene() {",
    "  return (",
    "    <Canvas camera={{ position: [0, 0, 520], fov: 55 }}>",
    "      <ambientLight intensity={0.55} />",
    "      <directionalLight position={[1, 1, 2]} intensity={1.1} />",
    "      <Suspense fallback={null}>",
    `        <${componentName}`,
    allProps,
    "        />",
    "      </Suspense>",
    "    </Canvas>",
    "  );",
    "}",
  ].join("\n");
}
