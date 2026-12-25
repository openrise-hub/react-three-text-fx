import type {
  KineticManifoldShape,
  LiquidChromeFinish,
  OrbitDirection,
  TrailPattern,
} from "react-three-text-fx";

export type EffectCategory = "all" | "optics" | "physics" | "kinetic" | "organic" | "retro";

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
  | "constellation"
  | "topo"
  | "lens"
  | "pearl"
  | "prism"
  | "flora"
  | "crystal"
  | "origami"
  | "terrain"
  | "splitflap"
  | "drum"
  | "mobius"
  | "ribbon"
  | "pendulum"
  | "vortex"
  | "shockwave"
  | "elastic"
  | "blueprint"
  | "halftone"
  | "laser"
  | "dissolve"
  | "lenticular"
  | "stainedglass"
  | "caustic"
  | "ferrofluid"
  | "anamorphic"
  | "domino"
  | "ember"
  | "pinart"
  | "accordion"
  | "slitscan"
  | "clockwork"
  | "metaball"
  | "embroidery"
  | "coral"
  | "ledmatrix"
  | "kaleidoscope";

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
  lineColor: string;
  contourScale: number;
  elevation: number;
  lensColor: string;
  lensRadius: number;
  ior: number;
  sweepRange: number;
  iridescence: number;
  dispersion: number;
  accentColor: string;
  petalCount: number;
  petalSize: number;
  bloomAmount: number;
  crystalCount: number;
  crystalHeight: number;
  foldStrength: number;
  wireColor: string;
  plateColor: string;
  tileWidth: number;
  tileHeight: number;
  tileGap: number;
  drumColor: string;
  drumWidth: number;
  drumGap: number;
  backgroundColor: string;
  stripWidth: number;
  rotationSpeed: number;
  bandCount: number;
  bandWidth: number;
  bandHeight: number;
  rodColor: string;
  rodLength: number;
  swingAmplitude: number;
  swirl: number;
  ringWidth: number;
  strength: number;
  elasticity: number;
  hotColor: string;
  etchDuration: number;
  emberColor: string;
  pixelSize: number;
  alternateText: string;
  secondaryColor: string;
  slatCount: number;
  slatDepth: number;
  sweepAngle: number;
  sheenIntensity: number;
  leadColor: string;
  cellScale: number;
  leadWidth: number;
  causticColor: string;
  causticScale: number;
  floorOpacity: number;
  spikeHeight: number;
  spikeFrequency: number;
  fieldRadius: number;
  depthSpread: number;
  dominoSpacing: number;
  waveSpeed: number;
  tiltAngle: number;
  charColor: string;
  burnWidth: number;
  sparkCount: number;
  riseHeight: number;
  pinSpacing: number;
  pushDepth: number;
  folds: number;
  foldDepth: number;
  slitDelay: number;
  smearStrength: number;
  chromaticSplit: number;
  gearColor: string;
  gearCount: number;
  ballCount: number;
  ballRadius: number;
  smoothness: number;
  wobbleAmplitude: number;
  stitchSpacing: number;
  stitchLength: number;
  stitchAngle: number;
  sewDuration: number;
  coralColor: string;
  polypColor: string;
  branchCount: number;
  branchLength: number;
  swayAmount: number;
  offColor: string;
  ledCols: number;
  ledRows: number;
  ledSpacing: number;
  ledScrollSpeed: number;
  segments: number;
  zoom: number;
};

export type EffectPreset = {
  id: string;
  label: string;
  effect: EffectKind;
  summary: string;
  values: Partial<PlaygroundState>;
};

export type EffectMeta = {
  value: EffectKind;
  label: string;
  component: string;
  category: Exclude<EffectCategory, "all">;
};

export const EFFECT_CATEGORIES: { value: EffectCategory; label: string }[] = [
  { value: "all", label: "All" },
  { value: "optics", label: "Optics" },
  { value: "physics", label: "Physics" },
  { value: "kinetic", label: "Kinetic" },
  { value: "organic", label: "Organic" },
  { value: "retro", label: "Retro" },
];

export const NO_FONT_EFFECTS = new Set<EffectKind>([
  "kinetic",
  "cloth",
  "terrain",
  "splitflap",
  "drum",
  "mobius",
  "ribbon",
  "lenticular",
  "accordion",
  "slitscan",
  "ledmatrix",
  "kaleidoscope",
]);

export const NO_DEPTH_EFFECTS = new Set<EffectKind>([
  "kinetic",
  "cloth",
  "terrain",
  "splitflap",
  "drum",
  "mobius",
  "ribbon",
  "lenticular",
  "domino",
  "stroke",
  "voxel",
  "flipdot",
  "neon",
  "slice",
  "ascii",
  "halftone",
  "laser",
  "pinart",
  "accordion",
  "slitscan",
  "metaball",
  "embroidery",
  "ledmatrix",
  "kaleidoscope",
]);

export const EFFECT_META: EffectMeta[] = [
  { value: "exploding", label: "Exploding", component: "ExplodingText", category: "physics" },
  { value: "glitch", label: "Glitch", component: "GlitchText", category: "retro" },
  { value: "orbit", label: "Orbit", component: "OrbitText", category: "kinetic" },
  { value: "bezier", label: "Bezier", component: "BezierText", category: "physics" },
  { value: "ripple", label: "Ripple", component: "TessellatedRippleText", category: "kinetic" },
  { value: "particles", label: "Particles", component: "ParticleMorphText", category: "physics" },
  { value: "stroke", label: "Stroke", component: "StrokeDrawText", category: "retro" },
  { value: "twist", label: "Twist", component: "TwistRibbonText", category: "kinetic" },
  { value: "voxel", label: "Voxel", component: "VoxelText", category: "retro" },
  { value: "kinetic", label: "Kinetic", component: "KineticMarqueeText", category: "kinetic" },
  { value: "chrome", label: "Chrome", component: "LiquidChromeText", category: "optics" },
  { value: "magnetic", label: "Magnetic", component: "MagneticGlyphText", category: "physics" },
  { value: "melting", label: "Melting", component: "MeltingText", category: "organic" },
  { value: "hologram", label: "Hologram", component: "HologramText", category: "optics" },
  { value: "trail", label: "Trail", component: "TrailEchoText", category: "optics" },
  { value: "flipdot", label: "FlipDot", component: "FlipDotText", category: "kinetic" },
  { value: "neon", label: "Neon", component: "NeonTubeText", category: "optics" },
  { value: "balloon", label: "Balloon", component: "BalloonInflateText", category: "organic" },
  { value: "slice", label: "Slice", component: "SliceStackText", category: "retro" },
  { value: "boids", label: "Boids", component: "BoidsFlockText", category: "physics" },
  { value: "cloth", label: "Cloth", component: "ClothBannerText", category: "physics" },
  { value: "gravity", label: "Gravity", component: "GravityDropText", category: "physics" },
  { value: "ascii", label: "ASCII", component: "AsciiMatrixText", category: "retro" },
  {
    value: "constellation",
    label: "Plexus",
    component: "ConstellationText",
    category: "organic",
  },
  { value: "topo", label: "Topo", component: "TopoContourText", category: "optics" },
  { value: "lens", label: "Lens", component: "LensRefractText", category: "optics" },
  { value: "pearl", label: "Pearl", component: "PearlAuraText", category: "optics" },
  { value: "prism", label: "Prism", component: "ChromaticGlassText", category: "optics" },
  { value: "flora", label: "Flora", component: "FloraBloomText", category: "organic" },
  { value: "crystal", label: "Crystal", component: "CrystalGeodeText", category: "organic" },
  { value: "origami", label: "Origami", component: "OrigamiFoldText", category: "organic" },
  { value: "terrain", label: "Terrain", component: "TerrainReliefText", category: "organic" },
  { value: "splitflap", label: "SplitFlap", component: "SplitFlapText", category: "kinetic" },
  { value: "drum", label: "Drum", component: "CylinderDrumText", category: "kinetic" },
  { value: "mobius", label: "Mobius", component: "MobiusStripText", category: "kinetic" },
  { value: "ribbon", label: "Ribbon", component: "RibbonWaveText", category: "kinetic" },
  { value: "pendulum", label: "Pendulum", component: "PendulumSwingText", category: "physics" },
  { value: "vortex", label: "Vortex", component: "VortexSwirlText", category: "physics" },
  { value: "shockwave", label: "Shockwave", component: "ShockwaveRingText", category: "physics" },
  { value: "elastic", label: "Elastic", component: "ElasticStretchText", category: "physics" },
  { value: "blueprint", label: "Blueprint", component: "BlueprintDraftText", category: "retro" },
  { value: "halftone", label: "Halftone", component: "HalftoneDotText", category: "retro" },
  { value: "laser", label: "Laser", component: "LaserEtchText", category: "retro" },
  { value: "dissolve", label: "Dissolve", component: "PixelDissolveText", category: "retro" },
  { value: "lenticular", label: "Lenticular", component: "LenticularText", category: "optics" },
  {
    value: "stainedglass",
    label: "StainedGlass",
    component: "StainedGlassText",
    category: "optics",
  },
  { value: "caustic", label: "Caustic", component: "CausticPoolText", category: "optics" },
  { value: "ferrofluid", label: "Ferrofluid", component: "FerrofluidText", category: "physics" },
  { value: "anamorphic", label: "Anamorphic", component: "AnamorphicText", category: "physics" },
  { value: "domino", label: "Domino", component: "DominoChainText", category: "physics" },
  { value: "ember", label: "Ember", component: "EmberBurnText", category: "physics" },
  { value: "pinart", label: "PinArt", component: "PinArtText", category: "kinetic" },
  { value: "accordion", label: "Accordion", component: "AccordionFoldText", category: "kinetic" },
  { value: "slitscan", label: "SlitScan", component: "SlitScanText", category: "kinetic" },
  { value: "clockwork", label: "Clockwork", component: "GearClockworkText", category: "kinetic" },
  { value: "metaball", label: "Metaball", component: "MetaballText", category: "organic" },
  { value: "embroidery", label: "Embroidery", component: "EmbroideryText", category: "organic" },
  { value: "coral", label: "Coral", component: "CoralReefText", category: "organic" },
  { value: "ledmatrix", label: "LEDMatrix", component: "LedMatrixText", category: "retro" },
  {
    value: "kaleidoscope",
    label: "Kaleidoscope",
    component: "KaleidoscopeText",
    category: "retro",
  },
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
  lineColor: "#22d3ee",
  contourScale: 0.14,
  elevation: 10,
  lensColor: "#e0f2fe",
  lensRadius: 46,
  ior: 1.5,
  sweepRange: 150,
  iridescence: 0.85,
  dispersion: 0.55,
  accentColor: "#ffdb33",
  petalCount: 520,
  petalSize: 4.2,
  bloomAmount: 0.85,
  crystalCount: 420,
  crystalHeight: 14,
  foldStrength: 1,
  wireColor: "#22d3ee",
  plateColor: "#16171d",
  tileWidth: 38,
  tileHeight: 56,
  tileGap: 6,
  drumColor: "#16171f",
  drumWidth: 34,
  drumGap: 5,
  backgroundColor: "#111116",
  stripWidth: 44,
  rotationSpeed: 0.35,
  bandCount: 5,
  bandWidth: 420,
  bandHeight: 28,
  rodColor: "#71717a",
  rodLength: 88,
  swingAmplitude: 0.34,
  swirl: 4.5,
  ringWidth: 36,
  strength: 28,
  elasticity: 0.36,
  hotColor: "#fff7ed",
  etchDuration: 3.2,
  emberColor: "#ff4d4f",
  pixelSize: 5,
  alternateText: "TEXT FX",
  secondaryColor: "#22d3ee",
  slatCount: 24,
  slatDepth: 14,
  sweepAngle: 0.72,
  sheenIntensity: 0.65,
  leadColor: "#111116",
  cellScale: 0.09,
  leadWidth: 0.08,
  causticColor: "#67e8f9",
  causticScale: 0.045,
  floorOpacity: 0.72,
  spikeHeight: 9,
  spikeFrequency: 0.09,
  fieldRadius: 110,
  depthSpread: 150,
  dominoSpacing: 9,
  waveSpeed: 1.4,
  tiltAngle: 1.15,
  charColor: "#1c1917",
  burnWidth: 0.16,
  sparkCount: 600,
  riseHeight: 140,
  pinSpacing: 8,
  pushDepth: 28,
  folds: 8,
  foldDepth: 0.72,
  slitDelay: 1.6,
  smearStrength: 0.18,
  chromaticSplit: 0.28,
  gearColor: "#b45309",
  gearCount: 5,
  ballCount: 36,
  ballRadius: 15,
  smoothness: 14,
  wobbleAmplitude: 6,
  stitchSpacing: 6,
  stitchLength: 8.5,
  stitchAngle: 0.65,
  sewDuration: 3.6,
  coralColor: "#f97316",
  polypColor: "#22d3ee",
  branchCount: 90,
  branchLength: 14,
  swayAmount: 0.12,
  offColor: "#18181f",
  ledCols: 36,
  ledRows: 9,
  ledSpacing: 10,
  ledScrollSpeed: 6,
  segments: 8,
  zoom: 1.2,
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
    id: "flip-board",
    label: "Flip Board",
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
  {
    id: "topo-survey",
    label: "Topo Survey",
    effect: "topo",
    summary: "Derivative-antialiased elevation isolines sweeping across tessellated glyphs.",
    values: {
      effect: "topo",
      text: "TOPO FX",
      color: "#161822",
      lineColor: "#22d3ee",
      fontSize: 84,
      depth: 18,
      contourScale: 0.14,
      elevation: 10,
      maxEdgeLength: 14,
    },
  },
  {
    id: "studio-loupe",
    label: "Studio Loupe",
    effect: "lens",
    summary: "Transmissive glass magnifying lens sweeping across crisp 3D lettering.",
    values: {
      effect: "lens",
      text: "OPTICS",
      color: "#f5f5f5",
      lensColor: "#e0f2fe",
      fontSize: 86,
      depth: 14,
      lensRadius: 46,
      ior: 1.5,
      sweepRange: 150,
    },
  },
  {
    id: "mother-of-pearl",
    label: "Mother of Pearl",
    effect: "pearl",
    summary: "Thin-film iridescent sheen flowing across soft studio-lit geometry.",
    values: {
      effect: "pearl",
      text: "PEARL",
      color: "#f4ede6",
      fontSize: 86,
      depth: 18,
      iridescence: 0.85,
      waveAmplitude: 2.4,
    },
  },
  {
    id: "prism-refract",
    label: "Prism Refract",
    effect: "prism",
    summary: "Chromatic dispersion glass shader splitting rims into RGB spectrum bands.",
    values: {
      effect: "prism",
      text: "PRISM",
      color: "#e2e8f0",
      fontSize: 86,
      depth: 18,
      dispersion: 0.55,
      fresnelPower: 2.2,
    },
  },
  {
    id: "botanical-bloom",
    label: "Botanical Bloom",
    effect: "flora",
    summary: "Instanced petals blossoming outward from surface-sampled glyph anchors.",
    values: {
      effect: "flora",
      text: "BLOOM",
      color: "#ff6b9d",
      accentColor: "#ffdb33",
      fontSize: 86,
      depth: 14,
      petalCount: 520,
      petalSize: 4.2,
      bloomAmount: 0.85,
    },
  },
  {
    id: "amethyst-geode",
    label: "Amethyst Geode",
    effect: "crystal",
    summary: "Faceted crystal spikes erupting along letter surface normals.",
    values: {
      effect: "crystal",
      text: "GEODE",
      color: "#8b5cf6",
      accentColor: "#22d3ee",
      fontSize: 86,
      depth: 16,
      crystalCount: 420,
      crystalHeight: 14,
    },
  },
  {
    id: "paper-crane",
    label: "Paper Crane",
    effect: "origami",
    summary: "Sequenced hinged glyphs folding in crisp staggered geometric arcs.",
    values: {
      effect: "origami",
      text: "FOLD",
      color: "#f4f4f0",
      fontSize: 82,
      depth: 10,
      letterSpacing: 6,
      foldStrength: 1,
    },
  },
  {
    id: "wire-relief",
    label: "Wire Relief",
    effect: "terrain",
    summary: "Canvas-heightfield terrain relief mesh extruded with neon wireframe.",
    values: {
      effect: "terrain",
      text: "RELIEF",
      color: "#161822",
      wireColor: "#22d3ee",
      elevation: 46,
    },
  },
  {
    id: "terminal-flap",
    label: "Terminal Flap",
    effect: "splitflap",
    summary: "Split-flap departure board tiles flipping through character sequences.",
    values: {
      effect: "splitflap",
      text: "DEPART",
      color: "#ffdb33",
      plateColor: "#16171d",
      tileWidth: 38,
      tileHeight: 56,
      tileGap: 6,
    },
  },
  {
    id: "slot-drum",
    label: "Slot Drum",
    effect: "drum",
    summary: "Cylindrical mechanical odometer drums spinning cleanly into place.",
    values: {
      effect: "drum",
      text: "ROLLER",
      color: "#ffdb33",
      drumColor: "#16171f",
      radius: 58,
      drumWidth: 34,
      drumGap: 5,
    },
  },
  {
    id: "twisted-mobius",
    label: "Twisted Mobius",
    effect: "mobius",
    summary: "Continuous half-twist Mobius loop scrolled with crisp marquee type.",
    values: {
      effect: "mobius",
      text: "MOBIUS FX",
      color: "#ffdb33",
      backgroundColor: "#111116",
      radius: 105,
      stripWidth: 44,
      scrollSpeed: 0.4,
      waveAmplitude: 3.5,
      rotationSpeed: 0.35,
    },
  },
  {
    id: "silk-ribbons",
    label: "Silk Ribbons",
    effect: "ribbon",
    summary: "Stacked wave-undulating marquee bands scrolling in opposite directions.",
    values: {
      effect: "ribbon",
      text: "RIBBON FX",
      color: "#ffdb33",
      backgroundColor: "#111116",
      bandCount: 5,
      bandWidth: 420,
      bandHeight: 28,
      scrollSpeed: 0.35,
      waveAmplitude: 28,
    },
  },
  {
    id: "gallery-pendulum",
    label: "Gallery Pendulum",
    effect: "pendulum",
    summary: "Suspended glyphs swinging on overhead rods in harmonic phase shifts.",
    values: {
      effect: "pendulum",
      text: "SWING",
      color: "#ffdb33",
      rodColor: "#71717a",
      fontSize: 76,
      depth: 16,
      letterSpacing: 8,
      rodLength: 88,
      swingAmplitude: 0.34,
    },
  },
  {
    id: "cyber-vortex",
    label: "Cyber Vortex",
    effect: "vortex",
    summary: "Swirling shard funnel pulling tessellated fragments into a spiral core.",
    values: {
      effect: "vortex",
      text: "VORTEX",
      color: "#a855f7",
      fontSize: 82,
      depth: 16,
      swirl: 4.5,
      radius: 175,
      maxEdgeLength: 16,
      animationDuration: 4,
    },
  },
  {
    id: "sonic-ring",
    label: "Sonic Ring",
    effect: "shockwave",
    summary: "Expanding radial shockwave rippling normals across subdivided letters.",
    values: {
      effect: "shockwave",
      text: "PULSE",
      color: "#22d3ee",
      fontSize: 84,
      depth: 16,
      ringWidth: 36,
      strength: 28,
      maxEdgeLength: 14,
    },
  },
  {
    id: "rubber-bounce",
    label: "Rubber Bounce",
    effect: "elastic",
    summary: "Volume-preserving squash-and-stretch glyphs bouncing with elastic timing.",
    values: {
      effect: "elastic",
      text: "BOUNCE",
      color: "#a3e635",
      fontSize: 82,
      depth: 16,
      letterSpacing: 8,
      elasticity: 0.36,
    },
  },
  {
    id: "cad-draft",
    label: "CAD Draft",
    effect: "blueprint",
    summary: "Architectural wireframe edges drafting in over a clipped blueprint solid.",
    values: {
      effect: "blueprint",
      text: "DRAFT",
      color: "#1d4ed8",
      lineColor: "#93c5fd",
      fontSize: 84,
      depth: 16,
      revealDuration: 2.6,
    },
  },
  {
    id: "newsprint-dots",
    label: "Newsprint Dots",
    effect: "halftone",
    summary: "Instanced print halftone spheres pulsing in sweeping diagonal waves.",
    values: {
      effect: "halftone",
      text: "PRINT",
      color: "#ffdb33",
      fontSize: 88,
      dotSpacing: 8,
      waveFrequency: 3.2,
    },
  },
  {
    id: "cnc-laser",
    label: "CNC Laser",
    effect: "laser",
    summary: "Vector contours burning in sequentially with an incandescent moving head.",
    values: {
      effect: "laser",
      text: "LASER",
      color: "#fb7185",
      hotColor: "#fff7ed",
      fontSize: 84,
      etchDuration: 3.2,
    },
  },
  {
    id: "bayer-dissolve",
    label: "Bayer Dissolve",
    effect: "dissolve",
    summary: "Ordered 4x4 Bayer dithering dissolving solids along glowing ember edges.",
    values: {
      effect: "dissolve",
      text: "PIXEL",
      color: "#ffdb33",
      emberColor: "#ff4d4f",
      fontSize: 86,
      depth: 16,
      pixelSize: 5,
    },
  },
  {
    id: "prism-lenticular",
    label: "Prism Lenticular",
    effect: "lenticular",
    summary: "Angled 3D louver slats flipping cleanly between two contrasting words.",
    values: {
      effect: "lenticular",
      text: "SHIFT",
      alternateText: "DEPTH",
      color: "#ffdb33",
      secondaryColor: "#22d3ee",
      backgroundColor: "#111116",
      slatCount: 24,
      slatDepth: 14,
      sweepAngle: 0.72,
      sheenIntensity: 0.65,
    },
  },
  {
    id: "cathedral-glass",
    label: "Cathedral Glass",
    effect: "stainedglass",
    summary: "Procedural Voronoi lead-came mullions framing backlit jewel-toned glass cells.",
    values: {
      effect: "stainedglass",
      text: "GLASS",
      color: "#f43f5e",
      accentColor: "#22d3ee",
      leadColor: "#111116",
      fontSize: 82,
      depth: 18,
      cellScale: 0.09,
      leadWidth: 0.08,
      glowIntensity: 1.15,
      maxEdgeLength: 14,
    },
  },
  {
    id: "reef-caustics",
    label: "Reef Caustics",
    effect: "caustic",
    summary: "Underwater caustic webs shimmering across rippled lettering and a lit pool floor.",
    values: {
      effect: "caustic",
      text: "POOL",
      color: "#0369a1",
      causticColor: "#67e8f9",
      fontSize: 82,
      depth: 18,
      causticScale: 0.045,
      waveAmplitude: 2.5,
      floorOpacity: 0.72,
      maxEdgeLength: 14,
    },
  },
  {
    id: "magnetic-ferrofluid",
    label: "Magnetic Ferrofluid",
    effect: "ferrofluid",
    summary: "Glossy black-metal glyphs erupting with magnetic spikes pulled toward the cursor.",
    values: {
      effect: "ferrofluid",
      text: "FERRO",
      color: "#18181b",
      accentColor: "#22d3ee",
      fontSize: 82,
      depth: 18,
      spikeHeight: 9,
      spikeFrequency: 0.09,
      fieldRadius: 110,
      maxEdgeLength: 12,
    },
  },
  {
    id: "forced-perspective",
    label: "Forced Perspective",
    effect: "anamorphic",
    summary: "Scattered depth shards aligning into flat typography from the sweet-spot angle.",
    values: {
      effect: "anamorphic",
      text: "ALIGN",
      color: "#ffdb33",
      fontSize: 82,
      depth: 12,
      depthSpread: 150,
      sweepAngle: 0.78,
      maxEdgeLength: 18,
    },
  },
  {
    id: "domino-wave",
    label: "Domino Wave",
    effect: "domino",
    summary: "Instanced bottom-pivoted domino tiles toppling in a chain wave across each glyph.",
    values: {
      effect: "domino",
      text: "CHAIN",
      color: "#f5f5f5",
      accentColor: "#ffdb33",
      fontSize: 84,
      dominoSpacing: 9,
      waveSpeed: 1.4,
      tiltAngle: 1.15,
    },
  },
  {
    id: "ember-ash",
    label: "Ember Ash",
    effect: "ember",
    summary: "Progressive burn front with charred edges, molten glow, and rising sparks.",
    values: {
      effect: "ember",
      text: "EMBER",
      color: "#f5f5f5",
      emberColor: "#ff5a1f",
      charColor: "#1c1917",
      fontSize: 82,
      depth: 16,
      burnWidth: 0.16,
      sparkCount: 600,
      riseHeight: 140,
    },
  },
  {
    id: "executive-pinart",
    label: "Executive PinArt",
    effect: "pinart",
    summary: "Brushed metal cylinder pins pushed forward in tactile 3D relief across a dark frame.",
    values: {
      effect: "pinart",
      text: "PRESS",
      color: "#ffdb33",
      backColor: "#27272a",
      fontSize: 72,
      pinSpacing: 8,
      pushDepth: 28,
      waveSpeed: 1.5,
    },
  },
  {
    id: "concertina-fold",
    label: "Concertina Fold",
    effect: "accordion",
    summary: "Arc-length-preserving concertina pleated banner folding and expanding along X.",
    values: {
      effect: "accordion",
      text: "FOLD",
      color: "#ffdb33",
      backgroundColor: "#111116",
      folds: 8,
      foldDepth: 0.72,
    },
  },
  {
    id: "analog-slitscan",
    label: "Analog SlitScan",
    effect: "slitscan",
    summary: "Time-delayed horizontal scan bands stretching moving typography with RGB separation.",
    values: {
      effect: "slitscan",
      text: "SLITSCAN",
      color: "#ffdb33",
      backgroundColor: "#111116",
      slitDelay: 1.6,
      smearStrength: 0.18,
      chromaticSplit: 0.28,
      waveAmplitude: 14,
    },
  },
  {
    id: "brass-clockwork",
    label: "Brass Clockwork",
    effect: "clockwork",
    summary: "Metallic typography framed by interlocking toothed spur gears at matched ratios.",
    values: {
      effect: "clockwork",
      text: "GEARS",
      color: "#f5f5f5",
      gearColor: "#b45309",
      accentColor: "#ffdb33",
      fontSize: 80,
      depth: 16,
      gearCount: 5,
    },
  },
  {
    id: "liquid-metaballs",
    label: "Liquid Metaballs",
    effect: "metaball",
    summary: "GPU raymarched smooth-minimum liquid spheres fusing across glyph silhouettes.",
    values: {
      effect: "metaball",
      text: "BLOB",
      color: "#e4e4e7",
      accentColor: "#22d3ee",
      fontSize: 82,
      ballCount: 36,
      ballRadius: 15,
      smoothness: 14,
      wobbleAmplitude: 6,
    },
  },
  {
    id: "silk-embroidery",
    label: "Silk Embroidery",
    effect: "embroidery",
    summary:
      "Instanced satin-stitch thread capsules with silk sheen sewing progressively across glyphs.",
    values: {
      effect: "embroidery",
      text: "SEWN",
      color: "#f43f5e",
      accentColor: "#ffdb33",
      fontSize: 84,
      stitchSpacing: 6,
      stitchLength: 8.5,
      stitchAngle: 0.65,
      sewDuration: 3.6,
    },
  },
  {
    id: "bioluminescent-reef",
    label: "Bioluminescent Reef",
    effect: "coral",
    summary:
      "Recursive branching coral spires and glowing polyps swaying gently across extruded glyphs.",
    values: {
      effect: "coral",
      text: "REEF",
      color: "#164e63",
      coralColor: "#f97316",
      polypColor: "#22d3ee",
      fontSize: 82,
      depth: 16,
      branchCount: 90,
      branchLength: 14,
      swayAmount: 0.12,
    },
  },
  {
    id: "stadium-ticker",
    label: "Stadium Ticker",
    effect: "ledmatrix",
    summary:
      "Instanced dome LED matrix scrolling crisp 5x7 bitmap marquee text across a dark stadium panel.",
    values: {
      effect: "ledmatrix",
      text: "TEXT FX LIVE",
      color: "#ffdb33",
      offColor: "#18181f",
      ledCols: 36,
      ledRows: 9,
      ledSpacing: 10,
      ledScrollSpeed: 6,
    },
  },
  {
    id: "mirror-mandala",
    label: "Mirror Mandala",
    effect: "kaleidoscope",
    summary:
      "Polar-folded mirror shard shader swirling marquee typography across an undulating circular lens.",
    values: {
      effect: "kaleidoscope",
      text: "PRISM",
      color: "#ffdb33",
      backgroundColor: "#111116",
      segments: 8,
      zoom: 1.2,
      waveAmplitude: 8,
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

  const commonProps = NO_FONT_EFFECTS.has(state.effect)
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

  if (!NO_DEPTH_EFFECTS.has(state.effect)) {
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
  } else if (state.effect === "topo") {
    specificProps.push(
      `lineColor="${state.lineColor}"`,
      `contourScale={${state.contourScale}}`,
      `elevation={${state.elevation}}`,
      `maxEdgeLength={${state.maxEdgeLength}}`,
    );
  } else if (state.effect === "lens") {
    specificProps.push(
      `lensColor="${state.lensColor}"`,
      `lensRadius={${state.lensRadius}}`,
      `ior={${state.ior}}`,
      `sweepRange={${state.sweepRange}}`,
    );
  } else if (state.effect === "pearl") {
    specificProps.push(
      `iridescence={${state.iridescence}}`,
      `waveAmplitude={${state.waveAmplitude}}`,
    );
  } else if (state.effect === "prism") {
    specificProps.push(`dispersion={${state.dispersion}}`, `fresnelPower={${state.fresnelPower}}`);
  } else if (state.effect === "flora") {
    specificProps.push(
      `accentColor="${state.accentColor}"`,
      `petalCount={${state.petalCount}}`,
      `petalSize={${state.petalSize}}`,
      `bloomAmount={${state.bloomAmount}}`,
    );
  } else if (state.effect === "crystal") {
    specificProps.push(
      `accentColor="${state.accentColor}"`,
      `crystalCount={${state.crystalCount}}`,
      `crystalHeight={${state.crystalHeight}}`,
    );
  } else if (state.effect === "origami") {
    specificProps.push(
      `letterSpacing={${state.letterSpacing}}`,
      `foldStrength={${state.foldStrength}}`,
    );
  } else if (state.effect === "terrain") {
    specificProps.push(`wireColor="${state.wireColor}"`, `elevation={${state.elevation}}`);
  } else if (state.effect === "splitflap") {
    specificProps.push(
      `plateColor="${state.plateColor}"`,
      `tileWidth={${state.tileWidth}}`,
      `tileHeight={${state.tileHeight}}`,
      `tileGap={${state.tileGap}}`,
    );
  } else if (state.effect === "drum") {
    specificProps.push(
      `drumColor="${state.drumColor}"`,
      `radius={${state.radius}}`,
      `drumWidth={${state.drumWidth}}`,
      `drumGap={${state.drumGap}}`,
    );
  } else if (state.effect === "mobius") {
    specificProps.push(
      `backgroundColor="${state.backgroundColor}"`,
      `radius={${state.radius}}`,
      `stripWidth={${state.stripWidth}}`,
      `scrollSpeed={${state.scrollSpeed}}`,
      `waveAmplitude={${state.waveAmplitude}}`,
      `rotationSpeed={${state.rotationSpeed}}`,
    );
  } else if (state.effect === "ribbon") {
    specificProps.push(
      `backgroundColor="${state.backgroundColor}"`,
      `bandCount={${state.bandCount}}`,
      `bandWidth={${state.bandWidth}}`,
      `bandHeight={${state.bandHeight}}`,
      `scrollSpeed={${state.scrollSpeed}}`,
      `waveAmplitude={${state.waveAmplitude}}`,
    );
  } else if (state.effect === "pendulum") {
    specificProps.push(
      `rodColor="${state.rodColor}"`,
      `letterSpacing={${state.letterSpacing}}`,
      `rodLength={${state.rodLength}}`,
      `swingAmplitude={${state.swingAmplitude}}`,
    );
  } else if (state.effect === "vortex") {
    specificProps.push(
      `swirl={${state.swirl}}`,
      `radius={${state.radius}}`,
      `maxEdgeLength={${state.maxEdgeLength}}`,
      `animationDuration={${state.animationDuration}}`,
    );
  } else if (state.effect === "shockwave") {
    specificProps.push(
      `ringWidth={${state.ringWidth}}`,
      `strength={${state.strength}}`,
      `maxEdgeLength={${state.maxEdgeLength}}`,
    );
  } else if (state.effect === "elastic") {
    specificProps.push(
      `letterSpacing={${state.letterSpacing}}`,
      `elasticity={${state.elasticity}}`,
    );
  } else if (state.effect === "blueprint") {
    specificProps.push(
      `lineColor="${state.lineColor}"`,
      `revealDuration={${state.revealDuration}}`,
    );
  } else if (state.effect === "halftone") {
    specificProps.push(
      `dotSpacing={${state.dotSpacing}}`,
      `waveFrequency={${state.waveFrequency}}`,
    );
  } else if (state.effect === "laser") {
    specificProps.push(`hotColor="${state.hotColor}"`, `etchDuration={${state.etchDuration}}`);
  } else if (state.effect === "dissolve") {
    specificProps.push(`emberColor="${state.emberColor}"`, `pixelSize={${state.pixelSize}}`);
  } else if (state.effect === "lenticular") {
    specificProps.push(
      `alternateText="${state.alternateText}"`,
      `secondaryColor="${state.secondaryColor}"`,
      `backgroundColor="${state.backgroundColor}"`,
      `slatCount={${state.slatCount}}`,
      `slatDepth={${state.slatDepth}}`,
      `sweepAngle={${state.sweepAngle}}`,
      `sheenIntensity={${state.sheenIntensity}}`,
    );
  } else if (state.effect === "stainedglass") {
    specificProps.push(
      `accentColor="${state.accentColor}"`,
      `leadColor="${state.leadColor}"`,
      `cellScale={${state.cellScale}}`,
      `leadWidth={${state.leadWidth}}`,
      `glowIntensity={${state.glowIntensity}}`,
      `maxEdgeLength={${state.maxEdgeLength}}`,
    );
  } else if (state.effect === "caustic") {
    specificProps.push(
      `causticColor="${state.causticColor}"`,
      `causticScale={${state.causticScale}}`,
      `waveAmplitude={${state.waveAmplitude}}`,
      `floorOpacity={${state.floorOpacity}}`,
      `maxEdgeLength={${state.maxEdgeLength}}`,
    );
  } else if (state.effect === "ferrofluid") {
    specificProps.push(
      `accentColor="${state.accentColor}"`,
      `spikeHeight={${state.spikeHeight}}`,
      `spikeFrequency={${state.spikeFrequency}}`,
      `fieldRadius={${state.fieldRadius}}`,
      `maxEdgeLength={${state.maxEdgeLength}}`,
    );
  } else if (state.effect === "anamorphic") {
    specificProps.push(
      `depthSpread={${state.depthSpread}}`,
      `sweepAngle={${state.sweepAngle}}`,
      `maxEdgeLength={${state.maxEdgeLength}}`,
    );
  } else if (state.effect === "domino") {
    specificProps.push(
      `accentColor="${state.accentColor}"`,
      `spacing={${state.dominoSpacing}}`,
      `waveSpeed={${state.waveSpeed}}`,
      `tiltAngle={${state.tiltAngle}}`,
    );
  } else if (state.effect === "ember") {
    specificProps.push(
      `emberColor="${state.emberColor}"`,
      `charColor="${state.charColor}"`,
      `burnWidth={${state.burnWidth}}`,
      `sparkCount={${state.sparkCount}}`,
      `riseHeight={${state.riseHeight}}`,
    );
  } else if (state.effect === "pinart") {
    specificProps.push(
      `backColor="${state.backColor}"`,
      `pinSpacing={${state.pinSpacing}}`,
      `pushDepth={${state.pushDepth}}`,
      `waveSpeed={${state.waveSpeed}}`,
    );
  } else if (state.effect === "accordion") {
    specificProps.push(
      `backgroundColor="${state.backgroundColor}"`,
      `folds={${state.folds}}`,
      `foldDepth={${state.foldDepth}}`,
    );
  } else if (state.effect === "slitscan") {
    specificProps.push(
      `backgroundColor="${state.backgroundColor}"`,
      `slitDelay={${state.slitDelay}}`,
      `smearStrength={${state.smearStrength}}`,
      `chromaticSplit={${state.chromaticSplit}}`,
      `waveAmplitude={${state.waveAmplitude}}`,
    );
  } else if (state.effect === "clockwork") {
    specificProps.push(
      `gearColor="${state.gearColor}"`,
      `accentColor="${state.accentColor}"`,
      `gearCount={${state.gearCount}}`,
    );
  } else if (state.effect === "metaball") {
    specificProps.push(
      `accentColor="${state.accentColor}"`,
      `ballCount={${state.ballCount}}`,
      `ballRadius={${state.ballRadius}}`,
      `smoothness={${state.smoothness}}`,
      `wobbleAmplitude={${state.wobbleAmplitude}}`,
    );
  } else if (state.effect === "embroidery") {
    specificProps.push(
      `accentColor="${state.accentColor}"`,
      `stitchSpacing={${state.stitchSpacing}}`,
      `stitchLength={${state.stitchLength}}`,
      `stitchAngle={${state.stitchAngle}}`,
      `sewDuration={${state.sewDuration}}`,
    );
  } else if (state.effect === "coral") {
    specificProps.push(
      `coralColor="${state.coralColor}"`,
      `polypColor="${state.polypColor}"`,
      `branchCount={${state.branchCount}}`,
      `branchLength={${state.branchLength}}`,
      `swayAmount={${state.swayAmount}}`,
    );
  } else if (state.effect === "ledmatrix") {
    specificProps.push(
      `offColor="${state.offColor}"`,
      `cols={${state.ledCols}}`,
      `rows={${state.ledRows}}`,
      `ledSpacing={${state.ledSpacing}}`,
      `scrollSpeed={${state.ledScrollSpeed}}`,
    );
  } else if (state.effect === "kaleidoscope") {
    specificProps.push(
      `backgroundColor="${state.backgroundColor}"`,
      `segments={${state.segments}}`,
      `zoom={${state.zoom}}`,
      `waveAmplitude={${state.waveAmplitude}}`,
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
