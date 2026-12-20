import { useFrame, useLoader, useThree } from "@react-three/fiber";
import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { FontLoader } from "three/examples/jsm/loaders/FontLoader.js";
import { createBlueprintGridGeometry } from "../geometry/blueprint";
import { buildCenteredLineGeometries, computeResponsiveScale, getTextKey } from "../geometry/text";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";
import { createBlueprintFillMaterial } from "../shaders/blueprint";

export interface BlueprintDraftTextHandle {
  play: () => void;
  pause: () => void;
  restart: () => void;
  setProgress: (progress: number) => void;
}

export interface BlueprintDraftTextProps {
  text: string | string[];
  fontPath: string;
  color?: THREE.ColorRepresentation;
  lineColor?: THREE.ColorRepresentation;
  fontSize?: number;
  depth?: number;
  curveSegments?: number;
  bevelSize?: number;
  bevelThickness?: number;
  revealDuration?: number;
  speed?: number;
  animationProgress?: number;
  autoplay?: boolean;
  respectReducedMotion?: boolean;
}

type BlueprintSceneData = {
  items: Array<{
    fillMesh: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>;
    edgeLines: THREE.LineSegments<THREE.EdgesGeometry, THREE.ShaderMaterial>;
  }>;
  gridLines: THREE.LineSegments<THREE.BufferGeometry, THREE.LineBasicMaterial>;
  fillMaterial: THREE.ShaderMaterial;
  edgeMaterial: THREE.ShaderMaterial;
  gridMaterial: THREE.LineBasicMaterial;
};

export const BlueprintDraftText = forwardRef<BlueprintDraftTextHandle, BlueprintDraftTextProps>(
  function BlueprintDraftText(
    {
      text,
      fontPath,
      color = 0x1d4ed8,
      lineColor = 0x93c5fd,
      fontSize = 66,
      depth = 16,
      curveSegments = 14,
      bevelSize = 1.4,
      bevelThickness = 1.4,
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
    const sceneRef = useRef<BlueprintSceneData | null>(null);
    const initialColorsRef = useRef({ color, lineColor });

    const [sceneData, setSceneData] = useState<BlueprintSceneData | null>(null);
    const textKey = getTextKey(text);
    const scale = useMemo(
      () => computeResponsiveScale(size.width, size.height),
      [size.height, size.width],
    );

    useEffect(() => {
      isPlayingRef.current = autoplay;
    }, [autoplay]);

    useEffect(() => {
      initialColorsRef.current = { color, lineColor };
    }, [color, lineColor]);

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

      let minX = Number.POSITIVE_INFINITY;
      let maxX = Number.NEGATIVE_INFINITY;
      let minY = Number.POSITIVE_INFINITY;
      let maxY = Number.NEGATIVE_INFINITY;
      for (const { geometry, yOffset } of lineGeometries) {
        geometry.computeBoundingBox();
        if (geometry.boundingBox) {
          minX = Math.min(minX, geometry.boundingBox.min.x);
          maxX = Math.max(maxX, geometry.boundingBox.max.x);
          minY = Math.min(minY, geometry.boundingBox.min.y + yOffset);
          maxY = Math.max(maxY, geometry.boundingBox.max.y + yOffset);
        }
      }

      if (!Number.isFinite(minX)) {
        minX = -140;
        maxX = 140;
        minY = -50;
        maxY = 50;
      }

      const initial = initialColorsRef.current;
      const fillMaterial = createBlueprintFillMaterial({
        color: initial.color,
        lineColor: initial.lineColor,
        minX,
        maxX,
      });

      const edgeMaterial = createBlueprintFillMaterial({
        color: initial.lineColor,
        lineColor: 0xffffff,
        minX,
        maxX,
      });

      const gridGeo = createBlueprintGridGeometry(maxX - minX + 90, maxY - minY + 70, 24);
      const gridMaterial = new THREE.LineBasicMaterial({
        color: new THREE.Color(initial.lineColor),
        transparent: true,
        opacity: 0.24,
      });
      const gridLines = new THREE.LineSegments(gridGeo, gridMaterial);
      gridLines.position.z = -depth - 14;

      const items = lineGeometries.map(({ geometry, yOffset }) => {
        const fillMesh = new THREE.Mesh(geometry, fillMaterial);
        fillMesh.position.y = yOffset;
        const edgesGeo = new THREE.EdgesGeometry(geometry, 20);
        const edgeLines = new THREE.LineSegments(edgesGeo, edgeMaterial);
        edgeLines.position.y = yOffset;
        return { fillMesh, edgeLines };
      });

      elapsedRef.current = 0;
      const created: BlueprintSceneData = {
        items,
        gridLines,
        fillMaterial,
        edgeMaterial,
        gridMaterial,
      };
      sceneRef.current = created;
      setSceneData(created);

      return () => {
        sceneRef.current = null;
        for (const item of items) {
          item.fillMesh.geometry.dispose();
          item.edgeLines.geometry.dispose();
        }
        gridGeo.dispose();
        fillMaterial.dispose();
        edgeMaterial.dispose();
        gridMaterial.dispose();
      };
    }, [bevelSize, bevelThickness, curveSegments, depth, font, fontSize, textKey]);

    useEffect(() => {
      if (!sceneData) {
        return;
      }
      sceneData.fillMaterial.uniforms.uColor.value.set(color);
      sceneData.fillMaterial.uniforms.uLineColor.value.set(lineColor);
      sceneData.edgeMaterial.uniforms.uColor.value.set(lineColor);
      sceneData.gridMaterial.color.set(lineColor);
    }, [color, lineColor, sceneData]);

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
            THREE.MathUtils.clamp(progress, 0, 1) * Math.max(0.4, revealDuration);
        },
      }),
      [revealDuration],
    );

    useFrame((_, delta) => {
      const current = sceneRef.current;
      if (!current) {
        return;
      }

      const isStatic = shouldReduceMotion && animationProgress === undefined;
      if (isStatic) {
        current.fillMaterial.uniforms.uReducedMotion.value = 1;
        current.edgeMaterial.uniforms.uReducedMotion.value = 1;
        current.fillMaterial.uniforms.uReveal.value = 1;
        current.edgeMaterial.uniforms.uReveal.value = 1;
        return;
      }

      current.fillMaterial.uniforms.uReducedMotion.value = 0;
      current.edgeMaterial.uniforms.uReducedMotion.value = 0;

      const safeDur = Math.max(0.4, revealDuration);
      let reveal = 1;
      if (animationProgress !== undefined) {
        reveal = THREE.MathUtils.clamp(animationProgress, 0, 1);
      } else {
        if (isPlayingRef.current) {
          elapsedRef.current += delta * Math.max(0.05, speed);
        }
        const cycle = (elapsedRef.current % (safeDur * 2)) / safeDur;
        reveal = Math.min(cycle, 1);
      }

      current.fillMaterial.uniforms.uReveal.value = reveal;
      current.edgeMaterial.uniforms.uReveal.value = reveal;
    });

    if (!sceneData) {
      return null;
    }

    return (
      <group scale={scale}>
        <primitive object={sceneData.gridLines} />
        {sceneData.items.map((item, index) => (
          <group key={`${textKey}-bp-${index}`}>
            <primitive object={item.fillMesh} />
            <primitive object={item.edgeLines} />
          </group>
        ))}
      </group>
    );
  },
);

export default BlueprintDraftText;
