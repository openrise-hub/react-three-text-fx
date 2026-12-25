import { useFrame, useThree } from "@react-three/fiber";
import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { clampKaleidoscopeSegments } from "../geometry/kaleidoscope";
import { createKineticTextCanvas } from "../geometry/kinetic";
import { computeResponsiveScale, getTextKey } from "../geometry/text";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";
import { createKaleidoscopeMaterial } from "../shaders/kaleidoscope";

export interface KaleidoscopeTextHandle {
  play: () => void;
  pause: () => void;
  reset: () => void;
  setProgress: (progress: number) => void;
}

export interface KaleidoscopeTextProps {
  text: string | string[];
  color?: THREE.ColorRepresentation;
  backgroundColor?: THREE.ColorRepresentation;
  fontFamily?: string;
  segments?: number;
  zoom?: number;
  waveAmplitude?: number;
  radius?: number;
  speed?: number;
  animationProgress?: number;
  autoplay?: boolean;
  respectReducedMotion?: boolean;
}

type KaleidoscopeSceneData = {
  geometry: THREE.PlaneGeometry;
  material: THREE.ShaderMaterial;
};

export const KaleidoscopeText = forwardRef<KaleidoscopeTextHandle, KaleidoscopeTextProps>(
  function KaleidoscopeText(
    {
      text,
      color = 0xffdb33,
      backgroundColor = 0x111116,
      fontFamily = "sans-serif",
      segments = 8,
      zoom = 1.2,
      waveAmplitude = 8,
      radius = 150,
      speed = 1,
      animationProgress,
      autoplay = true,
      respectReducedMotion = true,
    },
    ref,
  ) {
    const { size } = useThree();
    const prefersReducedMotion = usePrefersReducedMotion();
    const shouldReduceMotion = respectReducedMotion && prefersReducedMotion;

    const isPlayingRef = useRef(autoplay);
    const elapsedRef = useRef(0);
    const materialRef = useRef<THREE.ShaderMaterial | null>(null);
    const initialPropsRef = useRef({ color, backgroundColor, segments, zoom, waveAmplitude });

    const [sceneData, setSceneData] = useState<KaleidoscopeSceneData | null>(null);
    const textKey = getTextKey(text);
    const scale = useMemo(
      () => computeResponsiveScale(size.width, size.height),
      [size.height, size.width],
    );

    useEffect(() => {
      isPlayingRef.current = autoplay;
    }, [autoplay]);

    useEffect(() => {
      initialPropsRef.current = { color, backgroundColor, segments, zoom, waveAmplitude };
    }, [backgroundColor, color, segments, waveAmplitude, zoom]);

    useEffect(() => {
      const material = materialRef.current;
      if (!material) {
        return;
      }
      material.uniforms.uColor.value.set(color);
      material.uniforms.uBackgroundColor.value.set(backgroundColor);
      material.uniforms.uSegments.value = clampKaleidoscopeSegments(segments);
      material.uniforms.uZoom.value = Math.max(0.35, zoom);
      material.uniforms.uWaveAmplitude.value = waveAmplitude;
    }, [backgroundColor, color, segments, waveAmplitude, zoom]);

    useEffect(() => {
      const label = textKey.split("\u0000").join(" ");
      const texture = createKineticTextCanvas({
        text: label,
        color,
        backgroundColor,
        fontFamily,
        rows: 4,
      });

      const safeRadius = Math.max(60, Math.min(280, radius));
      const geometry = new THREE.PlaneGeometry(safeRadius * 2, safeRadius * 2, 48, 48);
      const material = createKaleidoscopeMaterial({
        texture,
        color,
        backgroundColor,
        segments: initialPropsRef.current.segments,
        zoom: initialPropsRef.current.zoom,
        waveAmplitude: initialPropsRef.current.waveAmplitude,
      });

      materialRef.current = material;
      setSceneData({ geometry, material });

      return () => {
        materialRef.current = null;
        geometry.dispose();
        material.dispose();
        texture?.dispose();
      };
    }, [backgroundColor, color, fontFamily, radius, textKey]);

    useImperativeHandle(
      ref,
      () => ({
        play: () => {
          isPlayingRef.current = true;
        },
        pause: () => {
          isPlayingRef.current = false;
        },
        reset: () => {
          elapsedRef.current = 0;
        },
        setProgress: (progress: number) => {
          elapsedRef.current = THREE.MathUtils.clamp(progress, 0, 1) * Math.PI * 2;
        },
      }),
      [],
    );

    useFrame((_, delta) => {
      const material = materialRef.current;
      if (!material) {
        return;
      }

      const isStatic = shouldReduceMotion && animationProgress === undefined;
      let elapsed = 0;
      if (animationProgress !== undefined) {
        elapsed = THREE.MathUtils.clamp(animationProgress, 0, 1) * Math.PI * 2;
      } else if (!isStatic) {
        if (isPlayingRef.current) {
          elapsedRef.current += delta * Math.max(0.05, speed);
        }
        elapsed = elapsedRef.current;
      }

      material.uniforms.uTime.value = elapsed;
    });

    if (!sceneData) {
      return null;
    }

    return (
      <group scale={scale}>
        <mesh geometry={sceneData.geometry} material={sceneData.material} />
      </group>
    );
  },
);

export default KaleidoscopeText;
