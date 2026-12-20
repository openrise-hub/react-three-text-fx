import { useFrame, useLoader, useThree } from "@react-three/fiber";
import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { FontLoader } from "three/examples/jsm/loaders/FontLoader.js";
import { buildCenteredLineGeometries, computeResponsiveScale, getTextKey } from "../geometry/text";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";
import { createHologramBodyMaterial, createHologramWireMaterial } from "../shaders/hologram";

export interface HologramTextHandle {
  play: () => void;
  pause: () => void;
  restart: () => void;
  setProgress: (progress: number) => void;
}

export interface HologramTextProps {
  text: string | string[];
  fontPath: string;
  color?: THREE.ColorRepresentation;
  wireColor?: THREE.ColorRepresentation;
  fontSize?: number;
  depth?: number;
  curveSegments?: number;
  bevelSize?: number;
  bevelThickness?: number;
  scanlineDensity?: number;
  fresnelPower?: number;
  flicker?: number;
  revealDuration?: number;
  speed?: number;
  animationProgress?: number;
  autoplay?: boolean;
  respectReducedMotion?: boolean;
}

type HologramSceneData = {
  items: Array<{
    bodyMesh: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>;
    wireLines: THREE.LineSegments<THREE.EdgesGeometry, THREE.ShaderMaterial>;
  }>;
  bodyMaterial: THREE.ShaderMaterial;
  wireMaterial: THREE.ShaderMaterial;
};

export const HologramText = forwardRef<HologramTextHandle, HologramTextProps>(function HologramText(
  {
    text,
    fontPath,
    color = 0x22d3ee,
    wireColor = 0x99f6ff,
    fontSize = 60,
    depth = 16,
    curveSegments = 16,
    bevelSize = 1.6,
    bevelThickness = 1.6,
    scanlineDensity = 0.45,
    fresnelPower = 2.2,
    flicker = 0.25,
    revealDuration = 2.6,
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
  const revealElapsedRef = useRef(0);
  const sceneRef = useRef<HologramSceneData | null>(null);
  const initialOptionsRef = useRef({
    color,
    wireColor,
    scanlineDensity,
    fresnelPower,
    flicker,
  });

  const [sceneData, setSceneData] = useState<HologramSceneData | null>(null);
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
      wireColor,
      scanlineDensity,
      fresnelPower,
      flicker,
    };
  }, [color, flicker, fresnelPower, scanlineDensity, wireColor]);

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

    let minY = Number.POSITIVE_INFINITY;
    let maxY = Number.NEGATIVE_INFINITY;
    for (const { geometry } of lineGeometries) {
      geometry.computeBoundingBox();
      if (geometry.boundingBox) {
        minY = Math.min(minY, geometry.boundingBox.min.y);
        maxY = Math.max(maxY, geometry.boundingBox.max.y);
      }
    }

    if (!Number.isFinite(minY) || !Number.isFinite(maxY)) {
      minY = -fontSize * 0.5;
      maxY = fontSize * 0.5;
    }

    const initial = initialOptionsRef.current;
    const bodyMaterial = createHologramBodyMaterial({
      color: initial.color,
      scanlineDensity: initial.scanlineDensity,
      fresnelPower: initial.fresnelPower,
      flicker: initial.flicker,
      minY,
      maxY,
    });

    const wireMaterial = createHologramWireMaterial({
      wireColor: initial.wireColor,
      flicker: initial.flicker,
      minY,
      maxY,
    });

    const items = lineGeometries.map(({ geometry, yOffset }) => {
      const bodyMesh = new THREE.Mesh(geometry, bodyMaterial);
      bodyMesh.position.y = yOffset;
      const edgesGeometry = new THREE.EdgesGeometry(geometry, 24);
      const wireLines = new THREE.LineSegments(edgesGeometry, wireMaterial);
      wireLines.position.y = yOffset;
      return { bodyMesh, wireLines };
    });

    revealElapsedRef.current = 0;
    const created: HologramSceneData = { items, bodyMaterial, wireMaterial };
    sceneRef.current = created;
    setSceneData(created);

    return () => {
      sceneRef.current = null;
      for (const item of items) {
        item.bodyMesh.geometry.dispose();
        item.wireLines.geometry.dispose();
      }
      bodyMaterial.dispose();
      wireMaterial.dispose();
    };
  }, [bevelSize, bevelThickness, curveSegments, depth, font, fontSize, textKey]);

  useEffect(() => {
    if (!sceneData) {
      return;
    }

    const b = sceneData.bodyMaterial.uniforms;
    b.uColor.value.set(color);
    b.uScanlineDensity.value = scanlineDensity;
    b.uFresnelPower.value = fresnelPower;
    b.uFlicker.value = flicker;
    b.uReducedMotion.value = shouldReduceMotion ? 1 : 0;

    const w = sceneData.wireMaterial.uniforms;
    w.uWireColor.value.set(wireColor);
    w.uFlicker.value = flicker;
    w.uReducedMotion.value = shouldReduceMotion ? 1 : 0;
  }, [color, flicker, fresnelPower, scanlineDensity, sceneData, shouldReduceMotion, wireColor]);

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
        revealElapsedRef.current = 0;
        elapsedRef.current = 0;
      },
      setProgress: (progress: number) => {
        const clamped = THREE.MathUtils.clamp(progress, 0, 1);
        revealElapsedRef.current = clamped * Math.max(0.1, revealDuration);
      },
    }),
    [revealDuration],
  );

  useFrame((_, delta) => {
    const current = sceneRef.current;
    if (!current) {
      return;
    }

    const b = current.bodyMaterial.uniforms;
    const w = current.wireMaterial.uniforms;
    const isStatic = shouldReduceMotion && animationProgress === undefined;

    if (isStatic) {
      b.uReducedMotion.value = 1;
      w.uReducedMotion.value = 1;
      b.uTime.value = 0;
      w.uTime.value = 0;
      b.uReveal.value = 1;
      w.uReveal.value = 1;
      return;
    }

    b.uReducedMotion.value = 0;
    w.uReducedMotion.value = 0;

    const safeDuration = Math.max(0.25, revealDuration);
    if (animationProgress !== undefined) {
      const clamped = THREE.MathUtils.clamp(animationProgress, 0, 1);
      b.uReveal.value = clamped;
      w.uReveal.value = clamped;
      b.uTime.value = clamped * Math.PI * 2;
      w.uTime.value = clamped * Math.PI * 2;
      return;
    }

    if (isPlayingRef.current) {
      const step = delta * Math.max(0.05, speed);
      elapsedRef.current += step;
      revealElapsedRef.current += step;
    }

    const cycle = (revealElapsedRef.current % (safeDuration * 2)) / safeDuration;
    const reveal = Math.min(cycle, 1);
    b.uTime.value = elapsedRef.current;
    w.uTime.value = elapsedRef.current;
    b.uReveal.value = reveal;
    w.uReveal.value = reveal;
  });

  if (!sceneData) {
    return null;
  }

  return (
    <group scale={scale}>
      {sceneData.items.map((item, index) => (
        <group key={`${textKey}-holo-${index}`}>
          <primitive object={item.bodyMesh} />
          <primitive object={item.wireLines} />
        </group>
      ))}
    </group>
  );
});

export default HologramText;
