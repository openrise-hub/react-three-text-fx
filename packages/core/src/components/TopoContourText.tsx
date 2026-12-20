import { useFrame, useLoader, useThree } from "@react-three/fiber";
import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { FontLoader } from "three/examples/jsm/loaders/FontLoader.js";
import { tessellateGeometry } from "../geometry/tessellate";
import { buildCenteredLineGeometries, computeResponsiveScale, getTextKey } from "../geometry/text";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";
import { createTopoContourMaterial } from "../shaders/topo";

export interface TopoContourTextHandle {
  play: () => void;
  pause: () => void;
  reset: () => void;
  setProgress: (progress: number) => void;
}

export interface TopoContourTextProps {
  text: string | string[];
  fontPath: string;
  color?: THREE.ColorRepresentation;
  lineColor?: THREE.ColorRepresentation;
  fontSize?: number;
  depth?: number;
  curveSegments?: number;
  bevelSize?: number;
  bevelThickness?: number;
  maxEdgeLength?: number;
  contourScale?: number;
  elevation?: number;
  speed?: number;
  animationProgress?: number;
  autoplay?: boolean;
  respectReducedMotion?: boolean;
}

type TopoSceneData = {
  meshes: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>[];
  material: THREE.ShaderMaterial;
};

export const TopoContourText = forwardRef<TopoContourTextHandle, TopoContourTextProps>(
  function TopoContourText(
    {
      text,
      fontPath,
      color = 0x161822,
      lineColor = 0x22d3ee,
      fontSize = 68,
      depth = 18,
      curveSegments = 14,
      bevelSize = 1.8,
      bevelThickness = 1.8,
      maxEdgeLength = 14,
      contourScale = 0.14,
      elevation = 10,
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
    const sceneRef = useRef<TopoSceneData | null>(null);
    const initialOptionsRef = useRef({ color, lineColor, contourScale, elevation });

    const [sceneData, setSceneData] = useState<TopoSceneData | null>(null);
    const textKey = getTextKey(text);
    const scale = useMemo(
      () => computeResponsiveScale(size.width, size.height),
      [size.height, size.width],
    );

    useEffect(() => {
      isPlayingRef.current = autoplay;
    }, [autoplay]);

    useEffect(() => {
      initialOptionsRef.current = { color, lineColor, contourScale, elevation };
    }, [color, contourScale, elevation, lineColor]);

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

      const material = createTopoContourMaterial(initialOptionsRef.current);
      const meshes = lineGeometries.map(({ geometry, yOffset }) => {
        const dense = tessellateGeometry(geometry, {
          maxEdgeLength,
          maxIterations: 3,
          maxTriangles: 14000,
        });
        const mesh = new THREE.Mesh(dense, material);
        mesh.position.y = yOffset;
        mesh.frustumCulled = false;
        return mesh;
      });

      const created: TopoSceneData = { meshes, material };
      sceneRef.current = created;
      setSceneData(created);

      return () => {
        sceneRef.current = null;
        for (const mesh of meshes) {
          mesh.geometry.dispose();
        }
        material.dispose();
      };
    }, [bevelSize, bevelThickness, curveSegments, depth, font, fontSize, maxEdgeLength, textKey]);

    useEffect(() => {
      if (!sceneData) {
        return;
      }
      const u = sceneData.material.uniforms;
      u.uColor.value.set(color);
      u.uLineColor.value.set(lineColor);
      u.uContourScale.value = contourScale;
      u.uElevation.value = elevation;
      u.uReducedMotion.value = shouldReduceMotion ? 1 : 0;
    }, [color, contourScale, elevation, lineColor, sceneData, shouldReduceMotion]);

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
        {sceneData.meshes.map((mesh, index) => (
          <primitive key={`${textKey}-topo-${index}`} object={mesh} />
        ))}
      </group>
    );
  },
);

export default TopoContourText;
