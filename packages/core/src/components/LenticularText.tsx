import { useFrame, useThree } from "@react-three/fiber";
import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import {
  buildLenticularSlatGeometry,
  computeLenticularSweepAngle,
  createLenticularCanvasTexture,
} from "../geometry/lenticular";
import { computeResponsiveScale } from "../geometry/text";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";
import { createLenticularMaterial } from "../shaders/lenticular";

export interface LenticularTextHandle {
  play: () => void;
  pause: () => void;
  flip: () => void;
  reset: () => void;
  setProgress: (progress: number) => void;
}

export interface LenticularTextProps {
  text: string;
  alternateText?: string;
  color?: THREE.ColorRepresentation;
  secondaryColor?: THREE.ColorRepresentation;
  backgroundColor?: THREE.ColorRepresentation;
  fontFamily?: string;
  slatCount?: number;
  width?: number;
  height?: number;
  slatDepth?: number;
  sweepAngle?: number;
  sheenIntensity?: number;
  speed?: number;
  animationProgress?: number;
  autoplay?: boolean;
  respectReducedMotion?: boolean;
}

type LenticularSceneData = {
  mesh: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>;
  geometry: THREE.BufferGeometry;
  material: THREE.ShaderMaterial;
  textureA: THREE.CanvasTexture | null;
  textureB: THREE.CanvasTexture | null;
};

export const LenticularText = forwardRef<LenticularTextHandle, LenticularTextProps>(
  function LenticularText(
    {
      text,
      alternateText = "TEXT FX",
      color = 0xffdb33,
      secondaryColor = 0x22d3ee,
      backgroundColor = 0x111116,
      fontFamily = "'Inter', system-ui, -apple-system, sans-serif",
      slatCount = 24,
      width = 360,
      height = 140,
      slatDepth = 14,
      sweepAngle = 0.72,
      sheenIntensity = 0.65,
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
    const sceneRef = useRef<LenticularSceneData | null>(null);
    const initialSheenRef = useRef(sheenIntensity);

    const [sceneData, setSceneData] = useState<LenticularSceneData | null>(null);
    const scale = useMemo(
      () => computeResponsiveScale(size.width, size.height),
      [size.height, size.width],
    );
    const colorKey = useMemo(() => new THREE.Color(color).getHexString(), [color]);
    const secondaryKey = useMemo(
      () => new THREE.Color(secondaryColor).getHexString(),
      [secondaryColor],
    );
    const bgKey = useMemo(() => new THREE.Color(backgroundColor).getHexString(), [backgroundColor]);

    useEffect(() => {
      isPlayingRef.current = autoplay;
    }, [autoplay]);

    useEffect(() => {
      initialSheenRef.current = sheenIntensity;
    }, [sheenIntensity]);

    useEffect(() => {
      const geometry = buildLenticularSlatGeometry(slatCount, width, height, slatDepth);
      const textureA = createLenticularCanvasTexture({
        text,
        color: `#${colorKey}`,
        backgroundColor: `#${bgKey}`,
        fontFamily,
      });
      const textureB = createLenticularCanvasTexture({
        text: alternateText,
        color: `#${secondaryKey}`,
        backgroundColor: `#${bgKey}`,
        fontFamily,
      });
      const material = createLenticularMaterial({
        textureA,
        textureB,
        sheenIntensity: initialSheenRef.current,
      });
      material.uniforms.uFallbackA.value.set(`#${colorKey}`);
      material.uniforms.uFallbackB.value.set(`#${secondaryKey}`);

      const mesh = new THREE.Mesh(geometry, material);
      const created: LenticularSceneData = { mesh, geometry, material, textureA, textureB };
      sceneRef.current = created;
      setSceneData(created);

      return () => {
        sceneRef.current = null;
        geometry.dispose();
        textureA?.dispose();
        textureB?.dispose();
        material.dispose();
      };
    }, [
      alternateText,
      bgKey,
      colorKey,
      fontFamily,
      height,
      secondaryKey,
      slatCount,
      slatDepth,
      text,
      width,
    ]);

    useEffect(() => {
      if (!sceneData) {
        return;
      }
      sceneData.material.uniforms.uSheenIntensity.value = sheenIntensity;
    }, [sceneData, sheenIntensity]);

    useImperativeHandle(
      ref,
      () => ({
        play: () => {
          isPlayingRef.current = true;
        },
        pause: () => {
          isPlayingRef.current = false;
        },
        flip: () => {
          elapsedRef.current += Math.PI;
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
      const current = sceneRef.current;
      if (!current) {
        return;
      }

      const isStatic = shouldReduceMotion && animationProgress === undefined;
      if (animationProgress !== undefined) {
        elapsedRef.current = THREE.MathUtils.clamp(animationProgress, 0, 1) * Math.PI * 2;
      } else if (!isStatic && isPlayingRef.current) {
        elapsedRef.current += delta * Math.max(0.05, speed);
      }

      current.mesh.rotation.y = computeLenticularSweepAngle(
        elapsedRef.current,
        sweepAngle,
        isStatic,
      );
    });

    if (!sceneData) {
      return null;
    }

    return (
      <group scale={scale}>
        <primitive object={sceneData.mesh} />
      </group>
    );
  },
);

export default LenticularText;
