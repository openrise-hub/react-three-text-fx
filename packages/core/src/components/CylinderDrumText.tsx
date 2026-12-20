import { useFrame, useThree } from "@react-three/fiber";
import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { computeDrumAngle, createDrumAlphabetTexture } from "../geometry/drum";
import { computeResponsiveScale } from "../geometry/text";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";

export interface CylinderDrumTextHandle {
  play: () => void;
  pause: () => void;
  spin: () => void;
  reset: () => void;
  setProgress: (progress: number) => void;
}

export interface CylinderDrumTextProps {
  text: string;
  color?: THREE.ColorRepresentation;
  drumColor?: THREE.ColorRepresentation;
  radius?: number;
  drumWidth?: number;
  drumGap?: number;
  speed?: number;
  animationProgress?: number;
  autoplay?: boolean;
  respectReducedMotion?: boolean;
}

type DrumSceneData = {
  drums: Array<{
    char: string;
    mesh: THREE.Mesh<THREE.CylinderGeometry, THREE.MeshPhongMaterial>;
  }>;
  geometry: THREE.CylinderGeometry;
  material: THREE.MeshPhongMaterial;
  texture: THREE.CanvasTexture | null;
};

export const CylinderDrumText = forwardRef<CylinderDrumTextHandle, CylinderDrumTextProps>(
  function CylinderDrumText(
    {
      text,
      color = 0xffdb33,
      drumColor = 0x16171f,
      radius = 58,
      drumWidth = 34,
      drumGap = 5,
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
    const sceneRef = useRef<DrumSceneData | null>(null);

    const [sceneData, setSceneData] = useState<DrumSceneData | null>(null);
    const scale = useMemo(
      () => computeResponsiveScale(size.width, size.height),
      [size.height, size.width],
    );
    const colorKey = useMemo(() => new THREE.Color(color).getHexString(), [color]);
    const drumKey = useMemo(() => new THREE.Color(drumColor).getHexString(), [drumColor]);

    useEffect(() => {
      isPlayingRef.current = autoplay;
    }, [autoplay]);

    useEffect(() => {
      const chars = Array.from((text.trim() || "TEXT FX").toUpperCase()).slice(0, 12);
      const safeRadius = Math.max(24, radius);
      const geometry = new THREE.CylinderGeometry(safeRadius, safeRadius, drumWidth, 40, 1, false);
      geometry.rotateZ(Math.PI * 0.5);

      const texture = createDrumAlphabetTexture(`#${colorKey}`, `#${drumKey}`);
      const material = new THREE.MeshPhongMaterial({
        color: 0xffffff,
        map: texture ?? undefined,
        specular: 0x666670,
        shininess: 32,
      });

      const totalWidth = chars.length * drumWidth + Math.max(0, chars.length - 1) * drumGap;
      const drums = chars.map((char, i) => {
        const mesh = new THREE.Mesh(geometry, material);
        mesh.position.x = -totalWidth * 0.5 + drumWidth * 0.5 + i * (drumWidth + drumGap);
        return { char, mesh };
      });

      elapsedRef.current = 0;
      const created: DrumSceneData = { drums, geometry, material, texture };
      sceneRef.current = created;
      setSceneData(created);

      return () => {
        sceneRef.current = null;
        geometry.dispose();
        texture?.dispose();
        material.dispose();
      };
    }, [colorKey, drumGap, drumKey, drumWidth, radius, text]);

    useImperativeHandle(
      ref,
      () => ({
        play: () => {
          isPlayingRef.current = true;
        },
        pause: () => {
          isPlayingRef.current = false;
        },
        spin: () => {
          elapsedRef.current = 0;
        },
        reset: () => {
          elapsedRef.current = 0;
        },
        setProgress: (progress: number) => {
          elapsedRef.current = THREE.MathUtils.clamp(progress, 0, 1) * 3.4;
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
      let progress = 1;
      if (animationProgress !== undefined) {
        progress = THREE.MathUtils.clamp(animationProgress, 0, 1);
      } else if (!isStatic) {
        if (isPlayingRef.current) {
          elapsedRef.current += delta * Math.max(0.05, speed);
        }
        const cycle = elapsedRef.current % 5.2;
        progress = Math.min(1, cycle / 2.6);
      }

      const total = current.drums.length;
      for (let i = 0; i < total; i += 1) {
        const item = current.drums[i];
        item.mesh.rotation.x = computeDrumAngle(item.char, i, total, progress, isStatic);
      }
    });

    if (!sceneData) {
      return null;
    }

    return (
      <group scale={scale}>
        {sceneData.drums.map((item, index) => (
          <primitive key={`drum-${index}`} object={item.mesh} />
        ))}
      </group>
    );
  },
);

export default CylinderDrumText;
