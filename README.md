# react-three-text-fx

Procedural 3D typography effects for React Three Fiber (`@react-three/fiber` + `three`). Nine components built with strict TypeScript, pure testable geometry and shader modules, clean GPU disposal, declarative scrubbing, imperative playback handles, and `prefers-reduced-motion` support:

- `ExplodingText`: Fibonacci sphere shard explosion with centroid-origin rotation and transformed Phong normals
- `GlitchText`: horizontal slice displacement, chromatic RGB tint offset, and scanline flicker
- `OrbitText`: tilted 3D orbital glyph ring with hover slowdown
- `BezierText`: tessellated shards sweeping along cubic Bezier arcs (inspired by classic `THREE.BAS` text reveals)
- `TessellatedRippleText`: subdivided faces breathing outward along face normals (inspired by `webgl_modifier_tessellation`)
- `ParticleMorphText`: surface-sampled glowing particle cloud with multi-word morphing and pointer repulsion
- `StrokeDrawText`: self-drawing vector font outlines and holes with a traveling neon highlight pulse
- `TwistRibbonText`: helical X-axis kinetic twist and wave undulation with rotated Phong normals
- `VoxelText`: single-draw-call `InstancedMesh` cube-lattice typography with wave tumble

https://github.com/user-attachments/assets/43bda4d2-65b5-476e-99c7-2fdace0dcccf

## Installation

```bash
npm install react-three-text-fx three @react-three/fiber
```

### Peer Dependencies

| Package | Version |
| --- | --- |
| `react` | `^19.0.0` |
| `react-dom` | `^19.0.0` |
| `three` | `>=0.182.0 <0.200.0` |
| `@react-three/fiber` | `^9.0.0` |

## Quick Start

Wrap any effect component in `<Suspense>` inside a React Three Fiber `<Canvas>` and point `fontPath` at a local Three.js typeface JSON file placed under `public/fonts/`.

```tsx
import { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { ExplodingText } from "react-three-text-fx";

export function Scene() {
  return (
    <Canvas camera={{ position: [0, 0, 520], fov: 55 }}>
      <ambientLight intensity={0.55} />
      <directionalLight position={[1, 1, 2]} intensity={1.15} />
      <Suspense fallback={null}>
        <ExplodingText
          text={["REACT THREE", "TEXT FX"]}
          fontPath="/fonts/helvetiker_bold.typeface.json"
          color="#ffdb33"
          fontSize={64}
          depth={16}
          particleRadius={220}
          animationDuration={3.6}
          yoyo
        />
      </Suspense>
    </Canvas>
  );
}
```

### Local Typeface Setup

Store your typeface JSON locally (for example, `public/fonts/helvetiker_bold.typeface.json`) so rendering never depends on an external CDN and loads reliably inside `<Suspense>`. Pair `<Canvas>` with a React error boundary to handle environments where WebGL context creation fails.

## Components

### Shared Props

All nine components accept these common props:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `text` | `string \| string[]` | required | Single line, multi-line text, or word list (`ParticleMorphText`). |
| `fontPath` | `string` | required | URL or public path to a Three.js typeface JSON file. |
| `color` | `THREE.ColorRepresentation` | varies | Primary material or shader color. |
| `fontSize` | `number` | `36-68` | Typography scale in scene units. |
| `speed` | `number` | `0.8-1` | Playback speed multiplier. |
| `animationProgress` | `number` | `undefined` | Optional declarative `[0..1]` override for scroll or UI scrubbing. |
| `autoplay` | `boolean` | `true` | Starts animation automatically when mounted. |
| `respectReducedMotion` | `boolean` | `true` | Keeps geometry static when `prefers-reduced-motion: reduce` is enabled. |

### Effect-Specific Props & Imperative Handles

| Component | Key Props (defaults) | Imperative Handle |
| --- | --- | --- |
| `ExplodingText` | `particleRadius` (`200`), `animationDuration` (`4`), `yoyo` (`true`), `repeatDelay` (`0.5`), `onComplete` | `ExplodingTextHandle`: `play()`, `pause()`, `restart()`, `setProgress(p)` |
| `GlitchText` | `intensity` (`0.75`), `sliceCount` (`12`), `chromaticOffset` (`0.35`), `scanlineDensity` (`0.65`), `interval` (`2.2`) | `GlitchTextHandle`: `play()`, `pause()`, `triggerBurst()`, `setProgress(p)` |
| `OrbitText` | `radius` (`140`), `tilt` (`0.28`), `direction` (`"clockwise"`), `hoverSlowdown` (`0.3`) | `OrbitTextHandle`: `play()`, `pause()`, `reset()`, `setProgress(p)` |
| `BezierText` | `spread` (`180`), `arcHeight` (`140`), `maxEdgeLength` (`14`), `animationDuration` (`4.2`), `yoyo` (`true`), `repeatDelay` (`0.6`), `onComplete` | `BezierTextHandle`: `play()`, `pause()`, `restart()`, `setProgress(p)` |
| `TessellatedRippleText` | `amplitude` (`6`), `frequency` (`0.05`), `explode` (`0.15`), `maxEdgeLength` (`14`) | `TessellatedRippleTextHandle`: `play()`, `pause()`, `reset()`, `setProgress(p)` |
| `ParticleMorphText` | `particleCount` (`3200`), `pointSize` (`3.2`), `repelRadius` (`85`), `repelStrength` (`48`), `morphDuration` (`1.6`), `holdDuration` (`1.6`) | `ParticleMorphTextHandle`: `play()`, `pause()`, `nextWord()`, `setProgress(p)` |
| `StrokeDrawText` | `pulseColor` (`0xffffff`), `pulseWidth` (`0.14`), `waveAmplitude` (`4`), `drawDuration` (`2.6`) | `StrokeDrawTextHandle`: `play()`, `pause()`, `restart()`, `setProgress(p)` |
| `TwistRibbonText` | `twist` (`0.008`), `waveAmplitude` (`10`), `waveFrequency` (`0.02`) | `TwistRibbonTextHandle`: `play()`, `pause()`, `reset()`, `setProgress(p)` |
| `VoxelText` | `voxelSize` (`7`), `depthLayers` (`2`), `waveAmplitude` (`14`), `tumble` (`0.85`) | `VoxelTextHandle`: `play()`, `pause()`, `reset()`, `setProgress(p)` |

## Reduced Motion

All effects honor the OS `prefers-reduced-motion: reduce` media query by default (`respectReducedMotion={true}`), rendering static legible geometry instead of continuous motion. Pass `respectReducedMotion={false}` to opt out explicitly.

## Monorepo Structure

- `packages/core`: Publishable `react-three-text-fx` library with dual ESM/CJS output and TypeScript declarations under `dist/`.
- `apps/demo`: Interactive Vite + React playground, preset gallery, and API documentation site built with `@ui-sdk/react`.

## Scripts

```bash
npm install
npm run dev
npm run lint
npm run check
npm run test
npm run build
npm run verify:pack
```

- `npm run lint`: Runs Biome formatting and lint checks.
- `npm run check`: Runs strict TypeScript checks across `packages/core` and `apps/demo`.
- `npm run test`: Runs Vitest unit tests for geometry math, shaders, package exports, and demo presets.
- `npm run build`: Builds the library bundle/declarations and the demo app.
- `npm run verify:pack`: Validates published package exports with `publint` and inspects the tarball with `npm pack --dry-run -w packages/core`.

## Publishing

GitHub Actions publishes `packages/core` to npm with provenance (`--provenance`) when a GitHub release is published. Configure the `NPM_TOKEN` repository secret before cutting a release.

## License

MIT
