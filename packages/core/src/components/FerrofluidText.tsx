import { useFrame, useLoader, useThree } from "@react-three/fiber";
import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { FontLoader } from "three/examples/jsm/loaders/FontLoader.js";
import { prepareFerrofluidGeometry } from "../geometry/ferrofluid";
import { buildCenteredLineGeometries, computeResponsiveScale, getTextKey } from "../geometry/text";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";
import { createFerrofluidMaterial } from "../shaders/ferrofluid";

export interface FerrofluidTextHandle {
  play: () => void;
  pause: () => void;
  pulse: () => void;
  reset: () => void;
  setProgress: (progress: number) => void;
}

export interface FerrofluidTextProps {
  text: string | string[];
  fontPath: string;
  color?: THREE.ColorRepresentation;
  accentColor?: THREE.ColorRepresentation;
  fontSize?: number;
  depth?: number;
  curveSegments?: number;
  bevelSize?: number;
  bevelThickness?: number;
  maxEdgeLength?: number;
  spikeHeight?: number;
  spikeFrequency?: number;
  fieldRadius?: number;
  speed?: number;
  animationProgress?: number;
  autoplay?: boolean;
  respectReducedMotion?: boolean;
}

type FerroSceneData = {
  meshes: THREE.Mesh<THREE.BufferGeometry, THREE.MeshPhysicalMaterial>[];
  material: THREE.MeshPhysicalMaterial;
};

export const FerrofluidText = forwardRef<FerrofluidTextHandle, FerrofluidTextProps>(
  function FerrofluidText(
    {
      text,
      fontPath,
      color = 0x18181b,
      accentColor = 0x22d3ee,
      fontSize = 68,
      depth = 18,
      curveSegments = 14,
      bevelSize = 1.8,
      bevelThickness = 1.8,
      maxEdgeLength = 12,
      spikeHeight = 9,
      spikeFrequency = 0.09,
      fieldRadius = 110,
      speed = 1,
      animationProgress,
      autoplay = true,
      respectReducedMotion = true,
    },
    ref,
  ) {
    const { size, pointer } = useThree();
    const font = useLoader(FontLoader, fontPath);
    const prefersReducedMotion = usePrefersReducedMotion();
    const shouldReduceMotion = respectReducedMotion && prefersReducedMotion;

    const isPlayingRef = useRef(autoplay);
    const elapsedRef = useRef(0);
    const pulseRef = useRef(0);
    const sceneRef = useRef<FerroSceneData | null>(null);
    const initialOptionsRef = useRef({
      color,
      accentColor,
      spikeHeight,
      spikeFrequency,
      fieldRadius,
    });

    const [sceneData, setSceneData] = useState<FerroSceneData | null>(null);
    const textKey = getTextKey(text);
    const scale = useMemo(
      () => computeResponsiveScale(size.width, size.height),
      [size.height, size.width],
    );

    useEffect(() => {
      isPlayingRef.current = autoplay;
    }, [autoplay]);

    useEffect(() => {
      initialOptionsRef.current = { color, accentColor, spikeHeight, spikeFrequency, fieldRadius };
    }, [accentColor, color, fieldRadius, spikeFrequency, spikeHeight]);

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

      const material = createFerrofluidMaterial(initialOptionsRef.current);
      const meshes = lineGeometries.map(({ geometry, yOffset }) => {
        const dense = prepareFerrofluidGeometry(geometry, { maxEdgeLength });
        const mesh = new THREE.Mesh(dense, material);
        mesh.position.y = yOffset;
        mesh.frustumCulled = false;
        return mesh;
      });

      const created: FerroSceneData = { meshes, material };
      sceneRef.current = created;
      setSceneData(created);

      return () => {
        sceneRef.current = null;
        for (const mesh of meshes) {
          mesh.geometry.dispose();
        }
        material.dispose();
      };
    }, [bevelSize, bevelThickness, curveSegments, depth, font, fontSize, maxEdgeLength, textKey]);

    useEffect(() => {
      if (!sceneData) {
        return;
      }
      sceneData.material.color.set(color);
      const uniforms = sceneData.material.userData.ferroUniforms as Record<
        string,
        { value: unknown }
      >;
      uniforms.uSpikeHeight.value = spikeHeight;
      uniforms.uSpikeFrequency.value = spikeFrequency;
      uniforms.uFieldRadius.value = fieldRadius;
      (uniforms.uAccentColor.value as THREE.Color).set(accentColor);
      uniforms.uReducedMotion.value = shouldReduceMotion ? 1 : 0;
    }, [
      accentColor,
      color,
      fieldRadius,
      sceneData,
      shouldReduceMotion,
      spikeFrequency,
      spikeHeight,
    ]);

    useImperativeHandle(
      ref,
      () => ({
        play: () => {
          isPlayingRef.current = true;
        },
        pause: () => {
          isPlayingRef.current = false;
        },
        pulse: () => {
          pulseRef.current = 1;
        },
        reset: () => {
          elapsedRef.current = 0;
          pulseRef.current = 0;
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

      pulseRef.current = Math.max(0, pulseRef.current - delta * 1.4);
      const uniforms = current.material.userData.ferroUniforms as Record<
        string,
        { value: unknown }
      >;
      uniforms.uTime.value = isStatic ? 0 : elapsedRef.current;
      uniforms.uReducedMotion.value = isStatic ? 1 : 0;
      uniforms.uPulse.value = isStatic ? 0 : pulseRef.current;
      const targetPointer = uniforms.uPointer.value as THREE.Vector2;
      targetPointer.set(
        isStatic ? 0 : pointer.x * 160 + Math.sin(elapsedRef.current * 0.9) * 85,
        isStatic ? 0 : pointer.y * 70,
      );
    });

    if (!sceneData) {
      return null;
    }

    return (
      <group scale={scale}>
        {sceneData.meshes.map((mesh, index) => (
          <primitive key={`${textKey}-ferro-${index}`} object={mesh} />
        ))}
      </group>
    );
  },
);

export default FerrofluidText;
