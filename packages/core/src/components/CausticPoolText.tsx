import { useFrame, useLoader, useThree } from "@react-three/fiber";
import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { FontLoader } from "three/examples/jsm/loaders/FontLoader.js";
import { computeCausticFloorBounds } from "../geometry/caustic";
import { tessellateGeometry } from "../geometry/tessellate";
import { buildCenteredLineGeometries, computeResponsiveScale, getTextKey } from "../geometry/text";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";
import { createCausticFloorMaterial, createCausticTextMaterial } from "../shaders/caustic";

export interface CausticPoolTextHandle {
  play: () => void;
  pause: () => void;
  reset: () => void;
  setProgress: (progress: number) => void;
}

export interface CausticPoolTextProps {
  text: string | string[];
  fontPath: string;
  color?: THREE.ColorRepresentation;
  causticColor?: THREE.ColorRepresentation;
  fontSize?: number;
  depth?: number;
  curveSegments?: number;
  bevelSize?: number;
  bevelThickness?: number;
  maxEdgeLength?: number;
  causticScale?: number;
  waveAmplitude?: number;
  floorOpacity?: number;
  speed?: number;
  animationProgress?: number;
  autoplay?: boolean;
  respectReducedMotion?: boolean;
}

type CausticSceneData = {
  meshes: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>[];
  floorMesh: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>;
  textMaterial: THREE.ShaderMaterial;
  floorMaterial: THREE.ShaderMaterial;
};

export const CausticPoolText = forwardRef<CausticPoolTextHandle, CausticPoolTextProps>(
  function CausticPoolText(
    {
      text,
      fontPath,
      color = 0x0369a1,
      causticColor = 0x67e8f9,
      fontSize = 68,
      depth = 18,
      curveSegments = 14,
      bevelSize = 1.8,
      bevelThickness = 1.8,
      maxEdgeLength = 14,
      causticScale = 0.045,
      waveAmplitude = 2.5,
      floorOpacity = 0.72,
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
    const sceneRef = useRef<CausticSceneData | null>(null);
    const initialOptionsRef = useRef({
      color,
      causticColor,
      causticScale,
      waveAmplitude,
      floorOpacity,
    });

    const [sceneData, setSceneData] = useState<CausticSceneData | null>(null);
    const textKey = getTextKey(text);
    const scale = useMemo(
      () => computeResponsiveScale(size.width, size.height),
      [size.height, size.width],
    );

    useEffect(() => {
      isPlayingRef.current = autoplay;
    }, [autoplay]);

    useEffect(() => {
      initialOptionsRef.current = {
        color,
        causticColor,
        causticScale,
        waveAmplitude,
        floorOpacity,
      };
    }, [causticColor, causticScale, color, floorOpacity, waveAmplitude]);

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

      const textMaterial = createCausticTextMaterial({
        color: initialOptionsRef.current.color,
        causticColor: initialOptionsRef.current.causticColor,
        causticScale: initialOptionsRef.current.causticScale,
        waveAmplitude: initialOptionsRef.current.waveAmplitude,
      });
      const floorMaterial = createCausticFloorMaterial({
        causticColor: initialOptionsRef.current.causticColor,
        causticScale: initialOptionsRef.current.causticScale,
        floorOpacity: initialOptionsRef.current.floorOpacity,
      });

      const meshes = lineGeometries.map(({ geometry, yOffset }) => {
        const dense = tessellateGeometry(geometry, {
          maxEdgeLength,
          maxIterations: 3,
          maxTriangles: 14000,
        });
        const mesh = new THREE.Mesh(dense, textMaterial);
        mesh.position.y = yOffset;
        mesh.frustumCulled = false;
        return mesh;
      });

      const floorBounds = computeCausticFloorBounds(
        meshes.map((mesh) => mesh.geometry),
        52,
      );
      const floorGeometry = new THREE.PlaneGeometry(floorBounds.width, floorBounds.depth, 1, 1);
      const floorMesh = new THREE.Mesh(floorGeometry, floorMaterial);
      floorMesh.rotation.x = -Math.PI * 0.5;
      floorMesh.position.y = floorBounds.y;

      const created: CausticSceneData = { meshes, floorMesh, textMaterial, floorMaterial };
      sceneRef.current = created;
      setSceneData(created);

      return () => {
        sceneRef.current = null;
        for (const mesh of meshes) {
          mesh.geometry.dispose();
        }
        floorGeometry.dispose();
        textMaterial.dispose();
        floorMaterial.dispose();
      };
    }, [bevelSize, bevelThickness, curveSegments, depth, font, fontSize, maxEdgeLength, textKey]);

    useEffect(() => {
      if (!sceneData) {
        return;
      }
      const tu = sceneData.textMaterial.uniforms;
      tu.uColor.value.set(color);
      tu.uCausticColor.value.set(causticColor);
      tu.uCausticScale.value = causticScale;
      tu.uWaveAmplitude.value = waveAmplitude;
      tu.uReducedMotion.value = shouldReduceMotion ? 1 : 0;

      const fu = sceneData.floorMaterial.uniforms;
      fu.uCausticColor.value.set(causticColor);
      fu.uCausticScale.value = causticScale;
      fu.uFloorOpacity.value = floorOpacity;
      fu.uReducedMotion.value = shouldReduceMotion ? 1 : 0;
    }, [
      causticColor,
      causticScale,
      color,
      floorOpacity,
      sceneData,
      shouldReduceMotion,
      waveAmplitude,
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

      const t = isStatic ? 0 : elapsedRef.current;
      current.textMaterial.uniforms.uTime.value = t;
      current.textMaterial.uniforms.uReducedMotion.value = isStatic ? 1 : 0;
      current.floorMaterial.uniforms.uTime.value = t;
      current.floorMaterial.uniforms.uReducedMotion.value = isStatic ? 1 : 0;
    });

    if (!sceneData) {
      return null;
    }

    return (
      <group scale={scale}>
        {sceneData.meshes.map((mesh, index) => (
          <primitive key={`${textKey}-caustic-${index}`} object={mesh} />
        ))}
        <primitive object={sceneData.floorMesh} />
      </group>
    );
  },
);

export default CausticPoolText;
