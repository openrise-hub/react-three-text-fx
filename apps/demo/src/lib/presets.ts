import type { OrbitDirection } from "react-three-text-fx";

export type EffectKind =
  | "exploding"
  | "glitch"
  | "orbit"
  | "bezier"
  | "ripple"
  | "particles"
  | "stroke"
  | "twist"
  | "voxel";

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
  spread: number;
  arcHeight: number;
  maxEdgeLength: number;
  amplitude: number;
  frequency: number;
  explode: number;
  particleCount: number;
  pointSize: number;
  repelRadius: number;
  repelStrength: number;
  waveAmplitude: number;
  pulseWidth: number;
  drawDuration: number;
  twist: number;
  waveFrequency: number;
  voxelSize: number;
  depthLayers: number;
  tumble: number;
};

export type EffectPreset = {
  id: string;
  label: string;
  effect: EffectKind;
  summary: string;
  values: Partial<PlaygroundState>;
};

export const EFFECT_META: { value: EffectKind; label: string; component: string }[] = [
  { value: "exploding", label: "Exploding", component: "ExplodingText" },
  { value: "glitch", label: "Glitch", component: "GlitchText" },
  { value: "orbit", label: "Orbit", component: "OrbitText" },
  { value: "bezier", label: "Bezier", component: "BezierText" },
  { value: "ripple", label: "Ripple", component: "TessellatedRippleText" },
  { value: "particles", label: "Particles", component: "ParticleMorphText" },
  { value: "stroke", label: "Stroke", component: "StrokeDrawText" },
  { value: "twist", label: "Twist", component: "TwistRibbonText" },
  { value: "voxel", label: "Voxel", component: "VoxelText" },
];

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
  spread: 190,
  arcHeight: 150,
  maxEdgeLength: 16,
  amplitude: 7,
  frequency: 0.05,
  explode: 0.16,
  particleCount: 3000,
  pointSize: 3.4,
  repelRadius: 90,
  repelStrength: 50,
  waveAmplitude: 8,
  pulseWidth: 0.14,
  drawDuration: 2.4,
  twist: 0.008,
  waveFrequency: 0.02,
  voxelSize: 8,
  depthLayers: 2,
  tumble: 0.85,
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
    id: "dust-reveal",
    label: "Dust Reveal",
    effect: "bezier",
    summary: "Tessellated shards sweeping along cubic Bezier arcs.",
    values: {
      effect: "bezier",
      text: "BEZIER",
      color: "#ffdb33",
      fontSize: 80,
      depth: 14,
      spread: 200,
      arcHeight: 160,
      maxEdgeLength: 16,
      animationDuration: 4.0,
      yoyo: true,
    },
  },
  {
    id: "liquid-shell",
    label: "Liquid Shell",
    effect: "ripple",
    summary: "Subdivided faces breathing outward along face normals.",
    values: {
      effect: "ripple",
      text: "RIPPLE",
      color: "#22d3ee",
      fontSize: 82,
      depth: 16,
      amplitude: 8,
      frequency: 0.05,
      explode: 0.18,
      maxEdgeLength: 16,
    },
  },
  {
    id: "morph-cloud",
    label: "Morph Cloud",
    effect: "particles",
    summary: "Interactive particle cloud with pointer repulsion and drift.",
    values: {
      effect: "particles",
      text: "MORPH",
      color: "#ffdb33",
      fontSize: 86,
      depth: 12,
      particleCount: 3200,
      pointSize: 3.6,
      repelRadius: 95,
      repelStrength: 55,
    },
  },
  {
    id: "neon-vector",
    label: "Neon Vector",
    effect: "stroke",
    summary: "Self-drawing glyph outlines with traveling pulse highlight.",
    values: {
      effect: "stroke",
      text: "STROKE",
      color: "#22d3ee",
      fontSize: 84,
      waveAmplitude: 5,
      pulseWidth: 0.16,
      drawDuration: 2.4,
    },
  },
  {
    id: "helix-twist",
    label: "Helix Twist",
    effect: "twist",
    summary: "Kinetic ribbon twist with analytical Phong normal rotation.",
    values: {
      effect: "twist",
      text: "TWIST",
      color: "#a3e635",
      fontSize: 86,
      depth: 16,
      twist: 0.009,
      waveAmplitude: 12,
      waveFrequency: 0.02,
    },
  },
  {
    id: "arcade-voxel",
    label: "Arcade Voxel",
    effect: "voxel",
    summary: "Single-draw-call instanced cube typography with wave tumble.",
    values: {
      effect: "voxel",
      text: "VOXEL",
      color: "#ffdb33",
      fontSize: 88,
      voxelSize: 8,
      depthLayers: 2,
      waveAmplitude: 14,
      tumble: 0.85,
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
  const meta = EFFECT_META.find((item) => item.value === state.effect) ?? EFFECT_META[0];
  const componentName = meta.component;

  const commonProps = [
    `text={${textExpr}}`,
    `fontPath={${fontExpr}}`,
    `color="${state.color}"`,
    `fontSize={${state.fontSize}}`,
    `speed={${state.speed}}`,
    `autoplay={${state.autoplay}}`,
    `respectReducedMotion={${state.respectReducedMotion}}`,
  ];

  if (state.effect !== "stroke" && state.effect !== "voxel") {
    commonProps.push(`depth={${state.depth}}`);
  }

  if (state.useManualProgress) {
    commonProps.push(`animationProgress={${Number(state.progress.toFixed(2))}}`);
  }

  const specificProps: string[] = [];

  if (state.effect === "exploding") {
    specificProps.push(
      `particleRadius={${state.particleRadius}}`,
      `animationDuration={${state.animationDuration}}`,
      `yoyo={${state.yoyo}}`,
    );
  } else if (state.effect === "glitch") {
    specificProps.push(
      `intensity={${state.intensity}}`,
      `sliceCount={${state.sliceCount}}`,
      `chromaticOffset={${state.chromaticOffset}}`,
      `scanlineDensity={${state.scanlineDensity}}`,
      `interval={${state.interval}}`,
    );
  } else if (state.effect === "orbit") {
    specificProps.push(
      `radius={${state.radius}}`,
      `tilt={${state.tilt}}`,
      `direction="${state.direction}"`,
    );
  } else if (state.effect === "bezier") {
    specificProps.push(
      `spread={${state.spread}}`,
      `arcHeight={${state.arcHeight}}`,
      `maxEdgeLength={${state.maxEdgeLength}}`,
      `animationDuration={${state.animationDuration}}`,
      `yoyo={${state.yoyo}}`,
    );
  } else if (state.effect === "ripple") {
    specificProps.push(
      `amplitude={${state.amplitude}}`,
      `frequency={${state.frequency}}`,
      `explode={${state.explode}}`,
      `maxEdgeLength={${state.maxEdgeLength}}`,
    );
  } else if (state.effect === "particles") {
    specificProps.push(
      `particleCount={${state.particleCount}}`,
      `pointSize={${state.pointSize}}`,
      `repelRadius={${state.repelRadius}}`,
      `repelStrength={${state.repelStrength}}`,
    );
  } else if (state.effect === "stroke") {
    specificProps.push(
      `waveAmplitude={${state.waveAmplitude}}`,
      `pulseWidth={${state.pulseWidth}}`,
      `drawDuration={${state.drawDuration}}`,
    );
  } else if (state.effect === "twist") {
    specificProps.push(
      `twist={${state.twist}}`,
      `waveAmplitude={${state.waveAmplitude}}`,
      `waveFrequency={${state.waveFrequency}}`,
    );
  } else if (state.effect === "voxel") {
    specificProps.push(
      `voxelSize={${state.voxelSize}}`,
      `depthLayers={${state.depthLayers}}`,
      `waveAmplitude={${state.waveAmplitude}}`,
      `tumble={${state.tumble}}`,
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
