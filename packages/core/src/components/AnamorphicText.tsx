import { useFrame, useLoader, useThree } from "@react-three/fiber";
import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { FontLoader } from "three/examples/jsm/loaders/FontLoader.js";
import { buildAnamorphicGeometry, computeAnamorphicYaw } from "../geometry/anamorphic";
import { buildCenteredLineGeometries, computeResponsiveScale, getTextKey } from "../geometry/text";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";

export interface AnamorphicTextHandle {
  play: () => void;
  pause: () => void;
  align: () => void;
  reset: () => void;
  setProgress: (progress: number) => void;
}

export interface AnamorphicTextProps {
  text: string | string[];
  fontPath: string;
  color?: THREE.ColorRepresentation;
  fontSize?: number;
  depth?: number;
  curveSegments?: number;
  bevelSize?: number;
  bevelThickness?: number;
  maxEdgeLength?: number;
  depthSpread?: number;
  sweepAngle?: number;
  speed?: number;
  animationProgress?: number;
  autoplay?: boolean;
  respectReducedMotion?: boolean;
}

type AnamorphicSceneData = {
  meshes: THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>[];
  material: THREE.MeshStandardMaterial;
};

export const AnamorphicText = forwardRef<AnamorphicTextHandle, AnamorphicTextProps>(
  function AnamorphicText(
    {
      text,
      fontPath,
      color = 0xffdb33,
      fontSize = 68,
      depth = 12,
      curveSegments = 12,
      bevelSize = 1.4,
      bevelThickness = 1.4,
      maxEdgeLength = 18,
      depthSpread = 150,
      sweepAngle = 0.78,
      speed = 0.85,
      animationProgress,
      autoplay = true,
      respectReducedMotion = true,
    },
    ref,
  ) {
    const { size, camera } = useThree();
    const font = useLoader(FontLoader, fontPath);
    const prefersReducedMotion = usePrefersReducedMotion();
    const shouldReduceMotion = respectReducedMotion && prefersReducedMotion;

    const isPlayingRef = useRef(autoplay);
    const elapsedRef = useRef(0);
    const groupRef = useRef<THREE.Group>(null);
    const initialColorRef = useRef(color);

    const [sceneData, setSceneData] = useState<AnamorphicSceneData | null>(null);
    const textKey = getTextKey(text);
    const cameraZ = camera.position.z > 40 ? camera.position.z : 520;
    const scale = useMemo(
      () => computeResponsiveScale(size.width, size.height),
      [size.height, size.width],
    );

    useEffect(() => {
      isPlayingRef.current = autoplay;
    }, [autoplay]);

    useEffect(() => {
      initialColorRef.current = color;
    }, [color]);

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

      const material = new THREE.MeshStandardMaterial({
        color: new THREE.Color(initialColorRef.current),
        roughness: 0.28,
        metalness: 0.35,
        flatShading: true,
        side: THREE.DoubleSide,
      });

      const meshes = lineGeometries.map(({ geometry, yOffset }) => {
        const anamorphic = buildAnamorphicGeometry(geometry, {
          depthSpread,
          cameraZ,
          maxEdgeLength,
        });
        const mesh = new THREE.Mesh(anamorphic, material);
        mesh.position.y = yOffset;
        mesh.frustumCulled = false;
        return mesh;
      });

      const created: AnamorphicSceneData = { meshes, material };
      setSceneData(created);

      return () => {
        for (const mesh of meshes) {
          mesh.geometry.dispose();
        }
        material.dispose();
      };
    }, [
      bevelSize,
      bevelThickness,
      cameraZ,
      curveSegments,
      depth,
      depthSpread,
      font,
      fontSize,
      maxEdgeLength,
      textKey,
    ]);

    useEffect(() => {
      if (!sceneData) {
        return;
      }
      sceneData.material.color.set(color);
    }, [color, sceneData]);

    useImperativeHandle(
      ref,
      () => ({
        play: () => {
          isPlayingRef.current = true;
        },
        pause: () => {
          isPlayingRef.current = false;
        },
        align: () => {
          elapsedRef.current = 0;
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
      const group = groupRef.current;
      if (!group) {
        return;
      }

      const isStatic = shouldReduceMotion && animationProgress === undefined;
      if (animationProgress !== undefined) {
        elapsedRef.current = THREE.MathUtils.clamp(animationProgress, 0, 1) * Math.PI * 2;
      } else if (!isStatic && isPlayingRef.current) {
        elapsedRef.current += delta * Math.max(0.05, speed);
      }

      group.rotation.y = computeAnamorphicYaw(elapsedRef.current, sweepAngle, isStatic);
      group.rotation.x = isStatic
        ? 0
        : Math.sin(elapsedRef.current * 0.5) * 0.14 * Math.abs(Math.sin(elapsedRef.current));
    });

    if (!sceneData) {
      return null;
    }

    return (
      <group ref={groupRef} scale={scale}>
        {sceneData.meshes.map((mesh, index) => (
          <primitive key={`${textKey}-anamorphic-${index}`} object={mesh} />
        ))}
      </group>
    );
  },
);

export default AnamorphicText;
