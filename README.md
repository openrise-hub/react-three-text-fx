# react-three-text-fx

Procedural 3D typography effects for React Three Fiber (`@react-three/fiber` + `three`). Includes `ExplodingText`, `GlitchText`, and `OrbitText` with clean GPU disposal, centroid-accurate shard lighting, declarative scrubbing, imperative playback handles, and `prefers-reduced-motion` support.

https://github.com/user-attachments/assets/43bda4d2-65b5-476e-99c7-2fdace0dcccf

## Installation

```bash
npm install react-three-text-fx three @react-three/fiber
```

### Peer Dependencies

| Package | Version |
| --- | --- |
| `react` | `>=19.0.0` |
| `react-dom` | `>=19.0.0` |
| `three` | `>=0.182.0` |
| `@react-three/fiber` | `>=9.0.0` |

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

All three components accept these common props:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `text` | `string \| string[]` | required | Single line or stacked multi-line text content. |
| `fontPath` | `string` | required | URL or public path to a Three.js typeface JSON file. |
| `color` | `THREE.ColorRepresentation` | `0xffffff` | Base Phong material color. |
| `specular` | `THREE.ColorRepresentation` | varies | Specular highlight color (`0xcccccc` for `ExplodingText`, `0xffdb33` for `GlitchText` and `OrbitText`). |
| `shininess` | `number` | varies | Phong shininess (`4`, `18`, `24`). |
| `fontSize` | `number` | `40` (`36` on `OrbitText`) | Extruded `TextGeometry` size. |
| `depth` | `number` | `12` (`10` on `OrbitText`) | Extruded `TextGeometry` thickness. |
| `curveSegments` | `number` | `24` (`16` on `GlitchText` / `OrbitText`) | Curve tessellation segments per glyph. |
| `bevelSize` | `number` | `2` (`1.5` on `GlitchText` / `OrbitText`) | Bevel width on glyph edges. |
| `bevelThickness` | `number` | `2` (`1.5` on `GlitchText` / `OrbitText`) | Bevel extrusion thickness. |
| `speed` | `number` | `1` (`0.8` on `OrbitText`) | Playback speed multiplier. |
| `animationProgress` | `number` | `undefined` | Optional declarative `[0..1]` override for scroll or UI scrubbing. |
| `autoplay` | `boolean` | `true` | Starts animation automatically when mounted. |
| `respectReducedMotion` | `boolean` | `true` | Keeps geometry static when `prefers-reduced-motion: reduce` is enabled. |

### `ExplodingText`

Splits extruded geometry into non-indexed triangle shards, rotates each shard around its own centroid with transformed Phong normals, and translates shards toward a Fibonacci sphere distribution.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `particleRadius` | `number` | `200` | Radius of the Fibonacci sphere target distribution. |
| `animationDuration` | `number` | `4` | Explosion cycle duration in seconds. |
| `yoyo` | `boolean` | `true` | Reverses the cycle back into assembled typography. |
| `repeatDelay` | `number` | `0.5` | Pause duration between repeated cycles in seconds. |
| `onComplete` | `() => void` | `undefined` | Callback fired when an autoplay cycle repeats. |

**Imperative handle (`ExplodingTextHandle`):** `play()`, `pause()`, `restart()`, `setProgress(progress)`.

### `GlitchText`

Applies horizontal slice displacement, chromatic RGB tint offset, and fragment scanline flicker on a shared `MeshPhongMaterial` without rebuilding `TextGeometry`.

```tsx
import { GlitchText } from "react-three-text-fx";

<GlitchText
  text="SIGNAL"
  fontPath="/fonts/helvetiker_bold.typeface.json"
  color="#ff4d4f"
  intensity={0.85}
  sliceCount={16}
  chromaticOffset={0.45}
  scanlineDensity={0.7}
  interval={1.8}
/>
```

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `intensity` | `number` | `0.75` | Peak horizontal slice displacement strength. |
| `sliceCount` | `number` | `12` | Vertical slice band frequency. |
| `chromaticOffset` | `number` | `0.35` | RGB tint shift strength during active bursts. |
| `scanlineDensity` | `number` | `0.65` | Fragment scanline modulation frequency. |
| `interval` | `number` | `2.2` | Seconds between automatic glitch bursts. |

**Imperative handle (`GlitchTextHandle`):** `play()`, `pause()`, `triggerBurst()`, `setProgress(progress)`.

### `OrbitText`

Positions individual extruded glyphs around a tilted 3D orbital ring with optional hover slowdown.

```tsx
import { OrbitText } from "react-three-text-fx";

<OrbitText
  text="ORBIT FX"
  fontPath="/fonts/helvetiker_bold.typeface.json"
  color="#ffdb33"
  radius={175}
  tilt={0.32}
  direction="clockwise"
  hoverSlowdown={0.3}
/>
```

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `radius` | `number` | `140` | Orbital ring radius in scene units. |
| `tilt` | `number` | `0.28` | Ring inclination angle in radians. |
| `direction` | `"clockwise" \| "counterclockwise"` | `"clockwise"` | Orbital rotation direction. |
| `hoverSlowdown` | `number` | `0.3` | Speed multiplier applied while hovering the glyph ring. |

**Imperative handle (`OrbitTextHandle`):** `play()`, `pause()`, `reset()`, `setProgress(progress)`.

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
