import { useFrame, useLoader, useThree } from "@react-three/fiber";
import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { FontLoader } from "three/examples/jsm/loaders/FontLoader.js";
import { buildCenteredLineGeometries, computeResponsiveScale, getTextKey } from "../geometry/text";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";
import { createPearlAuraMaterial } from "../shaders/pearl";

export interface PearlAuraTextHandle {
  play: () => void;
  pause: () => void;
  reset: () => void;
  setProgress: (progress: number) => void;
}

export interface PearlAuraTextProps {
  text: string | string[];
  fontPath: string;
  color?: THREE.ColorRepresentation;
  fontSize?: number;
  depth?: number;
  curveSegments?: number;
  bevelSize?: number;
  bevelThickness?: number;
  iridescence?: number;
  waveAmplitude?: number;
  speed?: number;
  animationProgress?: number;
  autoplay?: boolean;
  respectReducedMotion?: boolean;
}

type PearlSceneData = {
  meshes: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>[];
  material: THREE.ShaderMaterial;
};

export const PearlAuraText = forwardRef<PearlAuraTextHandle, PearlAuraTextProps>(
  function PearlAuraText(
    {
      text,
      fontPath,
      color = 0xf4ede6,
      fontSize = 66,
      depth = 18,
      curveSegments = 18,
      bevelSize = 2.2,
      bevelThickness = 2.2,
      iridescence = 0.85,
      waveAmplitude = 2.4,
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
    const sceneRef = useRef<PearlSceneData | null>(null);
    const initialOptionsRef = useRef({ color, iridescence, waveAmplitude });

    const [sceneData, setSceneData] = useState<PearlSceneData | null>(null);
    const textKey = getTextKey(text);
    const scale = useMemo(
      () => computeResponsiveScale(size.width, size.height),
      [size.height, size.width],
    );

    useEffect(() => {
      isPlayingRef.current = autoplay;
    }, [autoplay]);

    useEffect(() => {
      initialOptionsRef.current = { color, iridescence, waveAmplitude };
    }, [color, iridescence, waveAmplitude]);

    useEffect(() => {
      const lines = textKey.split("\u0000");
      const lineGeometries = buildCenteredLineGeometries(lines, {
        font,
        fontSize,
        depth,
        curveSegments,
        bevelSize,
        bevelThickness,
      });

      const material = createPearlAuraMaterial(initialOptionsRef.current);
      const meshes = lineGeometries.map(({ geometry, yOffset }) => {
        const mesh = new THREE.Mesh(geometry, material);
        mesh.position.y = yOffset;
        return mesh;
      });

      const created: PearlSceneData = { meshes, material };
      sceneRef.current = created;
      setSceneData(created);

      return () => {
        sceneRef.current = null;
        for (const mesh of meshes) {
          mesh.geometry.dispose();
        }
        material.dispose();
      };
    }, [bevelSize, bevelThickness, curveSegments, depth, font, fontSize, textKey]);

    useEffect(() => {
      if (!sceneData) {
        return;
      }
      const u = sceneData.material.uniforms;
      u.uColor.value.set(color);
      u.uIridescence.value = iridescence;
      u.uWaveAmplitude.value = waveAmplitude;
      u.uReducedMotion.value = shouldReduceMotion ? 1 : 0;
    }, [color, iridescence, sceneData, shouldReduceMotion, waveAmplitude]);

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

      current.material.uniforms.uTime.value = isStatic ? 0 : elapsedRef.current;
      current.material.uniforms.uReducedMotion.value = isStatic ? 1 : 0;
    });

    if (!sceneData) {
      return null;
    }

    return (
      <group scale={scale}>
        {sceneData.meshes.map((mesh, index) => (
          <primitive key={`${textKey}-pearl-${index}`} object={mesh} />
        ))}
      </group>
    );
  },
);

export default PearlAuraText;
