import type {
  KineticManifoldShape,
  LiquidChromeFinish,
  OrbitDirection,
  TrailPattern,
} from "react-three-text-fx";

export type EffectKind =
  | "exploding"
  | "glitch"
  | "orbit"
  | "bezier"
  | "ripple"
  | "particles"
  | "stroke"
  | "twist"
  | "voxel"
  | "kinetic"
  | "chrome"
  | "magnetic"
  | "melting"
  | "hologram"
  | "trail"
  | "flipdot"
  | "neon"
  | "balloon"
  | "slice"
  | "boids"
  | "cloth"
  | "gravity"
  | "ascii"
  | "constellation";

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
  manifoldShape: KineticManifoldShape;
  scrollSpeed: number;
  kineticRows: number;
  chromeFinish: LiquidChromeFinish;
  chromeRoughness: number;
  letterSpacing: number;
  springStiffness: number;
  waveTilt: number;
  meltAmount: number;
  dripFrequency: number;
  viscosity: number;
  fresnelPower: number;
  flicker: number;
  revealDuration: number;
  trailCount: number;
  trailSpread: number;
  motionRadius: number;
  hueSpread: number;
  trailPattern: TrailPattern;
  dotSpacing: number;
  flipSpeed: number;
  backColor: string;
  tubeRadius: number;
  glowIntensity: number;
  inflation: number;
  creaseStrength: number;
  buoyancy: number;
  sliceGap: number;
  waveShear: number;
  boidCount: number;
  boidSize: number;
  turbulence: number;
  windStrength: number;
  gravity: number;
  restitution: number;
  dropHeight: number;
  cellSize: number;
  rainSpeed: number;
  nodeCount: number;
  linkDistance: number;
  driftAmplitude: number;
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
  { value: "kinetic", label: "Kinetic", component: "KineticMarqueeText" },
  { value: "chrome", label: "Chrome", component: "LiquidChromeText" },
  { value: "magnetic", label: "Magnetic", component: "MagneticGlyphText" },
  { value: "melting", label: "Melting", component: "MeltingText" },
  { value: "hologram", label: "Hologram", component: "HologramText" },
  { value: "trail", label: "Trail", component: "TrailEchoText" },
  { value: "flipdot", label: "FlipDot", component: "FlipDotText" },
  { value: "neon", label: "Neon", component: "NeonTubeText" },
  { value: "balloon", label: "Balloon", component: "BalloonInflateText" },
  { value: "slice", label: "Slice", component: "SliceStackText" },
  { value: "boids", label: "Boids", component: "BoidsFlockText" },
  { value: "cloth", label: "Cloth", component: "ClothBannerText" },
  { value: "gravity", label: "Gravity", component: "GravityDropText" },
  { value: "ascii", label: "ASCII", component: "AsciiMatrixText" },
  { value: "constellation", label: "Plexus", component: "ConstellationText" },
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
  manifoldShape: "torusKnot",
  scrollSpeed: 0.45,
  kineticRows: 4,
  chromeFinish: "chrome",
  chromeRoughness: 0.08,
  letterSpacing: 6,
  springStiffness: 120,
  waveTilt: 0.35,
  meltAmount: 48,
  dripFrequency: 0.045,
  viscosity: 0.65,
  fresnelPower: 2.2,
  flicker: 0.25,
  revealDuration: 2.6,
  trailCount: 8,
  trailSpread: 0.14,
  motionRadius: 36,
  hueSpread: 0.28,
  trailPattern: "lissajous",
  dotSpacing: 8,
  flipSpeed: 1.2,
  backColor: "#1e2028",
  tubeRadius: 2.2,
  glowIntensity: 1.2,
  inflation: 4.2,
  creaseStrength: 0.28,
  buoyancy: 10,
  sliceGap: 4.5,
  waveShear: 14,
  boidCount: 360,
  boidSize: 4.5,
  turbulence: 18,
  windStrength: 26,
  gravity: 420,
  restitution: 0.58,
  dropHeight: 180,
  cellSize: 8,
  rainSpeed: 2.2,
  nodeCount: 280,
  linkDistance: 26,
  driftAmplitude: 5,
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
  {
    id: "kinetic-knot",
    label: "Kinetic Knot",
    effect: "kinetic",
    summary: "Repeating CanvasTexture typography wrapped around a 3D torus knot.",
    values: {
      effect: "kinetic",
      text: "KINETIC",
      color: "#ffdb33",
      manifoldShape: "torusKnot",
      scrollSpeed: 0.45,
      kineticRows: 4,
      waveAmplitude: 6,
    },
  },
  {
    id: "mercury-chrome",
    label: "Mercury Chrome",
    effect: "chrome",
    summary: "Physically based liquid chrome with procedural studio reflections.",
    values: {
      effect: "chrome",
      text: "CHROME",
      color: "#f5f5f5",
      fontSize: 86,
      depth: 20,
      chromeFinish: "chrome",
      chromeRoughness: 0.08,
      waveAmplitude: 3.2,
      waveFrequency: 0.035,
    },
  },
  {
    id: "magnetic-keys",
    label: "Magnetic Keys",
    effect: "magnetic",
    summary: "Per-glyph 3D spring physics with pointer repulsion and domino waves.",
    values: {
      effect: "magnetic",
      text: "MAGNET",
      color: "#ffdb33",
      fontSize: 84,
      depth: 18,
      letterSpacing: 8,
      repelRadius: 120,
      repelStrength: 42,
      springStiffness: 120,
      waveTilt: 0.35,
    },
  },
  {
    id: "molten-wax",
    label: "Molten Wax",
    effect: "melting",
    summary: "Subdivided typography dripping downward onto a glossy floor plane.",
    values: {
      effect: "melting",
      text: "MELT FX",
      color: "#ff4d4f",
      fontSize: 86,
      depth: 18,
      meltAmount: 48,
      dripFrequency: 0.045,
      viscosity: 0.65,
      maxEdgeLength: 14,
    },
  },
  {
    id: "holo-scan",
    label: "Holo Scan",
    effect: "hologram",
    summary: "Additive Fresnel scanline hologram paired with a wireframe edge pass.",
    values: {
      effect: "hologram",
      text: "HOLO",
      color: "#22d3ee",
      fontSize: 88,
      depth: 16,
      scanlineDensity: 0.45,
      fresnelPower: 2.2,
      flicker: 0.25,
      revealDuration: 2.6,
    },
  },
  {
    id: "chromatic-echo",
    label: "Chromatic Echo",
    effect: "trail",
    summary: "Additive motion-echo afterimages trailing along a Lissajous path.",
    values: {
      effect: "trail",
      text: "ECHO FX",
      color: "#ffdb33",
      fontSize: 82,
      depth: 14,
      trailCount: 8,
      trailSpread: 0.14,
      motionRadius: 36,
      hueSpread: 0.28,
      trailPattern: "lissajous",
    },
  },
  {
    id: "split-flap",
    label: "Split Flap",
    effect: "flipdot",
    summary: "Instanced mechanical discs flipping across glyph silhouettes.",
    values: {
      effect: "flipdot",
      text: "FLAP FX",
      color: "#ffdb33",
      backColor: "#1e2028",
      fontSize: 88,
      dotSpacing: 8,
      waveFrequency: 2.6,
      flipSpeed: 1.2,
    },
  },
  {
    id: "neon-sign",
    label: "Neon Sign",
    effect: "neon",
    summary: "Bent glass tubes with glowing additive halos and ballast flicker.",
    values: {
      effect: "neon",
      text: "NEON FX",
      color: "#ff4d8d",
      fontSize: 86,
      tubeRadius: 2.4,
      glowIntensity: 1.25,
      flicker: 0.35,
    },
  },
  {
    id: "foil-balloon",
    label: "Foil Balloon",
    effect: "balloon",
    summary: "Smooth welded normals inflated into buoyant metallic foil lettering.",
    values: {
      effect: "balloon",
      text: "PUFFY",
      color: "#ff4d8d",
      fontSize: 88,
      depth: 22,
      inflation: 4.2,
      creaseStrength: 0.28,
      buoyancy: 10,
      chromeRoughness: 0.16,
    },
  },
  {
    id: "acrylic-stack",
    label: "Acrylic Stack",
    effect: "slice",
    summary: "Parallel color-graded contour slices swaying in architectural strata.",
    values: {
      effect: "slice",
      text: "SLICE",
      color: "#ffdb33",
      backColor: "#22d3ee",
      fontSize: 88,
      sliceCount: 12,
      sliceGap: 4.5,
      waveShear: 14,
    },
  },
  {
    id: "paper-flock",
    label: "Paper Flock",
    effect: "boids",
    summary: "Velocity-banked origami darts swarming into crisp typography.",
    values: {
      effect: "boids",
      text: "FLOCK",
      color: "#ffdb33",
      fontSize: 88,
      depth: 14,
      boidCount: 360,
      boidSize: 4.5,
      turbulence: 18,
      repelRadius: 110,
    },
  },
  {
    id: "silk-banner",
    label: "Silk Banner",
    effect: "cloth",
    summary: "Verlet physics cloth banner pinned along top anchors with wind gusts.",
    values: {
      effect: "cloth",
      text: "CLOTH FX",
      color: "#ffdb33",
      windStrength: 26,
      gravity: 14,
    },
  },
  {
    id: "gravity-drop",
    label: "Gravity Drop",
    effect: "gravity",
    summary: "Rigid-body letters falling with bounce, friction, and glyph collisions.",
    values: {
      effect: "gravity",
      text: "DROP FX",
      color: "#ffdb33",
      fontSize: 80,
      depth: 18,
      gravity: 420,
      restitution: 0.58,
      dropHeight: 180,
    },
  },
  {
    id: "matrix-rain",
    label: "Matrix Rain",
    effect: "ascii",
    summary: "Instanced monospace atlas rain cascading across glyph silhouettes.",
    values: {
      effect: "ascii",
      text: "MATRIX",
      color: "#4ade80",
      fontSize: 88,
      cellSize: 8,
      rainSpeed: 2.2,
    },
  },
  {
    id: "star-plexus",
    label: "Star Plexus",
    effect: "constellation",
    summary: "Connected star nodes and additive filaments breathing across glyphs.",
    values: {
      effect: "constellation",
      text: "PLEXUS",
      color: "#60a5fa",
      fontSize: 88,
      depth: 14,
      nodeCount: 280,
      linkDistance: 26,
      driftAmplitude: 5,
      pointSize: 4.5,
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

  const commonProps =
    state.effect === "kinetic" || state.effect === "cloth"
      ? [
          `text={${textExpr}}`,
          `color="${state.color}"`,
          `speed={${state.speed}}`,
          `autoplay={${state.autoplay}}`,
          `respectReducedMotion={${state.respectReducedMotion}}`,
        ]
      : [
          `text={${textExpr}}`,
          `fontPath={${fontExpr}}`,
          `color="${state.color}"`,
          `fontSize={${state.fontSize}}`,
          `speed={${state.speed}}`,
          `autoplay={${state.autoplay}}`,
          `respectReducedMotion={${state.respectReducedMotion}}`,
        ];

  if (
    state.effect !== "stroke" &&
    state.effect !== "voxel" &&
    state.effect !== "kinetic" &&
    state.effect !== "flipdot" &&
    state.effect !== "neon" &&
    state.effect !== "slice" &&
    state.effect !== "cloth" &&
    state.effect !== "ascii"
  ) {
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
  } else if (state.effect === "kinetic") {
    specificProps.push(
      `shape="${state.manifoldShape}"`,
      `scrollSpeed={${state.scrollSpeed}}`,
      `rows={${state.kineticRows}}`,
      `waveAmplitude={${state.waveAmplitude}}`,
    );
  } else if (state.effect === "chrome") {
    specificProps.push(
      `finish="${state.chromeFinish}"`,
      `roughness={${state.chromeRoughness}}`,
      `waveAmplitude={${state.waveAmplitude}}`,
      `waveFrequency={${state.waveFrequency}}`,
    );
  } else if (state.effect === "magnetic") {
    specificProps.push(
      `letterSpacing={${state.letterSpacing}}`,
      `repelRadius={${state.repelRadius}}`,
      `repelStrength={${state.repelStrength}}`,
      `springStiffness={${state.springStiffness}}`,
      `waveTilt={${state.waveTilt}}`,
    );
  } else if (state.effect === "melting") {
    specificProps.push(
      `meltAmount={${state.meltAmount}}`,
      `dripFrequency={${state.dripFrequency}}`,
      `viscosity={${state.viscosity}}`,
      `maxEdgeLength={${state.maxEdgeLength}}`,
    );
  } else if (state.effect === "hologram") {
    specificProps.push(
      `scanlineDensity={${state.scanlineDensity}}`,
      `fresnelPower={${state.fresnelPower}}`,
      `flicker={${state.flicker}}`,
      `revealDuration={${state.revealDuration}}`,
    );
  } else if (state.effect === "trail") {
    specificProps.push(
      `trailCount={${state.trailCount}}`,
      `trailSpread={${state.trailSpread}}`,
      `motionRadius={${state.motionRadius}}`,
      `hueSpread={${state.hueSpread}}`,
      `pattern="${state.trailPattern}"`,
    );
  } else if (state.effect === "flipdot") {
    specificProps.push(
      `dotSpacing={${state.dotSpacing}}`,
      `waveFrequency={${state.waveFrequency}}`,
      `flipSpeed={${state.flipSpeed}}`,
      `backColor="${state.backColor}"`,
    );
  } else if (state.effect === "neon") {
    specificProps.push(
      `tubeRadius={${state.tubeRadius}}`,
      `glowIntensity={${state.glowIntensity}}`,
      `flicker={${state.flicker}}`,
    );
  } else if (state.effect === "balloon") {
    specificProps.push(
      `inflation={${state.inflation}}`,
      `creaseStrength={${state.creaseStrength}}`,
      `buoyancy={${state.buoyancy}}`,
      `roughness={${state.chromeRoughness}}`,
    );
  } else if (state.effect === "slice") {
    specificProps.push(
      `backColor="${state.backColor}"`,
      `sliceCount={${state.sliceCount}}`,
      `sliceGap={${state.sliceGap}}`,
      `waveShear={${state.waveShear}}`,
    );
  } else if (state.effect === "boids") {
    specificProps.push(
      `boidCount={${state.boidCount}}`,
      `boidSize={${state.boidSize}}`,
      `turbulence={${state.turbulence}}`,
      `repelRadius={${state.repelRadius}}`,
    );
  } else if (state.effect === "cloth") {
    specificProps.push(`windStrength={${state.windStrength}}`, `gravity={${state.gravity}}`);
  } else if (state.effect === "gravity") {
    specificProps.push(
      `gravity={${state.gravity}}`,
      `restitution={${state.restitution}}`,
      `dropHeight={${state.dropHeight}}`,
    );
  } else if (state.effect === "ascii") {
    specificProps.push(`cellSize={${state.cellSize}}`, `rainSpeed={${state.rainSpeed}}`);
  } else if (state.effect === "constellation") {
    specificProps.push(
      `nodeCount={${state.nodeCount}}`,
      `linkDistance={${state.linkDistance}}`,
      `driftAmplitude={${state.driftAmplitude}}`,
      `pointSize={${state.pointSize}}`,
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
