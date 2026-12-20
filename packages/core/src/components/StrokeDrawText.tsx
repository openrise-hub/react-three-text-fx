import { useFrame, useLoader, useThree } from "@react-three/fiber";
import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { FontLoader } from "three/examples/jsm/loaders/FontLoader.js";
import { buildStrokeLineGeometry, extractFontStrokePaths } from "../geometry/stroke";
import { computeResponsiveScale, getTextKey } from "../geometry/text";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";
import { createStrokeShaderMaterial } from "../shaders/stroke";

export interface StrokeDrawTextHandle {
  play: () => void;
  pause: () => void;
  restart: () => void;
  setProgress: (progress: number) => void;
}

export interface StrokeDrawTextProps {
  text: string | string[];
  fontPath: string;
  color?: THREE.ColorRepresentation;
  pulseColor?: THREE.ColorRepresentation;
  fontSize?: number;
  curveSegments?: number;
  waveAmplitude?: number;
  pulseWidth?: number;
  drawDuration?: number;
  speed?: number;
  animationProgress?: number;
  autoplay?: boolean;
  respectReducedMotion?: boolean;
}

export const StrokeDrawText = forwardRef<StrokeDrawTextHandle, StrokeDrawTextProps>(
  function StrokeDrawText(
    {
      text,
      fontPath,
      color = 0x22d3ee,
      pulseColor = 0xffffff,
      fontSize = 62,
      curveSegments = 18,
      waveAmplitude = 4,
      pulseWidth = 0.14,
      drawDuration = 2.6,
      speed = 1,
      animationProgress,
      autoplay = true,
      respectReducedMotion = true,
    },
    ref,
  ) {
    const { size } = useThree();
    const font = useLoader(FontLoader, fontPath);
    const prefersReducedMotion = usePrefersReducedMotion();
    const shouldReduceMotion = respectReducedMotion && prefersReducedMotion;

    const isPlayingRef = useRef(autoplay);
    const elapsedRef = useRef(0);
    const drawTimeRef = useRef(0);
    const lineRef = useRef<THREE.LineSegments<THREE.BufferGeometry, THREE.ShaderMaterial> | null>(
      null,
    );
    const initialOptionsRef = useRef({ color, pulseColor, waveAmplitude, pulseWidth });

    const [lineObject, setLineObject] = useState<THREE.LineSegments<
      THREE.BufferGeometry,
      THREE.ShaderMaterial
    > | null>(null);
    const textKey = getTextKey(text);
    const scale = useMemo(
      () => computeResponsiveScale(size.width, size.height),
      [size.height, size.width],
    );

    useEffect(() => {
      isPlayingRef.current = autoplay;
    }, [autoplay]);

    useEffect(() => {
      initialOptionsRef.current = { color, pulseColor, waveAmplitude, pulseWidth };
    }, [color, pulseColor, pulseWidth, waveAmplitude]);

    useEffect(() => {
      const lines = textKey.split("\u0000");
      const contours = extractFontStrokePaths(font, lines, fontSize, curveSegments);
      const geometry = buildStrokeLineGeometry(contours);
      const material = createStrokeShaderMaterial(initialOptionsRef.current);
      const segments = new THREE.LineSegments(geometry, material);
      segments.frustumCulled = false;

      drawTimeRef.current = 0;
      lineRef.current = segments;
      setLineObject(segments);

      return () => {
        lineRef.current = null;
        geometry.dispose();
        material.dispose();
      };
    }, [curveSegments, font, fontSize, textKey]);

    useEffect(() => {
      if (!lineObject) {
        return;
      }
      const u = lineObject.material.uniforms;
      u.uColor.value.set(color);
      u.uPulseColor.value.set(pulseColor);
      u.uWaveAmplitude.value = waveAmplitude;
      u.uPulseWidth.value = pulseWidth;
      u.uReducedMotion.value = shouldReduceMotion ? 1 : 0;
    }, [color, lineObject, pulseColor, pulseWidth, shouldReduceMotion, waveAmplitude]);

    useImperativeHandle(
      ref,
      () => ({
        play: () => {
          isPlayingRef.current = true;
        },
        pause: () => {
          isPlayingRef.current = false;
        },
        restart: () => {
          drawTimeRef.current = 0;
        },
        setProgress: (progress: number) => {
          const clamped = THREE.MathUtils.clamp(progress, 0, 1);
          drawTimeRef.current = clamped * Math.max(0.1, drawDuration);
        },
      }),
      [drawDuration],
    );

    useFrame((_, delta) => {
      const segments = lineRef.current;
      if (!segments) {
        return;
      }

      const u = segments.material.uniforms;
      if (shouldReduceMotion) {
        u.uReducedMotion.value = 1;
        u.uDrawProgress.value = 1;
        u.uTime.value = 0;
        return;
      }

      u.uReducedMotion.value = 0;
      if (isPlayingRef.current) {
        const step = delta * Math.max(0.05, speed);
        elapsedRef.current += step;
        drawTimeRef.current += step;
      }

      u.uTime.value = elapsedRef.current;

      if (animationProgress !== undefined) {
        u.uDrawProgress.value = THREE.MathUtils.clamp(animationProgress, 0, 1);
        return;
      }

      const safeDuration = Math.max(0.2, drawDuration);
      const cycle = (drawTimeRef.current % (safeDuration * 2)) / safeDuration;
      const pingPong = cycle <= 1 ? cycle : 2 - cycle;
      u.uDrawProgress.value = THREE.MathUtils.clamp(pingPong, 0, 1);
    });

    if (!lineObject) {
      return null;
    }

    return (
      <group scale={scale}>
        <primitive object={lineObject} />
      </group>
    );
  },
);

export default StrokeDrawText;
