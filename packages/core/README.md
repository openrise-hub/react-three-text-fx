# react-three-text-fx

[![npm version](https://img.shields.io/npm/v/react-three-text-fx?color=ffdb33&label=npm)](https://www.npmjs.com/package/react-three-text-fx)
[![License: MIT](https://img.shields.io/badge/license-MIT-black)](https://github.com/openrise-hub/react-three-text-fx/blob/main/LICENSE)
[![Live Playground](https://img.shields.io/badge/demo-fx.openrise.tech-22d3ee)](https://fx.openrise.tech)

**Live Playground:** [https://fx.openrise.tech](https://fx.openrise.tech)

Procedural 3D typography effects for React Three Fiber (`@react-three/fiber` + `three`). Sixty components organized across optics, physics, kinetic, organic, and retro styles, built with strict TypeScript, clean GPU disposal, declarative scrubbing, imperative playback handles, and `prefers-reduced-motion` support:

### Optics & Glass (11)

- `LiquidChromeText`: physically based chrome, glass, and iridescent reflections with procedural studio lighting and liquid vertex breathing
- `HologramText`: additive Fresnel scanline shader paired with a synchronized `EdgesGeometry` wireframe pass and Y-axis scan reveal
- `TrailEchoText`: additive chromatic motion-echo afterimages trailing along Lissajous, orbit, and wave curves
- `NeonTubeText`: volumetric bent-glass neon tubes with additive UV-surge halo glow and ballast flicker
- `TopoContourText`: screen-space derivative-antialiased topographic isolines sweeping across tessellated glyphs
- `LensRefractText`: transmissive `MeshPhysicalMaterial` magnifying loupe sweeping across crisp 3D lettering
- `PearlAuraText`: thin-film iridescent sheen flowing across smoothly beveled studio-lit typography
- `ChromaticGlassText`: RGB dispersion glass shader splitting rims into prismatic spectrum bands
- `LenticularText`: alternating 3D louver prism slats flipping cleanly between two words with grazing sheen (no typeface JSON required)
- `StainedGlassText`: procedural Voronoi lead-came mullions framing backlit jewel-toned glass cells
- `CausticPoolText`: underwater caustic light webs rippling across extruded glyphs and an additive pool floor

### Physics & Fields (15)

- `ExplodingText`: Fibonacci sphere shard explosion with centroid-origin rotation and transformed Phong normals
- `BezierText`: tessellated shards sweeping along cubic Bezier arcs (inspired by classic `THREE.BAS` text reveals)
- `ParticleMorphText`: surface-sampled glowing particle cloud with multi-word morphing and pointer repulsion
- `MagneticGlyphText`: per-glyph 3D spring physics, centered kerning layout, pointer repulsion, and staggered domino wave flips
- `BoidsFlockText`: instanced velocity-banked origami dart agents with steering, curl turbulence, and pointer scatter
- `ClothBannerText`: pinned pure-TS Verlet physics cloth banner textured with crisp canvas typography (no typeface JSON required)
- `GravityDropText`: pure-TS rigid-body gravity drop with bounce restitution, pairwise glyph collisions, and tap launch
- `PendulumSwingText`: suspended letters swinging from overhead pivot rods with harmonic phase lag
- `VortexSwirlText`: tessellated shards spiraling into a funnel vortex before smoothly reassembling
- `ShockwaveRingText`: radial shockwave rings propagating outward across subdivided geometry with normal lift
- `ElasticStretchText`: volume-preserving squash-and-stretch elastic bounces staggered across each glyph
- `FerrofluidText`: glossy black-metal lettering erupting with normal-aligned magnetic spikes drawn toward the pointer
- `AnamorphicText`: forced-perspective depth shards using inverse-perspective scaling that align at the sweet-spot angle
- `DominoChainText`: instanced bottom-pivoted domino tiles toppling in a chain-reaction wave and springing back
- `EmberBurnText`: progressive noise-warped burn front with charred edges, molten glow, and rising additive sparks

### Kinetic & Mechanical (13)

- `OrbitText`: tilted 3D orbital glyph ring with hover slowdown
- `TessellatedRippleText`: subdivided faces breathing outward along face normals (inspired by `webgl_modifier_tessellation`)
- `TwistRibbonText`: helical X-axis kinetic twist and wave undulation with rotated Phong normals
- `KineticMarqueeText`: repeating `CanvasTexture` typography wrapped onto torus knot, cylinder, and torus manifolds (no typeface JSON required)
- `FlipDotText`: single-draw-call instanced discs flipping 180 degrees across a 2D polygon-with-holes grid
- `SplitFlapText`: mechanical split-flap departure board plates cycling into the target word (no typeface JSON required)
- `CylinderDrumText`: rotating cylindrical odometer drums textured with character strips (no typeface JSON required)
- `MobiusStripText`: repeating marquee `CanvasTexture` typography on a continuous half-twisted Mobius loop (no typeface JSON required)
- `RibbonWaveText`: stacked undulating marquee bands scrolling in alternating horizontal directions (no typeface JSON required)
- `PinArtText`: executive 3D pin-art board pushing instanced brushed-metal pins forward to sculpt tactile letter relief
- `AccordionFoldText`: arc-length-preserving concertina-pleated canvas banner folding along X (no typeface JSON required)
- `SlitScanText`: analog slit-scan shader stretching moving canvas typography with RGB time offsets (no typeface JSON required)
- `GearClockworkText`: metallic lettering framed by interlocking toothed spur gears rotating at matched tooth ratios

### Organic & Sculptural (10)

- `MeltingText`: tessellated typography dripping downward with smooth floor pooling and perturbed Phong normals
- `BalloonInflateText`: tessellated typography inflated along welded smooth normals into glossy floating foil balloons
- `ConstellationText`: surface-sampled star nodes connected by additive `LineSegments` filaments in gentle 3D drift
- `FloraBloomText`: instanced petals blooming outward from surface-sampled glyph anchors
- `CrystalGeodeText`: faceted instanced mineral crystal spires growing along extruded glyph normals
- `OrigamiFoldText`: sequential beveled letters folding along crisp staggered architectural hinges
- `TerrainReliefText`: canvas-sampled heightfield terrain relief mesh paired with an aligned wireframe (no typeface JSON required)
- `MetaballText`: GPU raymarched smooth-minimum liquid spheres coalescing into glossy mercury letterforms
- `EmbroideryText`: instanced satin-stitch thread capsules with silk sheen sewing progressively across glyphs
- `CoralReefText`: recursive branching coral spires and glowing bioluminescent polyp tips swaying gently across glyphs

### Retro & Drafting (11)

- `GlitchText`: horizontal slice displacement, chromatic RGB tint offset, and scanline flicker
- `StrokeDrawText`: self-drawing vector font outlines and holes with a traveling neon highlight pulse
- `VoxelText`: single-draw-call `InstancedMesh` cube-lattice typography with wave tumble
- `SliceStackText`: parallel color-graded `ShapeGeometry` strata slices swaying along Z
- `AsciiMatrixText`: single-draw-call instanced monospace glyph atlas masked to font silhouettes with vertical rain cascades
- `BlueprintDraftText`: progressive architectural wireframe drafting over a clipped technical blueprint solid
- `HalftoneDotText`: instanced print halftone discs pulsing in sweeping diagonal waves across font silhouettes
- `LaserEtchText`: vector contours burned in sequentially by an incandescent moving etching head
- `PixelDissolveText`: ordered 4x4 Bayer dithering dissolve with glowing pixel ember edges
- `LedMatrixText`: instanced dome LED stadium board scrolling crisp 5x7 bitmap marquee text (no typeface JSON required)
- `KaleidoscopeText`: polar-folded mirror shard shader swirling canvas typography across an undulating circular lens (no typeface JSON required)

## Installation

```bash
npm install react-three-text-fx three @react-three/fiber
```

### Peer Dependencies

| Package              | Version              |
| -------------------- | -------------------- |
| `react`              | `^19.0.0`            |
| `react-dom`          | `^19.0.0`            |
| `three`              | `>=0.182.0 <0.200.0` |
| `@react-three/fiber` | `^9.0.0`             |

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

All sixty components accept these common playback and accessibility props. Canvas-driven components (`KineticMarqueeText`, `ClothBannerText`, `TerrainReliefText`, `SplitFlapText`, `CylinderDrumText`, `MobiusStripText`, `RibbonWaveText`, `LenticularText`, `AccordionFoldText`, `SlitScanText`, `LedMatrixText`, and `KaleidoscopeText`) omit `fontPath` and `fontSize`.

| Prop                   | Type                        | Default     | Description                                                             |
| ---------------------- | --------------------------- | ----------- | ----------------------------------------------------------------------- |
| `text`                 | `string \| string[]`        | required    | Single line, multi-line text, or word list (`ParticleMorphText`).       |
| `fontPath`             | `string`                    | required    | URL or public path to a Three.js typeface JSON file.                    |
| `color`                | `THREE.ColorRepresentation` | varies      | Primary material or shader color.                                       |
| `fontSize`             | `number`                    | `36-72`     | Typography scale in scene units.                                        |
| `speed`                | `number`                    | `0.8-1`     | Playback speed multiplier.                                              |
| `animationProgress`    | `number`                    | `undefined` | Optional declarative `[0..1]` override for scroll or UI scrubbing.      |
| `autoplay`             | `boolean`                   | `true`      | Starts animation automatically when mounted.                            |
| `respectReducedMotion` | `boolean`                   | `true`      | Keeps geometry static when `prefers-reduced-motion: reduce` is enabled. |

### Effect-Specific Props & Imperative Handles

| Component               | Key Props (defaults)                                                                                                                                                                   | Imperative Handle                                                                            |
| ----------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| `ExplodingText`         | `particleRadius` (`200`), `animationDuration` (`4`), `yoyo` (`true`), `repeatDelay` (`0.5`), `onComplete`                                                                              | `ExplodingTextHandle`: `play()`, `pause()`, `restart()`, `setProgress(p)`                    |
| `GlitchText`            | `intensity` (`0.75`), `sliceCount` (`12`), `chromaticOffset` (`0.35`), `scanlineDensity` (`0.65`), `interval` (`2.2`)                                                                  | `GlitchTextHandle`: `play()`, `pause()`, `triggerBurst()`, `setProgress(p)`                  |
| `OrbitText`             | `radius` (`140`), `tilt` (`0.28`), `direction` (`"clockwise"`), `hoverSlowdown` (`0.3`)                                                                                                | `OrbitTextHandle`: `play()`, `pause()`, `reset()`, `setProgress(p)`                          |
| `BezierText`            | `spread` (`180`), `arcHeight` (`140`), `maxEdgeLength` (`14`), `animationDuration` (`4.2`), `yoyo` (`true`), `repeatDelay` (`0.6`), `onComplete`                                       | `BezierTextHandle`: `play()`, `pause()`, `restart()`, `setProgress(p)`                       |
| `TessellatedRippleText` | `amplitude` (`6`), `frequency` (`0.05`), `explode` (`0.15`), `maxEdgeLength` (`14`)                                                                                                    | `TessellatedRippleTextHandle`: `play()`, `pause()`, `reset()`, `setProgress(p)`              |
| `ParticleMorphText`     | `particleCount` (`3200`), `pointSize` (`3.2`), `repelRadius` (`85`), `repelStrength` (`48`), `morphDuration` (`1.6`), `holdDuration` (`1.6`)                                           | `ParticleMorphTextHandle`: `play()`, `pause()`, `nextWord()`, `setProgress(p)`               |
| `StrokeDrawText`        | `pulseColor` (`0xffffff`), `pulseWidth` (`0.14`), `waveAmplitude` (`4`), `drawDuration` (`2.6`)                                                                                        | `StrokeDrawTextHandle`: `play()`, `pause()`, `restart()`, `setProgress(p)`                   |
| `TwistRibbonText`       | `twist` (`0.008`), `waveAmplitude` (`10`), `waveFrequency` (`0.02`)                                                                                                                    | `TwistRibbonTextHandle`: `play()`, `pause()`, `reset()`, `setProgress(p)`                    |
| `VoxelText`             | `voxelSize` (`7`), `depthLayers` (`2`), `waveAmplitude` (`14`), `tumble` (`0.85`)                                                                                                      | `VoxelTextHandle`: `play()`, `pause()`, `reset()`, `setProgress(p)`                          |
| `KineticMarqueeText`    | `shape` (`"torusKnot"`), `backgroundColor` (`0x111116`), `rows` (`4`), `scrollSpeed` (`0.45`), `waveAmplitude` (`6`), `rotationSpeed` (`0.35`)                                         | `KineticMarqueeTextHandle`: `play()`, `pause()`, `reset()`, `setProgress(p)`                 |
| `LiquidChromeText`      | `finish` (`"chrome"`), `roughness`, `metalness`, `transmission`, `waveAmplitude` (`3.2`), `waveFrequency` (`0.035`)                                                                    | `LiquidChromeTextHandle`: `play()`, `pause()`, `reset()`, `setProgress(p)`                   |
| `MagneticGlyphText`     | `letterSpacing` (`6`), `repelRadius` (`120`), `repelStrength` (`42`), `springStiffness` (`120`), `springDamping` (`14`), `waveTilt` (`0.35`)                                           | `MagneticGlyphTextHandle`: `play()`, `pause()`, `reset()`, `triggerWave()`, `setProgress(p)` |
| `MeltingText`           | `meltAmount` (`48`), `dripFrequency` (`0.045`), `viscosity` (`0.65`), `maxEdgeLength` (`14`)                                                                                           | `MeltingTextHandle`: `play()`, `pause()`, `reset()`, `setProgress(p)`                        |
| `HologramText`          | `wireColor` (`0x99f6ff`), `scanlineDensity` (`0.45`), `fresnelPower` (`2.2`), `flicker` (`0.25`), `revealDuration` (`2.6`)                                                             | `HologramTextHandle`: `play()`, `pause()`, `restart()`, `setProgress(p)`                     |
| `TrailEchoText`         | `trailCount` (`8`), `trailSpread` (`0.14`), `motionRadius` (`36`), `hueSpread` (`0.28`), `pattern` (`"lissajous"`)                                                                     | `TrailEchoTextHandle`: `play()`, `pause()`, `reset()`, `setProgress(p)`                      |
| `FlipDotText`           | `backColor` (`0x1e2028`), `dotSpacing` (`8`), `waveFrequency` (`2.6`), `flipSpeed` (`1.2`)                                                                                             | `FlipDotTextHandle`: `play()`, `pause()`, `reset()`, `setProgress(p)`                        |
| `NeonTubeText`          | `coreColor` (`0xffffff`), `tubeRadius` (`2.2`), `glowIntensity` (`1.2`), `flicker` (`0.35`)                                                                                            | `NeonTubeTextHandle`: `play()`, `pause()`, `reset()`, `triggerFlicker()`, `setProgress(p)`   |
| `BalloonInflateText`    | `inflation` (`4.2`), `creaseStrength` (`0.28`), `buoyancy` (`10`), `roughness` (`0.16`), `metalness` (`0.65`)                                                                          | `BalloonInflateTextHandle`: `play()`, `pause()`, `reset()`, `setProgress(p)`                 |
| `SliceStackText`        | `backColor` (`0x22d3ee`), `sliceCount` (`12`), `sliceGap` (`4.5`), `waveShear` (`14`)                                                                                                  | `SliceStackTextHandle`: `play()`, `pause()`, `reset()`, `setProgress(p)`                     |
| `BoidsFlockText`        | `boidCount` (`360`), `boidSize` (`4.5`), `turbulence` (`18`), `repelRadius` (`110`)                                                                                                    | `BoidsFlockTextHandle`: `play()`, `pause()`, `scatter()`, `reset()`, `setProgress(p)`        |
| `ClothBannerText`       | `backgroundColor` (`0x14151c`), `width` (`340`), `height` (`170`), `windStrength` (`26`), `gravity` (`14`)                                                                             | `ClothBannerTextHandle`: `play()`, `pause()`, `gust()`, `reset()`, `setProgress(p)`          |
| `GravityDropText`       | `gravity` (`420`), `restitution` (`0.58`), `dropHeight` (`180`), `cycleDuration` (`5`)                                                                                                 | `GravityDropTextHandle`: `play()`, `pause()`, `drop()`, `launch()`, `setProgress(p)`         |
| `AsciiMatrixText`       | `cellSize` (`8`), `rainSpeed` (`2.2`), `charset` (`"0123456789ABCDEF"`)                                                                                                                | `AsciiMatrixTextHandle`: `play()`, `pause()`, `reset()`, `setProgress(p)`                    |
| `ConstellationText`     | `nodeColor` (`0xffffff`), `nodeCount` (`280`), `linkDistance` (`26`), `driftAmplitude` (`5`), `pointSize` (`4.5`)                                                                      | `ConstellationTextHandle`: `play()`, `pause()`, `reset()`, `setProgress(p)`                  |
| `TopoContourText`       | `lineColor` (`0x22d3ee`), `contourScale` (`0.14`), `elevation` (`10`), `maxEdgeLength` (`14`)                                                                                          | `TopoContourTextHandle`: `play()`, `pause()`, `reset()`, `setProgress(p)`                    |
| `LensRefractText`       | `lensColor` (`0xe0f2fe`), `lensRadius` (`46`), `ior` (`1.5`), `sweepRange` (`150`)                                                                                                     | `LensRefractTextHandle`: `play()`, `pause()`, `reset()`, `setProgress(p)`                    |
| `PearlAuraText`         | `iridescence` (`0.85`), `waveAmplitude` (`2.4`)                                                                                                                                        | `PearlAuraTextHandle`: `play()`, `pause()`, `reset()`, `setProgress(p)`                      |
| `ChromaticGlassText`    | `dispersion` (`0.55`), `fresnelPower` (`2.2`)                                                                                                                                          | `ChromaticGlassTextHandle`: `play()`, `pause()`, `reset()`, `setProgress(p)`                 |
| `FloraBloomText`        | `accentColor` (`0xffdb33`), `petalCount` (`520`), `petalSize` (`4.2`), `bloomAmount` (`0.85`)                                                                                          | `FloraBloomTextHandle`: `play()`, `pause()`, `reset()`, `setProgress(p)`                     |
| `CrystalGeodeText`      | `accentColor` (`0x22d3ee`), `crystalCount` (`420`), `crystalHeight` (`14`)                                                                                                             | `CrystalGeodeTextHandle`: `play()`, `pause()`, `reset()`, `setProgress(p)`                   |
| `OrigamiFoldText`       | `letterSpacing` (`6`), `foldStrength` (`1`)                                                                                                                                            | `OrigamiFoldTextHandle`: `play()`, `pause()`, `reset()`, `setProgress(p)`                    |
| `TerrainReliefText`     | `wireColor` (`0x22d3ee`), `width` (`360`), `height` (`180`), `elevation` (`46`)                                                                                                        | `TerrainReliefTextHandle`: `play()`, `pause()`, `reset()`, `setProgress(p)`                  |
| `SplitFlapText`         | `plateColor` (`0x16171d`), `tileWidth` (`38`), `tileHeight` (`56`), `tileGap` (`6`)                                                                                                    | `SplitFlapTextHandle`: `play()`, `pause()`, `flip()`, `reset()`, `setProgress(p)`            |
| `CylinderDrumText`      | `drumColor` (`0x16171f`), `radius` (`58`), `drumWidth` (`34`), `drumGap` (`5`)                                                                                                         | `CylinderDrumTextHandle`: `play()`, `pause()`, `spin()`, `reset()`, `setProgress(p)`         |
| `MobiusStripText`       | `backgroundColor` (`0x111116`), `radius` (`105`), `stripWidth` (`44`), `scrollSpeed` (`0.4`), `waveAmplitude` (`3.5`), `rotationSpeed` (`0.35`)                                        | `MobiusStripTextHandle`: `play()`, `pause()`, `reset()`, `setProgress(p)`                    |
| `RibbonWaveText`        | `backgroundColor` (`0x111116`), `bandCount` (`5`), `bandWidth` (`420`), `bandHeight` (`28`), `scrollSpeed` (`0.35`), `waveAmplitude` (`28`)                                            | `RibbonWaveTextHandle`: `play()`, `pause()`, `reset()`, `setProgress(p)`                     |
| `PendulumSwingText`     | `rodColor` (`0x71717a`), `letterSpacing` (`8`), `rodLength` (`88`), `swingAmplitude` (`0.34`)                                                                                          | `PendulumSwingTextHandle`: `play()`, `pause()`, `reset()`, `setProgress(p)`                  |
| `VortexSwirlText`       | `swirl` (`4.5`), `radius` (`175`), `maxEdgeLength` (`16`), `animationDuration` (`4`)                                                                                                   | `VortexSwirlTextHandle`: `play()`, `pause()`, `restart()`, `setProgress(p)`                  |
| `ShockwaveRingText`     | `ringWidth` (`36`), `strength` (`28`), `maxEdgeLength` (`14`)                                                                                                                          | `ShockwaveRingTextHandle`: `play()`, `pause()`, `pulse()`, `reset()`, `setProgress(p)`       |
| `ElasticStretchText`    | `letterSpacing` (`8`), `elasticity` (`0.36`)                                                                                                                                           | `ElasticStretchTextHandle`: `play()`, `pause()`, `reset()`, `setProgress(p)`                 |
| `BlueprintDraftText`    | `lineColor` (`0x93c5fd`), `revealDuration` (`2.6`)                                                                                                                                     | `BlueprintDraftTextHandle`: `play()`, `pause()`, `restart()`, `setProgress(p)`               |
| `HalftoneDotText`       | `dotSpacing` (`8`), `waveFrequency` (`3.2`)                                                                                                                                            | `HalftoneDotTextHandle`: `play()`, `pause()`, `reset()`, `setProgress(p)`                    |
| `LaserEtchText`         | `hotColor` (`0xfff7ed`), `etchDuration` (`3.2`)                                                                                                                                        | `LaserEtchTextHandle`: `play()`, `pause()`, `restart()`, `setProgress(p)`                    |
| `PixelDissolveText`     | `emberColor` (`0xff4d4f`), `pixelSize` (`5`)                                                                                                                                           | `PixelDissolveTextHandle`: `play()`, `pause()`, `restart()`, `setProgress(p)`                |
| `LenticularText`        | `alternateText` (`"TEXT FX"`), `secondaryColor` (`0x22d3ee`), `backgroundColor` (`0x111116`), `slatCount` (`24`), `slatDepth` (`14`), `sweepAngle` (`0.72`), `sheenIntensity` (`0.65`) | `LenticularTextHandle`: `play()`, `pause()`, `flip()`, `reset()`, `setProgress(p)`           |
| `StainedGlassText`      | `accentColor` (`0x22d3ee`), `leadColor` (`0x111116`), `cellScale` (`0.09`), `leadWidth` (`0.08`), `glowIntensity` (`1.15`)                                                             | `StainedGlassTextHandle`: `play()`, `pause()`, `reset()`, `setProgress(p)`                   |
| `CausticPoolText`       | `causticColor` (`0x67e8f9`), `causticScale` (`0.045`), `waveAmplitude` (`2.5`), `floorOpacity` (`0.72`)                                                                                | `CausticPoolTextHandle`: `play()`, `pause()`, `reset()`, `setProgress(p)`                    |
| `FerrofluidText`        | `accentColor` (`0x22d3ee`), `spikeHeight` (`9`), `spikeFrequency` (`0.09`), `fieldRadius` (`110`)                                                                                      | `FerrofluidTextHandle`: `play()`, `pause()`, `pulse()`, `reset()`, `setProgress(p)`          |
| `AnamorphicText`        | `depthSpread` (`150`), `sweepAngle` (`0.78`), `maxEdgeLength` (`18`)                                                                                                                   | `AnamorphicTextHandle`: `play()`, `pause()`, `align()`, `reset()`, `setProgress(p)`          |
| `DominoChainText`       | `accentColor` (`0xffdb33`), `spacing` (`9`), `waveSpeed` (`1.4`), `tiltAngle` (`1.15`)                                                                                                 | `DominoChainTextHandle`: `play()`, `pause()`, `triggerWave()`, `reset()`, `setProgress(p)`   |
| `EmberBurnText`         | `emberColor` (`0xff5a1f`), `charColor` (`0x1c1917`), `burnWidth` (`0.16`), `sparkCount` (`600`), `riseHeight` (`140`)                                                                  | `EmberBurnTextHandle`: `play()`, `pause()`, `reignite()`, `setProgress(p)`                   |
| `PinArtText`            | `backColor` (`0x27272a`), `pinSpacing` (`8`), `pushDepth` (`28`), `waveSpeed` (`1.5`)                                                                                                  | `PinArtTextHandle`: `play()`, `pause()`, `press()`, `reset()`, `setProgress(p)`              |
| `AccordionFoldText`     | `backgroundColor` (`0x111116`), `folds` (`8`), `foldDepth` (`0.72`)                                                                                                                    | `AccordionFoldTextHandle`: `play()`, `pause()`, `reset()`, `setProgress(p)`                  |
| `SlitScanText`          | `backgroundColor` (`0x111116`), `slitDelay` (`1.6`), `smearStrength` (`0.18`), `chromaticSplit` (`0.28`), `waveAmplitude` (`14`)                                                       | `SlitScanTextHandle`: `play()`, `pause()`, `reset()`, `setProgress(p)`                       |
| `GearClockworkText`     | `gearColor` (`0xb45309`), `accentColor` (`0xffdb33`), `gearCount` (`5`)                                                                                                                | `GearClockworkTextHandle`: `play()`, `pause()`, `reset()`, `setProgress(p)`                  |
| `MetaballText`          | `accentColor` (`0x22d3ee`), `ballCount` (`36`), `ballRadius` (`15`), `smoothness` (`14`), `wobbleAmplitude` (`6`)                                                                      | `MetaballTextHandle`: `play()`, `pause()`, `reset()`, `setProgress(p)`                       |
| `EmbroideryText`        | `accentColor` (`0xffdb33`), `stitchSpacing` (`6`), `stitchLength` (`8.5`), `stitchAngle` (`0.65`), `sewDuration` (`3.6`)                                                               | `EmbroideryTextHandle`: `play()`, `pause()`, `restart()`, `setProgress(p)`                   |
| `CoralReefText`         | `coralColor` (`0xf97316`), `polypColor` (`0x22d3ee`), `branchCount` (`90`), `branchLength` (`14`), `swayAmount` (`0.12`)                                                               | `CoralReefTextHandle`: `play()`, `pause()`, `reset()`, `setProgress(p)`                      |
| `LedMatrixText`         | `offColor` (`0x18181f`), `cols` (`36`), `rows` (`9`), `ledSpacing` (`10`), `scrollSpeed` (`6`)                                                                                         | `LedMatrixTextHandle`: `play()`, `pause()`, `reset()`, `setProgress(p)`                      |
| `KaleidoscopeText`      | `backgroundColor` (`0x111116`), `segments` (`8`), `zoom` (`1.2`), `waveAmplitude` (`8`)                                                                                                | `KaleidoscopeTextHandle`: `play()`, `pause()`, `reset()`, `setProgress(p)`                   |

## Reduced Motion

All effects honor the OS `prefers-reduced-motion: reduce` media query by default (`respectReducedMotion={true}`), rendering static legible geometry instead of continuous motion. Pass `respectReducedMotion={false}` to opt out explicitly.

## License

MIT
