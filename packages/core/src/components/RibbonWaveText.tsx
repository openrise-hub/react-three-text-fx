import { useFrame, useThree } from "@react-three/fiber";
import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { createKineticTextCanvas } from "../geometry/kinetic";
import { computeRibbonBandPoses } from "../geometry/ribbon";
import { computeResponsiveScale } from "../geometry/text";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";
import { createRibbonWaveMaterial } from "../shaders/ribbon";

export interface RibbonWaveTextHandle {
  play: () => void;
  pause: () => void;
  reset: () => void;
  setProgress: (progress: number) => void;
}

export interface RibbonWaveTextProps {
  text: string;
  color?: THREE.ColorRepresentation;
  backgroundColor?: THREE.ColorRepresentation;
  fontFamily?: string;
  bandCount?: number;
  bandWidth?: number;
  bandHeight?: number;
  scrollSpeed?: number;
  waveAmplitude?: number;
  speed?: number;
  animationProgress?: number;
  autoplay?: boolean;
  respectReducedMotion?: boolean;
}

type RibbonSceneData = {
  meshes: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>[];
  geometry: THREE.PlaneGeometry;
  materials: THREE.ShaderMaterial[];
  texture: THREE.CanvasTexture | null;
};

export const RibbonWaveText = forwardRef<RibbonWaveTextHandle, RibbonWaveTextProps>(
  function RibbonWaveText(
    {
      text,
      color = 0xffdb33,
      backgroundColor = 0x111116,
      fontFamily = "'Inter', system-ui, -apple-system, sans-serif",
      bandCount = 5,
      bandWidth = 420,
      bandHeight = 28,
      scrollSpeed = 0.35,
      waveAmplitude = 28,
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
    const sceneRef = useRef<RibbonSceneData | null>(null);
    const initialWaveRef = useRef({ scrollSpeed, waveAmplitude });

    const [sceneData, setSceneData] = useState<RibbonSceneData | null>(null);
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
      initialWaveRef.current = { scrollSpeed, waveAmplitude };
    }, [scrollSpeed, waveAmplitude]);

    useEffect(() => {
      const geometry = new THREE.PlaneGeometry(bandWidth, bandHeight, 64, 2);
      const texture = createKineticTextCanvas({
        text,
        color: `#${colorKey}`,
        backgroundColor: `#${bgKey}`,
        fontFamily,
        rows: 2,
      });

      const poses = computeRibbonBandPoses(
        bandCount,
        bandHeight + 10,
        initialWaveRef.current.scrollSpeed,
      );
      const materials: THREE.ShaderMaterial[] = [];
      const meshes = poses.map((pose) => {
        const material = createRibbonWaveMaterial({
          texture,
          scrollSpeed: pose.scrollSpeed,
          waveAmplitude: initialWaveRef.current.waveAmplitude,
          phaseOffset: pose.phaseOffset,
        });
        materials.push(material);
        const mesh = new THREE.Mesh(geometry, material);
        mesh.position.set(0, pose.y, pose.z);
        return mesh;
      });

      const created: RibbonSceneData = { meshes, geometry, materials, texture };
      sceneRef.current = created;
      setSceneData(created);

      return () => {
        sceneRef.current = null;
        geometry.dispose();
        texture?.dispose();
        for (const m of materials) {
          m.dispose();
        }
      };
    }, [bandCount, bandHeight, bandWidth, bgKey, colorKey, fontFamily, text]);

    useEffect(() => {
      if (!sceneData) {
        return;
      }
      const poses = computeRibbonBandPoses(bandCount, bandHeight + 10, scrollSpeed);
      for (let i = 0; i < sceneData.materials.length; i += 1) {
        const mat = sceneData.materials[i];
        mat.uniforms.uScrollSpeed.value = poses[i]?.scrollSpeed ?? scrollSpeed;
        mat.uniforms.uWaveAmplitude.value = waveAmplitude;
        mat.uniforms.uReducedMotion.value = shouldReduceMotion ? 1 : 0;
      }
    }, [bandCount, bandHeight, sceneData, scrollSpeed, shouldReduceMotion, waveAmplitude]);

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

      for (const mat of current.materials) {
        mat.uniforms.uTime.value = isStatic ? 0 : elapsedRef.current;
        mat.uniforms.uReducedMotion.value = isStatic ? 1 : 0;
      }
    });

    if (!sceneData) {
      return null;
    }

    return (
      <group scale={scale}>
        {sceneData.meshes.map((mesh, index) => (
          <primitive key={`ribbon-${index}`} object={mesh} />
        ))}
      </group>
    );
  },
);

export default RibbonWaveText;
