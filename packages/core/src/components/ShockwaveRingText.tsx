import { useFrame, useLoader, useThree } from "@react-three/fiber";
import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { FontLoader } from "three/examples/jsm/loaders/FontLoader.js";
import { tessellateGeometry } from "../geometry/tessellate";
import { buildCenteredLineGeometries, computeResponsiveScale, getTextKey } from "../geometry/text";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";
import { createShockwaveMaterial, type ShockwaveUniforms } from "../shaders/shockwave";

export interface ShockwaveRingTextHandle {
  play: () => void;
  pause: () => void;
  pulse: () => void;
  reset: () => void;
  setProgress: (progress: number) => void;
}

export interface ShockwaveRingTextProps {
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
  ringWidth?: number;
  strength?: number;
  speed?: number;
  animationProgress?: number;
  autoplay?: boolean;
  respectReducedMotion?: boolean;
}

type ShockwaveMeshData = {
  mesh: THREE.Mesh<THREE.BufferGeometry, THREE.MeshPhongMaterial>;
};

export const ShockwaveRingText = forwardRef<ShockwaveRingTextHandle, ShockwaveRingTextProps>(
  function ShockwaveRingText(
    {
      text,
      fontPath,
      color = 0x22d3ee,
      specular = 0xffffff,
      shininess = 70,
      fontSize = 68,
      depth = 16,
      curveSegments = 14,
      bevelSize = 1.6,
      bevelThickness = 1.6,
      maxEdgeLength = 14,
      ringWidth = 36,
      strength = 28,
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
    const meshDataRef = useRef<ShockwaveMeshData[]>([]);
    const initialOptionsRef = useRef({ color, specular, shininess, ringWidth, strength });

    const [meshes, setMeshes] = useState<ShockwaveMeshData[]>([]);
    const textKey = getTextKey(text);
    const scale = useMemo(
      () => computeResponsiveScale(size.width, size.height),
      [size.height, size.width],
    );

    useEffect(() => {
      isPlayingRef.current = autoplay;
    }, [autoplay]);

    useEffect(() => {
      initialOptionsRef.current = { color, specular, shininess, ringWidth, strength };
    }, [color, ringWidth, shininess, specular, strength]);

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

      const material = createShockwaveMaterial(initialOptionsRef.current);
      const created = lineGeometries.map<ShockwaveMeshData>(({ geometry, yOffset }) => {
        const dense = tessellateGeometry(geometry, {
          maxEdgeLength,
          maxIterations: 3,
          maxTriangles: 14000,
        });
        const mesh = new THREE.Mesh(dense, material);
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
      const uniforms = material.userData.shockwaveUniforms as ShockwaveUniforms | undefined;
      if (uniforms) {
        uniforms.uRingWidth.value = ringWidth;
        uniforms.uStrength.value = strength;
        uniforms.uReducedMotion.value = shouldReduceMotion ? 1 : 0;
      }
    }, [color, meshes, ringWidth, shininess, shouldReduceMotion, specular, strength]);

    useImperativeHandle(
      ref,
      () => ({
        play: () => {
          isPlayingRef.current = true;
        },
        pause: () => {
          isPlayingRef.current = false;
        },
        pulse: () => {
          elapsedRef.current = 0;
        },
        reset: () => {
          elapsedRef.current = 0;
        },
        setProgress: (progress: number) => {
          elapsedRef.current = THREE.MathUtils.clamp(progress, 0, 1) * 2.4;
        },
      }),
      [],
    );

    useFrame((_, delta) => {
      const first = meshDataRef.current[0];
      const uniforms = first?.mesh.material.userData.shockwaveUniforms as
        | ShockwaveUniforms
        | undefined;
      if (!uniforms) {
        return;
      }

      const isStatic = shouldReduceMotion && animationProgress === undefined;
      if (isStatic) {
        uniforms.uReducedMotion.value = 1;
        uniforms.uWaveRadius.value = 0;
        return;
      }

      uniforms.uReducedMotion.value = 0;
      if (animationProgress !== undefined) {
        uniforms.uWaveRadius.value = THREE.MathUtils.clamp(animationProgress, 0, 1) * 280;
        return;
      }

      if (isPlayingRef.current) {
        elapsedRef.current += delta * Math.max(0.05, speed);
      }

      const cycle = (elapsedRef.current % 2.4) / 2.4;
      uniforms.uWaveRadius.value = cycle * 310;
    });

    return (
      <group scale={scale}>
        {meshes.map((item, index) => (
          <primitive key={`${textKey}-sw-${index}`} object={item.mesh} />
        ))}
      </group>
    );
  },
);

export default ShockwaveRingText;
