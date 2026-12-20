import { useFrame, useLoader, useThree } from "@react-three/fiber";
import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { FontLoader } from "three/examples/jsm/loaders/FontLoader.js";
import { computeHalftoneRadius, type HalftoneDot, sampleHalftoneGrid } from "../geometry/halftone";
import { computeResponsiveScale, getTextKey } from "../geometry/text";
import { extractFontPolygons } from "../geometry/voxel";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";

export interface HalftoneDotTextHandle {
  play: () => void;
  pause: () => void;
  reset: () => void;
  setProgress: (progress: number) => void;
}

export interface HalftoneDotTextProps {
  text: string | string[];
  fontPath: string;
  color?: THREE.ColorRepresentation;
  fontSize?: number;
  curveSegments?: number;
  dotSpacing?: number;
  waveFrequency?: number;
  speed?: number;
  animationProgress?: number;
  autoplay?: boolean;
  respectReducedMotion?: boolean;
}

type HalftoneSceneData = {
  mesh: THREE.InstancedMesh<THREE.CircleGeometry, THREE.MeshBasicMaterial>;
  dots: HalftoneDot[];
};

const SCRATCH_OBJ = new THREE.Object3D();

export const HalftoneDotText = forwardRef<HalftoneDotTextHandle, HalftoneDotTextProps>(
  function HalftoneDotText(
    {
      text,
      fontPath,
      color = 0xffdb33,
      fontSize = 72,
      curveSegments = 10,
      dotSpacing = 8,
      waveFrequency = 3.2,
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
    const sceneRef = useRef<HalftoneSceneData | null>(null);
    const initialColorRef = useRef(color);

    const [sceneData, setSceneData] = useState<HalftoneSceneData | null>(null);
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
      const safeSpacing = Math.max(4, dotSpacing);
      const dots = sampleHalftoneGrid(polygons, {
        dotSpacing: safeSpacing,
        maxDots: 3000,
      });

      const geometry = new THREE.CircleGeometry(safeSpacing * 0.48, 16);
      const material = new THREE.MeshBasicMaterial({
        color: new THREE.Color(initialColorRef.current),
        side: THREE.DoubleSide,
      });

      const mesh = new THREE.InstancedMesh(geometry, material, Math.max(1, dots.length));
      mesh.count = dots.length;
      mesh.frustumCulled = false;

      const created: HalftoneSceneData = { mesh, dots };
      sceneRef.current = created;
      setSceneData(created);

      return () => {
        sceneRef.current = null;
        geometry.dispose();
        material.dispose();
      };
    }, [curveSegments, dotSpacing, font, fontSize, textKey]);

    useEffect(() => {
      if (!sceneData) {
        return;
      }
      sceneData.mesh.material.color.set(color);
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
      if (!current || current.dots.length === 0) {
        return;
      }

      const isStatic = shouldReduceMotion && animationProgress === undefined;
      if (animationProgress !== undefined) {
        elapsedRef.current = THREE.MathUtils.clamp(animationProgress, 0, 1) * Math.PI * 2;
      } else if (!isStatic && isPlayingRef.current) {
        elapsedRef.current += delta * Math.max(0.05, speed);
      }

      const activeTime = isStatic ? 0 : elapsedRef.current;
      for (let i = 0; i < current.dots.length; i += 1) {
        const dot = current.dots[i];
        const r = computeHalftoneRadius(dot, activeTime, waveFrequency, isStatic);
        SCRATCH_OBJ.position.set(dot.x, dot.y, 0);
        SCRATCH_OBJ.rotation.set(0, 0, 0);
        SCRATCH_OBJ.scale.setScalar(r);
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

export default HalftoneDotText;
