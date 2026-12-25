import { useFrame, useThree } from "@react-three/fiber";
import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { buildAccordionGeometry, updateAccordionPositions } from "../geometry/accordion";
import { createLenticularCanvasTexture } from "../geometry/lenticular";
import { computeResponsiveScale } from "../geometry/text";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";

export interface AccordionFoldTextHandle {
  play: () => void;
  pause: () => void;
  reset: () => void;
  setProgress: (progress: number) => void;
}

export interface AccordionFoldTextProps {
  text: string;
  color?: THREE.ColorRepresentation;
  backgroundColor?: THREE.ColorRepresentation;
  fontFamily?: string;
  width?: number;
  height?: number;
  folds?: number;
  foldDepth?: number;
  speed?: number;
  animationProgress?: number;
  autoplay?: boolean;
  respectReducedMotion?: boolean;
}

type AccordionSceneData = {
  mesh: THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>;
  geometry: THREE.BufferGeometry;
  material: THREE.MeshStandardMaterial;
  texture: THREE.CanvasTexture | null;
};

export const AccordionFoldText = forwardRef<AccordionFoldTextHandle, AccordionFoldTextProps>(
  function AccordionFoldText(
    {
      text,
      color = 0xffdb33,
      backgroundColor = 0x111116,
      fontFamily = "'Inter', system-ui, -apple-system, sans-serif",
      width = 360,
      height = 135,
      folds = 8,
      foldDepth = 0.72,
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
    const sceneRef = useRef<AccordionSceneData | null>(null);

    const [sceneData, setSceneData] = useState<AccordionSceneData | null>(null);
    const scale = useMemo(
      () => computeResponsiveScale(size.width, size.height),
      [size.height, size.width],
    );
    const colorKey = useMemo(() => new THREE.Color(color).getHexString(), [color]);
    const bgKey = useMemo(() => new THREE.Color(backgroundColor).getHexString(), [backgroundColor]);

    useEffect(() => {
      isPlayingRef.current = autoplay;
    }, [autoplay]);

    useEffect(() => {
      const geometry = buildAccordionGeometry(width, height, folds);
      const texture = createLenticularCanvasTexture({
        text,
        color: `#${colorKey}`,
        backgroundColor: `#${bgKey}`,
        fontFamily,
      });
      const material = new THREE.MeshStandardMaterial({
        map: texture ?? undefined,
        color: texture ? 0xffffff : new THREE.Color(`#${colorKey}`),
        roughness: 0.42,
        metalness: 0.12,
        side: THREE.DoubleSide,
      });
      const mesh = new THREE.Mesh(geometry, material);
      const created: AccordionSceneData = { mesh, geometry, material, texture };
      sceneRef.current = created;
      setSceneData(created);

      return () => {
        sceneRef.current = null;
        geometry.dispose();
        texture?.dispose();
        material.dispose();
      };
    }, [bgKey, colorKey, folds, fontFamily, height, text, width]);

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

      const amount = isStatic
        ? foldDepth * 0.4
        : (0.1 + 0.9 * (0.5 + 0.5 * Math.sin(elapsedRef.current * 1.1))) *
          Math.max(0.1, Math.min(0.92, foldDepth));
      updateAccordionPositions(current.geometry, amount, width, folds);
      current.mesh.rotation.y = isStatic ? -0.18 : Math.sin(elapsedRef.current * 0.55) * 0.24;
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

export default AccordionFoldText;
