import { Canvas } from "@react-three/fiber";
import { Suspense } from "react";
import {
  AccordionFoldText,
  AnamorphicText,
  AsciiMatrixText,
  BalloonInflateText,
  BezierText,
  BlueprintDraftText,
  BoidsFlockText,
  CausticPoolText,
  ChromaticGlassText,
  ClothBannerText,
  ConstellationText,
  CoralReefText,
  CrystalGeodeText,
  CylinderDrumText,
  DominoChainText,
  ElasticStretchText,
  EmberBurnText,
  EmbroideryText,
  ExplodingText,
  FerrofluidText,
  FlipDotText,
  FloraBloomText,
  GearClockworkText,
  GlitchText,
  GravityDropText,
  HalftoneDotText,
  HologramText,
  KaleidoscopeText,
  KineticMarqueeText,
  LaserEtchText,
  LedMatrixText,
  LensRefractText,
  LenticularText,
  LiquidChromeText,
  MagneticGlyphText,
  MeltingText,
  MetaballText,
  MobiusStripText,
  NeonTubeText,
  OrbitText,
  OrigamiFoldText,
  ParticleMorphText,
  PearlAuraText,
  PendulumSwingText,
  PinArtText,
  PixelDissolveText,
  RibbonWaveText,
  ShockwaveRingText,
  SliceStackText,
  SlitScanText,
  SplitFlapText,
  StainedGlassText,
  StrokeDrawText,
  TerrainReliefText,
  TessellatedRippleText,
  TopoContourText,
  TrailEchoText,
  TwistRibbonText,
  VortexSwirlText,
  VoxelText,
} from "react-three-text-fx";
import { WebGLErrorBoundary } from "@/components/playground/WebGLErrorBoundary";
import type { PlaygroundState } from "@/lib/presets";

export const LOCAL_FONT_PATH = `${import.meta.env.BASE_URL}fonts/helvetiker_bold.typeface.json`;

export type TextEffectCanvasProps = {
  state: PlaygroundState;
  cameraZ?: number;
  className?: string;
  paused?: boolean;
};

export function TextEffectCanvas({
  state,
  cameraZ = 520,
  className,
  paused = false,
}: TextEffectCanvasProps) {
  if (paused) {
    return (
      <div className={className} data-paused="true" style={{ background: "var(--canvas-bg)" }}>
        <div className="flex h-full w-full items-center justify-center p-6 text-center text-xs font-medium text-[#a4a4b0]">
          Paused while fullscreen preview is open
        </div>
      </div>
    );
  }

  const displayText = state.text.trim() || "TEXT FX";
  const progressProp = state.useManualProgress ? state.progress : undefined;

  return (
    <div className={className} style={{ background: "var(--canvas-bg)" }}>
      <WebGLErrorBoundary>
        <Suspense
          fallback={
            <div className="flex h-full w-full items-center justify-center text-xs font-medium text-[#a4a4b0]">
              Loading 3D font...
            </div>
          }
        >
          <Canvas
            className="!h-full !w-full"
            dpr={[1, 2]}
            camera={{ position: [0, 0, cameraZ], fov: 55 }}
          >
            <color attach="background" args={["#0c0c0f"]} />
            <ambientLight intensity={0.55} />
            <directionalLight position={[1, 1, 2]} intensity={1.15} />
            <directionalLight position={[-1, -0.5, -1]} intensity={0.45} color="#fae583" />

            {state.effect === "exploding" ? (
              <ExplodingText
                text={displayText}
                fontPath={LOCAL_FONT_PATH}
                color={state.color}
                fontSize={state.fontSize}
                depth={state.depth}
                particleRadius={state.particleRadius}
                animationDuration={state.animationDuration}
                animationProgress={progressProp}
                speed={state.speed}
                autoplay={state.autoplay}
                yoyo={state.yoyo}
                respectReducedMotion={state.respectReducedMotion}
              />
            ) : null}

            {state.effect === "glitch" ? (
              <GlitchText
                text={displayText}
                fontPath={LOCAL_FONT_PATH}
                color={state.color}
                fontSize={state.fontSize}
                depth={state.depth}
                intensity={state.intensity}
                sliceCount={state.sliceCount}
                chromaticOffset={state.chromaticOffset}
                scanlineDensity={state.scanlineDensity}
                interval={state.interval}
                animationProgress={progressProp}
                speed={state.speed}
                autoplay={state.autoplay}
                respectReducedMotion={state.respectReducedMotion}
              />
            ) : null}

            {state.effect === "orbit" ? (
              <OrbitText
                text={displayText}
                fontPath={LOCAL_FONT_PATH}
                color={state.color}
                fontSize={state.fontSize}
                depth={state.depth}
                radius={state.radius}
                tilt={state.tilt}
                speed={state.speed}
                direction={state.direction}
                animationProgress={progressProp}
                autoplay={state.autoplay}
                respectReducedMotion={state.respectReducedMotion}
              />
            ) : null}

            {state.effect === "bezier" ? (
              <BezierText
                text={displayText}
                fontPath={LOCAL_FONT_PATH}
                color={state.color}
                fontSize={state.fontSize}
                depth={state.depth}
                spread={state.spread}
                arcHeight={state.arcHeight}
                maxEdgeLength={state.maxEdgeLength}
                animationDuration={state.animationDuration}
                animationProgress={progressProp}
                speed={state.speed}
                autoplay={state.autoplay}
                yoyo={state.yoyo}
                respectReducedMotion={state.respectReducedMotion}
              />
            ) : null}

            {state.effect === "ripple" ? (
              <TessellatedRippleText
                text={displayText}
                fontPath={LOCAL_FONT_PATH}
                color={state.color}
                fontSize={state.fontSize}
                depth={state.depth}
                amplitude={state.amplitude}
                frequency={state.frequency}
                explode={state.explode}
                maxEdgeLength={state.maxEdgeLength}
                animationProgress={progressProp}
                speed={state.speed}
                autoplay={state.autoplay}
                respectReducedMotion={state.respectReducedMotion}
              />
            ) : null}

            {state.effect === "particles" ? (
              <ParticleMorphText
                text={[displayText, "REACT FX"]}
                fontPath={LOCAL_FONT_PATH}
                color={state.color}
                fontSize={state.fontSize}
                depth={state.depth}
                particleCount={state.particleCount}
                pointSize={state.pointSize}
                repelRadius={state.repelRadius}
                repelStrength={state.repelStrength}
                animationProgress={progressProp}
                speed={state.speed}
                autoplay={state.autoplay}
                respectReducedMotion={state.respectReducedMotion}
              />
            ) : null}

            {state.effect === "stroke" ? (
              <StrokeDrawText
                text={displayText}
                fontPath={LOCAL_FONT_PATH}
                color={state.color}
                fontSize={state.fontSize}
                waveAmplitude={state.waveAmplitude}
                pulseWidth={state.pulseWidth}
                drawDuration={state.drawDuration}
                animationProgress={progressProp}
                speed={state.speed}
                autoplay={state.autoplay}
                respectReducedMotion={state.respectReducedMotion}
              />
            ) : null}

            {state.effect === "twist" ? (
              <TwistRibbonText
                text={displayText}
                fontPath={LOCAL_FONT_PATH}
                color={state.color}
                fontSize={state.fontSize}
                depth={state.depth}
                twist={state.twist}
                waveAmplitude={state.waveAmplitude}
                waveFrequency={state.waveFrequency}
                animationProgress={progressProp}
                speed={state.speed}
                autoplay={state.autoplay}
                respectReducedMotion={state.respectReducedMotion}
              />
            ) : null}

            {state.effect === "voxel" ? (
              <VoxelText
                text={displayText}
                fontPath={LOCAL_FONT_PATH}
                color={state.color}
                fontSize={state.fontSize}
                voxelSize={state.voxelSize}
                depthLayers={state.depthLayers}
                waveAmplitude={state.waveAmplitude}
                tumble={state.tumble}
                animationProgress={progressProp}
                speed={state.speed}
                autoplay={state.autoplay}
                respectReducedMotion={state.respectReducedMotion}
              />
            ) : null}

            {state.effect === "kinetic" ? (
              <KineticMarqueeText
                text={displayText}
                shape={state.manifoldShape}
                color={state.color}
                rows={state.kineticRows}
                scrollSpeed={state.scrollSpeed}
                waveAmplitude={state.waveAmplitude}
                animationProgress={progressProp}
                speed={state.speed}
                autoplay={state.autoplay}
                respectReducedMotion={state.respectReducedMotion}
              />
            ) : null}

            {state.effect === "chrome" ? (
              <LiquidChromeText
                text={displayText}
                fontPath={LOCAL_FONT_PATH}
                color={state.color}
                finish={state.chromeFinish}
                roughness={state.chromeRoughness}
                fontSize={state.fontSize}
                depth={state.depth}
                waveAmplitude={state.waveAmplitude}
                waveFrequency={state.waveFrequency}
                animationProgress={progressProp}
                speed={state.speed}
                autoplay={state.autoplay}
                respectReducedMotion={state.respectReducedMotion}
              />
            ) : null}

            {state.effect === "magnetic" ? (
              <MagneticGlyphText
                text={displayText}
                fontPath={LOCAL_FONT_PATH}
                color={state.color}
                fontSize={state.fontSize}
                depth={state.depth}
                letterSpacing={state.letterSpacing}
                repelRadius={state.repelRadius}
                repelStrength={state.repelStrength}
                springStiffness={state.springStiffness}
                waveTilt={state.waveTilt}
                animationProgress={progressProp}
                speed={state.speed}
                autoplay={state.autoplay}
                respectReducedMotion={state.respectReducedMotion}
              />
            ) : null}

            {state.effect === "melting" ? (
              <MeltingText
                text={displayText}
                fontPath={LOCAL_FONT_PATH}
                color={state.color}
                fontSize={state.fontSize}
                depth={state.depth}
                meltAmount={state.meltAmount}
                dripFrequency={state.dripFrequency}
                viscosity={state.viscosity}
                maxEdgeLength={state.maxEdgeLength}
                animationProgress={progressProp}
                speed={state.speed}
                autoplay={state.autoplay}
                respectReducedMotion={state.respectReducedMotion}
              />
            ) : null}

            {state.effect === "hologram" ? (
              <HologramText
                text={displayText}
                fontPath={LOCAL_FONT_PATH}
                color={state.color}
                fontSize={state.fontSize}
                depth={state.depth}
                scanlineDensity={state.scanlineDensity}
                fresnelPower={state.fresnelPower}
                flicker={state.flicker}
                revealDuration={state.revealDuration}
                animationProgress={progressProp}
                speed={state.speed}
                autoplay={state.autoplay}
                respectReducedMotion={state.respectReducedMotion}
              />
            ) : null}

            {state.effect === "trail" ? (
              <TrailEchoText
                text={displayText}
                fontPath={LOCAL_FONT_PATH}
                color={state.color}
                fontSize={state.fontSize}
                depth={state.depth}
                trailCount={state.trailCount}
                trailSpread={state.trailSpread}
                motionRadius={state.motionRadius}
                hueSpread={state.hueSpread}
                pattern={state.trailPattern}
                animationProgress={progressProp}
                speed={state.speed}
                autoplay={state.autoplay}
                respectReducedMotion={state.respectReducedMotion}
              />
            ) : null}

            {state.effect === "flipdot" ? (
              <FlipDotText
                text={displayText}
                fontPath={LOCAL_FONT_PATH}
                color={state.color}
                backColor={state.backColor}
                fontSize={state.fontSize}
                dotSpacing={state.dotSpacing}
                waveFrequency={state.waveFrequency}
                flipSpeed={state.flipSpeed}
                animationProgress={progressProp}
                speed={state.speed}
                autoplay={state.autoplay}
                respectReducedMotion={state.respectReducedMotion}
              />
            ) : null}

            {state.effect === "neon" ? (
              <NeonTubeText
                text={displayText}
                fontPath={LOCAL_FONT_PATH}
                color={state.color}
                fontSize={state.fontSize}
                tubeRadius={state.tubeRadius}
                glowIntensity={state.glowIntensity}
                flicker={state.flicker}
                animationProgress={progressProp}
                speed={state.speed}
                autoplay={state.autoplay}
                respectReducedMotion={state.respectReducedMotion}
              />
            ) : null}

            {state.effect === "balloon" ? (
              <BalloonInflateText
                text={displayText}
                fontPath={LOCAL_FONT_PATH}
                color={state.color}
                fontSize={state.fontSize}
                depth={state.depth}
                inflation={state.inflation}
                creaseStrength={state.creaseStrength}
                buoyancy={state.buoyancy}
                roughness={state.chromeRoughness}
                animationProgress={progressProp}
                speed={state.speed}
                autoplay={state.autoplay}
                respectReducedMotion={state.respectReducedMotion}
              />
            ) : null}

            {state.effect === "slice" ? (
              <SliceStackText
                text={displayText}
                fontPath={LOCAL_FONT_PATH}
                color={state.color}
                backColor={state.backColor}
                fontSize={state.fontSize}
                sliceCount={state.sliceCount}
                sliceGap={state.sliceGap}
                waveShear={state.waveShear}
                animationProgress={progressProp}
                speed={state.speed}
                autoplay={state.autoplay}
                respectReducedMotion={state.respectReducedMotion}
              />
            ) : null}

            {state.effect === "boids" ? (
              <BoidsFlockText
                text={displayText}
                fontPath={LOCAL_FONT_PATH}
                color={state.color}
                fontSize={state.fontSize}
                depth={state.depth}
                boidCount={state.boidCount}
                boidSize={state.boidSize}
                turbulence={state.turbulence}
                repelRadius={state.repelRadius}
                animationProgress={progressProp}
                speed={state.speed}
                autoplay={state.autoplay}
                respectReducedMotion={state.respectReducedMotion}
              />
            ) : null}

            {state.effect === "cloth" ? (
              <ClothBannerText
                text={displayText}
                color={state.color}
                windStrength={state.windStrength}
                gravity={state.gravity}
                animationProgress={progressProp}
                speed={state.speed}
                autoplay={state.autoplay}
                respectReducedMotion={state.respectReducedMotion}
              />
            ) : null}

            {state.effect === "gravity" ? (
              <GravityDropText
                text={displayText}
                fontPath={LOCAL_FONT_PATH}
                color={state.color}
                fontSize={state.fontSize}
                depth={state.depth}
                gravity={state.gravity}
                restitution={state.restitution}
                dropHeight={state.dropHeight}
                animationProgress={progressProp}
                speed={state.speed}
                autoplay={state.autoplay}
                respectReducedMotion={state.respectReducedMotion}
              />
            ) : null}

            {state.effect === "ascii" ? (
              <AsciiMatrixText
                text={displayText}
                fontPath={LOCAL_FONT_PATH}
                color={state.color}
                fontSize={state.fontSize}
                cellSize={state.cellSize}
                rainSpeed={state.rainSpeed}
                animationProgress={progressProp}
                speed={state.speed}
                autoplay={state.autoplay}
                respectReducedMotion={state.respectReducedMotion}
              />
            ) : null}

            {state.effect === "constellation" ? (
              <ConstellationText
                text={displayText}
                fontPath={LOCAL_FONT_PATH}
                color={state.color}
                fontSize={state.fontSize}
                depth={state.depth}
                nodeCount={state.nodeCount}
                linkDistance={state.linkDistance}
                driftAmplitude={state.driftAmplitude}
                pointSize={state.pointSize}
                animationProgress={progressProp}
                speed={state.speed}
                autoplay={state.autoplay}
                respectReducedMotion={state.respectReducedMotion}
              />
            ) : null}

            {state.effect === "topo" ? (
              <TopoContourText
                text={displayText}
                fontPath={LOCAL_FONT_PATH}
                color={state.color}
                lineColor={state.lineColor}
                fontSize={state.fontSize}
                depth={state.depth}
                contourScale={state.contourScale}
                elevation={state.elevation}
                maxEdgeLength={state.maxEdgeLength}
                animationProgress={progressProp}
                speed={state.speed}
                autoplay={state.autoplay}
                respectReducedMotion={state.respectReducedMotion}
              />
            ) : null}

            {state.effect === "lens" ? (
              <LensRefractText
                text={displayText}
                fontPath={LOCAL_FONT_PATH}
                color={state.color}
                lensColor={state.lensColor}
                fontSize={state.fontSize}
                depth={state.depth}
                lensRadius={state.lensRadius}
                ior={state.ior}
                sweepRange={state.sweepRange}
                animationProgress={progressProp}
                speed={state.speed}
                autoplay={state.autoplay}
                respectReducedMotion={state.respectReducedMotion}
              />
            ) : null}

            {state.effect === "pearl" ? (
              <PearlAuraText
                text={displayText}
                fontPath={LOCAL_FONT_PATH}
                color={state.color}
                fontSize={state.fontSize}
                depth={state.depth}
                iridescence={state.iridescence}
                waveAmplitude={state.waveAmplitude}
                animationProgress={progressProp}
                speed={state.speed}
                autoplay={state.autoplay}
                respectReducedMotion={state.respectReducedMotion}
              />
            ) : null}

            {state.effect === "prism" ? (
              <ChromaticGlassText
                text={displayText}
                fontPath={LOCAL_FONT_PATH}
                color={state.color}
                fontSize={state.fontSize}
                depth={state.depth}
                dispersion={state.dispersion}
                fresnelPower={state.fresnelPower}
                animationProgress={progressProp}
                speed={state.speed}
                autoplay={state.autoplay}
                respectReducedMotion={state.respectReducedMotion}
              />
            ) : null}

            {state.effect === "flora" ? (
              <FloraBloomText
                text={displayText}
                fontPath={LOCAL_FONT_PATH}
                color={state.color}
                accentColor={state.accentColor}
                fontSize={state.fontSize}
                depth={state.depth}
                petalCount={state.petalCount}
                petalSize={state.petalSize}
                bloomAmount={state.bloomAmount}
                animationProgress={progressProp}
                speed={state.speed}
                autoplay={state.autoplay}
                respectReducedMotion={state.respectReducedMotion}
              />
            ) : null}

            {state.effect === "crystal" ? (
              <CrystalGeodeText
                text={displayText}
                fontPath={LOCAL_FONT_PATH}
                color={state.color}
                accentColor={state.accentColor}
                fontSize={state.fontSize}
                depth={state.depth}
                crystalCount={state.crystalCount}
                crystalHeight={state.crystalHeight}
                animationProgress={progressProp}
                speed={state.speed}
                autoplay={state.autoplay}
                respectReducedMotion={state.respectReducedMotion}
              />
            ) : null}

            {state.effect === "origami" ? (
              <OrigamiFoldText
                text={displayText}
                fontPath={LOCAL_FONT_PATH}
                color={state.color}
                fontSize={state.fontSize}
                depth={state.depth}
                letterSpacing={state.letterSpacing}
                foldStrength={state.foldStrength}
                animationProgress={progressProp}
                speed={state.speed}
                autoplay={state.autoplay}
                respectReducedMotion={state.respectReducedMotion}
              />
            ) : null}

            {state.effect === "terrain" ? (
              <TerrainReliefText
                text={displayText}
                color={state.color}
                wireColor={state.wireColor}
                elevation={state.elevation}
                animationProgress={progressProp}
                speed={state.speed}
                autoplay={state.autoplay}
                respectReducedMotion={state.respectReducedMotion}
              />
            ) : null}

            {state.effect === "splitflap" ? (
              <SplitFlapText
                text={displayText}
                color={state.color}
                plateColor={state.plateColor}
                tileWidth={state.tileWidth}
                tileHeight={state.tileHeight}
                tileGap={state.tileGap}
                animationProgress={progressProp}
                speed={state.speed}
                autoplay={state.autoplay}
                respectReducedMotion={state.respectReducedMotion}
              />
            ) : null}

            {state.effect === "drum" ? (
              <CylinderDrumText
                text={displayText}
                color={state.color}
                drumColor={state.drumColor}
                radius={state.radius}
                drumWidth={state.drumWidth}
                drumGap={state.drumGap}
                animationProgress={progressProp}
                speed={state.speed}
                autoplay={state.autoplay}
                respectReducedMotion={state.respectReducedMotion}
              />
            ) : null}

            {state.effect === "mobius" ? (
              <MobiusStripText
                text={displayText}
                color={state.color}
                backgroundColor={state.backgroundColor}
                radius={state.radius}
                stripWidth={state.stripWidth}
                scrollSpeed={state.scrollSpeed}
                waveAmplitude={state.waveAmplitude}
                rotationSpeed={state.rotationSpeed}
                animationProgress={progressProp}
                speed={state.speed}
                autoplay={state.autoplay}
                respectReducedMotion={state.respectReducedMotion}
              />
            ) : null}

            {state.effect === "ribbon" ? (
              <RibbonWaveText
                text={displayText}
                color={state.color}
                backgroundColor={state.backgroundColor}
                bandCount={state.bandCount}
                bandWidth={state.bandWidth}
                bandHeight={state.bandHeight}
                scrollSpeed={state.scrollSpeed}
                waveAmplitude={state.waveAmplitude}
                animationProgress={progressProp}
                speed={state.speed}
                autoplay={state.autoplay}
                respectReducedMotion={state.respectReducedMotion}
              />
            ) : null}

            {state.effect === "pendulum" ? (
              <PendulumSwingText
                text={displayText}
                fontPath={LOCAL_FONT_PATH}
                color={state.color}
                rodColor={state.rodColor}
                fontSize={state.fontSize}
                depth={state.depth}
                letterSpacing={state.letterSpacing}
                rodLength={state.rodLength}
                swingAmplitude={state.swingAmplitude}
                animationProgress={progressProp}
                speed={state.speed}
                autoplay={state.autoplay}
                respectReducedMotion={state.respectReducedMotion}
              />
            ) : null}

            {state.effect === "vortex" ? (
              <VortexSwirlText
                text={displayText}
                fontPath={LOCAL_FONT_PATH}
                color={state.color}
                fontSize={state.fontSize}
                depth={state.depth}
                swirl={state.swirl}
                radius={state.radius}
                maxEdgeLength={state.maxEdgeLength}
                animationDuration={state.animationDuration}
                animationProgress={progressProp}
                speed={state.speed}
                autoplay={state.autoplay}
                respectReducedMotion={state.respectReducedMotion}
              />
            ) : null}

            {state.effect === "shockwave" ? (
              <ShockwaveRingText
                text={displayText}
                fontPath={LOCAL_FONT_PATH}
                color={state.color}
                fontSize={state.fontSize}
                depth={state.depth}
                ringWidth={state.ringWidth}
                strength={state.strength}
                maxEdgeLength={state.maxEdgeLength}
                animationProgress={progressProp}
                speed={state.speed}
                autoplay={state.autoplay}
                respectReducedMotion={state.respectReducedMotion}
              />
            ) : null}

            {state.effect === "elastic" ? (
              <ElasticStretchText
                text={displayText}
                fontPath={LOCAL_FONT_PATH}
                color={state.color}
                fontSize={state.fontSize}
                depth={state.depth}
                letterSpacing={state.letterSpacing}
                elasticity={state.elasticity}
                animationProgress={progressProp}
                speed={state.speed}
                autoplay={state.autoplay}
                respectReducedMotion={state.respectReducedMotion}
              />
            ) : null}

            {state.effect === "blueprint" ? (
              <BlueprintDraftText
                text={displayText}
                fontPath={LOCAL_FONT_PATH}
                color={state.color}
                lineColor={state.lineColor}
                fontSize={state.fontSize}
                depth={state.depth}
                revealDuration={state.revealDuration}
                animationProgress={progressProp}
                speed={state.speed}
                autoplay={state.autoplay}
                respectReducedMotion={state.respectReducedMotion}
              />
            ) : null}

            {state.effect === "halftone" ? (
              <HalftoneDotText
                text={displayText}
                fontPath={LOCAL_FONT_PATH}
                color={state.color}
                fontSize={state.fontSize}
                dotSpacing={state.dotSpacing}
                waveFrequency={state.waveFrequency}
                animationProgress={progressProp}
                speed={state.speed}
                autoplay={state.autoplay}
                respectReducedMotion={state.respectReducedMotion}
              />
            ) : null}

            {state.effect === "laser" ? (
              <LaserEtchText
                text={displayText}
                fontPath={LOCAL_FONT_PATH}
                color={state.color}
                hotColor={state.hotColor}
                fontSize={state.fontSize}
                etchDuration={state.etchDuration}
                animationProgress={progressProp}
                speed={state.speed}
                autoplay={state.autoplay}
                respectReducedMotion={state.respectReducedMotion}
              />
            ) : null}

            {state.effect === "dissolve" ? (
              <PixelDissolveText
                text={displayText}
                fontPath={LOCAL_FONT_PATH}
                color={state.color}
                emberColor={state.emberColor}
                fontSize={state.fontSize}
                depth={state.depth}
                pixelSize={state.pixelSize}
                animationProgress={progressProp}
                speed={state.speed}
                autoplay={state.autoplay}
                respectReducedMotion={state.respectReducedMotion}
              />
            ) : null}

            {state.effect === "lenticular" ? (
              <LenticularText
                text={displayText}
                alternateText={state.alternateText}
                color={state.color}
                secondaryColor={state.secondaryColor}
                backgroundColor={state.backgroundColor}
                slatCount={state.slatCount}
                slatDepth={state.slatDepth}
                sweepAngle={state.sweepAngle}
                sheenIntensity={state.sheenIntensity}
                animationProgress={progressProp}
                speed={state.speed}
                autoplay={state.autoplay}
                respectReducedMotion={state.respectReducedMotion}
              />
            ) : null}

            {state.effect === "stainedglass" ? (
              <StainedGlassText
                text={displayText}
                fontPath={LOCAL_FONT_PATH}
                color={state.color}
                accentColor={state.accentColor}
                leadColor={state.leadColor}
                fontSize={state.fontSize}
                depth={state.depth}
                cellScale={state.cellScale}
                leadWidth={state.leadWidth}
                glowIntensity={state.glowIntensity}
                maxEdgeLength={state.maxEdgeLength}
                animationProgress={progressProp}
                speed={state.speed}
                autoplay={state.autoplay}
                respectReducedMotion={state.respectReducedMotion}
              />
            ) : null}

            {state.effect === "caustic" ? (
              <CausticPoolText
                text={displayText}
                fontPath={LOCAL_FONT_PATH}
                color={state.color}
                causticColor={state.causticColor}
                fontSize={state.fontSize}
                depth={state.depth}
                causticScale={state.causticScale}
                waveAmplitude={state.waveAmplitude}
                floorOpacity={state.floorOpacity}
                maxEdgeLength={state.maxEdgeLength}
                animationProgress={progressProp}
                speed={state.speed}
                autoplay={state.autoplay}
                respectReducedMotion={state.respectReducedMotion}
              />
            ) : null}

            {state.effect === "ferrofluid" ? (
              <FerrofluidText
                text={displayText}
                fontPath={LOCAL_FONT_PATH}
                color={state.color}
                accentColor={state.accentColor}
                fontSize={state.fontSize}
                depth={state.depth}
                spikeHeight={state.spikeHeight}
                spikeFrequency={state.spikeFrequency}
                fieldRadius={state.fieldRadius}
                maxEdgeLength={state.maxEdgeLength}
                animationProgress={progressProp}
                speed={state.speed}
                autoplay={state.autoplay}
                respectReducedMotion={state.respectReducedMotion}
              />
            ) : null}

            {state.effect === "anamorphic" ? (
              <AnamorphicText
                text={displayText}
                fontPath={LOCAL_FONT_PATH}
                color={state.color}
                fontSize={state.fontSize}
                depth={state.depth}
                depthSpread={state.depthSpread}
                sweepAngle={state.sweepAngle}
                maxEdgeLength={state.maxEdgeLength}
                animationProgress={progressProp}
                speed={state.speed}
                autoplay={state.autoplay}
                respectReducedMotion={state.respectReducedMotion}
              />
            ) : null}

            {state.effect === "domino" ? (
              <DominoChainText
                text={displayText}
                fontPath={LOCAL_FONT_PATH}
                color={state.color}
                accentColor={state.accentColor}
                fontSize={state.fontSize}
                spacing={state.dominoSpacing}
                waveSpeed={state.waveSpeed}
                tiltAngle={state.tiltAngle}
                animationProgress={progressProp}
                speed={state.speed}
                autoplay={state.autoplay}
                respectReducedMotion={state.respectReducedMotion}
              />
            ) : null}

            {state.effect === "ember" ? (
              <EmberBurnText
                text={displayText}
                fontPath={LOCAL_FONT_PATH}
                color={state.color}
                emberColor={state.emberColor}
                charColor={state.charColor}
                fontSize={state.fontSize}
                depth={state.depth}
                burnWidth={state.burnWidth}
                sparkCount={state.sparkCount}
                riseHeight={state.riseHeight}
                animationProgress={progressProp}
                speed={state.speed}
                autoplay={state.autoplay}
                respectReducedMotion={state.respectReducedMotion}
              />
            ) : null}

            {state.effect === "pinart" ? (
              <PinArtText
                text={displayText}
                fontPath={LOCAL_FONT_PATH}
                color={state.color}
                backColor={state.backColor}
                fontSize={state.fontSize}
                pinSpacing={state.pinSpacing}
                pushDepth={state.pushDepth}
                waveSpeed={state.waveSpeed}
                animationProgress={progressProp}
                speed={state.speed}
                autoplay={state.autoplay}
                respectReducedMotion={state.respectReducedMotion}
              />
            ) : null}

            {state.effect === "accordion" ? (
              <AccordionFoldText
                text={displayText}
                color={state.color}
                backgroundColor={state.backgroundColor}
                folds={state.folds}
                foldDepth={state.foldDepth}
                animationProgress={progressProp}
                speed={state.speed}
                autoplay={state.autoplay}
                respectReducedMotion={state.respectReducedMotion}
              />
            ) : null}

            {state.effect === "slitscan" ? (
              <SlitScanText
                text={displayText}
                color={state.color}
                backgroundColor={state.backgroundColor}
                slitDelay={state.slitDelay}
                smearStrength={state.smearStrength}
                chromaticSplit={state.chromaticSplit}
                waveAmplitude={state.waveAmplitude}
                animationProgress={progressProp}
                speed={state.speed}
                autoplay={state.autoplay}
                respectReducedMotion={state.respectReducedMotion}
              />
            ) : null}

            {state.effect === "clockwork" ? (
              <GearClockworkText
                text={displayText}
                fontPath={LOCAL_FONT_PATH}
                color={state.color}
                gearColor={state.gearColor}
                accentColor={state.accentColor}
                fontSize={state.fontSize}
                depth={state.depth}
                gearCount={state.gearCount}
                animationProgress={progressProp}
                speed={state.speed}
                autoplay={state.autoplay}
                respectReducedMotion={state.respectReducedMotion}
              />
            ) : null}

            {state.effect === "metaball" ? (
              <MetaballText
                text={displayText}
                fontPath={LOCAL_FONT_PATH}
                color={state.color}
                accentColor={state.accentColor}
                fontSize={state.fontSize}
                ballCount={state.ballCount}
                ballRadius={state.ballRadius}
                smoothness={state.smoothness}
                wobbleAmplitude={state.wobbleAmplitude}
                animationProgress={progressProp}
                speed={state.speed}
                autoplay={state.autoplay}
                respectReducedMotion={state.respectReducedMotion}
              />
            ) : null}

            {state.effect === "embroidery" ? (
              <EmbroideryText
                text={displayText}
                fontPath={LOCAL_FONT_PATH}
                color={state.color}
                accentColor={state.accentColor}
                fontSize={state.fontSize}
                stitchSpacing={state.stitchSpacing}
                stitchLength={state.stitchLength}
                stitchAngle={state.stitchAngle}
                sewDuration={state.sewDuration}
                animationProgress={progressProp}
                speed={state.speed}
                autoplay={state.autoplay}
                respectReducedMotion={state.respectReducedMotion}
              />
            ) : null}

            {state.effect === "coral" ? (
              <CoralReefText
                text={displayText}
                fontPath={LOCAL_FONT_PATH}
                color={state.color}
                coralColor={state.coralColor}
                polypColor={state.polypColor}
                fontSize={state.fontSize}
                depth={state.depth}
                branchCount={state.branchCount}
                branchLength={state.branchLength}
                swayAmount={state.swayAmount}
                animationProgress={progressProp}
                speed={state.speed}
                autoplay={state.autoplay}
                respectReducedMotion={state.respectReducedMotion}
              />
            ) : null}

            {state.effect === "ledmatrix" ? (
              <LedMatrixText
                text={displayText}
                color={state.color}
                offColor={state.offColor}
                cols={state.ledCols}
                rows={state.ledRows}
                ledSpacing={state.ledSpacing}
                scrollSpeed={state.ledScrollSpeed}
                animationProgress={progressProp}
                speed={state.speed}
                autoplay={state.autoplay}
                respectReducedMotion={state.respectReducedMotion}
              />
            ) : null}

            {state.effect === "kaleidoscope" ? (
              <KaleidoscopeText
                text={displayText}
                color={state.color}
                backgroundColor={state.backgroundColor}
                segments={state.segments}
                zoom={state.zoom}
                waveAmplitude={state.waveAmplitude}
                animationProgress={progressProp}
                speed={state.speed}
                autoplay={state.autoplay}
                respectReducedMotion={state.respectReducedMotion}
              />
            ) : null}
          </Canvas>
        </Suspense>
      </WebGLErrorBoundary>
    </div>
  );
}
