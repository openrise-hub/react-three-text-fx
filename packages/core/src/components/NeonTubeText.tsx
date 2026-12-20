import { useFrame, useLoader, useThree } from "@react-three/fiber";
import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { FontLoader } from "three/examples/jsm/loaders/FontLoader.js";
import { buildNeonTubeGeometries, computeNeonFlickerIntensity } from "../geometry/neon";
import { extractFontStrokePaths } from "../geometry/stroke";
import { computeResponsiveScale, getTextKey } from "../geometry/text";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";
import { createNeonHaloMaterial } from "../shaders/neon";

export interface NeonTubeTextHandle {
  play: () => void;
  pause: () => void;
  reset: () => void;
  triggerFlicker: () => void;
  setProgress: (progress: number) => void;
}

export interface NeonTubeTextProps {
  text: string | string[];
  fontPath: string;
  color?: THREE.ColorRepresentation;
  coreColor?: THREE.ColorRepresentation;
  fontSize?: number;
  curveSegments?: number;
  tubeRadius?: number;
  glowIntensity?: number;
  flicker?: number;
  speed?: number;
  animationProgress?: number;
  autoplay?: boolean;
  respectReducedMotion?: boolean;
}

type NeonSceneData = {
  coreMeshes: THREE.Mesh<THREE.TubeGeometry, THREE.MeshPhongMaterial>[];
  haloMeshes: THREE.Mesh<THREE.TubeGeometry, THREE.ShaderMaterial>[];
  coreMaterial: THREE.MeshPhongMaterial;
  haloMaterial: THREE.ShaderMaterial;
};

export const NeonTubeText = forwardRef<NeonTubeTextHandle, NeonTubeTextProps>(function NeonTubeText(
  {
    text,
    fontPath,
    color = 0xff2e93,
    coreColor = 0xffffff,
    fontSize = 64,
    curveSegments = 8,
    tubeRadius = 2.2,
    glowIntensity = 1.2,
    flicker = 0.35,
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
  const burstRef = useRef(0);
  const sceneRef = useRef<NeonSceneData | null>(null);
  const initialOptionsRef = useRef({ color, coreColor, glowIntensity });

  const [sceneData, setSceneData] = useState<NeonSceneData | null>(null);
  const textKey = getTextKey(text);
  const scale = useMemo(
    () => computeResponsiveScale(size.width, size.height),
    [size.height, size.width],
  );

  useEffect(() => {
    isPlayingRef.current = autoplay;
  }, [autoplay]);

  useEffect(() => {
    initialOptionsRef.current = { color, coreColor, glowIntensity };
  }, [color, coreColor, glowIntensity]);

  useEffect(() => {
    const lines = textKey.split("\u0000");
    const contours = extractFontStrokePaths(font, lines, fontSize, curveSegments);
    const { coreGeometries, haloGeometries } = buildNeonTubeGeometries(contours, {
      tubeRadius,
      haloScale: 2.35,
      radialSegments: 10,
    });

    const initial = initialOptionsRef.current;
    const coreMaterial = new THREE.MeshPhongMaterial({
      color: new THREE.Color(initial.coreColor),
      emissive: new THREE.Color(initial.color),
      emissiveIntensity: 1.45,
      specular: new THREE.Color(0xffffff),
      shininess: 90,
    });

    const haloMaterial = createNeonHaloMaterial({
      color: initial.color,
      glowIntensity: initial.glowIntensity,
    });

    const coreMeshes = coreGeometries.map((geometry) => new THREE.Mesh(geometry, coreMaterial));
    const haloMeshes = haloGeometries.map((geometry) => new THREE.Mesh(geometry, haloMaterial));

    const created: NeonSceneData = { coreMeshes, haloMeshes, coreMaterial, haloMaterial };
    sceneRef.current = created;
    setSceneData(created);

    return () => {
      sceneRef.current = null;
      for (const g of coreGeometries) {
        g.dispose();
      }
      for (const g of haloGeometries) {
        g.dispose();
      }
      coreMaterial.dispose();
      haloMaterial.dispose();
    };
  }, [curveSegments, font, fontSize, textKey, tubeRadius]);

  useEffect(() => {
    if (!sceneData) {
      return;
    }

    sceneData.coreMaterial.color.set(coreColor);
    sceneData.coreMaterial.emissive.set(color);
    sceneData.haloMaterial.uniforms.uColor.value.set(color);
    sceneData.haloMaterial.uniforms.uGlowIntensity.value = glowIntensity;
    sceneData.haloMaterial.uniforms.uReducedMotion.value = shouldReduceMotion ? 1 : 0;
  }, [color, coreColor, glowIntensity, sceneData, shouldReduceMotion]);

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
        burstRef.current = 0;
      },
      triggerFlicker: () => {
        burstRef.current = 0.65;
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

    if (burstRef.current > 0) {
      burstRef.current = Math.max(0, burstRef.current - delta);
    }

    const flickerStrength = burstRef.current > 0 ? Math.max(flicker, 0.9) : flicker;
    const factor = computeNeonFlickerIntensity(elapsedRef.current, flickerStrength, isStatic);

    current.coreMaterial.emissiveIntensity = 1.45 * factor;
    current.haloMaterial.uniforms.uTime.value = isStatic ? 0 : elapsedRef.current;
    current.haloMaterial.uniforms.uFlickerFactor.value = factor;
    current.haloMaterial.uniforms.uReducedMotion.value = isStatic ? 1 : 0;
  });

  if (!sceneData) {
    return null;
  }

  return (
    <group scale={scale}>
      {sceneData.coreMeshes.map((mesh, index) => (
        <primitive key={`${textKey}-neon-core-${index}`} object={mesh} />
      ))}
      {sceneData.haloMeshes.map((mesh, index) => (
        <primitive key={`${textKey}-neon-halo-${index}`} object={mesh} />
      ))}
    </group>
  );
});

export default NeonTubeText;
