import { useFrame, useLoader, useThree } from "@react-three/fiber";
import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { FontLoader } from "three/examples/jsm/loaders/FontLoader.js";
import { type EmberSpark, sampleEmberSparks, stepEmberSpark } from "../geometry/ember";
import { buildCenteredLineGeometries, computeResponsiveScale, getTextKey } from "../geometry/text";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";
import { createEmberSparkMaterial, createEmberTextMaterial } from "../shaders/ember";

export interface EmberBurnTextHandle {
  play: () => void;
  pause: () => void;
  reignite: () => void;
  setProgress: (progress: number) => void;
}

export interface EmberBurnTextProps {
  text: string | string[];
  fontPath: string;
  color?: THREE.ColorRepresentation;
  emberColor?: THREE.ColorRepresentation;
  charColor?: THREE.ColorRepresentation;
  fontSize?: number;
  depth?: number;
  curveSegments?: number;
  bevelSize?: number;
  bevelThickness?: number;
  burnWidth?: number;
  sparkCount?: number;
  riseHeight?: number;
  cycleDuration?: number;
  speed?: number;
  animationProgress?: number;
  autoplay?: boolean;
  respectReducedMotion?: boolean;
}

type EmberSceneData = {
  meshes: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>[];
  points: THREE.Points<THREE.BufferGeometry, THREE.ShaderMaterial>;
  textMaterial: THREE.ShaderMaterial;
  sparkMaterial: THREE.ShaderMaterial;
  sparks: EmberSpark[];
  sparkPositions: Float32Array;
  sparkAlphas: Float32Array;
};

export const EmberBurnText = forwardRef<EmberBurnTextHandle, EmberBurnTextProps>(
  function EmberBurnText(
    {
      text,
      fontPath,
      color = 0xf5f5f5,
      emberColor = 0xff5a1f,
      charColor = 0x1c1917,
      fontSize = 68,
      depth = 16,
      curveSegments = 12,
      bevelSize = 1.6,
      bevelThickness = 1.6,
      burnWidth = 0.16,
      sparkCount = 600,
      riseHeight = 140,
      cycleDuration = 5.2,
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
    const sceneRef = useRef<EmberSceneData | null>(null);
    const initialColorsRef = useRef({ color, emberColor, charColor, burnWidth });

    const [sceneData, setSceneData] = useState<EmberSceneData | null>(null);
    const textKey = getTextKey(text);
    const scale = useMemo(
      () => computeResponsiveScale(size.width, size.height),
      [size.height, size.width],
    );

    useEffect(() => {
      isPlayingRef.current = autoplay;
    }, [autoplay]);

    useEffect(() => {
      initialColorsRef.current = { color, emberColor, charColor, burnWidth };
    }, [burnWidth, charColor, color, emberColor]);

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
      const allSparks: EmberSpark[] = [];
      const perLineCount = Math.max(1, Math.floor(sparkCount / Math.max(1, lineGeometries.length)));

      for (const { geometry, yOffset } of lineGeometries) {
        geometry.computeBoundingBox();
        if (geometry.boundingBox) {
          minY = Math.min(minY, geometry.boundingBox.min.y + yOffset);
          maxY = Math.max(maxY, geometry.boundingBox.max.y + yOffset);
        }
        const lineSparks = sampleEmberSparks(geometry, { sparkCount: perLineCount });
        for (const spark of lineSparks) {
          spark.baseY += yOffset;
          allSparks.push(spark);
        }
      }

      if (!Number.isFinite(minY)) {
        minY = -30;
        maxY = 30;
      }

      const spanY = Math.max(1, maxY - minY);
      for (const spark of allSparks) {
        spark.normY = (spark.baseY - minY) / spanY;
      }

      const textMaterial = createEmberTextMaterial({
        color: initialColorsRef.current.color,
        emberColor: initialColorsRef.current.emberColor,
        charColor: initialColorsRef.current.charColor,
        burnWidth: initialColorsRef.current.burnWidth,
        minY,
        maxY,
      });

      const meshes = lineGeometries.map(({ geometry, yOffset }) => {
        const mesh = new THREE.Mesh(geometry, textMaterial);
        mesh.position.y = yOffset;
        mesh.frustumCulled = false;
        return mesh;
      });

      const sparkPositions = new Float32Array(allSparks.length * 3);
      const sparkAlphas = new Float32Array(allSparks.length);
      const sparkGeo = new THREE.BufferGeometry();
      sparkGeo.setAttribute("position", new THREE.BufferAttribute(sparkPositions, 3));
      sparkGeo.setAttribute("aAlpha", new THREE.BufferAttribute(sparkAlphas, 1));
      const sparkMaterial = createEmberSparkMaterial({
        emberColor: initialColorsRef.current.emberColor,
        sparkSize: 5.5,
      });
      const points = new THREE.Points(sparkGeo, sparkMaterial);
      points.frustumCulled = false;

      const created: EmberSceneData = {
        meshes,
        points,
        textMaterial,
        sparkMaterial,
        sparks: allSparks,
        sparkPositions,
        sparkAlphas,
      };
      sceneRef.current = created;
      setSceneData(created);

      return () => {
        sceneRef.current = null;
        for (const mesh of meshes) {
          mesh.geometry.dispose();
        }
        sparkGeo.dispose();
        textMaterial.dispose();
        sparkMaterial.dispose();
      };
    }, [bevelSize, bevelThickness, curveSegments, depth, font, fontSize, sparkCount, textKey]);

    useEffect(() => {
      if (!sceneData) {
        return;
      }
      const tu = sceneData.textMaterial.uniforms;
      tu.uColor.value.set(color);
      tu.uEmberColor.value.set(emberColor);
      tu.uCharColor.value.set(charColor);
      tu.uBurnWidth.value = burnWidth;
      sceneData.sparkMaterial.uniforms.uEmberColor.value.set(emberColor);
    }, [burnWidth, charColor, color, emberColor, sceneData]);

    useImperativeHandle(
      ref,
      () => ({
        play: () => {
          isPlayingRef.current = true;
        },
        pause: () => {
          isPlayingRef.current = false;
        },
        reignite: () => {
          elapsedRef.current = 0;
          isPlayingRef.current = true;
        },
        setProgress: (progress: number) => {
          elapsedRef.current = THREE.MathUtils.clamp(progress, 0, 1) * Math.max(0.5, cycleDuration);
        },
      }),
      [cycleDuration],
    );

    useFrame((_, delta) => {
      const current = sceneRef.current;
      if (!current) {
        return;
      }

      const safeDuration = Math.max(0.5, cycleDuration);
      const isStatic = shouldReduceMotion && animationProgress === undefined;
      let progress = 0.28;
      if (animationProgress !== undefined) {
        progress = THREE.MathUtils.clamp(animationProgress, 0, 1);
      } else if (!isStatic) {
        if (isPlayingRef.current) {
          elapsedRef.current += delta * Math.max(0.05, speed);
        }
        const phase = (elapsedRef.current % (safeDuration * 2)) / safeDuration;
        progress = phase <= 1 ? phase : 2 - phase;
      }

      current.textMaterial.uniforms.uBurnProgress.value = progress * 0.85;
      current.textMaterial.uniforms.uTime.value = isStatic ? 0 : elapsedRef.current;

      const posAttr = current.points.geometry.getAttribute("position") as THREE.BufferAttribute;
      const alphaAttr = current.points.geometry.getAttribute("aAlpha") as THREE.BufferAttribute;
      for (let i = 0; i < current.sparks.length; i += 1) {
        const spark = current.sparks[i];
        const state = stepEmberSpark(
          spark,
          progress * 0.85,
          isStatic ? 0 : elapsedRef.current,
          riseHeight,
          22,
        );
        const o = i * 3;
        current.sparkPositions[o] = state.x;
        current.sparkPositions[o + 1] = state.y;
        current.sparkPositions[o + 2] = state.z;
        current.sparkAlphas[i] = isStatic ? 0 : state.alpha;
      }
      posAttr.needsUpdate = true;
      alphaAttr.needsUpdate = true;
    });

    if (!sceneData) {
      return null;
    }

    return (
      <group scale={scale}>
        {sceneData.meshes.map((mesh, index) => (
          <primitive key={`${textKey}-ember-${index}`} object={mesh} />
        ))}
        <primitive object={sceneData.points} />
      </group>
    );
  },
);

export default EmberBurnText;
