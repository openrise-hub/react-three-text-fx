import { useFrame, useThree } from "@react-three/fiber";
import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { createKineticTextCanvas } from "../geometry/kinetic";
import { createMobiusGeometry } from "../geometry/mobius";
import { computeResponsiveScale } from "../geometry/text";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";
import { createKineticMaterial } from "../shaders/kinetic";

export interface MobiusStripTextHandle {
  play: () => void;
  pause: () => void;
  reset: () => void;
  setProgress: (progress: number) => void;
}

export interface MobiusStripTextProps {
  text: string;
  color?: THREE.ColorRepresentation;
  backgroundColor?: THREE.ColorRepresentation;
  fontFamily?: string;
  radius?: number;
  stripWidth?: number;
  scrollSpeed?: number;
  waveAmplitude?: number;
  rotationSpeed?: number;
  speed?: number;
  animationProgress?: number;
  autoplay?: boolean;
  respectReducedMotion?: boolean;
}

type MobiusSceneData = {
  mesh: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>;
};

export const MobiusStripText = forwardRef<MobiusStripTextHandle, MobiusStripTextProps>(
  function MobiusStripText(
    {
      text,
      color = 0xffdb33,
      backgroundColor = 0x111116,
      fontFamily = "'Inter', system-ui, -apple-system, sans-serif",
      radius = 105,
      stripWidth = 44,
      scrollSpeed = 0.4,
      waveAmplitude = 3.5,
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
    const sceneRef = useRef<MobiusSceneData | null>(null);
    const initialUniformsRef = useRef({ scrollSpeed, waveAmplitude });

    const [sceneData, setSceneData] = useState<MobiusSceneData | null>(null);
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
      initialUniformsRef.current = { scrollSpeed, waveAmplitude };
    }, [scrollSpeed, waveAmplitude]);

    useEffect(() => {
      const geometry = createMobiusGeometry(radius, stripWidth, 128, 20);
      const texture = createKineticTextCanvas({
        text,
        color: `#${colorKey}`,
        backgroundColor: `#${bgKey}`,
        fontFamily,
        rows: 2,
      });

      const initial = initialUniformsRef.current;
      const material = createKineticMaterial({
        texture,
        scrollSpeed: initial.scrollSpeed,
        waveAmplitude: initial.waveAmplitude,
        repeatX: 4,
        repeatY: 1,
      });

      const mesh = new THREE.Mesh(geometry, material);
      mesh.frustumCulled = false;

      const created: MobiusSceneData = { mesh };
      sceneRef.current = created;
      setSceneData(created);

      return () => {
        sceneRef.current = null;
        geometry.dispose();
        texture?.dispose();
        material.dispose();
      };
    }, [bgKey, colorKey, fontFamily, radius, stripWidth, text]);

    useEffect(() => {
      if (!sceneData) {
        return;
      }
      const u = sceneData.mesh.material.uniforms;
      u.uScrollSpeed.value = scrollSpeed;
      u.uWaveAmplitude.value = waveAmplitude;
      u.uReducedMotion.value = shouldReduceMotion ? 1 : 0;
    }, [sceneData, scrollSpeed, shouldReduceMotion, waveAmplitude]);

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

      current.mesh.material.uniforms.uTime.value = isStatic ? 0 : elapsedRef.current;
      current.mesh.material.uniforms.uReducedMotion.value = isStatic ? 1 : 0;

      if (groupRef.current) {
        const spin = isStatic ? 0.35 : elapsedRef.current * rotationSpeed;
        groupRef.current.rotation.y = spin;
        groupRef.current.rotation.x = isStatic ? 0.42 : 0.42 + Math.sin(spin * 0.65) * 0.28;
      }
    });

    if (!sceneData) {
      return null;
    }

    return (
      <group ref={groupRef} scale={scale}>
        <primitive object={sceneData.mesh} />
      </group>
    );
  },
);

export default MobiusStripText;
