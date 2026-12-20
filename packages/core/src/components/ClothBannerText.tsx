import { useFrame, useThree } from "@react-three/fiber";
import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import {
  type ClothSimulation,
  createClothBannerTexture,
  createClothSimulation,
  stepClothSimulation,
  syncClothGeometry,
} from "../geometry/cloth";
import { computeResponsiveScale } from "../geometry/text";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";

export interface ClothBannerTextHandle {
  play: () => void;
  pause: () => void;
  gust: () => void;
  reset: () => void;
  setProgress: (progress: number) => void;
}

export interface ClothBannerTextProps {
  text: string;
  color?: THREE.ColorRepresentation;
  backgroundColor?: THREE.ColorRepresentation;
  fontFamily?: string;
  width?: number;
  height?: number;
  segmentsX?: number;
  segmentsY?: number;
  windStrength?: number;
  gravity?: number;
  speed?: number;
  animationProgress?: number;
  autoplay?: boolean;
  respectReducedMotion?: boolean;
}

type ClothSceneData = {
  mesh: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshPhongMaterial>;
  sim: ClothSimulation;
};

export const ClothBannerText = forwardRef<ClothBannerTextHandle, ClothBannerTextProps>(
  function ClothBannerText(
    {
      text,
      color = 0xffdb33,
      backgroundColor = 0x14151c,
      fontFamily = "'Inter', system-ui, -apple-system, sans-serif",
      width = 340,
      height = 170,
      segmentsX = 26,
      segmentsY = 14,
      windStrength = 26,
      gravity = 14,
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
    const gustRef = useRef(0);
    const sceneRef = useRef<ClothSceneData | null>(null);

    const [sceneData, setSceneData] = useState<ClothSceneData | null>(null);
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
      const sim = createClothSimulation({ width, height, segmentsX, segmentsY });
      const geometry = new THREE.PlaneGeometry(width, height, segmentsX, segmentsY);
      const texture = createClothBannerTexture({
        text,
        color: `#${colorKey}`,
        backgroundColor: `#${bgKey}`,
        fontFamily,
      });

      const material = new THREE.MeshPhongMaterial({
        color: 0xffffff,
        map: texture ?? undefined,
        side: THREE.DoubleSide,
        specular: 0x333338,
        shininess: 18,
      });

      const mesh = new THREE.Mesh(geometry, material);
      mesh.frustumCulled = false;

      const created: ClothSceneData = { mesh, sim };
      sceneRef.current = created;
      setSceneData(created);

      return () => {
        sceneRef.current = null;
        geometry.dispose();
        texture?.dispose();
        material.dispose();
      };
    }, [bgKey, colorKey, fontFamily, height, segmentsX, segmentsY, text, width]);

    useImperativeHandle(
      ref,
      () => ({
        play: () => {
          isPlayingRef.current = true;
        },
        pause: () => {
          isPlayingRef.current = false;
        },
        gust: () => {
          gustRef.current = 0.7;
        },
        reset: () => {
          elapsedRef.current = 0;
          gustRef.current = 0;
          const current = sceneRef.current;
          if (!current) {
            return;
          }
          stepClothSimulation(current.sim, 0.016, {
            elapsedTime: 0,
            windStrength: 0,
            gravity: 0,
            reducedMotion: true,
          });
          syncClothGeometry(current.sim, current.mesh.geometry);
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
        const t = THREE.MathUtils.clamp(animationProgress, 0, 1) * Math.PI * 2;
        const pos = current.mesh.geometry.getAttribute("position") as THREE.BufferAttribute;
        for (let i = 0; i < current.sim.posX.length; i += 1) {
          const pinFactor = current.sim.pinned[i] === 1 ? 0 : 1;
          const rx = current.sim.restX[i];
          const ry = current.sim.restY[i];
          const waveZ =
            Math.sin(rx * 0.03 + t) *
            Math.cos(ry * 0.02 - t * 0.6) *
            windStrength *
            1.15 *
            pinFactor;
          pos.setXYZ(i, rx, ry, waveZ);
        }
        pos.needsUpdate = true;
        current.mesh.geometry.computeVertexNormals();
        return;
      }

      if (!isStatic && isPlayingRef.current) {
        elapsedRef.current += delta * Math.max(0.05, speed);
      }

      if (gustRef.current > 0) {
        gustRef.current = Math.max(0, gustRef.current - delta);
      }

      const activeWind = windStrength + (gustRef.current > 0 ? 54 : 0);
      stepClothSimulation(current.sim, delta * Math.max(0.3, speed), {
        elapsedTime: elapsedRef.current,
        windStrength: activeWind,
        gravity,
        reducedMotion: isStatic,
      });
      syncClothGeometry(current.sim, current.mesh.geometry);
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

export default ClothBannerText;
