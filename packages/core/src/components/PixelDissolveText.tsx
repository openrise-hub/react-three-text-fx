import { useFrame, useLoader, useThree } from "@react-three/fiber";
import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { FontLoader } from "three/examples/jsm/loaders/FontLoader.js";
import { buildCenteredLineGeometries, computeResponsiveScale, getTextKey } from "../geometry/text";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";
import { createPixelDissolveMaterial } from "../shaders/dissolve";

export interface PixelDissolveTextHandle {
  play: () => void;
  pause: () => void;
  restart: () => void;
  setProgress: (progress: number) => void;
}

export interface PixelDissolveTextProps {
  text: string | string[];
  fontPath: string;
  color?: THREE.ColorRepresentation;
  emberColor?: THREE.ColorRepresentation;
  fontSize?: number;
  depth?: number;
  curveSegments?: number;
  bevelSize?: number;
  bevelThickness?: number;
  pixelSize?: number;
  speed?: number;
  animationProgress?: number;
  autoplay?: boolean;
  respectReducedMotion?: boolean;
}

type DissolveSceneData = {
  meshes: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>[];
  material: THREE.ShaderMaterial;
};

export const PixelDissolveText = forwardRef<PixelDissolveTextHandle, PixelDissolveTextProps>(
  function PixelDissolveText(
    {
      text,
      fontPath,
      color = 0xffdb33,
      emberColor = 0xff4d4f,
      fontSize = 68,
      depth = 16,
      curveSegments = 14,
      bevelSize = 1.6,
      bevelThickness = 1.6,
      pixelSize = 5,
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
    const sceneRef = useRef<DissolveSceneData | null>(null);
    const initialOptionsRef = useRef({ color, emberColor, pixelSize });

    const [sceneData, setSceneData] = useState<DissolveSceneData | null>(null);
    const textKey = getTextKey(text);
    const scale = useMemo(
      () => computeResponsiveScale(size.width, size.height),
      [size.height, size.width],
    );

    useEffect(() => {
      isPlayingRef.current = autoplay;
    }, [autoplay]);

    useEffect(() => {
      initialOptionsRef.current = { color, emberColor, pixelSize };
    }, [color, emberColor, pixelSize]);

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

      const material = createPixelDissolveMaterial(initialOptionsRef.current);
      const meshes = lineGeometries.map(({ geometry, yOffset }) => {
        const mesh = new THREE.Mesh(geometry, material);
        mesh.position.y = yOffset;
        return mesh;
      });

      const created: DissolveSceneData = { meshes, material };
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
      u.uEmberColor.value.set(emberColor);
      u.uPixelSize.value = pixelSize;
      u.uReducedMotion.value = shouldReduceMotion ? 1 : 0;
    }, [color, emberColor, pixelSize, sceneData, shouldReduceMotion]);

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
          elapsedRef.current = 0;
        },
        setProgress: (progress: number) => {
          elapsedRef.current = THREE.MathUtils.clamp(progress, 0, 1) * 3.6;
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
      if (isStatic) {
        current.material.uniforms.uReducedMotion.value = 1;
        current.material.uniforms.uDissolve.value = 0;
        return;
      }

      current.material.uniforms.uReducedMotion.value = 0;
      if (animationProgress !== undefined) {
        current.material.uniforms.uDissolve.value = THREE.MathUtils.clamp(animationProgress, 0, 1);
        return;
      }

      if (isPlayingRef.current) {
        elapsedRef.current += delta * Math.max(0.05, speed);
      }

      const cycle = (elapsedRef.current % 5.2) / 2.6;
      const yoyo = cycle <= 1 ? cycle : 2 - cycle;
      current.material.uniforms.uDissolve.value = Math.max(0, Math.min(0.95, yoyo));
    });

    if (!sceneData) {
      return null;
    }

    return (
      <group scale={scale}>
        {sceneData.meshes.map((mesh, index) => (
          <primitive key={`${textKey}-dissolve-${index}`} object={mesh} />
        ))}
      </group>
    );
  },
);

export default PixelDissolveText;
