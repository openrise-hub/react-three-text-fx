import { useFrame, useLoader, useThree } from "@react-three/fiber";
import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { FontLoader } from "three/examples/jsm/loaders/FontLoader.js";
import { buildCenteredLineGeometries, computeResponsiveScale, getTextKey } from "../geometry/text";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";
import { createChromaticGlassMaterial } from "../shaders/chromatic";

export interface ChromaticGlassTextHandle {
  play: () => void;
  pause: () => void;
  reset: () => void;
  setProgress: (progress: number) => void;
}

export interface ChromaticGlassTextProps {
  text: string | string[];
  fontPath: string;
  color?: THREE.ColorRepresentation;
  fontSize?: number;
  depth?: number;
  curveSegments?: number;
  bevelSize?: number;
  bevelThickness?: number;
  dispersion?: number;
  fresnelPower?: number;
  speed?: number;
  animationProgress?: number;
  autoplay?: boolean;
  respectReducedMotion?: boolean;
}

type ChromaticSceneData = {
  meshes: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>[];
  material: THREE.ShaderMaterial;
};

export const ChromaticGlassText = forwardRef<ChromaticGlassTextHandle, ChromaticGlassTextProps>(
  function ChromaticGlassText(
    {
      text,
      fontPath,
      color = 0xe2e8f0,
      fontSize = 66,
      depth = 18,
      curveSegments = 18,
      bevelSize = 2,
      bevelThickness = 2,
      dispersion = 0.55,
      fresnelPower = 2.2,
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
    const groupRef = useRef<THREE.Group | null>(null);
    const sceneRef = useRef<ChromaticSceneData | null>(null);
    const initialOptionsRef = useRef({ color, dispersion, fresnelPower });

    const [sceneData, setSceneData] = useState<ChromaticSceneData | null>(null);
    const textKey = getTextKey(text);
    const scale = useMemo(
      () => computeResponsiveScale(size.width, size.height),
      [size.height, size.width],
    );

    useEffect(() => {
      isPlayingRef.current = autoplay;
    }, [autoplay]);

    useEffect(() => {
      initialOptionsRef.current = { color, dispersion, fresnelPower };
    }, [color, dispersion, fresnelPower]);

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

      const material = createChromaticGlassMaterial(initialOptionsRef.current);
      const meshes = lineGeometries.map(({ geometry, yOffset }) => {
        const mesh = new THREE.Mesh(geometry, material);
        mesh.position.y = yOffset;
        return mesh;
      });

      const created: ChromaticSceneData = { meshes, material };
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
      u.uDispersion.value = dispersion;
      u.uFresnelPower.value = fresnelPower;
      u.uReducedMotion.value = shouldReduceMotion ? 1 : 0;
    }, [color, dispersion, fresnelPower, sceneData, shouldReduceMotion]);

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
      if (groupRef.current) {
        groupRef.current.rotation.y = isStatic ? 0 : Math.sin(elapsedRef.current * 0.7) * 0.22;
        groupRef.current.rotation.x = isStatic ? 0 : Math.cos(elapsedRef.current * 0.5) * 0.08;
      }
    });

    if (!sceneData) {
      return null;
    }

    return (
      <group ref={groupRef} scale={scale}>
        {sceneData.meshes.map((mesh, index) => (
          <primitive key={`${textKey}-prism-${index}`} object={mesh} />
        ))}
      </group>
    );
  },
);

export default ChromaticGlassText;
