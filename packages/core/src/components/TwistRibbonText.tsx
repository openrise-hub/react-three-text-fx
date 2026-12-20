import { useFrame, useLoader, useThree } from "@react-three/fiber";
import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { FontLoader } from "three/examples/jsm/loaders/FontLoader.js";
import { buildCenteredLineGeometries, computeResponsiveScale, getTextKey } from "../geometry/text";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";
import { createTwistMaterial, type TwistUniforms } from "../shaders/twist";

export interface TwistRibbonTextHandle {
  play: () => void;
  pause: () => void;
  reset: () => void;
  setProgress: (progress: number) => void;
}

export interface TwistRibbonTextProps {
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
  twist?: number;
  waveAmplitude?: number;
  waveFrequency?: number;
  speed?: number;
  animationProgress?: number;
  autoplay?: boolean;
  respectReducedMotion?: boolean;
}

type TwistMeshData = {
  mesh: THREE.Mesh<THREE.BufferGeometry, THREE.MeshPhongMaterial>;
};

export const TwistRibbonText = forwardRef<TwistRibbonTextHandle, TwistRibbonTextProps>(
  function TwistRibbonText(
    {
      text,
      fontPath,
      color = 0xa3e635,
      specular = 0xffffff,
      shininess = 32,
      fontSize = 48,
      depth = 12,
      curveSegments = 18,
      bevelSize = 1.5,
      bevelThickness = 1.5,
      twist = 0.008,
      waveAmplitude = 10,
      waveFrequency = 0.02,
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
    const meshDataRef = useRef<TwistMeshData[]>([]);
    const initialOptionsRef = useRef({
      color,
      specular,
      shininess,
      twist,
      waveAmplitude,
      waveFrequency,
    });

    const [meshes, setMeshes] = useState<TwistMeshData[]>([]);
    const textKey = getTextKey(text);

    useEffect(() => {
      isPlayingRef.current = autoplay;
    }, [autoplay]);

    useEffect(() => {
      initialOptionsRef.current = {
        color,
        specular,
        shininess,
        twist,
        waveAmplitude,
        waveFrequency,
      };
    }, [color, shininess, specular, twist, waveAmplitude, waveFrequency]);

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

      const material = createTwistMaterial(initialOptionsRef.current);
      const created = lineGeometries.map<TwistMeshData>(({ geometry, yOffset }) => {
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

      const uniforms = material.userData.twistUniforms as TwistUniforms | undefined;
      if (uniforms) {
        uniforms.uTwist.value = twist;
        uniforms.uWaveAmplitude.value = waveAmplitude;
        uniforms.uWaveFrequency.value = waveFrequency;
        uniforms.uReducedMotion.value = shouldReduceMotion ? 1 : 0;
      }
    }, [
      color,
      meshes,
      shininess,
      shouldReduceMotion,
      specular,
      twist,
      waveAmplitude,
      waveFrequency,
    ]);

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
      const uniforms = first?.mesh.material.userData.twistUniforms as TwistUniforms | undefined;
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
  },
);

export default TwistRibbonText;
