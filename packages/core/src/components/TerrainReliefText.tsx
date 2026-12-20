import { useFrame, useThree } from "@react-three/fiber";
import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { applyTerrainRelief, buildTerrainHeightmapFromText } from "../geometry/terrain";
import { computeResponsiveScale } from "../geometry/text";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";

export interface TerrainReliefTextHandle {
  play: () => void;
  pause: () => void;
  reset: () => void;
  setProgress: (progress: number) => void;
}

export interface TerrainReliefTextProps {
  text: string;
  color?: THREE.ColorRepresentation;
  wireColor?: THREE.ColorRepresentation;
  width?: number;
  height?: number;
  segmentsX?: number;
  segmentsY?: number;
  elevation?: number;
  speed?: number;
  animationProgress?: number;
  autoplay?: boolean;
  respectReducedMotion?: boolean;
}

type TerrainSceneData = {
  solidMesh: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshPhongMaterial>;
  wireMesh: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>;
  heights: Float32Array;
};

export const TerrainReliefText = forwardRef<TerrainReliefTextHandle, TerrainReliefTextProps>(
  function TerrainReliefText(
    {
      text,
      color = 0x161822,
      wireColor = 0x22d3ee,
      width = 360,
      height = 180,
      segmentsX = 64,
      segmentsY = 32,
      elevation = 46,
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
    const sceneRef = useRef<TerrainSceneData | null>(null);
    const initialColorsRef = useRef({ color, wireColor });

    const [sceneData, setSceneData] = useState<TerrainSceneData | null>(null);
    const scale = useMemo(
      () => computeResponsiveScale(size.width, size.height),
      [size.height, size.width],
    );

    useEffect(() => {
      isPlayingRef.current = autoplay;
    }, [autoplay]);

    useEffect(() => {
      initialColorsRef.current = { color, wireColor };
    }, [color, wireColor]);

    useEffect(() => {
      const segX = Math.max(16, Math.min(96, Math.round(segmentsX)));
      const segY = Math.max(8, Math.min(48, Math.round(segmentsY)));
      const geometry = new THREE.PlaneGeometry(width, height, segX, segY);
      const heights = buildTerrainHeightmapFromText(text, segX + 1, segY + 1);
      applyTerrainRelief(geometry, heights, elevation, 1, true);

      const solidMat = new THREE.MeshPhongMaterial({
        color: new THREE.Color(initialColorsRef.current.color),
        specular: 0x334155,
        shininess: 22,
        flatShading: true,
        side: THREE.DoubleSide,
      });

      const wireMat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(initialColorsRef.current.wireColor),
        wireframe: true,
        transparent: true,
        opacity: 0.62,
      });

      const solidMesh = new THREE.Mesh(geometry, solidMat);
      const wireMesh = new THREE.Mesh(geometry, wireMat);
      wireMesh.position.z = 0.6;

      const created: TerrainSceneData = { solidMesh, wireMesh, heights };
      sceneRef.current = created;
      setSceneData(created);

      return () => {
        sceneRef.current = null;
        geometry.dispose();
        solidMat.dispose();
        wireMat.dispose();
      };
    }, [elevation, height, segmentsX, segmentsY, text, width]);

    useEffect(() => {
      if (!sceneData) {
        return;
      }
      sceneData.solidMesh.material.color.set(color);
      sceneData.wireMesh.material.color.set(wireColor);
    }, [color, sceneData, wireColor]);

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

      const wave = Math.sin(elapsedRef.current * 1.4);
      applyTerrainRelief(current.solidMesh.geometry, current.heights, elevation, wave, isStatic);
    });

    if (!sceneData) {
      return null;
    }

    return (
      <group scale={scale} rotation={[-0.62, 0, 0]}>
        <primitive object={sceneData.solidMesh} />
        <primitive object={sceneData.wireMesh} />
      </group>
    );
  },
);

export default TerrainReliefText;
