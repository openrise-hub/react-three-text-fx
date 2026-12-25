import { useFrame, useLoader, useThree } from "@react-three/fiber";
import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { FontLoader } from "three/examples/jsm/loaders/FontLoader.js";
import {
  computeStitchReveal,
  type EmbroideryStitch,
  sampleEmbroideryStitches,
} from "../geometry/embroidery";
import { computeResponsiveScale, getTextKey } from "../geometry/text";
import { extractFontPolygons } from "../geometry/voxel";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";

export interface EmbroideryTextHandle {
  play: () => void;
  pause: () => void;
  restart: () => void;
  setProgress: (progress: number) => void;
}

export interface EmbroideryTextProps {
  text: string | string[];
  fontPath: string;
  color?: THREE.ColorRepresentation;
  accentColor?: THREE.ColorRepresentation;
  fontSize?: number;
  curveSegments?: number;
  stitchSpacing?: number;
  stitchLength?: number;
  stitchAngle?: number;
  sewDuration?: number;
  speed?: number;
  animationProgress?: number;
  autoplay?: boolean;
  respectReducedMotion?: boolean;
}

type EmbroiderySceneData = {
  mesh: THREE.InstancedMesh<THREE.CapsuleGeometry, THREE.MeshPhysicalMaterial>;
  stitches: EmbroideryStitch[];
};

const SCRATCH_OBJECT = new THREE.Object3D();
const SCRATCH_BASE = new THREE.Color();
const SCRATCH_ACCENT = new THREE.Color();
const SCRATCH_COLOR = new THREE.Color();

export const EmbroideryText = forwardRef<EmbroideryTextHandle, EmbroideryTextProps>(
  function EmbroideryText(
    {
      text,
      fontPath,
      color = 0xf43f5e,
      accentColor = 0xffdb33,
      fontSize = 72,
      curveSegments = 10,
      stitchSpacing = 6,
      stitchLength = 8.5,
      stitchAngle = 0.65,
      sewDuration = 3.6,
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
    const dataRef = useRef<EmbroiderySceneData | null>(null);
    const initialColorsRef = useRef({ color, accentColor });

    const [sceneData, setSceneData] = useState<EmbroiderySceneData | null>(null);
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
      const lines = textKey.split("\u0000");
      const polygons = extractFontPolygons(font, lines, fontSize, curveSegments);
      const safeSpacing = Math.max(3, stitchSpacing);
      const stitches = sampleEmbroideryStitches(polygons, {
        stitchSpacing: safeSpacing,
        stitchAngle,
        maxStitches: 2600,
      });

      const radius = Math.max(0.9, safeSpacing * 0.24);
      const bodyLen = Math.max(1.5, stitchLength - radius * 2);
      const geometry = new THREE.CapsuleGeometry(radius, bodyLen, 4, 8);
      const material = new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        roughness: 0.42,
        metalness: 0.08,
        sheen: 1,
        sheenRoughness: 0.35,
        sheenColor: new THREE.Color(0xffffff),
      });

      const mesh = new THREE.InstancedMesh(geometry, material, Math.max(1, stitches.length));
      mesh.count = stitches.length;
      mesh.frustumCulled = false;

      SCRATCH_BASE.set(initialColorsRef.current.color);
      SCRATCH_ACCENT.set(initialColorsRef.current.accentColor);
      for (let i = 0; i < stitches.length; i += 1) {
        const s = stitches[i];
        SCRATCH_OBJECT.position.set(s.x, s.y, s.z);
        SCRATCH_OBJECT.rotation.set(0, 0, s.angle);
        SCRATCH_OBJECT.scale.set(1, 1, 1);
        SCRATCH_OBJECT.updateMatrix();
        mesh.setMatrixAt(i, SCRATCH_OBJECT.matrix);
        SCRATCH_COLOR.copy(SCRATCH_BASE)
          .lerp(SCRATCH_ACCENT, s.order * 0.35)
          .multiplyScalar(s.shade);
        mesh.setColorAt(i, SCRATCH_COLOR);
      }
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) {
        mesh.instanceColor.needsUpdate = true;
      }

      const created: EmbroiderySceneData = { mesh, stitches };
      dataRef.current = created;
      setSceneData(created);

      return () => {
        dataRef.current = null;
        geometry.dispose();
        material.dispose();
      };
    }, [curveSegments, font, fontSize, stitchAngle, stitchLength, stitchSpacing, textKey]);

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
          isPlayingRef.current = true;
        },
        setProgress: (progress: number) => {
          elapsedRef.current = THREE.MathUtils.clamp(progress, 0, 1) * Math.max(0.5, sewDuration);
        },
      }),
      [sewDuration],
    );

    useFrame((_, delta) => {
      const current = dataRef.current;
      if (!current || current.stitches.length === 0) {
        return;
      }

      const safeDuration = Math.max(0.5, sewDuration);
      const isStatic = shouldReduceMotion && animationProgress === undefined;
      let progress = 1;
      if (animationProgress !== undefined) {
        progress = THREE.MathUtils.clamp(animationProgress, 0, 1);
      } else if (!isStatic) {
        if (isPlayingRef.current) {
          elapsedRef.current += delta * Math.max(0.05, speed);
        }
        const cycle = (elapsedRef.current % (safeDuration * 1.65)) / safeDuration;
        progress = Math.min(1, cycle);
      }

      SCRATCH_BASE.set(color);
      SCRATCH_ACCENT.set(accentColor);
      for (let i = 0; i < current.stitches.length; i += 1) {
        const s = current.stitches[i];
        const reveal = isStatic ? 1 : computeStitchReveal(s.order, progress);
        SCRATCH_OBJECT.position.set(s.x, s.y, s.z + (1 - reveal) * 8);
        SCRATCH_OBJECT.rotation.set(0, 0, s.angle);
        SCRATCH_OBJECT.scale.set(reveal, Math.max(0.001, reveal), reveal);
        SCRATCH_OBJECT.updateMatrix();
        current.mesh.setMatrixAt(i, SCRATCH_OBJECT.matrix);
        SCRATCH_COLOR.copy(SCRATCH_BASE)
          .lerp(SCRATCH_ACCENT, s.order * 0.45)
          .multiplyScalar(s.shade);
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

export default EmbroideryText;
