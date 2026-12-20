import { useFrame, useLoader, useThree } from "@react-three/fiber";
import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { TextGeometry } from "three/examples/jsm/geometries/TextGeometry.js";
import { FontLoader } from "three/examples/jsm/loaders/FontLoader.js";
import { computeCrystalGrowthScale, createCrystalSpireGeometry } from "../geometry/crystal";
import { type SurfaceAnchor, sampleNormalOrientedAnchors } from "../geometry/flora";
import { centerGeometry, computeResponsiveScale, getTextKey } from "../geometry/text";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";

export interface CrystalGeodeTextHandle {
  play: () => void;
  pause: () => void;
  reset: () => void;
  setProgress: (progress: number) => void;
}

export interface CrystalGeodeTextProps {
  text: string | string[];
  fontPath: string;
  color?: THREE.ColorRepresentation;
  accentColor?: THREE.ColorRepresentation;
  fontSize?: number;
  depth?: number;
  curveSegments?: number;
  bevelSize?: number;
  bevelThickness?: number;
  crystalCount?: number;
  crystalHeight?: number;
  speed?: number;
  animationProgress?: number;
  autoplay?: boolean;
  respectReducedMotion?: boolean;
}

type CrystalSceneData = {
  mesh: THREE.InstancedMesh<THREE.BufferGeometry, THREE.MeshPhongMaterial>;
  anchors: SurfaceAnchor[];
};

const SCRATCH_OBJ = new THREE.Object3D();
const SCRATCH_TARGET = new THREE.Vector3();
const COLOR_A = new THREE.Color();
const COLOR_B = new THREE.Color();
const COLOR_MIX = new THREE.Color();

export const CrystalGeodeText = forwardRef<CrystalGeodeTextHandle, CrystalGeodeTextProps>(
  function CrystalGeodeText(
    {
      text,
      fontPath,
      color = 0x8b5cf6,
      accentColor = 0x22d3ee,
      fontSize = 68,
      depth = 16,
      curveSegments = 12,
      bevelSize = 1.4,
      bevelThickness = 1.4,
      crystalCount = 420,
      crystalHeight = 14,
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
    const sceneRef = useRef<CrystalSceneData | null>(null);
    const initialColorsRef = useRef({ color, accentColor });

    const [sceneData, setSceneData] = useState<CrystalSceneData | null>(null);
    const textKey = getTextKey(text);
    const scale = useMemo(
      () => computeResponsiveScale(size.width, size.height),
      [size.height, size.width],
    );

    useEffect(() => {
      isPlayingRef.current = autoplay;
    }, [autoplay]);

    useEffect(() => {
      initialColorsRef.current = { color, accentColor };
    }, [accentColor, color]);

    useEffect(() => {
      const displayLine = textKey.split("\u0000").join(" ").trim() || "GEODE";
      const safeCount = Math.max(80, Math.min(1000, Math.floor(crystalCount)));

      const textGeo = new TextGeometry(displayLine, {
        font,
        size: fontSize,
        depth,
        curveSegments,
        bevelEnabled: true,
        bevelSize,
        bevelThickness,
      });
      centerGeometry(textGeo);
      const anchors = sampleNormalOrientedAnchors(textGeo, safeCount);
      textGeo.dispose();

      const spireGeo = createCrystalSpireGeometry(
        Math.max(2.2, crystalHeight * 0.28),
        crystalHeight,
      );
      const material = new THREE.MeshPhongMaterial({
        color: 0xffffff,
        specular: 0xffffff,
        shininess: 110,
        flatShading: true,
      });

      const mesh = new THREE.InstancedMesh(spireGeo, material, Math.max(1, anchors.length));
      mesh.count = anchors.length;
      mesh.frustumCulled = false;

      COLOR_A.set(initialColorsRef.current.color);
      COLOR_B.set(initialColorsRef.current.accentColor);
      for (let i = 0; i < anchors.length; i += 1) {
        COLOR_MIX.copy(COLOR_A).lerp(COLOR_B, anchors[i].seed);
        mesh.setColorAt(i, COLOR_MIX);
      }
      if (mesh.instanceColor) {
        mesh.instanceColor.needsUpdate = true;
      }

      const created: CrystalSceneData = { mesh, anchors };
      sceneRef.current = created;
      setSceneData(created);

      return () => {
        sceneRef.current = null;
        spireGeo.dispose();
        material.dispose();
      };
    }, [
      bevelSize,
      bevelThickness,
      crystalCount,
      crystalHeight,
      curveSegments,
      depth,
      font,
      fontSize,
      textKey,
    ]);

    useEffect(() => {
      if (!sceneData) {
        return;
      }
      COLOR_A.set(color);
      COLOR_B.set(accentColor);
      for (let i = 0; i < sceneData.anchors.length; i += 1) {
        COLOR_MIX.copy(COLOR_A).lerp(COLOR_B, sceneData.anchors[i].seed);
        sceneData.mesh.setColorAt(i, COLOR_MIX);
      }
      if (sceneData.mesh.instanceColor) {
        sceneData.mesh.instanceColor.needsUpdate = true;
      }
    }, [accentColor, color, sceneData]);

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
      if (!current || current.anchors.length === 0) {
        return;
      }

      const isStatic = shouldReduceMotion && animationProgress === undefined;
      if (animationProgress !== undefined) {
        elapsedRef.current = THREE.MathUtils.clamp(animationProgress, 0, 1) * Math.PI * 2;
      } else if (!isStatic && isPlayingRef.current) {
        elapsedRef.current += delta * Math.max(0.05, speed);
      }

      const activeTime = isStatic ? 0 : elapsedRef.current;
      for (let i = 0; i < current.anchors.length; i += 1) {
        const anchor = current.anchors[i];
        const growth = computeCrystalGrowthScale(anchor.seed, activeTime, isStatic);
        SCRATCH_OBJ.position.set(anchor.px, anchor.py, anchor.pz);
        SCRATCH_TARGET.set(anchor.px + anchor.nx, anchor.py + anchor.ny, anchor.pz + anchor.nz);
        SCRATCH_OBJ.lookAt(SCRATCH_TARGET);
        SCRATCH_OBJ.scale.set(0.85, 0.85, growth);
        SCRATCH_OBJ.updateMatrix();
        current.mesh.setMatrixAt(i, SCRATCH_OBJ.matrix);
      }
      current.mesh.instanceMatrix.needsUpdate = true;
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

export default CrystalGeodeText;
