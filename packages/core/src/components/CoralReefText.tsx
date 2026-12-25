import { useFrame, useLoader, useThree } from "@react-three/fiber";
import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { FontLoader } from "three/examples/jsm/loaders/FontLoader.js";
import {
  type CoralBranch,
  type CoralPolyp,
  computeCoralSwayOffset,
  generateCoralBranches,
} from "../geometry/coral";
import { buildCenteredLineGeometries, computeResponsiveScale, getTextKey } from "../geometry/text";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";

export interface CoralReefTextHandle {
  play: () => void;
  pause: () => void;
  reset: () => void;
  setProgress: (progress: number) => void;
}

export interface CoralReefTextProps {
  text: string | string[];
  fontPath: string;
  color?: THREE.ColorRepresentation;
  coralColor?: THREE.ColorRepresentation;
  polypColor?: THREE.ColorRepresentation;
  fontSize?: number;
  depth?: number;
  curveSegments?: number;
  branchCount?: number;
  branchLength?: number;
  swayAmount?: number;
  speed?: number;
  animationProgress?: number;
  autoplay?: boolean;
  respectReducedMotion?: boolean;
}

type CoralSceneData = {
  baseLines: Array<{ geometry: THREE.BufferGeometry; yOffset: number }>;
  baseMaterial: THREE.MeshStandardMaterial;
  branchMesh: THREE.InstancedMesh<THREE.CylinderGeometry, THREE.MeshStandardMaterial>;
  polypMesh: THREE.InstancedMesh<THREE.SphereGeometry, THREE.MeshStandardMaterial>;
  branches: CoralBranch[];
  polyps: CoralPolyp[];
};

const UP_AXIS = new THREE.Vector3(0, 1, 0);
const SCRATCH_START = new THREE.Vector3();
const SCRATCH_END = new THREE.Vector3();
const SCRATCH_DIR = new THREE.Vector3();
const SCRATCH_QUAT = new THREE.Quaternion();
const SCRATCH_OBJECT = new THREE.Object3D();

export const CoralReefText = forwardRef<CoralReefTextHandle, CoralReefTextProps>(
  function CoralReefText(
    {
      text,
      fontPath,
      color = 0x164e63,
      coralColor = 0xf97316,
      polypColor = 0x22d3ee,
      fontSize = 72,
      depth = 16,
      curveSegments = 8,
      branchCount = 90,
      branchLength = 14,
      swayAmount = 0.12,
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
    const dataRef = useRef<CoralSceneData | null>(null);
    const initialColorsRef = useRef({ color, coralColor, polypColor });

    const [sceneData, setSceneData] = useState<CoralSceneData | null>(null);
    const textKey = getTextKey(text);
    const scale = useMemo(
      () => computeResponsiveScale(size.width, size.height),
      [size.height, size.width],
    );

    useEffect(() => {
      isPlayingRef.current = autoplay;
    }, [autoplay]);

    useEffect(() => {
      initialColorsRef.current = { color, coralColor, polypColor };
    }, [color, coralColor, polypColor]);

    useEffect(() => {
      const current = dataRef.current;
      if (!current) {
        return;
      }
      current.baseMaterial.color.set(color);
      current.branchMesh.material.color.set(coralColor);
      current.polypMesh.material.color.set(polypColor);
      current.polypMesh.material.emissive.set(polypColor);
    }, [color, coralColor, polypColor]);

    useEffect(() => {
      const lines = textKey.split("\u0000");
      const baseLines = buildCenteredLineGeometries(lines, {
        font,
        fontSize,
        depth,
        curveSegments,
        bevelThickness: Math.max(0.8, depth * 0.08),
        bevelSize: Math.max(0.5, fontSize * 0.012),
      });

      const baseMaterial = new THREE.MeshStandardMaterial({
        color: initialColorsRef.current.color,
        roughness: 0.82,
        metalness: 0.05,
      });

      const perLineBudget = Math.max(8, Math.round(branchCount / Math.max(1, baseLines.length)));
      const allBranches: CoralBranch[] = [];
      const allPolyps: CoralPolyp[] = [];
      for (const lineItem of baseLines) {
        const built = generateCoralBranches(lineItem.geometry, {
          branchCount: perLineBudget,
          maxDepth: 2,
          branchLength,
        });
        for (const b of built.branches) {
          allBranches.push({
            ...b,
            startY: b.startY + lineItem.yOffset,
            endY: b.endY + lineItem.yOffset,
          });
        }
        for (const p of built.polyps) {
          allPolyps.push({
            ...p,
            y: p.y + lineItem.yOffset,
          });
        }
      }

      const branchGeometry = new THREE.CylinderGeometry(0.55, 1, 1, 6);
      const branchMaterial = new THREE.MeshStandardMaterial({
        color: initialColorsRef.current.coralColor,
        roughness: 0.72,
        metalness: 0.08,
      });
      const branchMesh = new THREE.InstancedMesh(
        branchGeometry,
        branchMaterial,
        Math.max(1, allBranches.length),
      );
      branchMesh.count = allBranches.length;
      branchMesh.frustumCulled = false;

      const polypGeometry = new THREE.SphereGeometry(1, 8, 6);
      const polypMaterial = new THREE.MeshStandardMaterial({
        color: initialColorsRef.current.polypColor,
        emissive: initialColorsRef.current.polypColor,
        emissiveIntensity: 0.85,
        roughness: 0.3,
        metalness: 0.05,
      });
      const polypMesh = new THREE.InstancedMesh(
        polypGeometry,
        polypMaterial,
        Math.max(1, allPolyps.length),
      );
      polypMesh.count = allPolyps.length;
      polypMesh.frustumCulled = false;

      const created: CoralSceneData = {
        baseLines,
        baseMaterial,
        branchMesh,
        polypMesh,
        branches: allBranches,
        polyps: allPolyps,
      };
      dataRef.current = created;
      setSceneData(created);

      return () => {
        dataRef.current = null;
        for (const item of baseLines) {
          item.geometry.dispose();
        }
        baseMaterial.dispose();
        branchGeometry.dispose();
        branchMaterial.dispose();
        polypGeometry.dispose();
        polypMaterial.dispose();
      };
    }, [branchCount, branchLength, curveSegments, depth, font, fontSize, textKey]);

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
      if (!current) {
        return;
      }

      const isStatic = shouldReduceMotion && animationProgress === undefined;
      let elapsed = 0;
      if (animationProgress !== undefined) {
        elapsed = THREE.MathUtils.clamp(animationProgress, 0, 1) * Math.PI * 2;
      } else if (!isStatic) {
        if (isPlayingRef.current) {
          elapsedRef.current += delta * Math.max(0.05, speed);
        }
        elapsed = elapsedRef.current;
      }

      const { branches, polyps, branchMesh, polypMesh } = current;
      for (let i = 0; i < branches.length; i += 1) {
        const b = branches[i];
        const swayStart = isStatic
          ? 0
          : computeCoralSwayOffset(elapsed, b.phase, swayAmount * 3.5, b.depth - 1);
        const swayEnd = isStatic
          ? 0
          : computeCoralSwayOffset(elapsed, b.phase, swayAmount * 3.5, b.depth);
        SCRATCH_START.set(b.startX + swayStart, b.startY, b.startZ);
        SCRATCH_END.set(b.endX + swayEnd, b.endY, b.endZ);
        SCRATCH_DIR.subVectors(SCRATCH_END, SCRATCH_START);
        const len = Math.max(0.001, SCRATCH_DIR.length());
        SCRATCH_DIR.divideScalar(len);
        SCRATCH_QUAT.setFromUnitVectors(UP_AXIS, SCRATCH_DIR);
        SCRATCH_OBJECT.position.addVectors(SCRATCH_START, SCRATCH_END).multiplyScalar(0.5);
        SCRATCH_OBJECT.quaternion.copy(SCRATCH_QUAT);
        SCRATCH_OBJECT.scale.set(b.radius, len, b.radius);
        SCRATCH_OBJECT.updateMatrix();
        branchMesh.setMatrixAt(i, SCRATCH_OBJECT.matrix);
      }
      branchMesh.instanceMatrix.needsUpdate = true;

      for (let i = 0; i < polyps.length; i += 1) {
        const p = polyps[i];
        const sway = isStatic ? 0 : computeCoralSwayOffset(elapsed, p.phase, swayAmount * 3.5, 2);
        const pulse = isStatic ? 1 : 0.85 + Math.sin(elapsed * 2.4 + p.phase) * 0.25;
        SCRATCH_OBJECT.position.set(p.x + sway, p.y, p.z);
        SCRATCH_OBJECT.quaternion.identity();
        SCRATCH_OBJECT.scale.setScalar(p.radius * pulse);
        SCRATCH_OBJECT.updateMatrix();
        polypMesh.setMatrixAt(i, SCRATCH_OBJECT.matrix);
      }
      polypMesh.instanceMatrix.needsUpdate = true;
    });

    if (!sceneData) {
      return null;
    }

    return (
      <group scale={scale}>
        {sceneData.baseLines.map((lineItem) => (
          <mesh
            key={lineItem.geometry.uuid}
            geometry={lineItem.geometry}
            material={sceneData.baseMaterial}
            position={[0, lineItem.yOffset, 0]}
          />
        ))}
        <primitive object={sceneData.branchMesh} />
        <primitive object={sceneData.polypMesh} />
      </group>
    );
  },
);

export default CoralReefText;
