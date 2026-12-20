import { useFrame, useLoader, useThree } from "@react-three/fiber";
import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { FontLoader } from "three/examples/jsm/loaders/FontLoader.js";
import { computeLensSweepPose } from "../geometry/lens";
import { buildCenteredLineGeometries, computeResponsiveScale, getTextKey } from "../geometry/text";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";
import { createStudioEnvironmentScene, disposeStudioEnvironmentScene } from "../shaders/chrome";

export interface LensRefractTextHandle {
  play: () => void;
  pause: () => void;
  reset: () => void;
  setProgress: (progress: number) => void;
}

export interface LensRefractTextProps {
  text: string | string[];
  fontPath: string;
  color?: THREE.ColorRepresentation;
  lensColor?: THREE.ColorRepresentation;
  fontSize?: number;
  depth?: number;
  curveSegments?: number;
  bevelSize?: number;
  bevelThickness?: number;
  lensRadius?: number;
  ior?: number;
  sweepRange?: number;
  speed?: number;
  animationProgress?: number;
  autoplay?: boolean;
  respectReducedMotion?: boolean;
}

type LensSceneData = {
  textMeshes: THREE.Mesh<THREE.BufferGeometry, THREE.MeshPhongMaterial>[];
  textMaterial: THREE.MeshPhongMaterial;
  lensMesh: THREE.Mesh<THREE.CapsuleGeometry, THREE.MeshPhysicalMaterial>;
};

export const LensRefractText = forwardRef<LensRefractTextHandle, LensRefractTextProps>(
  function LensRefractText(
    {
      text,
      fontPath,
      color = 0xf5f5f5,
      lensColor = 0xe0f2fe,
      fontSize = 68,
      depth = 14,
      curveSegments = 16,
      bevelSize = 1.6,
      bevelThickness = 1.6,
      lensRadius = 46,
      ior = 1.5,
      sweepRange = 150,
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
    const envTextureRef = useRef<THREE.Texture | null>(null);
    const sceneRef = useRef<LensSceneData | null>(null);
    const initialOptionsRef = useRef({ color, lensColor, ior });

    const [sceneData, setSceneData] = useState<LensSceneData | null>(null);
    const textKey = getTextKey(text);
    const scale = useMemo(
      () => computeResponsiveScale(size.width, size.height),
      [size.height, size.width],
    );

    useEffect(() => {
      isPlayingRef.current = autoplay;
    }, [autoplay]);

    useEffect(() => {
      initialOptionsRef.current = { color, lensColor, ior };
    }, [color, ior, lensColor]);

    useEffect(() => {
      const pmrem = new THREE.PMREMGenerator(gl);
      const studioScene = createStudioEnvironmentScene();
      const renderTarget = pmrem.fromScene(studioScene, 0.04);
      disposeStudioEnvironmentScene(studioScene);

      envTextureRef.current = renderTarget.texture;
      if (sceneRef.current) {
        sceneRef.current.lensMesh.material.envMap = renderTarget.texture;
        sceneRef.current.lensMesh.material.needsUpdate = true;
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

      const initial = initialOptionsRef.current;
      const textMaterial = new THREE.MeshPhongMaterial({
        color: new THREE.Color(initial.color),
        emissive: new THREE.Color(initial.color),
        emissiveIntensity: 0.22,
        specular: new THREE.Color(0xffffff),
        shininess: 35,
      });

      const textMeshes = lineGeometries.map(({ geometry, yOffset }) => {
        const mesh = new THREE.Mesh(geometry, textMaterial);
        mesh.position.set(0, yOffset, -18);
        return mesh;
      });

      const safeRadius = Math.max(16, lensRadius);
      const lensGeometry = new THREE.CapsuleGeometry(safeRadius, safeRadius * 0.9, 12, 24);
      const lensMaterial = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(initial.lensColor),
        transmission: 0.96,
        ior: initial.ior,
        thickness: 34,
        roughness: 0.03,
        metalness: 0.02,
        clearcoat: 1,
        clearcoatRoughness: 0.04,
        envMapIntensity: 1.8,
      });
      if (envTextureRef.current) {
        lensMaterial.envMap = envTextureRef.current;
      }

      const lensMesh = new THREE.Mesh(lensGeometry, lensMaterial);
      lensMesh.position.set(0, 0, safeRadius * 0.72);
      lensMesh.rotation.z = Math.PI * 0.06;

      const created: LensSceneData = { textMeshes, textMaterial, lensMesh };
      sceneRef.current = created;
      setSceneData(created);

      return () => {
        sceneRef.current = null;
        for (const mesh of textMeshes) {
          mesh.geometry.dispose();
        }
        textMaterial.dispose();
        lensGeometry.dispose();
        lensMaterial.dispose();
      };
    }, [bevelSize, bevelThickness, curveSegments, depth, font, fontSize, lensRadius, textKey]);

    useEffect(() => {
      if (!sceneData) {
        return;
      }
      sceneData.textMaterial.color.set(color);
      sceneData.textMaterial.emissive.set(color);
      sceneData.lensMesh.material.color.set(lensColor);
      sceneData.lensMesh.material.ior = ior;
    }, [color, ior, lensColor, sceneData]);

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

      const pose = computeLensSweepPose(elapsedRef.current, sweepRange, isStatic);
      current.lensMesh.position.x = pose.x;
      current.lensMesh.position.y = pose.y;
      current.lensMesh.rotation.z = pose.tiltZ;
      current.lensMesh.rotation.y = pose.tiltZ * 1.4;
    });

    if (!sceneData) {
      return null;
    }

    return (
      <group scale={scale}>
        {sceneData.textMeshes.map((mesh, index) => (
          <primitive key={`${textKey}-lens-txt-${index}`} object={mesh} />
        ))}
        <primitive object={sceneData.lensMesh} />
      </group>
    );
  },
);

export default LensRefractText;
