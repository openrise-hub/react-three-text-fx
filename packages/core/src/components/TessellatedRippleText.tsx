import { useFrame, useLoader, useThree } from "@react-three/fiber";
import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { FontLoader } from "three/examples/jsm/loaders/FontLoader.js";
import { prepareRippleGeometry } from "../geometry/ripple";
import { buildCenteredLineGeometries, computeResponsiveScale, getTextKey } from "../geometry/text";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";
import { createRippleMaterial, type RippleUniforms } from "../shaders/ripple";

export interface TessellatedRippleTextHandle {
  play: () => void;
  pause: () => void;
  reset: () => void;
  setProgress: (progress: number) => void;
}

export interface TessellatedRippleTextProps {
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
  maxEdgeLength?: number;
  amplitude?: number;
  frequency?: number;
  explode?: number;
  speed?: number;
  animationProgress?: number;
  autoplay?: boolean;
  respectReducedMotion?: boolean;
}

type RippleMeshData = {
  mesh: THREE.Mesh<THREE.BufferGeometry, THREE.MeshPhongMaterial>;
};

export const TessellatedRippleText = forwardRef<
  TessellatedRippleTextHandle,
  TessellatedRippleTextProps
>(function TessellatedRippleText(
  {
    text,
    fontPath,
    color = 0x22d3ee,
    specular = 0xffffff,
    shininess = 28,
    fontSize = 40,
    depth = 12,
    curveSegments = 16,
    bevelSize = 1.5,
    bevelThickness = 1.5,
    maxEdgeLength = 14,
    amplitude = 6,
    frequency = 0.05,
    explode = 0.15,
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
  const meshDataRef = useRef<RippleMeshData[]>([]);
  const initialOptionsRef = useRef({
    color,
    specular,
    shininess,
    amplitude,
    frequency,
    explode,
  });

  const [meshes, setMeshes] = useState<RippleMeshData[]>([]);
  const textKey = getTextKey(text);

  useEffect(() => {
    isPlayingRef.current = autoplay;
  }, [autoplay]);

  useEffect(() => {
    initialOptionsRef.current = {
      color,
      specular,
      shininess,
      amplitude,
      frequency,
      explode,
    };
  }, [amplitude, color, explode, frequency, shininess, specular]);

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

    const material = createRippleMaterial(initialOptionsRef.current);
    const created = lineGeometries.map<RippleMeshData>(({ geometry, yOffset }) => {
      const rippleGeometry = prepareRippleGeometry(geometry, { maxEdgeLength });
      const mesh = new THREE.Mesh(rippleGeometry, material);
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
  }, [bevelSize, bevelThickness, curveSegments, depth, font, fontSize, maxEdgeLength, textKey]);

  useEffect(() => {
    const first = meshes[0];
    if (!first) {
      return;
    }

    const material = first.mesh.material;
    material.color.set(color);
    material.specular.set(specular);
    material.shininess = shininess;

    const uniforms = material.userData.rippleUniforms as RippleUniforms | undefined;
    if (uniforms) {
      uniforms.uAmplitude.value = amplitude;
      uniforms.uFrequency.value = frequency;
      uniforms.uExplode.value = explode;
      uniforms.uReducedMotion.value = shouldReduceMotion ? 1 : 0;
    }
  }, [amplitude, color, explode, frequency, meshes, shininess, shouldReduceMotion, specular]);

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
    const first = meshDataRef.current[0];
    const uniforms = first?.mesh.material.userData.rippleUniforms as RippleUniforms | undefined;
    if (!uniforms) {
      return;
    }

    if (shouldReduceMotion) {
      uniforms.uReducedMotion.value = 1;
      uniforms.uTime.value = 0;
      return;
    }

    uniforms.uReducedMotion.value = 0;

    if (animationProgress !== undefined) {
      uniforms.uTime.value = THREE.MathUtils.clamp(animationProgress, 0, 1) * Math.PI * 2;
      return;
    }

    if (isPlayingRef.current) {
      elapsedRef.current += delta * Math.max(0.05, speed);
    }

    uniforms.uTime.value = elapsedRef.current;
  });

  return (
    <group scale={scale}>
      {meshes.map((item, index) => (
        <primitive key={`${textKey}-${index}`} object={item.mesh} />
      ))}
    </group>
  );
});

export default TessellatedRippleText;
