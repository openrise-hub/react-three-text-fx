import { useFrame, useLoader, useThree } from "@react-three/fiber";
import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { FontLoader } from "three/examples/jsm/loaders/FontLoader.js";
import { type MetaballNode, sampleMetaballNodes } from "../geometry/metaball";
import { computeResponsiveScale, getTextKey } from "../geometry/text";
import { extractFontPolygons } from "../geometry/voxel";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";
import { createMetaballMaterial } from "../shaders/metaball";

export interface MetaballTextHandle {
  play: () => void;
  pause: () => void;
  reset: () => void;
  setProgress: (progress: number) => void;
}

export interface MetaballTextProps {
  text: string | string[];
  fontPath: string;
  color?: THREE.ColorRepresentation;
  accentColor?: THREE.ColorRepresentation;
  fontSize?: number;
  curveSegments?: number;
  ballCount?: number;
  ballRadius?: number;
  smoothness?: number;
  wobbleAmplitude?: number;
  speed?: number;
  animationProgress?: number;
  autoplay?: boolean;
  respectReducedMotion?: boolean;
}

type MetaballSceneData = {
  mesh: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>;
  material: THREE.ShaderMaterial;
  nodes: MetaballNode[];
};

export const MetaballText = forwardRef<MetaballTextHandle, MetaballTextProps>(function MetaballText(
  {
    text,
    fontPath,
    color = 0xe4e4e7,
    accentColor = 0x22d3ee,
    fontSize = 68,
    curveSegments = 10,
    ballCount = 36,
    ballRadius = 15,
    smoothness = 14,
    wobbleAmplitude = 6,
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
  const sceneRef = useRef<MetaballSceneData | null>(null);
  const initialRef = useRef({ color, accentColor, smoothness });

  const [sceneData, setSceneData] = useState<MetaballSceneData | null>(null);
  const textKey = getTextKey(text);
  const scale = useMemo(
    () => computeResponsiveScale(size.width, size.height),
    [size.height, size.width],
  );

  useEffect(() => {
    isPlayingRef.current = autoplay;
  }, [autoplay]);

  useEffect(() => {
    initialRef.current = { color, accentColor, smoothness };
  }, [accentColor, color, smoothness]);

  useEffect(() => {
    const lines = textKey.split("\u0000");
    const polygons = extractFontPolygons(font, lines, fontSize, curveSegments);
    const sampled = sampleMetaballNodes(polygons, {
      ballCount,
      baseRadius: ballRadius,
    });

    const geometry = new THREE.PlaneGeometry(sampled.width, sampled.height, 1, 1);
    const material = createMetaballMaterial(initialRef.current);
    material.uniforms.uBallCount.value = sampled.nodes.length;

    const uBalls = material.uniforms.uBalls.value as THREE.Vector4[];
    for (let i = 0; i < sampled.nodes.length; i += 1) {
      const node = sampled.nodes[i];
      uBalls[i].set(node.x, node.y, node.z, node.radius);
    }

    const mesh = new THREE.Mesh(geometry, material);
    const created: MetaballSceneData = { mesh, material, nodes: sampled.nodes };
    sceneRef.current = created;
    setSceneData(created);

    return () => {
      sceneRef.current = null;
      geometry.dispose();
      material.dispose();
    };
  }, [ballCount, ballRadius, curveSegments, font, fontSize, textKey]);

  useEffect(() => {
    if (!sceneData) {
      return;
    }
    const u = sceneData.material.uniforms;
    u.uColor.value.set(color);
    u.uAccentColor.value.set(accentColor);
    u.uSmoothness.value = smoothness;
  }, [accentColor, color, sceneData, smoothness]);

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

    const uBalls = current.material.uniforms.uBalls.value as THREE.Vector4[];
    const t = isStatic ? 0 : elapsedRef.current;
    const amp = isStatic ? 0 : wobbleAmplitude;
    for (let i = 0; i < current.nodes.length; i += 1) {
      const node = current.nodes[i];
      uBalls[i].set(
        node.x + Math.sin(t * 1.1 + node.phase) * amp,
        node.y + Math.cos(t * 0.9 + node.phase * 1.3) * amp,
        node.z + Math.sin(t * 0.7 + node.phase * 0.7) * amp * 0.8,
        node.radius * (1 + (isStatic ? 0 : Math.sin(t * 1.5 + node.phase) * 0.14)),
      );
    }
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

export default MetaballText;
