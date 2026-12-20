import { useFrame, useLoader, useThree } from "@react-three/fiber";
import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { FontLoader } from "three/examples/jsm/loaders/FontLoader.js";
import { computeFlipDotPose, type FlipDotCell, sampleFlipDotGrid } from "../geometry/flipdot";
import { computeResponsiveScale, getTextKey } from "../geometry/text";
import { extractFontPolygons } from "../geometry/voxel";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";

export interface FlipDotTextHandle {
  play: () => void;
  pause: () => void;
  reset: () => void;
  setProgress: (progress: number) => void;
}

export interface FlipDotTextProps {
  text: string | string[];
  fontPath: string;
  color?: THREE.ColorRepresentation;
  backColor?: THREE.ColorRepresentation;
  fontSize?: number;
  curveSegments?: number;
  dotSpacing?: number;
  waveFrequency?: number;
  flipSpeed?: number;
  speed?: number;
  animationProgress?: number;
  autoplay?: boolean;
  respectReducedMotion?: boolean;
}

type FlipDotSceneData = {
  mesh: THREE.InstancedMesh<THREE.CylinderGeometry, THREE.MeshPhongMaterial>;
  cells: FlipDotCell[];
};

const SCRATCH_OBJECT = new THREE.Object3D();
const SCRATCH_LIT_COLOR = new THREE.Color();
const SCRATCH_BACK_COLOR = new THREE.Color();
const SCRATCH_COLOR = new THREE.Color();

export const FlipDotText = forwardRef<FlipDotTextHandle, FlipDotTextProps>(function FlipDotText(
  {
    text,
    fontPath,
    color = 0xffdb33,
    backColor = 0x1e2028,
    fontSize = 72,
    curveSegments = 10,
    dotSpacing = 8,
    waveFrequency = 2.6,
    flipSpeed = 1.2,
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
  const dataRef = useRef<FlipDotSceneData | null>(null);
  const initialColorRef = useRef(color);

  const [sceneData, setSceneData] = useState<FlipDotSceneData | null>(null);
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
    const safeSpacing = Math.max(3, dotSpacing);
    const cells = sampleFlipDotGrid(polygons, {
      dotSpacing: safeSpacing,
      maxDots: 3500,
    });

    const dotRadius = Math.max(1.2, safeSpacing * 0.42);
    const dotThickness = Math.max(1.2, safeSpacing * 0.22);
    const geometry = new THREE.CylinderGeometry(dotRadius, dotRadius, dotThickness, 14);
    geometry.rotateX(Math.PI * 0.5);

    const material = new THREE.MeshPhongMaterial({
      color: 0xffffff,
      specular: 0x555555,
      shininess: 30,
    });

    const mesh = new THREE.InstancedMesh(geometry, material, Math.max(1, cells.length));
    mesh.count = cells.length;
    mesh.frustumCulled = false;

    SCRATCH_LIT_COLOR.set(initialColorRef.current);
    for (let i = 0; i < cells.length; i += 1) {
      const cell = cells[i];
      SCRATCH_OBJECT.position.set(cell.x, cell.y, 0);
      SCRATCH_OBJECT.rotation.set(0, 0, 0);
      SCRATCH_OBJECT.scale.set(1, 1, 1);
      SCRATCH_OBJECT.updateMatrix();
      mesh.setMatrixAt(i, SCRATCH_OBJECT.matrix);
      mesh.setColorAt(i, SCRATCH_LIT_COLOR);
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) {
      mesh.instanceColor.needsUpdate = true;
    }

    const created: FlipDotSceneData = { mesh, cells };
    dataRef.current = created;
    setSceneData(created);

    return () => {
      dataRef.current = null;
      geometry.dispose();
      material.dispose();
    };
  }, [curveSegments, dotSpacing, font, fontSize, textKey]);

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
    const current = dataRef.current;
    if (!current || current.cells.length === 0) {
      return;
    }

    const isStatic = shouldReduceMotion && animationProgress === undefined;
    if (animationProgress !== undefined) {
      elapsedRef.current = THREE.MathUtils.clamp(animationProgress, 0, 1) * Math.PI * 2;
    } else if (!isStatic && isPlayingRef.current) {
      elapsedRef.current += delta * Math.max(0.05, speed);
    }

    SCRATCH_LIT_COLOR.set(color);
    SCRATCH_BACK_COLOR.set(backColor);

    for (let i = 0; i < current.cells.length; i += 1) {
      const cell = current.cells[i];
      const pose = computeFlipDotPose(cell, elapsedRef.current, waveFrequency, flipSpeed, isStatic);
      SCRATCH_OBJECT.position.set(cell.x, cell.y, Math.sin(pose.flipAngle) * 2.5);
      SCRATCH_OBJECT.rotation.set(pose.flipAngle, 0, 0);
      SCRATCH_OBJECT.scale.set(1, 1, 1);
      SCRATCH_OBJECT.updateMatrix();
      current.mesh.setMatrixAt(i, SCRATCH_OBJECT.matrix);

      SCRATCH_COLOR.copy(SCRATCH_BACK_COLOR).lerp(SCRATCH_LIT_COLOR, pose.litFactor);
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
});

export default FlipDotText;
