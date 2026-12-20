export const featureCards = [
  {
    title: "Per-face shard physics",
    copy: "Non-indexed triangle shards rotate around their own centroids with transformed Phong normals.",
  },
  {
    title: "60 FPS live uniforms",
    copy: "Material color, timing speed, and glitch intensity update in place without rebuilding TextGeometry.",
  },
  {
    title: "StrictMode-safe disposal",
    copy: "Every BufferGeometry and Material disposes deterministically on dependency change and unmount.",
  },
];

export type ApiPropDoc = {
  name: string;
  type: string;
  defaultValue: string;
  description: string;
};

export type ComponentApiDoc = {
  name: "ExplodingText" | "GlitchText" | "OrbitText";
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
    description: "Base Phong material color.",
  },
  {
    name: "fontSize / depth",
    type: "number",
    defaultValue: "40 / 12",
    description: "Extruded TextGeometry size and thickness.",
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
        name: "animationDuration",
        type: "number",
        defaultValue: "4",
        description: "Explosion cycle duration in seconds.",
      },
      {
        name: "yoyo / repeatDelay",
        type: "boolean / number",
        defaultValue: "true / 0.5",
        description: "Reverses and pauses between cycles when autoplay is enabled.",
      },
      {
        name: "onComplete",
        type: "() => void",
        defaultValue: "undefined",
        description: "Called each time an autoplay cycle completes.",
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
        name: "intensity",
        type: "number",
        defaultValue: "0.75",
        description: "Peak strength of horizontal slice displacement.",
      },
      {
        name: "sliceCount",
        type: "number",
        defaultValue: "12",
        description: "Vertical slice frequency driving band offsets.",
      },
      {
        name: "chromaticOffset",
        type: "number",
        defaultValue: "0.35",
        description: "RGB tint shift applied during glitch bursts.",
      },
      {
        name: "scanlineDensity",
        type: "number",
        defaultValue: "0.65",
        description: "Fragment scanline wave modulation frequency.",
      },
      {
        name: "interval",
        type: "number",
        defaultValue: "2.2",
        description: "Seconds between automatic glitch bursts.",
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
        name: "radius",
        type: "number",
        defaultValue: "140",
        description: "Orbital ring radius in scene units.",
      },
      {
        name: "tilt",
        type: "number",
        defaultValue: "0.28",
        description: "Ring inclination angle in radians.",
      },
      {
        name: "direction",
        type: '"clockwise" | "counterclockwise"',
        defaultValue: '"clockwise"',
        description: "Orbital rotation direction.",
      },
      {
        name: "hoverSlowdown",
        type: "number",
        defaultValue: "0.3",
        description: "Speed multiplier applied while hovering the ring.",
      },
    ],
  },
];
