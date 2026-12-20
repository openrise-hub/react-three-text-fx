import { Canvas } from "@react-three/fiber";
import { Suspense } from "react";
import {
  AsciiMatrixText,
  BalloonInflateText,
  BezierText,
  BoidsFlockText,
  ClothBannerText,
  ConstellationText,
  ExplodingText,
  FlipDotText,
  GlitchText,
  GravityDropText,
  HologramText,
  KineticMarqueeText,
  LiquidChromeText,
  MagneticGlyphText,
  MeltingText,
  NeonTubeText,
  OrbitText,
  ParticleMorphText,
  SliceStackText,
  StrokeDrawText,
  TessellatedRippleText,
  TrailEchoText,
  TwistRibbonText,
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
        <div className="flex h-full w-full items-center justify-center p-6 text-center text-sm font-semibold uppercase tracking-wider text-[#b4b4bc]">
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
            <div className="flex h-full w-full items-center justify-center text-xs font-semibold uppercase tracking-widest text-[#b4b4bc]">
              Loading 3D font…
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
          </Canvas>
        </Suspense>
      </WebGLErrorBoundary>
    </div>
  );
}
