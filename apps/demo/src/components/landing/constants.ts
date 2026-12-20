export const featureCards = [
  {
    title: "Per-face shard physics",
    copy: "Non-indexed triangle shards rotate around their own centroids with transformed Phong normals.",
  },
  {
    title: "60 FPS live uniforms",
    copy: "Material color, timing speed, and shader controls update in place without rebuilding geometry.",
  },
  {
    title: "StrictMode-safe disposal",
    copy: "Every BufferGeometry, InstancedMesh, and Material disposes cleanly on dependency change and unmount.",
  },
];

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
    | "ConstellationText";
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
    defaultValue: "40-68",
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
];
