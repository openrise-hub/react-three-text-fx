import type { EffectCategory } from "@/lib/presets";

export type ApiPropDoc = {
  name: string;
  type: string;
  defaultValue: string;
  description: string;
};

export type ComponentApiDoc = {
  name:
    | "ExplodingText"
    | "GlitchText"
    | "OrbitText"
    | "BezierText"
    | "TessellatedRippleText"
    | "ParticleMorphText"
    | "StrokeDrawText"
    | "TwistRibbonText"
    | "VoxelText"
    | "KineticMarqueeText"
    | "LiquidChromeText"
    | "MagneticGlyphText"
    | "MeltingText"
    | "HologramText"
    | "TrailEchoText"
    | "FlipDotText"
    | "NeonTubeText"
    | "BalloonInflateText"
    | "SliceStackText"
    | "BoidsFlockText"
    | "ClothBannerText"
    | "GravityDropText"
    | "AsciiMatrixText"
    | "ConstellationText"
    | "TopoContourText"
    | "LensRefractText"
    | "PearlAuraText"
    | "ChromaticGlassText"
    | "FloraBloomText"
    | "CrystalGeodeText"
    | "OrigamiFoldText"
    | "TerrainReliefText"
    | "SplitFlapText"
    | "CylinderDrumText"
    | "MobiusStripText"
    | "RibbonWaveText"
    | "PendulumSwingText"
    | "VortexSwirlText"
    | "ShockwaveRingText"
    | "ElasticStretchText"
    | "BlueprintDraftText"
    | "HalftoneDotText"
    | "LaserEtchText"
    | "PixelDissolveText"
    | "LenticularText"
    | "StainedGlassText"
    | "CausticPoolText"
    | "FerrofluidText"
    | "AnamorphicText"
    | "DominoChainText"
    | "EmberBurnText"
    | "PinArtText"
    | "AccordionFoldText"
    | "SlitScanText"
    | "GearClockworkText"
    | "MetaballText"
    | "EmbroideryText"
    | "CoralReefText"
    | "LedMatrixText"
    | "KaleidoscopeText";
  category: Exclude<EffectCategory, "all">;
  summary: string;
  handle: string;
  props: ApiPropDoc[];
};

const sharedProps: ApiPropDoc[] = [
  {
    name: "text",
    type: "string | string[]",
    defaultValue: "required",
    description: "Single line or stacked multi-line text content.",
  },
  {
    name: "fontPath",
    type: "string",
    defaultValue: "required",
    description: "URL or public path to a Three.js typeface JSON file.",
  },
  {
    name: "color",
    type: "ColorRepresentation",
    defaultValue: "0xffffff",
    description: "Primary effect material or shader color.",
  },
  {
    name: "fontSize",
    type: "number",
    defaultValue: "40-72",
    description: "Typography scale in scene units.",
  },
  {
    name: "animationProgress",
    type: "number",
    defaultValue: "undefined",
    description: "Optional declarative [0..1] progress override for scrubbing.",
  },
  {
    name: "respectReducedMotion",
    type: "boolean",
    defaultValue: "true",
    description: "Renders static geometry when prefers-reduced-motion is active.",
  },
];

export const apiDocs: ComponentApiDoc[] = [
  {
    name: "ExplodingText",
    category: "physics",
    summary:
      "Explodes extruded 3D text shards onto a Fibonacci sphere with dynamic Phong lighting.",
    handle: "ExplodingTextHandle { play, pause, restart, setProgress }",
    props: [
      ...sharedProps,
      {
        name: "particleRadius",
        type: "number",
        defaultValue: "200",
        description: "Radius of the Fibonacci sphere target distribution.",
      },
      {
        name: "animationDuration / yoyo",
        type: "number / boolean",
        defaultValue: "4 / true",
        description: "Explosion cycle duration and reverse loop toggle.",
      },
    ],
  },
  {
    name: "GlitchText",
    category: "retro",
    summary: "Applies horizontal slice displacement, chromatic RGB offset, and scanline flicker.",
    handle: "GlitchTextHandle { play, pause, triggerBurst, setProgress }",
    props: [
      ...sharedProps,
      {
        name: "intensity / sliceCount",
        type: "number / number",
        defaultValue: "0.75 / 12",
        description: "Peak horizontal slice displacement strength and vertical frequency.",
      },
      {
        name: "chromaticOffset / scanlineDensity",
        type: "number / number",
        defaultValue: "0.35 / 0.65",
        description: "RGB tint shift and scanline wave modulation.",
      },
    ],
  },
  {
    name: "OrbitText",
    category: "kinetic",
    summary: "Arranges extruded glyphs around a tilted 3D orbital ring with hover slowdown.",
    handle: "OrbitTextHandle { play, pause, reset, setProgress }",
    props: [
      ...sharedProps,
      {
        name: "radius / tilt",
        type: "number / number",
        defaultValue: "140 / 0.28",
        description: "Orbital ring radius and inclination angle in radians.",
      },
      {
        name: "direction / hoverSlowdown",
        type: "OrbitDirection / number",
        defaultValue: '"clockwise" / 0.3',
        description: "Orbital direction and pointer hover speed multiplier.",
      },
    ],
  },
  {
    name: "BezierText",
    category: "physics",
    summary: "Sweeps tessellated triangle shards along per-face cubic Bezier arcs.",
    handle: "BezierTextHandle { play, pause, restart, setProgress }",
    props: [
      ...sharedProps,
      {
        name: "spread / arcHeight",
        type: "number / number",
        defaultValue: "180 / 140",
        description: "Lateral shard dispersion and vertical Bezier control arc height.",
      },
      {
        name: "maxEdgeLength",
        type: "number",
        defaultValue: "14",
        description: "Edge-length subdivision threshold before building shard attributes.",
      },
    ],
  },
  {
    name: "TessellatedRippleText",
    category: "kinetic",
    summary: "Displaces subdivided faces along their face normals with liquid wave motion.",
    handle: "TessellatedRippleTextHandle { play, pause, reset, setProgress }",
    props: [
      ...sharedProps,
      {
        name: "amplitude / frequency",
        type: "number / number",
        defaultValue: "6 / 0.05",
        description: "Normal displacement wave height and spatial frequency.",
      },
      {
        name: "explode / maxEdgeLength",
        type: "number / number",
        defaultValue: "0.15 / 14",
        description: "Baseline outward shell separation and tessellation edge target.",
      },
    ],
  },
  {
    name: "ParticleMorphText",
    category: "physics",
    summary:
      "Samples triangle surfaces into a glowing particle cloud with morphing and pointer repulsion.",
    handle: "ParticleMorphTextHandle { play, pause, nextWord, setProgress }",
    props: [
      ...sharedProps,
      {
        name: "particleCount / pointSize",
        type: "number / number",
        defaultValue: "3200 / 3.2",
        description: "Number of surface-sampled points and base perspective sprite size.",
      },
      {
        name: "repelRadius / repelStrength",
        type: "number / number",
        defaultValue: "85 / 48",
        description: "Cursor repulsion radius and radial push strength.",
      },
    ],
  },
  {
    name: "StrokeDrawText",
    category: "retro",
    summary: "Draws font vector contours and holes live with a traveling neon highlight pulse.",
    handle: "StrokeDrawTextHandle { play, pause, restart, setProgress }",
    props: [
      ...sharedProps,
      {
        name: "pulseColor / pulseWidth",
        type: "ColorRepresentation / number",
        defaultValue: "0xffffff / 0.14",
        description: "Traveling highlight color and normalized pulse band width.",
      },
      {
        name: "waveAmplitude / drawDuration",
        type: "number / number",
        defaultValue: "4 / 2.6",
        description: "Z-axis contour wave offset and reveal cycle duration in seconds.",
      },
    ],
  },
  {
    name: "TwistRibbonText",
    category: "kinetic",
    summary: "Twists extruded typography helically around the X axis with rotated Phong normals.",
    handle: "TwistRibbonTextHandle { play, pause, reset, setProgress }",
    props: [
      ...sharedProps,
      {
        name: "twist",
        type: "number",
        defaultValue: "0.008",
        description: "Radians of helical twist applied per X-axis scene unit.",
      },
      {
        name: "waveAmplitude / waveFrequency",
        type: "number / number",
        defaultValue: "10 / 0.02",
        description: "Fluid wave undulation height and spatial frequency.",
      },
    ],
  },
  {
    name: "VoxelText",
    category: "retro",
    summary:
      "Renders glyph silhouettes as a single-draw-call instanced cube lattice with wave tumble.",
    handle: "VoxelTextHandle { play, pause, reset, setProgress }",
    props: [
      ...sharedProps,
      {
        name: "voxelSize / depthLayers",
        type: "number / number",
        defaultValue: "7 / 2",
        description: "Cube grid spacing and Z-axis voxel thickness layers.",
      },
      {
        name: "waveAmplitude / tumble",
        type: "number / number",
        defaultValue: "14 / 0.85",
        description: "Wave Z displacement and rotational tumble intensity.",
      },
    ],
  },
  {
    name: "KineticMarqueeText",
    category: "kinetic",
    summary:
      "Wraps repeating CanvasTexture typography onto torus knot, cylinder, or torus manifolds.",
    handle: "KineticMarqueeTextHandle { play, pause, reset, setProgress }",
    props: [
      {
        name: "text / shape",
        type: "string / KineticManifoldShape",
        defaultValue: 'required / "torusKnot"',
        description: "Repeated banner text and manifold geometry shape.",
      },
      {
        name: "scrollSpeed / rows",
        type: "number / number",
        defaultValue: "0.45 / 4",
        description: "Horizontal UV scroll velocity and repeating row density.",
      },
      {
        name: "waveAmplitude / rotationSpeed",
        type: "number / number",
        defaultValue: "6 / 0.35",
        description: "Normal wave displacement height and manifold spin speed.",
      },
    ],
  },
  {
    name: "LiquidChromeText",
    category: "optics",
    summary:
      "Shades extruded text with physical chrome, glass, or iridescent reflections and liquid motion.",
    handle: "LiquidChromeTextHandle { play, pause, reset, setProgress }",
    props: [
      ...sharedProps,
      {
        name: "finish",
        type: '"chrome" | "glass" | "iridescent"',
        defaultValue: '"chrome"',
        description: "Physical material preset controlling metalness, transmission, and sheen.",
      },
      {
        name: "waveAmplitude / waveFrequency",
        type: "number / number",
        defaultValue: "3.2 / 0.035",
        description: "Liquid breathing surface height and spatial wave frequency.",
      },
    ],
  },
  {
    name: "MagneticGlyphText",
    category: "physics",
    summary:
      "Animates individual glyphs with 3D spring physics, pointer repulsion, and domino waves.",
    handle: "MagneticGlyphTextHandle { play, pause, reset, triggerWave, setProgress }",
    props: [
      ...sharedProps,
      {
        name: "letterSpacing / waveTilt",
        type: "number / number",
        defaultValue: "6 / 0.35",
        description: "Horizontal glyph gap and rotational tilt factor.",
      },
      {
        name: "repelRadius / springStiffness",
        type: "number / number",
        defaultValue: "120 / 120",
        description: "Pointer interaction radius and damped spring stiffness.",
      },
    ],
  },
  {
    name: "MeltingText",
    category: "organic",
    summary: "Pulls subdivided typography downward into viscous drips that pool on a floor plane.",
    handle: "MeltingTextHandle { play, pause, reset, setProgress }",
    props: [
      ...sharedProps,
      {
        name: "meltAmount / dripFrequency",
        type: "number / number",
        defaultValue: "48 / 0.045",
        description: "Vertical drip distance and horizontal drip streak frequency.",
      },
      {
        name: "viscosity / maxEdgeLength",
        type: "number / number",
        defaultValue: "0.65 / 14",
        description: "Floor pooling bulge strength and tessellation edge threshold.",
      },
    ],
  },
  {
    name: "HologramText",
    category: "optics",
    summary:
      "Projects additive Fresnel scanlines and synchronized wireframe edges with a scan reveal.",
    handle: "HologramTextHandle { play, pause, restart, setProgress }",
    props: [
      ...sharedProps,
      {
        name: "scanlineDensity / fresnelPower",
        type: "number / number",
        defaultValue: "0.45 / 2.2",
        description: "Horizontal scanline spacing and edge glow falloff exponent.",
      },
      {
        name: "flicker / revealDuration",
        type: "number / number",
        defaultValue: "0.25 / 2.6",
        description: "Intensity flicker depth and vertical scan reveal duration.",
      },
    ],
  },
  {
    name: "TrailEchoText",
    category: "optics",
    summary: "Stacks additive chromatic motion-echo clones along Lissajous, orbit, or wave curves.",
    handle: "TrailEchoTextHandle { play, pause, reset, setProgress }",
    props: [
      ...sharedProps,
      {
        name: "trailCount / trailSpread",
        type: "number / number",
        defaultValue: "8 / 0.14",
        description: "Number of rendered layers and time delay between consecutive echoes.",
      },
      {
        name: "pattern / hueSpread",
        type: "TrailPattern / number",
        defaultValue: '"lissajous" / 0.28',
        description: "Parametric motion path and hue shift spread across trail layers.",
      },
    ],
  },
  {
    name: "FlipDotText",
    category: "kinetic",
    summary:
      "Flips instanced mechanical discs 180 degrees across font silhouettes in a sweep wave.",
    handle: "FlipDotTextHandle { play, pause, reset, setProgress }",
    props: [
      ...sharedProps,
      {
        name: "dotSpacing / backColor",
        type: "number / ColorRepresentation",
        defaultValue: "8 / 0x1e2028",
        description: "2D grid spacing between discs and unlit matte face color.",
      },
      {
        name: "waveFrequency / flipSpeed",
        type: "number / number",
        defaultValue: "2.6 / 1.2",
        description: "Diagonal sweep frequency and disc flip velocity.",
      },
    ],
  },
  {
    name: "NeonTubeText",
    category: "optics",
    summary:
      "Extrudes font contours into volumetric glass neon tubes with additive halo glow and flicker.",
    handle: "NeonTubeTextHandle { play, pause, reset, triggerFlicker, setProgress }",
    props: [
      ...sharedProps,
      {
        name: "tubeRadius / glowIntensity",
        type: "number / number",
        defaultValue: "2.2 / 1.2",
        description: "Glass tube radius and additive halo glow multiplier.",
      },
      {
        name: "flicker",
        type: "number",
        defaultValue: "0.35",
        description: "Ballast ignition flicker strength.",
      },
    ],
  },
  {
    name: "BalloonInflateText",
    category: "organic",
    summary:
      "Inflates tessellated typography along welded smooth normals into glossy floating foil balloons.",
    handle: "BalloonInflateTextHandle { play, pause, reset, setProgress }",
    props: [
      ...sharedProps,
      {
        name: "inflation / creaseStrength",
        type: "number / number",
        defaultValue: "4.2 / 0.28",
        description: "Smooth normal inflation amount and midplane foil seam pinch.",
      },
      {
        name: "buoyancy / roughness",
        type: "number / number",
        defaultValue: "10 / 0.16",
        description: "Vertical floating amplitude and metallic foil roughness.",
      },
    ],
  },
  {
    name: "SliceStackText",
    category: "retro",
    summary: "Stacks parallel color-graded ShapeGeometry contour slices along Z with wave shear.",
    handle: "SliceStackTextHandle { play, pause, reset, setProgress }",
    props: [
      ...sharedProps,
      {
        name: "sliceCount / sliceGap",
        type: "number / number",
        defaultValue: "12 / 4.5",
        description: "Number of parallel strata slices and Z spacing between layers.",
      },
      {
        name: "waveShear / backColor",
        type: "number / ColorRepresentation",
        defaultValue: "14 / 0x22d3ee",
        description: "Lateral wave offset and rear strata gradient color.",
      },
    ],
  },
  {
    name: "BoidsFlockText",
    category: "physics",
    summary:
      "Drives instanced origami dart agents with arrival steering, turbulence, and pointer scatter.",
    handle: "BoidsFlockTextHandle { play, pause, scatter, reset, setProgress }",
    props: [
      ...sharedProps,
      {
        name: "boidCount / boidSize",
        type: "number / number",
        defaultValue: "360 / 4.5",
        description: "Number of flocking dart agents and individual mesh scale.",
      },
      {
        name: "turbulence / repelRadius",
        type: "number / number",
        defaultValue: "18 / 110",
        description: "Curl turbulence strength and pointer scatter radius.",
      },
    ],
  },
  {
    name: "ClothBannerText",
    category: "physics",
    summary:
      "Simulates a pinned Verlet-physics cloth banner textured with crisp canvas typography.",
    handle: "ClothBannerTextHandle { play, pause, gust, reset, setProgress }",
    props: [
      {
        name: "text / color",
        type: "string / ColorRepresentation",
        defaultValue: "required / 0xffdb33",
        description: "Banner label text and foreground ink color.",
      },
      {
        name: "windStrength / gravity",
        type: "number / number",
        defaultValue: "26 / 14",
        description: "Gusting Z-axis wind pressure and downward cloth sag.",
      },
      {
        name: "width / height",
        type: "number / number",
        defaultValue: "340 / 170",
        description: "Banner plane dimensions in scene units.",
      },
    ],
  },
  {
    name: "GravityDropText",
    category: "physics",
    summary:
      "Drops extruded letters with rigid-body gravity, floor bounce, collisions, and tap launch.",
    handle: "GravityDropTextHandle { play, pause, drop, launch, setProgress }",
    props: [
      ...sharedProps,
      {
        name: "gravity / restitution",
        type: "number / number",
        defaultValue: "420 / 0.58",
        description: "Downward acceleration and floor bounce elasticity.",
      },
      {
        name: "dropHeight / cycleDuration",
        type: "number / number",
        defaultValue: "180 / 5",
        description: "Initial drop elevation and auto-relaunch interval in seconds.",
      },
    ],
  },
  {
    name: "AsciiMatrixText",
    category: "retro",
    summary:
      "Renders an instanced monospace glyph atlas masked to font silhouettes with rain cascades.",
    handle: "AsciiMatrixTextHandle { play, pause, reset, setProgress }",
    props: [
      ...sharedProps,
      {
        name: "cellSize / rainSpeed",
        type: "number / number",
        defaultValue: "8 / 2.2",
        description: "Atlas cell grid spacing and vertical rain cascade speed.",
      },
      {
        name: "charset",
        type: "string",
        defaultValue: '"0123456789ABCDEF"',
        description: "Characters drawn into the horizontal texture atlas strip.",
      },
    ],
  },
  {
    name: "ConstellationText",
    category: "organic",
    summary:
      "Links surface-sampled star nodes with additive LineSegments filaments in gentle 3D drift.",
    handle: "ConstellationTextHandle { play, pause, reset, setProgress }",
    props: [
      ...sharedProps,
      {
        name: "nodeCount / linkDistance",
        type: "number / number",
        defaultValue: "280 / 26",
        description: "Number of star vertices and maximum neighbor connection distance.",
      },
      {
        name: "driftAmplitude / pointSize",
        type: "number / number",
        defaultValue: "5 / 4.5",
        description: "Node breathing displacement and glowing star sprite size.",
      },
    ],
  },
  {
    name: "TopoContourText",
    category: "optics",
    summary:
      "Renders screen-space derivative-antialiased topographic isolines across displaced glyphs.",
    handle: "TopoContourTextHandle { play, pause, reset, setProgress }",
    props: [
      ...sharedProps,
      {
        name: "lineColor / contourScale",
        type: "ColorRepresentation / number",
        defaultValue: "0x22d3ee / 0.14",
        description: "Isoline stroke color and elevation ring spatial frequency.",
      },
      {
        name: "elevation / maxEdgeLength",
        type: "number / number",
        defaultValue: "10 / 14",
        description: "Vertical relief height and tessellation edge subdivision threshold.",
      },
    ],
  },
  {
    name: "LensRefractText",
    category: "optics",
    summary:
      "Sweeps a transmissive MeshPhysicalMaterial magnifying loupe across crisp 3D lettering.",
    handle: "LensRefractTextHandle { play, pause, reset, setProgress }",
    props: [
      ...sharedProps,
      {
        name: "lensColor / lensRadius",
        type: "ColorRepresentation / number",
        defaultValue: "0xe0f2fe / 46",
        description: "Transmissive glass tint and magnifying sphere radius.",
      },
      {
        name: "ior / sweepRange",
        type: "number / number",
        defaultValue: "1.5 / 150",
        description: "Physical index of refraction and horizontal sweep distance.",
      },
    ],
  },
  {
    name: "PearlAuraText",
    category: "optics",
    summary:
      "Coats smoothly beveled glyphs in a thin-film iridescent shader with gentle wave breathing.",
    handle: "PearlAuraTextHandle { play, pause, reset, setProgress }",
    props: [
      ...sharedProps,
      {
        name: "iridescence / waveAmplitude",
        type: "number / number",
        defaultValue: "0.85 / 2.4",
        description: "Thin-film spectral shift strength and surface breathing amplitude.",
      },
    ],
  },
  {
    name: "ChromaticGlassText",
    category: "optics",
    summary:
      "Splits glass rim reflections into RGB dispersion bands controlled by Fresnel falloff.",
    handle: "ChromaticGlassTextHandle { play, pause, reset, setProgress }",
    props: [
      ...sharedProps,
      {
        name: "dispersion / fresnelPower",
        type: "number / number",
        defaultValue: "0.55 / 2.2",
        description: "RGB channel separation intensity and Fresnel rim exponent.",
      },
    ],
  },
  {
    name: "FloraBloomText",
    category: "organic",
    summary:
      "Populates glyph surfaces with instanced petals that bloom outward in gentle seasonal waves.",
    handle: "FloraBloomTextHandle { play, pause, reset, setProgress }",
    props: [
      ...sharedProps,
      {
        name: "accentColor / petalCount",
        type: "ColorRepresentation / number",
        defaultValue: "0xffdb33 / 520",
        description: "Secondary blossom gradient tint and number of instanced petals.",
      },
      {
        name: "petalSize / bloomAmount",
        type: "number / number",
        defaultValue: "4.2 / 0.85",
        description: "Petal geometry scale and outward radial opening multiplier.",
      },
    ],
  },
  {
    name: "CrystalGeodeText",
    category: "organic",
    summary:
      "Grows faceted instanced mineral crystals along extruded glyph normals with dual tints.",
    handle: "CrystalGeodeTextHandle { play, pause, reset, setProgress }",
    props: [
      ...sharedProps,
      {
        name: "accentColor / crystalCount",
        type: "ColorRepresentation / number",
        defaultValue: "0x22d3ee / 420",
        description: "Secondary crystal prism tint and total instanced shard count.",
      },
      {
        name: "crystalHeight",
        type: "number",
        defaultValue: "14",
        description: "Peak length of extruded crystal spires along surface normals.",
      },
    ],
  },
  {
    name: "OrigamiFoldText",
    category: "organic",
    summary:
      "Folds individual beveled letters sequentially in crisp staggered architectural hinges.",
    handle: "OrigamiFoldTextHandle { play, pause, reset, setProgress }",
    props: [
      ...sharedProps,
      {
        name: "letterSpacing / foldStrength",
        type: "number / number",
        defaultValue: "6 / 1",
        description: "Horizontal gap between glyphs and hinge fold angle multiplier.",
      },
    ],
  },
  {
    name: "TerrainReliefText",
    category: "organic",
    summary:
      "Extrudes a canvas-sampled heightfield terrain mesh paired with an aligned wireframe pass.",
    handle: "TerrainReliefTextHandle { play, pause, reset, setProgress }",
    props: [
      {
        name: "text / color",
        type: "string / ColorRepresentation",
        defaultValue: "required / 0x161822",
        description: "Relief word label and shaded terrain surface color.",
      },
      {
        name: "wireColor / elevation",
        type: "ColorRepresentation / number",
        defaultValue: "0x22d3ee / 46",
        description: "Wireframe overlay color and peak heightfield displacement.",
      },
      {
        name: "width / height",
        type: "number / number",
        defaultValue: "360 / 180",
        description: "Terrain plane dimensions in scene units.",
      },
    ],
  },
  {
    name: "SplitFlapText",
    category: "kinetic",
    summary:
      "Cycles mechanical split-flap departure board plates through character sets into the target word.",
    handle: "SplitFlapTextHandle { play, pause, flip, reset, setProgress }",
    props: [
      {
        name: "text / color",
        type: "string / ColorRepresentation",
        defaultValue: "required / 0xffdb33",
        description: "Target phrase and foreground glyph ink color.",
      },
      {
        name: "plateColor / tileGap",
        type: "ColorRepresentation / number",
        defaultValue: "0x16171d / 6",
        description: "Flap plate background color and gap between adjacent tiles.",
      },
      {
        name: "tileWidth / tileHeight",
        type: "number / number",
        defaultValue: "38 / 56",
        description: "Individual split-flap plate dimensions in scene units.",
      },
    ],
  },
  {
    name: "CylinderDrumText",
    category: "kinetic",
    summary:
      "Rotates cylindrical odometer drums textured with character strips to lock onto the target text.",
    handle: "CylinderDrumTextHandle { play, pause, spin, reset, setProgress }",
    props: [
      {
        name: "text / color",
        type: "string / ColorRepresentation",
        defaultValue: "required / 0xffdb33",
        description: "Target string and ink color printed around each drum.",
      },
      {
        name: "drumColor / radius",
        type: "ColorRepresentation / number",
        defaultValue: "0x16171f / 58",
        description: "Cylinder surface color and odometer wheel radius.",
      },
      {
        name: "drumWidth / drumGap",
        type: "number / number",
        defaultValue: "34 / 5",
        description: "Width of each wheel and horizontal spacing between drums.",
      },
    ],
  },
  {
    name: "MobiusStripText",
    category: "kinetic",
    summary:
      "Maps repeating marquee CanvasTexture typography onto a half-twisted continuous Mobius loop.",
    handle: "MobiusStripTextHandle { play, pause, reset, setProgress }",
    props: [
      {
        name: "text / backgroundColor",
        type: "string / ColorRepresentation",
        defaultValue: "required / 0x111116",
        description: "Scrolling banner text and loop surface background color.",
      },
      {
        name: "radius / stripWidth",
        type: "number / number",
        defaultValue: "105 / 44",
        description: "Mobius ring radius and ribbon cross-section width.",
      },
      {
        name: "scrollSpeed / rotationSpeed",
        type: "number / number",
        defaultValue: "0.4 / 0.35",
        description: "Texture UV scroll speed and whole-loop spin velocity.",
      },
    ],
  },
  {
    name: "RibbonWaveText",
    category: "kinetic",
    summary:
      "Stacks multiple undulating marquee bands scrolling in alternating horizontal directions.",
    handle: "RibbonWaveTextHandle { play, pause, reset, setProgress }",
    props: [
      {
        name: "text / backgroundColor",
        type: "string / ColorRepresentation",
        defaultValue: "required / 0x111116",
        description: "Repeated band text and ribbon canvas background color.",
      },
      {
        name: "bandCount / bandWidth",
        type: "number / number",
        defaultValue: "5 / 420",
        description: "Number of stacked marquee strips and span width.",
      },
      {
        name: "scrollSpeed / waveAmplitude",
        type: "number / number",
        defaultValue: "0.35 / 28",
        description: "Texture scroll velocity and vertical wave crest height.",
      },
    ],
  },
  {
    name: "PendulumSwingText",
    category: "physics",
    summary: "Suspends extruded letters from overhead pivot rods swinging with harmonic phase lag.",
    handle: "PendulumSwingTextHandle { play, pause, reset, setProgress }",
    props: [
      ...sharedProps,
      {
        name: "rodColor / rodLength",
        type: "ColorRepresentation / number",
        defaultValue: "0x71717a / 88",
        description: "Suspension rod color and vertical pivot arm length.",
      },
      {
        name: "letterSpacing / swingAmplitude",
        type: "number / number",
        defaultValue: "8 / 0.34",
        description: "Horizontal glyph gap and peak pendulum swing angle in radians.",
      },
    ],
  },
  {
    name: "VortexSwirlText",
    category: "physics",
    summary:
      "Spirals tessellated shards into a funnel vortex around the Z axis before reassembling.",
    handle: "VortexSwirlTextHandle { play, pause, restart, setProgress }",
    props: [
      ...sharedProps,
      {
        name: "swirl / radius",
        type: "number / number",
        defaultValue: "4.5 / 175",
        description: "Total spiral twist radians and vortex radial pull distance.",
      },
      {
        name: "maxEdgeLength / animationDuration",
        type: "number / number",
        defaultValue: "16 / 4",
        description: "Tessellation edge limit and full vortex loop duration.",
      },
    ],
  },
  {
    name: "ShockwaveRingText",
    category: "physics",
    summary:
      "Propagates radial shockwave rings outward across subdivided geometry with normal lift.",
    handle: "ShockwaveRingTextHandle { play, pause, pulse, reset, setProgress }",
    props: [
      ...sharedProps,
      {
        name: "ringWidth / strength",
        type: "number / number",
        defaultValue: "36 / 28",
        description: "Radial pulse band width and peak vertex push strength.",
      },
      {
        name: "maxEdgeLength",
        type: "number",
        defaultValue: "14",
        description: "Subdivision edge limit before building shockwave attributes.",
      },
    ],
  },
  {
    name: "ElasticStretchText",
    category: "physics",
    summary:
      "Applies volume-preserving squash-and-stretch elastic bounces staggered across each glyph.",
    handle: "ElasticStretchTextHandle { play, pause, reset, setProgress }",
    props: [
      ...sharedProps,
      {
        name: "letterSpacing / elasticity",
        type: "number / number",
        defaultValue: "8 / 0.36",
        description: "Horizontal glyph spacing and peak squash-and-stretch deformation.",
      },
    ],
  },
  {
    name: "BlueprintDraftText",
    category: "retro",
    summary:
      "Drafts architectural edge wireframes progressively over a clipped technical blueprint solid.",
    handle: "BlueprintDraftTextHandle { play, pause, restart, setProgress }",
    props: [
      ...sharedProps,
      {
        name: "lineColor / revealDuration",
        type: "ColorRepresentation / number",
        defaultValue: "0x93c5fd / 2.6",
        description: "Drafting stroke color and progressive reveal duration in seconds.",
      },
    ],
  },
  {
    name: "HalftoneDotText",
    category: "retro",
    summary:
      "Fills vector font silhouettes with instanced print halftone discs pulsing in diagonal waves.",
    handle: "HalftoneDotTextHandle { play, pause, reset, setProgress }",
    props: [
      ...sharedProps,
      {
        name: "dotSpacing / waveFrequency",
        type: "number / number",
        defaultValue: "8 / 3.2",
        description: "Grid spacing between halftone dots and sweep wave frequency.",
      },
    ],
  },
  {
    name: "LaserEtchText",
    category: "retro",
    summary:
      "Traces font vector contours sequentially with an incandescent moving laser etching head.",
    handle: "LaserEtchTextHandle { play, pause, restart, setProgress }",
    props: [
      ...sharedProps,
      {
        name: "hotColor / etchDuration",
        type: "ColorRepresentation / number",
        defaultValue: "0xfff7ed / 3.2",
        description: "Incandescent burn-front color and full etch cycle duration.",
      },
    ],
  },
  {
    name: "PixelDissolveText",
    category: "retro",
    summary:
      "Dissolves extruded text using ordered 4x4 Bayer dithering with glowing pixel ember edges.",
    handle: "PixelDissolveTextHandle { play, pause, restart, setProgress }",
    props: [
      ...sharedProps,
      {
        name: "emberColor / pixelSize",
        type: "ColorRepresentation / number",
        defaultValue: "0xff4d4f / 5",
        description: "Edge burn glow color and screen-space Bayer dither block size.",
      },
    ],
  },
  {
    name: "LenticularText",
    category: "optics",
    summary: "Alternates angled 3D louver slats to flip smoothly between two contrasting words.",
    handle: "LenticularTextHandle { play, pause, flip, reset, setProgress }",
    props: [
      {
        name: "text / alternateText",
        type: "string / string",
        defaultValue: 'required / "TEXT FX"',
        description: "Primary front-left word and alternate front-right word.",
      },
      {
        name: "slatCount / slatDepth",
        type: "number / number",
        defaultValue: "24 / 14",
        description: "Number of prism louver slats and ridge extrusion depth.",
      },
      {
        name: "sweepAngle / sheenIntensity",
        type: "number / number",
        defaultValue: "0.72 / 0.65",
        description: "Oscillation yaw angle in radians and grazing specular sheen.",
      },
    ],
  },
  {
    name: "StainedGlassText",
    category: "optics",
    summary:
      "Shades extruded typography with Voronoi lead-came mullions and backlit jewel-toned cells.",
    handle: "StainedGlassTextHandle { play, pause, reset, setProgress }",
    props: [
      ...sharedProps,
      {
        name: "accentColor / leadColor",
        type: "ColorRepresentation / ColorRepresentation",
        defaultValue: "0x22d3ee / 0x111116",
        description: "Secondary glass tint and dark lead mullion color.",
      },
      {
        name: "cellScale / leadWidth / glowIntensity",
        type: "number / number / number",
        defaultValue: "0.09 / 0.08 / 1.15",
        description: "Voronoi cell density, mullion thickness, and backlit Fresnel glow.",
      },
    ],
  },
  {
    name: "CausticPoolText",
    category: "optics",
    summary:
      "Projects shimmering underwater caustic webs across rippled lettering and an additive floor plane.",
    handle: "CausticPoolTextHandle { play, pause, reset, setProgress }",
    props: [
      ...sharedProps,
      {
        name: "causticColor / causticScale",
        type: "ColorRepresentation / number",
        defaultValue: "0x67e8f9 / 0.045",
        description: "Caustic web highlight tint and spatial wave frequency.",
      },
      {
        name: "waveAmplitude / floorOpacity",
        type: "number / number",
        defaultValue: "2.5 / 0.72",
        description: "Surface Z ripple amplitude and additive floor projection opacity.",
      },
    ],
  },
  {
    name: "FerrofluidText",
    category: "physics",
    summary:
      "Displaces glossy black-metal typography with ridged magnetic spikes drawn toward the cursor.",
    handle: "FerrofluidTextHandle { play, pause, pulse, reset, setProgress }",
    props: [
      ...sharedProps,
      {
        name: "accentColor / spikeHeight",
        type: "ColorRepresentation / number",
        defaultValue: "0x22d3ee / 9",
        description: "Spike tip rim glow tint and maximum outward extrusion height.",
      },
      {
        name: "spikeFrequency / fieldRadius",
        type: "number / number",
        defaultValue: "0.09 / 110",
        description: "Magnetic ripple frequency and pointer attraction falloff radius.",
      },
    ],
  },
  {
    name: "AnamorphicText",
    category: "physics",
    summary:
      "Scatters shards across Z with inverse-perspective scaling so glyphs snap into alignment at yaw zero.",
    handle: "AnamorphicTextHandle { play, pause, align, reset, setProgress }",
    props: [
      ...sharedProps,
      {
        name: "depthSpread / sweepAngle",
        type: "number / number",
        defaultValue: "150 / 0.78",
        description: "Maximum Z dispersion and camera orbit sweep angle in radians.",
      },
    ],
  },
  {
    name: "DominoChainText",
    category: "physics",
    summary:
      "Arranges instanced bottom-pivoted domino tiles inside glyph silhouettes that topple in waves.",
    handle: "DominoChainTextHandle { play, pause, triggerWave, reset, setProgress }",
    props: [
      ...sharedProps,
      {
        name: "accentColor / spacing",
        type: "ColorRepresentation / number",
        defaultValue: "0xffdb33 / 9",
        description: "Toppled highlight color and domino grid spacing.",
      },
      {
        name: "waveSpeed / tiltAngle",
        type: "number / number",
        defaultValue: "1.4 / 1.15",
        description: "Chain propagation speed and peak fall angle in radians.",
      },
    ],
  },
  {
    name: "EmberBurnText",
    category: "physics",
    summary:
      "Consumes extruded lettering along a noise-warped burn front with rising additive sparks.",
    handle: "EmberBurnTextHandle { play, pause, reignite, setProgress }",
    props: [
      ...sharedProps,
      {
        name: "emberColor / charColor",
        type: "ColorRepresentation / ColorRepresentation",
        defaultValue: "0xff5a1f / 0x1c1917",
        description: "Molten glow edge tint and charred crust color.",
      },
      {
        name: "burnWidth / sparkCount / riseHeight",
        type: "number / number / number",
        defaultValue: "0.16 / 600 / 140",
        description: "Glow band width, spark particle count, and spark ascent distance.",
      },
    ],
  },
  {
    name: "PinArtText",
    category: "kinetic",
    summary:
      "Pushes instanced brushed-metal cylinder pins forward through a dark frame in tactile 3D relief.",
    handle: "PinArtTextHandle { play, pause, press, reset, setProgress }",
    props: [
      ...sharedProps,
      {
        name: "backColor / pinSpacing",
        type: "ColorRepresentation / number",
        defaultValue: "0x27272a / 8",
        description: "Recessed pin color and uniform pin board grid spacing.",
      },
      {
        name: "pushDepth / waveSpeed",
        type: "number / number",
        defaultValue: "28 / 1.5",
        description: "Peak pin relief extension along Z and wave oscillation speed.",
      },
    ],
  },
  {
    name: "AccordionFoldText",
    category: "kinetic",
    summary: "Folds a textured canvas banner into arc-length-preserving concertina pleats along X.",
    handle: "AccordionFoldTextHandle { play, pause, reset, setProgress }",
    props: [
      {
        name: "text / backgroundColor",
        type: "string / ColorRepresentation",
        defaultValue: "required / 0x111116",
        description: "Banner label text and canvas backdrop color.",
      },
      {
        name: "folds / foldDepth",
        type: "number / number",
        defaultValue: "8 / 0.72",
        description: "Number of concertina pleat segments and maximum fold compression.",
      },
    ],
  },
  {
    name: "SlitScanText",
    category: "kinetic",
    summary:
      "Applies staggered temporal scan-band offsets with RGB delay across an undulating ribbon.",
    handle: "SlitScanTextHandle { play, pause, reset, setProgress }",
    props: [
      {
        name: "text / backgroundColor",
        type: "string / ColorRepresentation",
        defaultValue: "required / 0x111116",
        description: "Repeated canvas typography text and backdrop color.",
      },
      {
        name: "slitDelay / smearStrength",
        type: "number / number",
        defaultValue: "1.6 / 0.18",
        description: "Vertical scan phase delay and horizontal shear displacement.",
      },
      {
        name: "chromaticSplit / waveAmplitude",
        type: "number / number",
        defaultValue: "0.28 / 14",
        description: "Per-channel RGB time offset and ribbon Z wave height.",
      },
    ],
  },
  {
    name: "GearClockworkText",
    category: "kinetic",
    summary:
      "Pairs metallic extruded typography with interlocking toothed spur gears at matched ratios.",
    handle: "GearClockworkTextHandle { play, pause, reset, setProgress }",
    props: [
      ...sharedProps,
      {
        name: "gearColor / accentColor",
        type: "ColorRepresentation / ColorRepresentation",
        defaultValue: "0xb45309 / 0xffdb33",
        description: "Primary brass gear color and alternating accent gear color.",
      },
      {
        name: "gearCount",
        type: "number",
        defaultValue: "5",
        description: "Number of interlocking spur gears in the train.",
      },
    ],
  },
  {
    name: "MetaballText",
    category: "organic",
    summary:
      "Raymarches smooth-minimum liquid metaball spheres fusing organically into glyph silhouettes.",
    handle: "MetaballTextHandle { play, pause, reset, setProgress }",
    props: [
      ...sharedProps,
      {
        name: "accentColor / smoothness",
        type: "ColorRepresentation / number",
        defaultValue: "0x22d3ee / 14",
        description: "Fresnel rim tint and polynomial smooth-min blending radius.",
      },
      {
        name: "ballCount / ballRadius / wobbleAmplitude",
        type: "number / number / number",
        defaultValue: "36 / 15 / 6",
        description: "Number of raymarched spheres (max 48), base radius, and organic drift.",
      },
    ],
  },
  {
    name: "EmbroideryText",
    category: "organic",
    summary:
      "Sews instanced satin-stitch thread capsules with silk sheen progressively across glyphs.",
    handle: "EmbroideryTextHandle { play, pause, restart, setProgress }",
    props: [
      ...sharedProps,
      {
        name: "accentColor / sewDuration",
        type: "ColorRepresentation / number",
        defaultValue: "0xffdb33 / 3.6",
        description: "Secondary gradient thread color and full stitch reveal duration.",
      },
      {
        name: "stitchSpacing / stitchLength / stitchAngle",
        type: "number / number / number",
        defaultValue: "6 / 8.5 / 0.65",
        description: "Grid density, capsule thread length, and slant angle in radians.",
      },
    ],
  },
  {
    name: "CoralReefText",
    category: "organic",
    summary:
      "Grows recursive branching coral spires and bioluminescent polyp tips across extruded glyphs.",
    handle: "CoralReefTextHandle { play, pause, reset, setProgress }",
    props: [
      ...sharedProps,
      {
        name: "coralColor / polypColor",
        type: "ColorRepresentation / ColorRepresentation",
        defaultValue: "0xf97316 / 0x22d3ee",
        description: "Branching coral skeleton color and glowing terminal polyp color.",
      },
      {
        name: "branchCount / branchLength / swayAmount",
        type: "number / number / number",
        defaultValue: "90 / 14 / 0.12",
        description: "Root branch clusters, base spire length, and underwater current sway.",
      },
    ],
  },
  {
    name: "LedMatrixText",
    category: "retro",
    summary: "Scrolls crisp 5x7 bitmap marquee text across an instanced dome LED stadium panel.",
    handle: "LedMatrixTextHandle { play, pause, reset, setProgress }",
    props: [
      {
        name: "text / color / offColor",
        type: "string | string[] / ColorRepresentation / ColorRepresentation",
        defaultValue: "required / 0xffdb33 / 0x18181f",
        description: "Ticker message text, lit LED color, and unlit bulb color.",
      },
      {
        name: "cols / rows / ledSpacing",
        type: "number / number / number",
        defaultValue: "36 / 9 / 10",
        description: "Matrix column and row dimensions plus spacing between LED domes.",
      },
      {
        name: "scrollSpeed",
        type: "number",
        defaultValue: "6",
        description: "Horizontal ticker speed in columns per second.",
      },
    ],
  },
  {
    name: "KaleidoscopeText",
    category: "retro",
    summary:
      "Folds marquee canvas typography across radial mirror wedges on an undulating circular lens.",
    handle: "KaleidoscopeTextHandle { play, pause, reset, setProgress }",
    props: [
      {
        name: "text / color / backgroundColor",
        type: "string | string[] / ColorRepresentation / ColorRepresentation",
        defaultValue: "required / 0xffdb33 / 0x111116",
        description: "Repeated canvas typography text, ink color, and backdrop color.",
      },
      {
        name: "segments / zoom / waveAmplitude",
        type: "number / number / number",
        defaultValue: "8 / 1.2 / 8",
        description: "Radial mirror fold count, pattern magnification, and Z ripple height.",
      },
    ],
  },
];
