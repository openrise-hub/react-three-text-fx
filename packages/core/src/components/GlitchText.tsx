import { useFrame, useLoader, useThree } from "@react-three/fiber";
import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { FontLoader } from "three/examples/jsm/loaders/FontLoader.js";
import { buildCenteredLineGeometries, computeResponsiveScale, getTextKey } from "../geometry/text";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";
import { computeGlitchBurst, createGlitchMaterial, type GlitchUniforms } from "../shaders/glitch";

export interface GlitchTextHandle {
  play: () => void;
  pause: () => void;
  triggerBurst: () => void;
  setProgress: (progress: number) => void;
}

export interface GlitchTextProps {
  text: string | string[];
  fontPath: string;
  color?: THREE.ColorRepresentation;
  specular?: THREE.ColorRepresentation;
  shininess?: number;
  fontSize?: number;
  depth?: number;
  curveSegments?: number;
  bevelSize?: number;
  bevelThickness?: number;
  intensity?: number;
  sliceCount?: number;
  chromaticOffset?: number;
  scanlineDensity?: number;
  interval?: number;
  speed?: number;
  animationProgress?: number;
  autoplay?: boolean;
  respectReducedMotion?: boolean;
}

type GlitchMeshData = {
  mesh: THREE.Mesh<THREE.BufferGeometry, THREE.MeshPhongMaterial>;
};

export const GlitchText = forwardRef<GlitchTextHandle, GlitchTextProps>(function GlitchText(
  {
    text,
    fontPath,
    color = 0xffffff,
    specular = 0xffdb33,
    shininess = 18,
    fontSize = 40,
    depth = 12,
    curveSegments = 16,
    bevelSize = 1.5,
    bevelThickness = 1.5,
    intensity = 0.75,
    sliceCount = 12,
    chromaticOffset = 0.35,
    scanlineDensity = 0.65,
    interval = 2.2,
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
  const manualBurstRef = useRef(0);
  const meshDataRef = useRef<GlitchMeshData[]>([]);
  const initialOptionsRef = useRef({
    color,
    specular,
    shininess,
    intensity,
    sliceCount,
    chromaticOffset,
    scanlineDensity,
  });

  const [meshes, setMeshes] = useState<GlitchMeshData[]>([]);
  const textKey = getTextKey(text);

  useEffect(() => {
    isPlayingRef.current = autoplay;
  }, [autoplay]);

  useEffect(() => {
    initialOptionsRef.current = {
      color,
      specular,
      shininess,
      intensity,
      sliceCount,
      chromaticOffset,
      scanlineDensity,
    };
  }, [chromaticOffset, color, intensity, scanlineDensity, shininess, sliceCount, specular]);

  const scale = useMemo(
    () => computeResponsiveScale(size.width, size.height),
    [size.height, size.width],
  );

  useEffect(() => {
    const lines = textKey.split("\u0000");
    const lineGeometries = buildCenteredLineGeometries(lines, {
      font,
      fontSize,
      depth,
      curveSegments,
      bevelSize,
      bevelThickness,
    });

    const material = createGlitchMaterial(initialOptionsRef.current);
    const created = lineGeometries.map<GlitchMeshData>(({ geometry, yOffset }) => {
      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.y = yOffset;
      mesh.frustumCulled = false;
      return { mesh };
    });

    meshDataRef.current = created;
    setMeshes(created);

    return () => {
      meshDataRef.current = [];
      for (const item of created) {
        item.mesh.geometry.dispose();
      }
      material.dispose();
    };
  }, [bevelSize, bevelThickness, curveSegments, depth, font, fontSize, textKey]);

  useEffect(() => {
    const first = meshes[0];
    if (!first) {
      return;
    }

    const material = first.mesh.material;
    material.color.set(color);
    material.specular.set(specular);
    material.shininess = shininess;

    const uniforms = material.userData.glitchUniforms as GlitchUniforms | undefined;
    if (uniforms) {
      uniforms.uIntensity.value = intensity;
      uniforms.uSliceCount.value = sliceCount;
      uniforms.uChromaticOffset.value = chromaticOffset;
      uniforms.uScanlineDensity.value = scanlineDensity;
    }
  }, [chromaticOffset, color, intensity, meshes, scanlineDensity, shininess, sliceCount, specular]);

  useImperativeHandle(
    ref,
    () => ({
      play: () => {
        isPlayingRef.current = true;
      },
      pause: () => {
        isPlayingRef.current = false;
      },
      triggerBurst: () => {
        manualBurstRef.current = 1;
      },
      setProgress: (progress: number) => {
        const clamped = THREE.MathUtils.clamp(progress, 0, 1);
        elapsedRef.current = clamped * Math.max(0.1, interval);
      },
    }),
    [interval],
  );

  useFrame((_, delta) => {
    const first = meshDataRef.current[0];
    const uniforms = first?.mesh.material.userData.glitchUniforms as GlitchUniforms | undefined;
    if (!uniforms) {
      return;
    }

    if (shouldReduceMotion) {
      manualBurstRef.current = 0;
      uniforms.uTime.value = 0;
      uniforms.uBurst.value = 0;
      return;
    }

    if (animationProgress !== undefined) {
      const clamped = THREE.MathUtils.clamp(animationProgress, 0, 1);
      uniforms.uTime.value = clamped * 4.0;
      uniforms.uBurst.value = clamped * intensity;
      return;
    }

    if (isPlayingRef.current) {
      elapsedRef.current += delta * Math.max(0.05, speed);
    }

    manualBurstRef.current = Math.max(0, manualBurstRef.current - delta * 2.4);
    const autoBurst = computeGlitchBurst(elapsedRef.current, interval, intensity, false);
    uniforms.uTime.value = elapsedRef.current;
    uniforms.uBurst.value = Math.max(autoBurst, manualBurstRef.current * intensity);
  });

  return (
    <group scale={scale}>
      {meshes.map((item, index) => (
        <primitive key={`${textKey}-${index}`} object={item.mesh} />
      ))}
    </group>
  );
});

export default GlitchText;
