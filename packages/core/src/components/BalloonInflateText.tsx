import { useFrame, useLoader, useThree } from "@react-three/fiber";
import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { FontLoader } from "three/examples/jsm/loaders/FontLoader.js";
import { buildBalloonTextGeometry } from "../geometry/balloon";
import { buildCenteredLineGeometries, computeResponsiveScale, getTextKey } from "../geometry/text";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";
import { type BalloonUniforms, createBalloonMaterial } from "../shaders/balloon";
import { createStudioEnvironmentScene, disposeStudioEnvironmentScene } from "../shaders/chrome";

export interface BalloonInflateTextHandle {
  play: () => void;
  pause: () => void;
  reset: () => void;
  setProgress: (progress: number) => void;
}

export interface BalloonInflateTextProps {
  text: string | string[];
  fontPath: string;
  color?: THREE.ColorRepresentation;
  fontSize?: number;
  depth?: number;
  curveSegments?: number;
  bevelSize?: number;
  bevelThickness?: number;
  maxEdgeLength?: number;
  inflation?: number;
  creaseStrength?: number;
  roughness?: number;
  metalness?: number;
  buoyancy?: number;
  speed?: number;
  animationProgress?: number;
  autoplay?: boolean;
  respectReducedMotion?: boolean;
}

type BalloonMeshData = {
  mesh: THREE.Mesh<THREE.BufferGeometry, THREE.MeshPhysicalMaterial>;
};

export const BalloonInflateText = forwardRef<BalloonInflateTextHandle, BalloonInflateTextProps>(
  function BalloonInflateText(
    {
      text,
      fontPath,
      color = 0xff4d8d,
      fontSize = 62,
      depth = 20,
      curveSegments = 16,
      bevelSize = 3,
      bevelThickness = 3,
      maxEdgeLength = 14,
      inflation = 4.2,
      creaseStrength = 0.28,
      roughness = 0.16,
      metalness = 0.65,
      buoyancy = 10,
      speed = 1,
      animationProgress,
      autoplay = true,
      respectReducedMotion = true,
    },
    ref,
  ) {
    const { gl, size } = useThree();
    const font = useLoader(FontLoader, fontPath);
    const prefersReducedMotion = usePrefersReducedMotion();
    const shouldReduceMotion = respectReducedMotion && prefersReducedMotion;

    const isPlayingRef = useRef(autoplay);
    const elapsedRef = useRef(0);
    const groupRef = useRef<THREE.Group | null>(null);
    const envTextureRef = useRef<THREE.Texture | null>(null);
    const meshDataRef = useRef<BalloonMeshData[]>([]);
    const initialOptionsRef = useRef({
      color,
      roughness,
      metalness,
      inflation,
      creaseStrength,
    });

    const [meshes, setMeshes] = useState<BalloonMeshData[]>([]);
    const textKey = getTextKey(text);
    const scale = useMemo(
      () => computeResponsiveScale(size.width, size.height),
      [size.height, size.width],
    );

    useEffect(() => {
      isPlayingRef.current = autoplay;
    }, [autoplay]);

    useEffect(() => {
      initialOptionsRef.current = { color, roughness, metalness, inflation, creaseStrength };
    }, [color, creaseStrength, inflation, metalness, roughness]);

    useEffect(() => {
      const pmrem = new THREE.PMREMGenerator(gl);
      const studioScene = createStudioEnvironmentScene();
      const renderTarget = pmrem.fromScene(studioScene, 0.04);
      disposeStudioEnvironmentScene(studioScene);

      envTextureRef.current = renderTarget.texture;
      for (const item of meshDataRef.current) {
        item.mesh.material.envMap = renderTarget.texture;
        item.mesh.material.needsUpdate = true;
      }

      return () => {
        envTextureRef.current = null;
        renderTarget.dispose();
        pmrem.dispose();
      };
    }, [gl]);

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

      const material = createBalloonMaterial(initialOptionsRef.current);
      if (envTextureRef.current) {
        material.envMap = envTextureRef.current;
      }

      const created = lineGeometries.map<BalloonMeshData>(({ geometry, yOffset }) => {
        const inflatedGeometry = buildBalloonTextGeometry(geometry, {
          maxEdgeLength,
          maxIterations: 3,
          maxTriangles: 14000,
        });
        const mesh = new THREE.Mesh(inflatedGeometry, material);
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
      material.roughness = roughness;
      material.metalness = metalness;

      const uniforms = material.userData.balloonUniforms as BalloonUniforms | undefined;
      if (uniforms) {
        uniforms.uInflation.value = inflation;
        uniforms.uCreaseStrength.value = creaseStrength;
        uniforms.uReducedMotion.value = shouldReduceMotion ? 1 : 0;
      }
    }, [color, creaseStrength, inflation, meshes, metalness, roughness, shouldReduceMotion]);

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
      const uniforms = first?.mesh.material.userData.balloonUniforms as BalloonUniforms | undefined;
      if (!uniforms) {
        return;
      }

      const isStatic = shouldReduceMotion && animationProgress === undefined;
      if (isStatic) {
        uniforms.uReducedMotion.value = 1;
        uniforms.uTime.value = 0;
        if (groupRef.current) {
          groupRef.current.position.y = 0;
          groupRef.current.rotation.set(0, 0, 0);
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
        groupRef.current.position.y = Math.sin(elapsedRef.current * 1.15) * buoyancy;
        groupRef.current.rotation.z = Math.sin(elapsedRef.current * 0.72) * 0.04;
        groupRef.current.rotation.y = Math.cos(elapsedRef.current * 0.6) * 0.09;
      }
    });

    return (
      <group ref={groupRef} scale={scale}>
        {meshes.map((item, index) => (
          <primitive key={`${textKey}-balloon-${index}`} object={item.mesh} />
        ))}
      </group>
    );
  },
);

export default BalloonInflateText;
