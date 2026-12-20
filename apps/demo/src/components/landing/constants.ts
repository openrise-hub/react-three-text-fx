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
    | "VoxelText";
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
];
