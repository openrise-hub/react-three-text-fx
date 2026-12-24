import { useFrame, useLoader, useThree } from "@react-three/fiber";
import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { FontLoader } from "three/examples/jsm/loaders/FontLoader.js";
import { prepareStainedGlassGeometry } from "../geometry/stainedglass";
import { buildCenteredLineGeometries, computeResponsiveScale, getTextKey } from "../geometry/text";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";
import { createStainedGlassMaterial } from "../shaders/stainedglass";

export interface StainedGlassTextHandle {
  play: () => void;
  pause: () => void;
  reset: () => void;
  setProgress: (progress: number) => void;
}

export interface StainedGlassTextProps {
  text: string | string[];
  fontPath: string;
  color?: THREE.ColorRepresentation;
  accentColor?: THREE.ColorRepresentation;
  leadColor?: THREE.ColorRepresentation;
  fontSize?: number;
  depth?: number;
  curveSegments?: number;
  bevelSize?: number;
  bevelThickness?: number;
  maxEdgeLength?: number;
  cellScale?: number;
  leadWidth?: number;
  glowIntensity?: number;
  speed?: number;
  animationProgress?: number;
  autoplay?: boolean;
  respectReducedMotion?: boolean;
}

type StainedGlassSceneData = {
  meshes: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>[];
  material: THREE.ShaderMaterial;
};

export const StainedGlassText = forwardRef<StainedGlassTextHandle, StainedGlassTextProps>(
  function StainedGlassText(
    {
      text,
      fontPath,
      color = 0xf43f5e,
      accentColor = 0x22d3ee,
      leadColor = 0x111116,
      fontSize = 68,
      depth = 18,
      curveSegments = 14,
      bevelSize = 1.8,
      bevelThickness = 1.8,
      maxEdgeLength = 14,
      cellScale = 0.09,
      leadWidth = 0.08,
      glowIntensity = 1.15,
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
    const sceneRef = useRef<StainedGlassSceneData | null>(null);
    const initialOptionsRef = useRef({
      color,
      accentColor,
      leadColor,
      cellScale,
      leadWidth,
      glowIntensity,
    });

    const [sceneData, setSceneData] = useState<StainedGlassSceneData | null>(null);
    const textKey = getTextKey(text);
    const scale = useMemo(
      () => computeResponsiveScale(size.width, size.height),
      [size.height, size.width],
    );

    useEffect(() => {
      isPlayingRef.current = autoplay;
    }, [autoplay]);

    useEffect(() => {
      initialOptionsRef.current = {
        color,
        accentColor,
        leadColor,
        cellScale,
        leadWidth,
        glowIntensity,
      };
    }, [accentColor, cellScale, color, glowIntensity, leadColor, leadWidth]);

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

      const material = createStainedGlassMaterial(initialOptionsRef.current);
      const meshes = lineGeometries.map(({ geometry, yOffset }) => {
        const dense = prepareStainedGlassGeometry(geometry, { maxEdgeLength });
        const mesh = new THREE.Mesh(dense, material);
        mesh.position.y = yOffset;
        mesh.frustumCulled = false;
        return mesh;
      });

      const created: StainedGlassSceneData = { meshes, material };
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
      const u = sceneData.material.uniforms;
      u.uColor.value.set(color);
      u.uAccentColor.value.set(accentColor);
      u.uLeadColor.value.set(leadColor);
      u.uCellScale.value = cellScale;
      u.uLeadWidth.value = leadWidth;
      u.uGlowIntensity.value = glowIntensity;
      u.uReducedMotion.value = shouldReduceMotion ? 1 : 0;
    }, [
      accentColor,
      cellScale,
      color,
      glowIntensity,
      leadColor,
      leadWidth,
      sceneData,
      shouldReduceMotion,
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
          <primitive key={`${textKey}-stainedglass-${index}`} object={mesh} />
        ))}
      </group>
    );
  },
);

export default StainedGlassText;
