import { useFrame, useThree } from "@react-three/fiber";
import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { createKineticTextCanvas } from "../geometry/kinetic";
import { computeResponsiveScale } from "../geometry/text";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";
import { createSlitScanMaterial } from "../shaders/slitscan";

export interface SlitScanTextHandle {
  play: () => void;
  pause: () => void;
  reset: () => void;
  setProgress: (progress: number) => void;
}

export interface SlitScanTextProps {
  text: string;
  color?: THREE.ColorRepresentation;
  backgroundColor?: THREE.ColorRepresentation;
  fontFamily?: string;
  width?: number;
  height?: number;
  slitDelay?: number;
  smearStrength?: number;
  chromaticSplit?: number;
  waveAmplitude?: number;
  speed?: number;
  animationProgress?: number;
  autoplay?: boolean;
  respectReducedMotion?: boolean;
}

type SlitScanSceneData = {
  mesh: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>;
  geometry: THREE.PlaneGeometry;
  material: THREE.ShaderMaterial;
  texture: THREE.CanvasTexture | null;
};

export const SlitScanText = forwardRef<SlitScanTextHandle, SlitScanTextProps>(function SlitScanText(
  {
    text,
    color = 0xffdb33,
    backgroundColor = 0x111116,
    fontFamily = "'Inter', system-ui, -apple-system, sans-serif",
    width = 360,
    height = 170,
    slitDelay = 1.6,
    smearStrength = 0.18,
    chromaticSplit = 0.28,
    waveAmplitude = 14,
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
  const sceneRef = useRef<SlitScanSceneData | null>(null);
  const initialRef = useRef({ slitDelay, smearStrength, chromaticSplit, waveAmplitude });

  const [sceneData, setSceneData] = useState<SlitScanSceneData | null>(null);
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
    initialRef.current = { slitDelay, smearStrength, chromaticSplit, waveAmplitude };
  }, [chromaticSplit, slitDelay, smearStrength, waveAmplitude]);

  useEffect(() => {
    const geometry = new THREE.PlaneGeometry(width, height, 64, 48);
    const texture = createKineticTextCanvas({
      text,
      color: `#${colorKey}`,
      backgroundColor: `#${bgKey}`,
      fontFamily,
      rows: 4,
    });
    const material = createSlitScanMaterial({
      texture,
      color: `#${colorKey}`,
      slitDelay: initialRef.current.slitDelay,
      smearStrength: initialRef.current.smearStrength,
      chromaticSplit: initialRef.current.chromaticSplit,
      waveAmplitude: initialRef.current.waveAmplitude,
    });
    const mesh = new THREE.Mesh(geometry, material);
    const created: SlitScanSceneData = { mesh, geometry, material, texture };
    sceneRef.current = created;
    setSceneData(created);

    return () => {
      sceneRef.current = null;
      geometry.dispose();
      texture?.dispose();
      material.dispose();
    };
  }, [bgKey, colorKey, fontFamily, height, text, width]);

  useEffect(() => {
    if (!sceneData) {
      return;
    }
    const u = sceneData.material.uniforms;
    u.uSlitDelay.value = slitDelay;
    u.uSmearStrength.value = smearStrength;
    u.uChromaticSplit.value = chromaticSplit;
    u.uWaveAmplitude.value = waveAmplitude;
    u.uReducedMotion.value = shouldReduceMotion ? 1 : 0;
  }, [chromaticSplit, sceneData, shouldReduceMotion, slitDelay, smearStrength, waveAmplitude]);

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

    current.material.uniforms.uTime.value = isStatic ? 0 : elapsedRef.current;
    current.material.uniforms.uReducedMotion.value = isStatic ? 1 : 0;
  });

  if (!sceneData) {
    return null;
  }

  return (
    <group scale={scale}>
      <primitive object={sceneData.mesh} />
    </group>
  );
});

export default SlitScanText;
