import { useFrame, useLoader, useThree } from "@react-three/fiber";
import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { FontLoader } from "three/examples/jsm/loaders/FontLoader.js";
import { buildCenteredLineGeometries, computeResponsiveScale, getTextKey } from "../geometry/text";
import { buildVortexTextGeometry } from "../geometry/vortex";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";
import { createVortexMaterial, type VortexUniforms } from "../shaders/vortex";

export interface VortexSwirlTextHandle {
  play: () => void;
  pause: () => void;
  restart: () => void;
  setProgress: (progress: number) => void;
}

export interface VortexSwirlTextProps {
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
  swirl?: number;
  radius?: number;
  animationDuration?: number;
  speed?: number;
  animationProgress?: number;
  autoplay?: boolean;
  respectReducedMotion?: boolean;
}

type VortexMeshData = {
  mesh: THREE.Mesh<THREE.BufferGeometry, THREE.MeshPhongMaterial>;
};

export const VortexSwirlText = forwardRef<VortexSwirlTextHandle, VortexSwirlTextProps>(
  function VortexSwirlText(
    {
      text,
      fontPath,
      color = 0xa855f7,
      specular = 0xffffff,
      shininess = 60,
      fontSize = 66,
      depth = 16,
      curveSegments = 14,
      bevelSize = 1.6,
      bevelThickness = 1.6,
      maxEdgeLength = 16,
      swirl = 4.5,
      radius = 175,
      animationDuration = 4,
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
    const meshDataRef = useRef<VortexMeshData[]>([]);
    const initialOptionsRef = useRef({ color, specular, shininess, swirl, radius });

    const [meshes, setMeshes] = useState<VortexMeshData[]>([]);
    const textKey = getTextKey(text);
    const scale = useMemo(
      () => computeResponsiveScale(size.width, size.height),
      [size.height, size.width],
    );

    useEffect(() => {
      isPlayingRef.current = autoplay;
    }, [autoplay]);

    useEffect(() => {
      initialOptionsRef.current = { color, specular, shininess, swirl, radius };
    }, [color, radius, shininess, specular, swirl]);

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

      const material = createVortexMaterial(initialOptionsRef.current);
      const created = lineGeometries.map<VortexMeshData>(({ geometry, yOffset }) => {
        const vortexGeo = buildVortexTextGeometry(geometry, {
          maxEdgeLength,
          maxIterations: 3,
          maxTriangles: 14000,
        });
        const mesh = new THREE.Mesh(vortexGeo, material);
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
      const uniforms = material.userData.vortexUniforms as VortexUniforms | undefined;
      if (uniforms) {
        uniforms.uSwirl.value = swirl;
        uniforms.uRadius.value = radius;
        uniforms.uReducedMotion.value = shouldReduceMotion ? 1 : 0;
      }
    }, [color, meshes, radius, shininess, shouldReduceMotion, specular, swirl]);

    useImperativeHandle(
      ref,
      () => ({
        play: () => {
          isPlayingRef.current = true;
        },
        pause: () => {
          isPlayingRef.current = false;
        },
        restart: () => {
          elapsedRef.current = 0;
        },
        setProgress: (progress: number) => {
          elapsedRef.current =
            THREE.MathUtils.clamp(progress, 0, 1) * Math.max(0.5, animationDuration);
        },
      }),
      [animationDuration],
    );

    useFrame((_, delta) => {
      const first = meshDataRef.current[0];
      const uniforms = first?.mesh.material.userData.vortexUniforms as VortexUniforms | undefined;
      if (!uniforms) {
        return;
      }

      const isStatic = shouldReduceMotion && animationProgress === undefined;
      if (isStatic) {
        uniforms.uReducedMotion.value = 1;
        uniforms.uProgress.value = 0;
        return;
      }

      uniforms.uReducedMotion.value = 0;
      if (animationProgress !== undefined) {
        uniforms.uProgress.value = THREE.MathUtils.clamp(animationProgress, 0, 1);
        return;
      }

      if (isPlayingRef.current) {
        elapsedRef.current += delta * Math.max(0.05, speed);
      }

      const dur = Math.max(0.6, animationDuration);
      const raw = (elapsedRef.current % (dur * 2)) / dur;
      const yoyo = raw <= 1 ? raw : 2 - raw;
      uniforms.uProgress.value = yoyo * yoyo * (3 - 2 * yoyo);
    });

    return (
      <group scale={scale}>
        {meshes.map((item, index) => (
          <primitive key={`${textKey}-vortex-${index}`} object={item.mesh} />
        ))}
      </group>
    );
  },
);

export default VortexSwirlText;
