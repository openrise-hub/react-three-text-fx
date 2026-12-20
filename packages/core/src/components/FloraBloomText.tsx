import { useFrame, useLoader, useThree } from "@react-three/fiber";
import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { TextGeometry } from "three/examples/jsm/geometries/TextGeometry.js";
import { FontLoader } from "three/examples/jsm/loaders/FontLoader.js";
import {
  computeFloraBloomPose,
  createPetalGeometry,
  type SurfaceAnchor,
  sampleNormalOrientedAnchors,
} from "../geometry/flora";
import { centerGeometry, computeResponsiveScale, getTextKey } from "../geometry/text";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";

export interface FloraBloomTextHandle {
  play: () => void;
  pause: () => void;
  reset: () => void;
  setProgress: (progress: number) => void;
}

export interface FloraBloomTextProps {
  text: string | string[];
  fontPath: string;
  color?: THREE.ColorRepresentation;
  accentColor?: THREE.ColorRepresentation;
  fontSize?: number;
  depth?: number;
  curveSegments?: number;
  bevelSize?: number;
  bevelThickness?: number;
  petalCount?: number;
  petalSize?: number;
  bloomAmount?: number;
  speed?: number;
  animationProgress?: number;
  autoplay?: boolean;
  respectReducedMotion?: boolean;
}

type FloraSceneData = {
  mesh: THREE.InstancedMesh<THREE.BufferGeometry, THREE.MeshPhongMaterial>;
  anchors: SurfaceAnchor[];
};

const SCRATCH_OBJ = new THREE.Object3D();
const SCRATCH_TARGET = new THREE.Vector3();
const COLOR_A = new THREE.Color();
const COLOR_B = new THREE.Color();
const COLOR_MIX = new THREE.Color();

export const FloraBloomText = forwardRef<FloraBloomTextHandle, FloraBloomTextProps>(
  function FloraBloomText(
    {
      text,
      fontPath,
      color = 0xff6b9d,
      accentColor = 0xffdb33,
      fontSize = 68,
      depth = 14,
      curveSegments = 12,
      bevelSize = 1.4,
      bevelThickness = 1.4,
      petalCount = 520,
      petalSize = 4.2,
      bloomAmount = 0.85,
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
    const sceneRef = useRef<FloraSceneData | null>(null);
    const initialColorsRef = useRef({ color, accentColor });

    const [sceneData, setSceneData] = useState<FloraSceneData | null>(null);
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
      const displayLine = textKey.split("\u0000").join(" ").trim() || "BLOOM";
      const safeCount = Math.max(80, Math.min(1200, Math.floor(petalCount)));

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

      const petalGeo = createPetalGeometry(petalSize);
      const material = new THREE.MeshPhongMaterial({
        color: 0xffffff,
        specular: 0xffe4e6,
        shininess: 32,
        side: THREE.DoubleSide,
      });

      const mesh = new THREE.InstancedMesh(petalGeo, material, Math.max(1, anchors.length));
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

      const created: FloraSceneData = { mesh, anchors };
      sceneRef.current = created;
      setSceneData(created);

      return () => {
        sceneRef.current = null;
        petalGeo.dispose();
        material.dispose();
      };
    }, [
      bevelSize,
      bevelThickness,
      curveSegments,
      depth,
      font,
      fontSize,
      petalCount,
      petalSize,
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
        const pose = computeFloraBloomPose(anchor, activeTime, bloomAmount, isStatic);
        SCRATCH_OBJ.position.set(anchor.px, anchor.py, anchor.pz);
        SCRATCH_TARGET.set(anchor.px + anchor.nx, anchor.py + anchor.ny, anchor.pz + anchor.nz);
        SCRATCH_OBJ.lookAt(SCRATCH_TARGET);
        SCRATCH_OBJ.rotateZ(anchor.seed * Math.PI * 2 + pose.sway);
        SCRATCH_OBJ.scale.setScalar(pose.scale);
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

export default FloraBloomText;
