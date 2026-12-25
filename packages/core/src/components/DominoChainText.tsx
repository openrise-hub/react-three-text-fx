import { useFrame, useLoader, useThree } from "@react-three/fiber";
import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { FontLoader } from "three/examples/jsm/loaders/FontLoader.js";
import { computeDominoPose, type DominoCell, sampleDominoCells } from "../geometry/domino";
import { computeResponsiveScale, getTextKey } from "../geometry/text";
import { extractFontPolygons } from "../geometry/voxel";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";

export interface DominoChainTextHandle {
  play: () => void;
  pause: () => void;
  triggerWave: () => void;
  reset: () => void;
  setProgress: (progress: number) => void;
}

export interface DominoChainTextProps {
  text: string | string[];
  fontPath: string;
  color?: THREE.ColorRepresentation;
  accentColor?: THREE.ColorRepresentation;
  fontSize?: number;
  curveSegments?: number;
  spacing?: number;
  waveSpeed?: number;
  tiltAngle?: number;
  speed?: number;
  animationProgress?: number;
  autoplay?: boolean;
  respectReducedMotion?: boolean;
}

type DominoSceneData = {
  mesh: THREE.InstancedMesh<THREE.BoxGeometry, THREE.MeshStandardMaterial>;
  cells: DominoCell[];
};

const SCRATCH_OBJECT = new THREE.Object3D();
const SCRATCH_BASE = new THREE.Color();
const SCRATCH_ACCENT = new THREE.Color();
const SCRATCH_COLOR = new THREE.Color();

export const DominoChainText = forwardRef<DominoChainTextHandle, DominoChainTextProps>(
  function DominoChainText(
    {
      text,
      fontPath,
      color = 0xf5f5f5,
      accentColor = 0xffdb33,
      fontSize = 72,
      curveSegments = 10,
      spacing = 9,
      waveSpeed = 1.4,
      tiltAngle = 1.15,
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
    const dataRef = useRef<DominoSceneData | null>(null);
    const initialColorRef = useRef(color);

    const [sceneData, setSceneData] = useState<DominoSceneData | null>(null);
    const textKey = getTextKey(text);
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
      const polygons = extractFontPolygons(font, lines, fontSize, curveSegments);
      const safeSpacing = Math.max(4, spacing);
      const cells = sampleDominoCells(polygons, { spacing: safeSpacing, maxDominoes: 2200 });

      const tileWidth = Math.max(1.5, safeSpacing * 0.56);
      const tileHeight = Math.max(4, safeSpacing * 1.15);
      const tileDepth = Math.max(1, safeSpacing * 0.28);
      const geometry = new THREE.BoxGeometry(tileWidth, tileHeight, tileDepth);
      geometry.translate(0, tileHeight * 0.5, 0);

      const material = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        roughness: 0.35,
        metalness: 0.25,
      });

      const mesh = new THREE.InstancedMesh(geometry, material, Math.max(1, cells.length));
      mesh.count = cells.length;
      mesh.frustumCulled = false;

      SCRATCH_BASE.set(initialColorRef.current);
      for (let i = 0; i < cells.length; i += 1) {
        const cell = cells[i];
        SCRATCH_OBJECT.position.set(cell.x, cell.y - tileHeight * 0.5, 0);
        SCRATCH_OBJECT.rotation.set(0, 0, 0);
        SCRATCH_OBJECT.scale.set(1, 1, 1);
        SCRATCH_OBJECT.updateMatrix();
        mesh.setMatrixAt(i, SCRATCH_OBJECT.matrix);
        mesh.setColorAt(i, SCRATCH_BASE);
      }
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) {
        mesh.instanceColor.needsUpdate = true;
      }

      const created: DominoSceneData = { mesh, cells };
      dataRef.current = created;
      setSceneData(created);

      return () => {
        dataRef.current = null;
        geometry.dispose();
        material.dispose();
      };
    }, [curveSegments, font, fontSize, spacing, textKey]);

    useImperativeHandle(
      ref,
      () => ({
        play: () => {
          isPlayingRef.current = true;
        },
        pause: () => {
          isPlayingRef.current = false;
        },
        triggerWave: () => {
          elapsedRef.current = 0;
          isPlayingRef.current = true;
        },
        reset: () => {
          elapsedRef.current = 0;
        },
        setProgress: (progress: number) => {
          elapsedRef.current = THREE.MathUtils.clamp(progress, 0, 1) * 4;
        },
      }),
      [],
    );

    useFrame((_, delta) => {
      const current = dataRef.current;
      if (!current || current.cells.length === 0) {
        return;
      }

      const isStatic = shouldReduceMotion && animationProgress === undefined;
      if (animationProgress !== undefined) {
        elapsedRef.current = THREE.MathUtils.clamp(animationProgress, 0, 1) * 4;
      } else if (!isStatic && isPlayingRef.current) {
        elapsedRef.current += delta * Math.max(0.05, speed);
      }

      SCRATCH_BASE.set(color);
      SCRATCH_ACCENT.set(accentColor);
      const tileHeight = Math.max(4, Math.max(4, spacing) * 1.15);

      for (let i = 0; i < current.cells.length; i += 1) {
        const cell = current.cells[i];
        const pose = computeDominoPose(cell, elapsedRef.current, waveSpeed, tiltAngle, isStatic);
        SCRATCH_OBJECT.position.set(cell.x, cell.y - tileHeight * 0.5, 0);
        SCRATCH_OBJECT.rotation.set(pose.tiltX, 0, 0);
        SCRATCH_OBJECT.scale.set(1, 1, 1);
        SCRATCH_OBJECT.updateMatrix();
        current.mesh.setMatrixAt(i, SCRATCH_OBJECT.matrix);
        SCRATCH_COLOR.copy(SCRATCH_BASE).lerp(SCRATCH_ACCENT, pose.accentMix);
        current.mesh.setColorAt(i, SCRATCH_COLOR);
      }

      current.mesh.instanceMatrix.needsUpdate = true;
      if (current.mesh.instanceColor) {
        current.mesh.instanceColor.needsUpdate = true;
      }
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

export default DominoChainText;
