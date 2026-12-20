import { useFrame, useThree } from "@react-three/fiber";
import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import {
  computeKineticRepeat,
  createKineticManifoldGeometry,
  createKineticTextCanvas,
  type KineticManifoldShape,
} from "../geometry/kinetic";
import { computeResponsiveScale } from "../geometry/text";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";
import { createKineticMaterial } from "../shaders/kinetic";

export interface KineticMarqueeTextHandle {
  play: () => void;
  pause: () => void;
  reset: () => void;
  setProgress: (progress: number) => void;
}

export interface KineticMarqueeTextProps {
  text: string;
  shape?: KineticManifoldShape;
  color?: THREE.ColorRepresentation;
  backgroundColor?: THREE.ColorRepresentation;
  fontFamily?: string;
  radius?: number;
  tube?: number;
  rows?: number;
  scrollSpeed?: number;
  waveAmplitude?: number;
  rotationSpeed?: number;
  speed?: number;
  animationProgress?: number;
  autoplay?: boolean;
  respectReducedMotion?: boolean;
}

type KineticMeshData = {
  mesh: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>;
};

export const KineticMarqueeText = forwardRef<KineticMarqueeTextHandle, KineticMarqueeTextProps>(
  function KineticMarqueeText(
    {
      text,
      shape = "torusKnot",
      color = 0xffdb33,
      backgroundColor = 0x111116,
      fontFamily = "'Inter', system-ui, -apple-system, sans-serif",
      radius = 95,
      tube = 32,
      rows = 4,
      scrollSpeed = 0.45,
      waveAmplitude = 6,
      rotationSpeed = 0.35,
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
    const groupRef = useRef<THREE.Group | null>(null);
    const meshDataRef = useRef<KineticMeshData | null>(null);
    const initialUniformsRef = useRef({ scrollSpeed, waveAmplitude, shape, rows });

    const [meshData, setMeshData] = useState<KineticMeshData | null>(null);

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
      initialUniformsRef.current = { scrollSpeed, waveAmplitude, shape, rows };
    }, [rows, scrollSpeed, shape, waveAmplitude]);

    useEffect(() => {
      const geometry = createKineticManifoldGeometry(shape, radius, tube);
      const initial = initialUniformsRef.current;
      const repeat = computeKineticRepeat(shape, rows);
      const texture = createKineticTextCanvas({
        text,
        color: `#${colorKey}`,
        backgroundColor: `#${bgKey}`,
        fontFamily,
        rows,
      });

      const material = createKineticMaterial({
        texture,
        scrollSpeed: initial.scrollSpeed,
        waveAmplitude: initial.waveAmplitude,
        repeatX: repeat.repeatX,
        repeatY: repeat.repeatY,
      });

      const mesh = new THREE.Mesh(geometry, material);
      mesh.frustumCulled = false;

      const created: KineticMeshData = { mesh };
      meshDataRef.current = created;
      setMeshData(created);

      return () => {
        meshDataRef.current = null;
        geometry.dispose();
        texture?.dispose();
        material.dispose();
      };
    }, [bgKey, colorKey, fontFamily, radius, rows, shape, text, tube]);

    useEffect(() => {
      if (!meshData) {
        return;
      }

      const uniforms = meshData.mesh.material.uniforms;
      const repeat = computeKineticRepeat(shape, rows);
      uniforms.uScrollSpeed.value = scrollSpeed;
      uniforms.uWaveAmplitude.value = waveAmplitude;
      uniforms.uRepeat.value.set(repeat.repeatX, repeat.repeatY);
      uniforms.uReducedMotion.value = shouldReduceMotion ? 1 : 0;
    }, [meshData, rows, scrollSpeed, shape, shouldReduceMotion, waveAmplitude]);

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
      const current = meshDataRef.current;
      if (!current) {
        return;
      }

      const uniforms = current.mesh.material.uniforms;
      if (shouldReduceMotion && animationProgress === undefined) {
        uniforms.uReducedMotion.value = 1;
        uniforms.uTime.value = 0;
        if (groupRef.current) {
          groupRef.current.rotation.set(0.25, -0.3, 0);
        }
        return;
      }

      uniforms.uReducedMotion.value = 0;
      if (animationProgress !== undefined) {
        elapsedRef.current = THREE.MathUtils.clamp(animationProgress, 0, 1) * Math.PI * 2;
      } else if (isPlayingRef.current) {
        elapsedRef.current += delta * Math.max(0.05, speed);
      }

      uniforms.uTime.value = elapsedRef.current;

      if (groupRef.current) {
        const spin = elapsedRef.current * rotationSpeed;
        groupRef.current.rotation.y = spin;
        groupRef.current.rotation.x = Math.sin(spin * 0.65) * 0.32;
      }
    });

    if (!meshData) {
      return null;
    }

    return (
      <group ref={groupRef} scale={scale}>
        <primitive object={meshData.mesh} />
      </group>
    );
  },
);

export default KineticMarqueeText;
